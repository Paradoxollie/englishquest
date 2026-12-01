-- Saison 2 : 9 nouveaux personnages, 6 ailes et auras animées, 4 décors,
-- 1 vaisseau et 6 titres de progression, plus l'emplacement d'équipement "ornament".

-- 1. Préserver les titres d'albums déjà complétés avant l'ajout des pièces Saison 2.
select public.grant_completed_shop_titles(id) from public.profiles;

-- 2. Autoriser le type d'objet 'ornament' et ajouter la colonne dédiée sur user_equipped_items.
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.shop_items'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%item_type%'
  loop
    execute format('alter table public.shop_items drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.shop_items
  add constraint shop_items_item_type_check
  check (item_type in ('avatar', 'title', 'background', 'ship_skin', 'ornament'));

alter table public.user_equipped_items
  add column if not exists equipped_ornament_id uuid references public.shop_items(id) on delete set null;

-- 3. Mettre à jour equip_shop_item pour gérer l'emplacement 'ornament'.
create or replace function public.equip_shop_item(p_user_id uuid, p_shop_item_id uuid, p_item_type text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  item public.shop_items%rowtype;
  player_level int;
begin
  if p_item_type is null or p_item_type not in ('avatar','background','title','ship_skin','ornament') then
    return jsonb_build_object('success',false,'error','Catégorie inconnue.');
  end if;
  select level into player_level from public.profiles where id=p_user_id for update;
  if not found then return jsonb_build_object('success',false,'error','Profil introuvable.'); end if;
  if p_shop_item_id is not null then
    select * into item from public.shop_items where id=p_shop_item_id for share;
    if not found or item.item_type <> p_item_type then
      return jsonb_build_object('success',false,'error','Cette pièce ne correspond pas à cet emplacement.');
    end if;
    if item.is_collection_reward then perform public.grant_completed_shop_titles(p_user_id); end if;
    if not exists(select 1 from public.user_items where user_id=p_user_id and shop_item_id=p_shop_item_id) then
      if item.is_collection_reward or not item.is_active or not item.is_public or left(item.item_key,7) = 'custom_' or item.price_gold <> 0 or item.required_level > player_level then
        return jsonb_build_object('success',false,'error','Cette pièce n’est pas encore dans ta collection.');
      end if;
      insert into public.user_items(user_id,shop_item_id,price_paid) values (p_user_id,p_shop_item_id,0) on conflict do nothing;
    end if;
  end if;
  insert into public.user_equipped_items(
    user_id, equipped_avatar_id, equipped_background_id, equipped_title_id, equipped_ship_skin_id, equipped_ornament_id
  )
  values (
    p_user_id,
    case when p_item_type='avatar' then p_shop_item_id end,
    case when p_item_type='background' then p_shop_item_id end,
    case when p_item_type='title' then p_shop_item_id end,
    case when p_item_type='ship_skin' then p_shop_item_id end,
    case when p_item_type='ornament' then p_shop_item_id end
  )
  on conflict(user_id) do update set
    equipped_avatar_id = case when p_item_type='avatar' then p_shop_item_id else user_equipped_items.equipped_avatar_id end,
    equipped_background_id = case when p_item_type='background' then p_shop_item_id else user_equipped_items.equipped_background_id end,
    equipped_title_id = case when p_item_type='title' then p_shop_item_id else user_equipped_items.equipped_title_id end,
    equipped_ship_skin_id = case when p_item_type='ship_skin' then p_shop_item_id else user_equipped_items.equipped_ship_skin_id end,
    equipped_ornament_id = case when p_item_type='ornament' then p_shop_item_id else user_equipped_items.equipped_ornament_id end,
    updated_at = now();
  return jsonb_build_object('success',true);
end
$$;

revoke all on function public.equip_shop_item(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.equip_shop_item(uuid,uuid,text) to service_role;

-- 4. Insérer le catalogue Saison 2 (idempotent).
insert into public.shop_items
  (item_key, item_type, name, description, image_url, color_theme, price_gold, required_level,
   display_order, collection_key, is_public, is_active, is_collection_reward)
values
  -- 9 nouveaux personnages jouables (Word Run, Brewmaster, profil et classements)
  ('eq_depart_leo', 'avatar', 'Léo, le skateur des quais',
   'Planche sous le bras et bonnet jaune sur la tête, Léo file d’une ruelle londonienne à l’autre sans jamais ralentir.',
   '/art/personnages/leo-visage.webp', 'blue', 30, 2, 107, 'depart', true, true, false),
  ('eq_depart_toby', 'avatar', 'Toby, le renard messager',
   'Sa sacoche pleine de journaux frais, ce petit renard rusé livre les mots les plus rapides de tout Londres.',
   '/art/personnages/toby-visage.webp', 'amber', 40, 3, 108, 'depart', true, true, false),
  ('eq_depart_ollie_chef', 'avatar', 'Ollie Maître-Chef',
   'Toque immaculée et cape rouge flamboyante : la mascotte d’English Quest prend la tête des cuisines de Brewmaster.',
   '/art/personnages/ollie-chef-visage.webp', 'red', 65, 5, 109, 'depart', true, true, false),
  ('eq_enquete_nora', 'avatar', 'Nora, l’apothicaire',
   'Fioles botaniques et tablier d’atelier, Nora concocte les meilleures potions d’anglais dans la serre secrète.',
   '/art/personnages/nora-visage.webp', 'emerald', 50, 4, 116, 'enquete', true, true, false),
  ('eq_enquete_milo', 'avatar', 'Milo, le gardien des lettres',
   'Armé de sa grande plume dorée, Milo corrige chaque phrase à la volée avec l’élégance d’un maître écrivain.',
   '/art/personnages/milo-visage.webp', 'gold', 65, 6, 117, 'enquete', true, true, false),
  ('eq_studio_yuki', 'avatar', 'Yuki, la chouette des archives',
   'Écharpe carmin et lanterne dorée, cette chouette des neiges éclaire les énigmes les plus tardives.',
   '/art/personnages/yuki-visage.webp', 'slate', 75, 7, 127, 'studio', true, true, false),
  ('eq_studio_sora', 'avatar', 'Sora, l’aviatrice des toits',
   'Lunettes de vol et écharpe blanche au vent, Sora survole les toits londoniens avec une agilité redoutable.',
   '/art/personnages/sora-visage.webp', 'red', 90, 9, 128, 'studio', true, true, false),
  ('eq_aurore_vega', 'avatar', 'Vega, la capitaine céleste',
   'Astrolabe en main et cape constellée d’étoiles, Vega trace sa route entre les nuages et les aurores.',
   '/art/personnages/vega-visage.webp', 'blue', 130, 14, 137, 'aurore', true, true, false),
  ('eq_aurore_griff', 'avatar', 'Griff, le griffon royal',
   'Ailes de bronze doré et regard d’aigle, le gardien légendaire de la citadelle rejoint les plus grands aventuriers.',
   '/art/personnages/griff-visage.webp', 'gold', 165, 17, 138, 'aurore', true, true, false),

  -- 6 ailes et auras animées (profil, carte de collection et classements)
  ('eq_depart_ailes_encre', 'ornament', 'Ailes Plume et Encre',
   'Des ailes de plumes d’ivoire trempées dans l’encre d’or qui battent doucement derrière ton personnage.',
   '/art/ornements/ailes-plume-encre.webp', 'amber', 45, 4, 140, 'depart', true, true, false),
  ('eq_enquete_ailes_cuivre', 'ornament', 'Ailes de Cuivre',
   'Un mécanisme d’horlogerie en laiton et cuivre articulé par les inventeurs du bureau des enquêtes.',
   '/art/ornements/ailes-cuivre-steampunk.webp', 'amber', 70, 7, 141, 'enquete', true, true, false),
  ('eq_studio_aura_electrique', 'ornament', 'Aura Électrique',
   'Un anneau d’énergie néon qui crépite et pulse en direct autour de ton portrait et dans les classements.',
   '/art/ornements/aura-electrique-studio.webp', 'purple', 95, 10, 142, 'studio', true, true, false),
  ('eq_studio_ailes_phenix', 'ornament', 'Ailes Phénix Solaire',
   'Des ailes flamboyantes d’or et de braise réservées aux champions qui enflamment leurs séries de victoires.',
   '/art/ornements/ailes-phenix-solaire.webp', 'red', 125, 13, 143, 'studio', true, true, false),
  ('eq_aurore_ailes_aurore', 'ornament', 'Ailes Aurore Boréale',
   'Des ailes cristallines aux reflets émeraude et azur qui ondulent comme le ciel du grand Nord.',
   '/art/ornements/ailes-aurore-boreale.webp', 'cyan', 155, 16, 144, 'aurore', true, true, false),
  ('eq_aurore_ailes_astral', 'ornament', 'Ailes et Halo Astral',
   'Le prestige suprême du niveau 20 : des ailes d’ivoire et d’or couronnées d’un halo céleste en lévitation.',
   '/art/ornements/ailes-halo-astral.webp', 'gold', 195, 20, 145, 'aurore', true, true, false),

  -- 4 nouveaux décors illustrés
  ('eq_depart_cafe', 'background', 'Le café du port',
   'Un café chaleureux aux lumières dorées, au bord de l’eau, où la troupe se retrouve après les défis.',
   '/art/collection/decor-cafe-port.webp', 'amber', 28, 3, 146, 'depart', true, true, false),
  ('eq_enquete_serre', 'background', 'La serre des potions',
   'Verrières victoriennes, plantes rares et flacons lumineux pour composer ta carte d’apothicaire.',
   '/art/collection/decor-serre-potions.webp', 'emerald', 42, 5, 147, 'enquete', true, true, false),
  ('eq_studio_toits_neon', 'background', 'Les toits néon',
   'Londres de nuit sous les enseignes lumineuses, terrain de jeu favori des aviateurs et des DJ.',
   '/art/collection/decor-toits-neon.webp', 'purple', 65, 8, 148, 'studio', true, true, false),
  ('eq_aurore_citadelle', 'background', 'La citadelle des nuages',
   'Une forteresse dorée suspendue au-dessus des nuages, symbole des aventuriers qui visent les sommets.',
   '/art/collection/decor-citadelle-nuages.webp', 'gold', 110, 14, 149, 'aurore', true, true, false),

  -- 1 nouveau vaisseau pour Lexicon Blaster
  ('eq_enquete_eclair_cuivre', 'ship_skin', 'Éclair de Cuivre',
   'Un vaisseau steampunk en laiton poli et turbines cyan, taillé pour les vagues rapides de Lexicon Blaster.',
   '/art/collection/vaisseau-eclair-cuivre.webp', 'amber', 60, 6, 150, 'enquete', true, true, false),

  -- 6 titres fun et motivants offerts à chaque palier de niveau
  ('eq_depart_verbes', 'title', 'Terreur des Verbes',
   'Offert au niveau 3 : aucun verbe irrégulier ne te résiste longtemps.',
   null, 'amber', 0, 3, 151, 'depart', true, true, false),
  ('eq_enquete_chef_etoile', 'title', 'Chef Étoilé de Londres',
   'Offert au niveau 6 : ta précision en cuisine comme en grammaire impressionne toute la classe.',
   null, 'emerald', 0, 6, 152, 'enquete', true, true, false),
  ('eq_studio_as_lexique', 'title', 'As du Lexique',
   'Offert au niveau 9 : ton vocabulaire fuse plus vite que les vagues de Lexicon Blaster.',
   null, 'purple', 0, 9, 153, 'studio', true, true, false),
  ('eq_studio_maitre_temps', 'title', 'Maître du Temps',
   'Offert au niveau 12 : présent, prétérit ou futur, tu navigues entre tous les temps sans hésiter.',
   null, 'purple', 0, 12, 154, 'studio', true, true, false),
  ('eq_aurore_chasseur_aurores', 'title', 'Chasseur d’Aurores',
   'Offert au niveau 15 : tu fais partie du cercle rare des grands explorateurs d’English Quest.',
   null, 'cyan', 0, 15, 155, 'aurore', true, true, false),
  ('eq_aurore_legende_tamise', 'title', 'Légende de la Tamise',
   'Offert au niveau 18 : ton nom brille au sommet de Londres et dans chaque classement.',
   null, 'gold', 0, 18, 156, 'aurore', true, true, false)
on conflict (item_key) do nothing;
