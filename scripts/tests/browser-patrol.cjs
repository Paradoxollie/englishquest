// Play with the same keyboard, mouse, stage, targets and pause button as a pupil.
module.exports = async function auditPatrol({ scenario, open, start, shot, assert, engine }) {
  const catalog=engine('blaster-family-catalog').familyCatalog;
  async function pilotClock(page) {
    await page.clock.install({time:new Date('2026-11-29T10:00:00Z')});
    await page.clock.pauseAt(new Date('2026-11-29T10:00:02Z'));
  }
  function positions(page) {
    return page.evaluate(() => {
      if (!document.querySelector('.pt-field')) throw Error('Flight ended: '+document.querySelector('[data-testid=game-end]')?.innerText.slice(0,165));
      function bounds(el) {
        const r = el.getBoundingClientRect();
        return {x:r.x+r.width/2, y:r.y+r.height/2, left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height};
      }
      return {board:bounds(document.querySelector('.pt-field')), ship:bounds(document.querySelector('.pt-plane')),
        orders:bounds(document.querySelector('.pt-orders')), marks:[...document.querySelectorAll('.pt-contact')].map(el => ({
          ...bounds(el), label:el.getAttribute('aria-label') || el.textContent.trim(), gone:el.style.visibility === 'hidden',
        }))};
    });
  }
  async function choices(page) {
    const prompt=await page.getByTestId('game-prompt').innerText();
    const kind=await page.locator('.pt-brief').getAttribute('data-order-kind');
    const groups=catalog.filter(g=>g.kind===kind && g.titleFr===prompt);
    const visible=(await positions(page)).marks;
    const group=groups.find(g=>visible.every(m=>[...g.members,...g.outsiders].some(w=>w.en===m.label)));
    assert.ok(group,'Unknown group '+prompt);
    const wanted=visible.filter(m=>!m.gone && group.members.some(w=>w.en===m.label));
    const others=visible.filter(m=>!m.gone && group.outsiders.some(w=>w.en===m.label));
    return {wanted,others,group};
  }
  async function goal(page){return (await choices(page)).wanted[0].label;}
  async function aim(page, label) {
    for(let i=0;i<12;i++) {
      const {ship,marks,board}=await positions(page), target=marks.find(m=>m.label===label && !m.gone);
      assert.ok(target,'Visible cargo '+label);
      const dx=target.x-ship.x;
      if(Math.abs(dx)<Math.min(11,target.width*.20))return;
      const key=dx<0?'ArrowLeft':'ArrowRight';
      await page.keyboard.down(key);
      await page.clock.runFor(Math.max(18,Math.min(240,Math.abs(dx)*1000/Math.max(280,Math.min(670,board.width*.97)))));
      await page.keyboard.up(key);
    }
    throw Error('Could not align with '+label);
  }
  async function fire(page, label) {
    await aim(page,label);
    await page.keyboard.down('Space');
    let hit=false;
    for(let i=0;i<24;i++) {
      await page.clock.runFor(70);
      if((await positions(page)).marks.some(m=>m.label===label && m.gone)){hit=true;break;}
    }
    await page.keyboard.up('Space');assert.ok(hit,'Physical interception of '+label);
  }
  async function bankAfterHit(page) {
    const {ship,board}=await positions(page);
    const turn=ship.x<board.x?'ArrowRight':'ArrowLeft';
    await page.keyboard.down(turn);await page.keyboard.down('Space');
    await page.clock.runFor(350);
    await page.keyboard.up(turn);await page.keyboard.up('Space');
  }
  await scenario('blaster-patrol-cover-and-controls',async page=>{
    await open(page,'space-lex');
    for (const width of [320,390,1024]) {
      await page.setViewportSize({width,height:width<600?740:800});
      const cover=page.getByRole('heading',{level:1,name:'Lexicon Blaster'});
      assert.equal(await cover.count(),1);
      const lettering=await cover.boundingBox(), frame=await page.locator('.launch-cover').boundingBox();
      assert.ok(lettering.x>=frame.x-2 && lettering.x+lettering.width<frame.x+frame.width);
      assert.equal(await page.locator('.launch-panel').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
      assert.equal(await page.getByRole('dialog', {name:'Règles du jeu', exact:true}).count(),0);
      await shot(page,'blaster-couverture-'+width);
    }
    await page.getByRole('button',{name:'Règles du jeu',exact:true}).click();
    assert.match(await page.getByRole('dialog',{name:'Règles du jeu',exact:true}).innerText(),/Le tir triple protège tes flancs/);
  });
  await scenario('blaster-patrol-collect-and-pause',async page=>{
    await open(page,'space-lex');await page.setViewportSize({width:960,height:760});await pilotClock(page);await start(page);
    await page.clock.runFor(1200);await fire(page,await goal(page));await page.clock.runFor(320);
    await fire(page,await goal(page));await page.clock.runFor(360);
    const cap=page.getByRole('img',{name:'Capsule Ralenti'});await cap.waitFor();
    const before=await page.locator('.pt-score b').innerText(), box=await cap.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2+26);await page.clock.runFor(900);
    assert.match(await page.locator('.pt-supply').innerText(),/Ralenti [1-8] s/);
    assert.equal(await page.locator('.pt-score b').innerText(),before);
    await page.keyboard.press('Escape');const paused=await page.locator('.pt-supply').innerText();
    await page.clock.runFor(9500);assert.equal(await page.locator('.pt-supply').innerText(),paused);
    await page.getByRole('button',{name:'Reprendre le vol'}).click();await page.clock.runFor(8500);
    assert.ok(!(await page.locator('.pt-supply').innerText()).includes('Ralenti'));
  });
  await scenario('blaster-patrol-mouse-and-associations',async page=>{
    await page.addInitScript(()=>{let n=73;Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};});
    await page.setViewportSize({width:1120,height:800});await open(page,'space-lex');
    await page.getByRole('button',{name:'Options d’entraînement',exact:true}).click();
    const training=page.getByRole('dialog',{name:'Entraînement de la patrouille'});
    await training.getByRole('group',{name:'Premier groupe',exact:true}).getByRole('button',{name:'Moyens de transport',exact:true}).click();
    await training.getByRole('button',{name:'Fermer',exact:true}).click();await pilotClock(page);await start(page);
    await page.clock.runFor(32);
    const entering=await positions(page);
    assert.ok(entering.marks.some(m=>m.top<entering.board.top),'formation enters through the edge');
    await page.clock.runFor(1160);
    const later=await positions(page);
    assert.ok(later.marks.every((m,i)=>m.y>entering.marks[i].y+15));
    assert.ok(later.orders.top>=later.board.bottom-1,'the order is attached below the flight field');
    const {wanted:targets,others}=await choices(page);assert.equal(targets.length,2);const correct=targets[0].label, wrong=others[0];
    // Click on empty sky below an aligned target, release immediately, and let the bolt travel.
    await page.mouse.move(wrong.x,later.ship.y-18);await page.clock.runFor(560);
    const aligned=await positions(page);
    assert.ok(Math.abs(aligned.ship.x-wrong.x)<12);
    await page.mouse.click(wrong.x,aligned.ship.y);await page.clock.runFor(32);
    assert.equal((await positions(page)).marks.find(m=>m.label===wrong.label).gone,false,'the bolt must still be travelling immediately after a tap in empty sky');
    await page.clock.runFor(520);
    assert.equal((await positions(page)).marks.find(m=>m.label===wrong.label).gone,true);
    assert.equal(await page.locator('.pt-score b').innerText(),'0000');
    assert.ok((await page.locator('.pt-radio').innerText()).includes(wrong.label));
    const wanted=(await positions(page)).marks.find(m=>m.label===correct);
    await page.mouse.move(wanted.x,aligned.ship.y);await page.clock.runFor(650);
    await page.mouse.down();await page.clock.runFor(530);await page.mouse.up();
    assert.equal(await page.locator('.pt-score b').innerText(),'0025');
    assert.match(await page.locator('.pt-remaining').innerText(),/1\s+à trouver/);
    assert.match(await page.getByTestId('flight-progress').innerText(),/Vague 1\/4/i);
    await fire(page,targets[1].label);await page.clock.runFor(1200);
    assert.equal(await page.locator('.pt-score b').innerText(),'0050','An intruder forfeits the perfect wave bonus');
    assert.equal(await page.getByTestId('game-prompt').innerText(),'Moyens de transport');
    assert.match(await page.getByTestId('flight-progress').innerText(),/Vague 2\/4/i);
    await page.keyboard.press('Escape');await page.getByRole('button',{name:'Terminer et voir le bilan'}).click();
    const end=page.getByTestId('game-end');assert.match(await end.innerText(),/50 points/);
    await end.getByRole('table',{name:'Ton lexique de vol'}).waitFor();
    assert.deepEqual(await end.locator('thead th').allTextContents(),['Anglais','Français','Groupe visé','Bilan']);
    assert.match(await end.locator('table').innerText(),/Hors groupe/);
    await end.getByText('Me tester sans chronomètre').click();
    assert.equal(await end.locator('table').isVisible(),false);
    await end.getByRole('button',{name:'Voir l’anglais'}).click();
    assert.ok((await end.locator('.pt-recall-en').innerText()).trim());
    await end.getByRole('button',{name:'Mot suivant'}).click();
    assert.match(await end.locator('.pt-recall small').innerText(),/Mot 2 sur/);
    await page.getByRole('button',{name:'Changer de niveau ou de mode'}).click();
    await page.getByLabel('Niveau de la sortie').waitFor();
  });
  await scenario('blaster-patrol-long-words-and-cockpit',async page=>{
    await page.setViewportSize({width:320,height:568});await open(page,'space-lex');
    await page.getByRole('group',{name:'Niveau du vocabulaire',exact:true}).getByRole('button',{name:/^B2\+/}).click();
    await page.getByRole('button',{name:'Options d’entraînement',exact:true}).click();
    const training=page.getByRole('dialog',{name:'Entraînement de la patrouille'});
    await training.getByRole('group',{name:'Type de vocabulaire',exact:true}).getByRole('button',{name:'Liens logiques',exact:true}).click();
    await training.getByRole('button',{name:'Fermer',exact:true}).click();await pilotClock(page);await start(page);await page.clock.runFor(1250);
    const before=await positions(page);
    await page.mouse.move(before.ship.x+56,before.ship.y-68);await page.clock.runFor(420);
    const moved=await positions(page);
    assert.ok(moved.ship.x-before.ship.x>40 && before.ship.y-moved.ship.y>40,'mouse-only movement in two axes');
    for(const size of [{width:320,height:568},{width:390,height:844},{width:667,height:375},{width:1280,height:900}]){
      await page.setViewportSize(size);await page.clock.runFor(180);
      const {marks,board,orders}=await positions(page);
      assert.ok(orders.top>=board.bottom-1 && orders.right<=size.width+1);
      for(const a of marks)assert.ok(a.left>=board.left-1 && a.right<=board.right+1 && a.top>=board.top-1 && a.bottom<=board.bottom);
      assert.ok(!marks.some((a,i)=>marks.slice(i+1).some(b=>a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom)),'separate choices at '+size.width);
      assert.equal(await page.locator('.pt-word>span,.pt-orders h2,.pt-orders p').evaluateAll(nodes=>nodes.some(n=>n.scrollWidth>n.clientWidth+1)),false);
      if(size.width<768){
        const button=await page.getByRole('button',{name:'Tirer',exact:true}).boundingBox();
        assert.ok(button.width>=44 && button.height>=44 && button.y+button.height<=size.height+1);
        assert.ok(orders.bottom<=size.height);
      }
      await shot(page,'blaster-cockpit-'+size.width);
    }
    await page.keyboard.press('Escape');await page.getByRole('dialog',{name:'Vol en pause'}).waitFor();
    await page.keyboard.press('Shift+Tab');assert.match(await page.locator(':focus').innerText(),/Carnet du secteur/);
    await page.keyboard.press('Enter');assert.equal(await page.locator('.pt-carnet li').count(),4);
    await page.keyboard.press('Shift+Tab');assert.equal(await page.locator(':focus').innerText(),'Retour aux réglages');
    await page.keyboard.press('Tab');assert.match(await page.locator(':focus').innerText(),/Carnet du secteur/);
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').innerText(),'Reprendre le vol');
    const still=await positions(page);await page.clock.runFor(1400);
    assert.deepEqual((await positions(page)).marks,still.marks);
    await page.getByRole('button',{name:'Reprendre le vol'}).click();await page.clock.runFor(250);
    assert.ok((await positions(page)).marks[0].y>still.marks[0].y);
  });
  await scenario('blaster-patrol-three-sectors-to-debrief',async page=>{
    await page.addInitScript(()=>{
      // Place wandering meteors along the far left for this test of all twelve formations.
      // Aimed meteors still follow the player's position. Collision and defeat have separate tests.
      let seed=1987;
      Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return .005+.03*seed/4294967296;};
    });
    await page.setViewportSize({width:390,height:844});await open(page,'space-lex');await pilotClock(page);await start(page);
    const kinds=new Set();
    for(let wave=0;wave<12;wave++){
      await page.clock.runFor(1200);
      kinds.add(await page.locator('.pt-brief').getAttribute('data-order-kind'));
      assert.equal(await page.locator('.pt-flight input,.pt-parcel').count(),0);
      const {wanted}=await choices(page);assert.equal(wanted.length,wave%4===2?1:2);
      for(const target of wanted)await fire(page,target.label);
      await bankAfterHit(page);await page.clock.runFor(850);
    }
    const end=page.getByTestId('game-end');assert.match(await end.innerText(),/705 points/);
    assert.match(await end.innerText(),/21 sur 21/);assert.deepEqual([...kinds],['theme','family','connector']);
    assert.ok(await end.locator('tbody tr').count()>=6,'bilingual review of the flown sectors');
  });
  await scenario('blaster-patrol-lives-and-replay',async page=>{
    await open(page,'space-lex');await pilotClock(page);await start(page);await page.getByLabel('3 vies').waitFor();
    for(let i=0;i<85 && !await page.getByTestId('game-end').count();i++)await page.clock.runFor(1000);
    const end=page.getByTestId('game-end');
    assert.match(await end.innerText(),/Vaisseau neutralisé/);assert.match(await end.innerText(),/0 points/);
    await page.getByRole('button',{name:/Rejouer/}).click();await page.getByLabel('3 vies').waitFor();
  });
};
