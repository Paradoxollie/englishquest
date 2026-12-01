const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createShopFixture, player, second } = require("./collection-shop-postgres.cjs");

const root = path.resolve(__dirname, "../..");
const dir = path.join(root, "supabase/migrations");
const files = fs.readdirSync(dir).filter(name => name.endsWith("_character_roster_and_starter_avatars.sql"));
assert.equal(files.length, 1);
const roster = fs.readFileSync(path.join(dir, files[0]), "utf8");
const ollieFile = fs.readdirSync(dir).find(name => name.endsWith("_ollie_character.sql"));
const ollieMigration = fs.readFileSync(path.join(dir, ollieFile), "utf8");
const season2File = fs.readdirSync(dir).find(name => name.endsWith("_season2_collection_and_wings.sql"));
assert.ok(season2File, "Season 2 migration must exist");
const season2Migration = fs.readFileSync(path.join(dir, season2File), "utf8");
const veteran = "00000000-0000-4000-8000-000000000053";
const newcomer = "00000000-0000-4000-8000-000000000054";

async function run() {
  const db = await createShopFixture();
  const all = async (sql, args = []) => (await db.query(sql,args)).rows;
  const row = async (sql, args = []) => (await all(sql,args))[0];
  const id = async key => (await row("select id from shop_items where item_key=$1",[key])).id;
  const equip = (who, kind, itemId) => row("select equip_shop_item($1,$2,$3) as result",[who,itemId,kind]);
  const buy = (who, itemId) => row("select purchase_shop_item($1,$2) as result",[who,itemId]);
  const outfits = () => all("select user_id,equipped_avatar_id,equipped_background_id,equipped_title_id,equipped_ship_skin_id from user_equipped_items order by user_id");
  const wallets = () => all("select id,gold,level,xp from profiles order by id");
  const otherPieces = () => all("select * from shop_items where item_type<>'avatar' order by id");
  const paidOrders = () => all("select * from user_items where price_paid>0 order by id");
  try {
    await db.query("insert into profiles(id,gold,level,xp) values ($1,30,1,0),($2,30,1,0)",[veteran,newcomer]);
    for (const [key,name,gold,level] of [
      ["avatar_default","Ancien défaut homme",0,1],["avatar_d_faut_femme_1763206735902","Ancien défaut femme",0,1],
      ["avatar_dragon_warrior","Ancien dragon",100,10],["avatar_ranger","Ancien éclaireur",50,5],
    ]) await db.query("insert into shop_items(item_key,name,item_type,price_gold,required_level,image_url,is_public) values($1,$2,'avatar',$3,$4,'/ancien.webp',false)",[key,name,gold,level]);

    const legacyMale = await id("avatar_default"), legacyFemale = await id("avatar_d_faut_femme_1763206735902");
    const dragon = await id("avatar_dragon_warrior"), junior = await id("eq_depart_sam"), founder = await id("eq_depart_maya");
    const paidAlma = await id("eq_enquete_maya"), setTitle = await id("eq_enquete_album");
    const bg = await id("eq_depart_quais"), ship = await id("eq_depart_comete");
    await db.query("update user_equipped_items set equipped_avatar_id=$1,equipped_ship_skin_id=$2,equipped_background_id=$3 where user_id=$4",[legacyMale,ship,bg,player]);
    await db.query("update user_equipped_items set equipped_avatar_id=$1 where user_id=$2",[legacyFemale,second]);
    await db.query("insert into user_equipped_items(user_id,equipped_avatar_id) values ($1,$2)",[veteran,dragon]);
    await db.query("insert into user_items(user_id,shop_item_id,price_paid) values ($1,$2,0),($3,$4,80),($3,$5,25)",[player,legacyMale,veteran,dragon,paidAlma]);
    // A completed album that had not yet had its prize recorded.
    await db.query("update profiles set level=3 where id=$1",[second]);
    await db.query("insert into user_items(user_id,shop_item_id,price_paid) select $1,id,price_gold from shop_items where collection_key='enquete' and price_gold>0",[second]);
    const beforeMoney = await wallets(), beforeShop = await otherPieces(), beforePaid = await paidOrders();

    await db.exec(roster);
    assert.deepEqual(await wallets(), beforeMoney);
    assert.deepEqual(await otherPieces(), beforeShop);
    assert.deepEqual(await paidOrders(), beforePaid);
    const heroes = await all("select * from shop_items where is_public and is_active and item_type='avatar' order by required_level,price_gold,display_order");
    assert.equal(heroes.length,12);
    assert.equal(new Set(heroes.map(h => h.image_url)).size,12);
    assert.equal(new Set(heroes.map(h => h.name)).size,12);
    assert.equal(heroes[0].price_gold,0);
    assert.equal(heroes.at(-1).item_key,"eq_aurore_zenith");
    assert.deepEqual([heroes.at(-1).required_level,heroes.at(-1).price_gold],[20,220]);
    for (const hero of heroes) {
      assert.match(hero.image_url,/^\/art\/personnages\/[a-z0-9]+-visage\.webp$/);
      for (const suffix of ["-visage.webp","-silhouette.webp"]) {
        const file = fs.readFileSync(path.join(root,"public",hero.image_url.replace("-visage.webp",suffix)));
        assert.equal(file.toString("ascii",8,12),"WEBP",hero.name);
        assert.ok(file.subarray(12).includes(Buffer.from("ALPH")) || file.toString("ascii",12,16)==="VP8L",hero.name+" détouré");
      }
    }
    assert.equal(await id("eq_enquete_maya"),paidAlma);
    const equipped = await outfits();
    assert.equal(equipped.find(e=>e.user_id===player).equipped_avatar_id,junior);
    assert.equal(equipped.find(e=>e.user_id===second).equipped_avatar_id,founder);
    assert.equal(equipped.find(e=>e.user_id===player).equipped_background_id,bg);
    assert.equal(equipped.find(e=>e.user_id===player).equipped_ship_skin_id,ship);
    assert.equal(equipped.find(e=>e.user_id===veteran).equipped_avatar_id,dragon);
    assert.equal(equipped.find(e=>e.user_id===newcomer),undefined);
    assert.equal((await row("select image_url from shop_items where id=$1",[dragon])).image_url,"/art/personnages/silex-visage.webp");
    const initialInventory = await all("select id,user_id,shop_item_id,price_paid from user_items order by id");
    assert.ok(initialInventory.some(i=>i.user_id===second && i.shop_item_id===founder));
    assert.ok(initialInventory.some(i=>i.user_id===second && i.shop_item_id===setTitle));
    await db.exec(roster);
    assert.deepEqual(await outfits(),equipped);
    assert.deepEqual(await all("select id,user_id,shop_item_id,price_paid from user_items order by id"),initialInventory);
    assert.deepEqual(await wallets(),beforeMoney);
    await db.exec("set role service_role");
    assert.equal((await equip(veteran,"avatar",dragon)).result.success,true);
    assert.equal((await equip(second,"title",setTitle)).result.success,true);
    assert.equal((await buy(newcomer,paidAlma)).result.newGold,5);
    assert.equal((await buy(newcomer,paidAlma)).result.newGold,5);
    const legendary = await id("eq_aurore_zenith");
    await db.query("update profiles set level=19,gold=400 where id=$1",[newcomer]);
    assert.equal((await buy(newcomer,legendary)).result.success,false);
    await db.query("update profiles set level=20,gold=219 where id=$1",[newcomer]);
    assert.equal((await buy(newcomer,legendary)).result.success,false);
    await db.query("update profiles set gold=220 where id=$1",[newcomer]);
    assert.equal((await buy(newcomer,legendary)).result.newGold,0);
    assert.equal((await equip(newcomer,"avatar",legendary)).result.success,true);
    const docksTitle = await id("eq_depart_album");
    await db.query("insert into user_items(user_id,shop_item_id,price_paid) values($1,$2,18)", [veteran, bg]);
    const beforeOllie = await wallets();
    await db.exec(ollieMigration);
    await db.exec(ollieMigration);
    assert.deepEqual(await wallets(), beforeOllie);
    assert.equal((await row("select price_paid from user_items where user_id=$1 and shop_item_id=$2", [veteran, docksTitle])).price_paid, 0);
    const ollie = await id("eq_depart_ollie");
    const character = await row("select collection_key,image_url,required_level,price_gold from shop_items where id=$1", [ollie]);
    assert.deepEqual(character, {
      collection_key: "depart", image_url: "/art/personnages/ollie-visage.webp", required_level: 2, price_gold: 35,
    });
    for (const suffix of ["-visage.webp", "-silhouette.webp"]) {
      const file = fs.readFileSync(path.join(root, "public/art/personnages/ollie" + suffix));
      assert.equal(file.toString("ascii", 8, 12), "WEBP");
      assert.ok(file.includes(Buffer.from("ALPH")) || file.toString("ascii", 12, 16) === "VP8L");
    }
    await db.query("update profiles set level=1,gold=35 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, ollie)).result.success, false);
    await db.query("update profiles set level=2,gold=34 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, ollie)).result.success, false);
    assert.equal((await equip(newcomer, "avatar", ollie)).result.success, false);
    await db.query("update profiles set gold=35 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, ollie)).result.newGold, 0);
    assert.equal((await buy(newcomer, ollie)).result.newGold, 0);
    assert.equal((await equip(newcomer, "avatar", ollie)).result.success, true);

    // Season 2: 9 new heroes, 6 animated ornaments, 4 backdrops, 1 ship, 6 fun titles & ornament equipment slot.
    await db.exec("reset role");
    const beforeSeason2Wallets = await wallets();
    await db.exec(season2Migration);
    await db.exec(season2Migration);
    assert.deepEqual(await wallets(), beforeSeason2Wallets);
    const allPublicHeroes = await all("select * from shop_items where is_public and is_active and item_type='avatar'");
    assert.equal(allPublicHeroes.length, 22, "13 Season 1 + 9 Season 2 heroes");
    const ornaments = await all("select * from shop_items where is_public and is_active and item_type='ornament' order by required_level");
    assert.equal(ornaments.length, 6, "6 animated wings and auras");
    const season2Items = await all("select * from shop_items where item_key in ('eq_depart_leo','eq_depart_toby','eq_depart_ollie_chef','eq_enquete_nora','eq_enquete_milo','eq_studio_yuki','eq_studio_sora','eq_aurore_vega','eq_aurore_griff','eq_depart_ailes_encre','eq_enquete_ailes_cuivre','eq_studio_aura_electrique','eq_studio_ailes_phenix','eq_aurore_ailes_aurore','eq_aurore_ailes_astral','eq_depart_cafe','eq_enquete_serre','eq_studio_toits_neon','eq_aurore_citadelle','eq_enquete_eclair_cuivre','eq_depart_verbes','eq_enquete_chef_etoile','eq_studio_as_lexique','eq_studio_maitre_temps','eq_aurore_chasseur_aurores','eq_aurore_legende_tamise')");
    assert.equal(season2Items.length, 26);
    for (const item of season2Items) {
      assert.ok(!/[–—]/.test(item.name) && !/[–—]/.test(item.description ?? ""), `no en/em dash in ${item.item_key}`);
      assert.ok(!/\p{Extended_Pictographic}/u.test(item.name + (item.description ?? "")), `no emoji in ${item.item_key}`);
      if (item.image_url) {
        const file = fs.readFileSync(path.join(root, "public", item.image_url));
        assert.equal(file.toString("ascii", 8, 12), "WEBP", item.item_key);
      }
      if (item.item_type === "avatar") {
        const slug = item.image_url.match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp$/)?.[1];
        assert.ok(slug, item.item_key);
        for (const asset of [
          `public/art/personnages/${slug}-silhouette.webp`,
          `public/essais/word-run/art/heroes/${slug}-cycle.webp`,
          `public/essais/word-run/art/heroes/${slug}-run.webp`,
          `public/essais/word-run/art/heroes/${slug}-jump.webp`,
          `public/essais/word-run/art/heroes/${slug}-slide.webp`,
        ]) {
          const buf = fs.readFileSync(path.join(root, asset));
          assert.equal(buf.toString("ascii", 8, 12), "WEBP", asset);
        }
      }
    }
    for (const role of ["anon", "authenticated"]) {
      assert.equal((await row("select has_function_privilege($1,'equip_shop_item(uuid,uuid,text)','execute') as allowed", [role])).allowed, false);
    }
    await db.exec("set role service_role");
    const inkWings = await id("eq_depart_ailes_encre");
    const astralWings = await id("eq_aurore_ailes_astral");
    const leoHero = await id("eq_depart_leo");
    await db.query("update profiles set level=3, gold=100 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, inkWings)).result.success, false, "Level 4 required for ink wings");
    assert.equal((await equip(newcomer, "ornament", inkWings)).result.success, false);
    assert.equal((await equip(newcomer, "ornament", leoHero)).result.success, false, "Type mismatch rejected");
    await db.query("update profiles set level=4, gold=45 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, inkWings)).result.newGold, 0);
    assert.equal((await equip(newcomer, "ornament", inkWings)).result.success, true);
    const equippedWithWings = await row("select equipped_avatar_id, equipped_ornament_id from user_equipped_items where user_id=$1", [newcomer]);
    assert.deepEqual(equippedWithWings, { equipped_avatar_id: ollie, equipped_ornament_id: inkWings });
    assert.equal((await equip(newcomer, "ornament", null)).result.success, true);
    assert.equal((await row("select equipped_ornament_id from user_equipped_items where user_id=$1", [newcomer])).equipped_ornament_id, null);
    await db.query("update profiles set level=20, gold=195 where id=$1", [newcomer]);
    assert.equal((await buy(newcomer, astralWings)).result.newGold, 0);
    assert.equal((await equip(newcomer, "ornament", astralWings)).result.success, true);
    console.log("PASS 22 characters, 6 animated wings/auras, Season 2 items, ornament slot, Ollie recruitment, level and gold gates, original receipts, earned album titles and legacy defaults.");
  } finally {
    await db.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
