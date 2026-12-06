/* v2.13 browser regressions. PLAYWRIGHT_MODULE may point to an existing installation. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:1120}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(process.env.SF_TEST_URL||'http://localhost:8123/');
    await p.locator('#bootScreen').waitFor({state:'hidden'});
    await p.locator('#ic-classic').click();
    for(const selector of ['#diffRow','#classRow1','#modeRow','#themeSelect','#gameModeRow'])assert(await p.locator(selector).isVisible(),selector);
    assert.equal(await p.locator('details.loadout-settings').count(),0);
    assert((await p.locator('#themeNote').textContent()).includes('45'));
    await p.screenshot({path:'/private/tmp/sf-v213-menu.png'});
    await p.locator('#startBtn').click();
    const result=await p.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA,out=[];
      const check=(v,msg)=>{if(!v)throw Error(msg);out.push(msg);};
      const start=(mode='campaign')=>{g.themeChoice='auto';g.start('QA','cyan','normal','solo','assault','engineer',mode);g.banner=null;};
      const snapshot=()=>{
        const seen=new WeakMap();let n=0;
        return JSON.stringify(Object.fromEntries(['map','mask','brickHp','brickSide','mapVersion','baseHp','baseMax','coreCharges','coreDestroyed','coreDestroyLimit','enemyBaseHp','enemyCoreCharges','enemyCoreDestroyed','enemyCoreDestroyLimit','defenseTowers','players','enemies','allies','bullets','powerups','turrets','missiles','bombs','strikes','score','wave','time','lives','mods','upgradeLevels','match','zone','ball'].map(k=>[k,g[k]])),(k,v)=>{
          if(k==='game')return undefined;
          if(v&&typeof v==='object'){if(seen.has(v))return {$ref:seen.get(v)};seen.set(v,n++);}
          return v instanceof Set?[...v]:v;
        });
      };
      for(const mode of d.GAME_MODE_ORDER){
        start(mode);g.baseHp=1;g.enemyBaseHp=3;g.coreDestroyed=1;g.enemyCoreDestroyed=2;g.coreCharges=1;g.enemyCoreCharges=1;
        g.map[8][8]=1;g.brickHp[8][8]=1;g.brickSide[8][8]=2;g.mask[8][8]=4;
        g.defenseTowers[0].hp=2;g.defenseTowers[0].cd=.71;g.defenseTowers[1].hp=0;g.defenseTowers[1].respawnTimer=7.3;
        const before=snapshot(),seen=new Set();
        for(let i=0;i<12;i++){g.rotateVisualTheme();seen.add(g.theme.id);check(snapshot()===before,mode+' rotation '+i+' preserves all battle state');g.render();}
        check(seen.size===12,mode+' cycles all themes');
      }
      start();const initial=g.theme.id;g.updateVisuals(44.9);check(g.theme.id===initial,'no early rotation');
      g.updateVisuals(.11);check(g.theme.id!==initial&&g.themeRemaining>44,'45 seconds advances once');
      let remaining=g.themeRemaining;g.state='paused';g.updateVisuals(10);check(g.themeRemaining===remaining,'pause freezes theme countdown');
      g.state='reward';g.updateVisuals(10);check(g.themeRemaining===remaining,'reward freezes theme countdown');
      g.state='playing';g.themeChoice='desert';const fixed=g.theme.id;g.updateVisuals(100);check(g.theme.id===fixed,'fixed selection disables timer');
      g.themeChoice='auto';g.themeRemaining=17.25;g.saveGame(true);const saved=g.readSave();g.restoreSave(saved);
      check(g.themeRemaining===17.25&&g.theme.id===saved.themeId,'save restores theme and remaining time');
      for(const mode of d.GAME_MODE_ORDER.filter(v=>v!=='campaign')){
        start(mode);
        const cells=[...d.BASE_RING,...d.ENEMY_RING,...d.BASE_TILES,...d.ENEMY_BASE_TILES];
        check(cells.every(([x,y])=>g.map[y][x]===0&&g.brickHp[y][x]===0),mode+' starts without fortress');
        g.saveGame(true);const old=g.readSave();
        for(const [x,y] of cells){old.map[y][x]=1;old.brickHp[y][x]=1;}
        g.restoreSave(old);
        check(cells.every(([x,y])=>g.map[y][x]===0&&g.mask[y][x]===0&&g.brickHp[y][x]===0),mode+' old fortress save cleaned');
      }
      start();g.enemies=[];g.defenseTowers=[];g.players[0].spawnTimer=0;
      for(const u of d.UPGRADES){
        g.state='reward';g.rewardChoices=[u];g.chooseReward(0);
        check(g.moduleFx.some(f=>f.id===u.id)&&d.MODULE_VISUALS[u.id],u.id+' real reward installation');
      }
      check([...d.COMBOS,...d.SKILL_COMBOS,...d.TACTICAL_COMBOS].every(c=>d.MODULE_VISUALS[c.id]),'all combo glyphs mapped');
      g.state='playing';g.players[0].spawnTimer=0;g.players[0].hp=1;
      for(const id of Object.keys(d.POWERUPS)){
        const pu={type:id,x:g.players[0].x-30,y:g.players[0].y-30,phase:0,life:15};
        g.moduleFx=[];g.applyPowerup(id,pu,g.players[0]);
        check(g.moduleFx.some(f=>f.id===id&&f.source),'physical pickup and collection path '+id);
      }
      const canvas=document.createElement('canvas');canvas.width=100;canvas.height=100;const c=canvas.getContext('2d');
      const glyphs=Object.keys(d.POWERUPS).map(type=>{c.clearRect(0,0,100,100);d.drawPowerup(c,{type,x:50,y:50,phase:0,life:15},1);return canvas.toDataURL();});
      check(new Set(glyphs).size===12,'all twelve pickup silhouettes differ');
      const skins=d.THEMES.map(theme=>{g.theme=theme;c.clearRect(0,0,100,100);c.save();c.translate(50,50);g.drawTowerSkin(c,{team:'player'},1);c.restore();return canvas.toDataURL();});
      check(new Set(skins).size===12,'all twelve tower skins differ');
      const p=g.players[0];g.state='playing';p.alive=true;p.spawnTimer=p.shield=p.invuln=0;p.hp=1;p.maxHp=4;p.buffs.siphon=3;p.buffMeters.siphon=0;
      const target={x:p.x+50,y:p.y,hp:20,alive:true};
      g.moduleFx=[];g.visualCooldowns={};g.protocolHit(p,target,4);check(g.moduleFx.some(f=>f.id==='buff_siphon'&&f.source),'actual siphon draws return energy');
      p.buffs.fortress=1;p.fortressCd=0;g.damagePlayer(p,1);check(g.moduleFx.some(f=>f.id==='buff_fortress'),'actual fortress block animates');
      for(const cls of Object.keys(d.PLAYER_CLASSES)){
        g.start('QA','cyan','normal','solo',cls,'engineer','campaign');const unit=g.players[0];unit.spawnTimer=unit.shield=0;
        g.useSkill(0);check(g.moduleFx.some(f=>f.id==='skill_'+cls),cls+' skill activation');
        g.useTransform(0);check(g.moduleFx.some(f=>f.id==='ult_'+cls),cls+' transformation activation');
        g.useTactical(0);check(g.moduleFx.some(f=>f.id==='tac_'+unit.tacId),cls+' tactical activation');
      }
      for(const combo of d.SKILL_COMBOS){g.moduleFx=[];g.visualCooldowns={};g.showSkillCombo(combo,g.players[0]);check(g.moduleFx.some(f=>f.id===combo.id),'skill combo visual '+combo.id);}
      for(const combo of d.TACTICAL_COMBOS){g.moduleFx=[];g.visualCooldowns={};g.showTacticalCombo(combo,g.players[0]);check(g.moduleFx.some(f=>f.id===combo.id),'tactical combo visual '+combo.id);}
      for(const type of Object.keys(d.ENEMY_FORMS)){
        g.spawnEnemy(type,{x:250,y:250});const e=g.enemies.at(-1);g.moduleFx=[];g.visualCooldowns={};g.transformEnemy(e);
        check(g.moduleFx.some(f=>f.id==='enemy_'+type),type+' enemy form activation');g.render();
      }
      for(let i=0;i<80;i++)g.moduleEvent('damage',g.players[0],1);
      check(g.moduleFx.length===24,'effect queue bounded at 24');
      g.state='playing';g.updateVisuals(2);check(g.moduleFx.length===0,'effects expire');
      __SF_UI.codexTab='upgrades';__SF_UI.renderCodex();
      check(__SF_UI.codexBody.textContent.includes('战斗识别'),'codex explains visual cues');
      // Stable visual fixture, built through the real pickup/upgrade paths.
      start();g.themeChoice='rainforest';g.theme=d.THEMES.find(t=>t.id==='rainforest');g.banner=null;g.enemies=[];g.defenseTowers.forEach(t=>t.hp=t.maxHp);
      g.players[0].x=340;g.players[0].y=455;g.players[0].spawnTimer=0;
      for(const id of ['multishot','armor','speed','drop','slowAura','drone']){const u=d.UPGRADES.find(u=>u.id===id);u.apply(g);g.upgradeLevels[id]=1;}
      Object.keys(d.POWERUPS).forEach((type,i)=>g.powerups.push({type,x:220+i%6*48,y:345+Math.floor(i/6)*50,phase:i,life:15}));
      g.state='paused';g.render();
      return out;
    });
    console.log('PASS',result.length,JSON.stringify(result));
    await p.screenshot({path:'/private/tmp/sf-v213-battle.png'});
    for(const size of [{width:390,height:844},{width:844,height:390},{width:1280,height:800}]){
      await p.setViewportSize(size);
      await p.evaluate(()=>__SF_UI.showMenu(true));
      for(const selector of ['#diffRow','#classRow1','#modeRow','#themeSelect','#startBtn']){
        await p.locator(selector).scrollIntoViewIfNeeded();
        const box=await p.locator(selector).boundingBox();
        assert(box.x>=0&&box.x+box.width<=size.width+1,selector+' fits '+JSON.stringify(size));
      }
      if(size.width===390){await p.locator('#themeSelect').scrollIntoViewIfNeeded();await p.screenshot({path:'/private/tmp/sf-v213-phone-menu.png'});}
    }
    assert.deepEqual(errors,[]);console.log('PASS menu discovery, scrolling and zero runtime errors');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
