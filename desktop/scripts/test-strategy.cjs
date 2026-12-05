'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1120}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#startBtn').click();
    const result=await page.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA,out=[];
      const check=(v,msg)=>{if(!v)throw Error(msg);out.push(msg);};
      g.nextRunSeed=215;g.start('STRATEGY','cyan','normal','coop','assault','engineer','campaign');g.banner=null;
      const choices=g.pickUpgrades();
      check(new Set(choices.map(u=>g.upgradeRoute(u.id).name)).size===3,'three distinct upgrade routes');
      g.upgradeLevels={firerate:2};
      check(g.upgradeSynergies(d.UPGRADES.find(u=>u.id==='multishot')).some(c=>c.id==='storm'),'preview identifies newly unlocked combo');
      check(g.upgradeLevels.multishot===undefined,'preview leaves build unchanged');
      g.upgradeLevels=Object.fromEntries(d.UPGRADES.map(u=>[u.id,u.max]));
      check(g.pickUpgrades().length===3,'exhausted routes still provide supply');
      g.upgradeLevels={};
      const t=g.defenseTowers.find(t=>t.team==='player'),p=g.players[0];
      p.x=t.x;p.y=t.y+50;p.spawnTimer=0;p.alive=true;g.players[1].alive=false;
      t.hp=0;g.salvage=3;
      check(g.towerAction('repair')&&t.hp>0&&g.salvage===0,'repair spends three salvage and rebuilds damaged tower');
      check(!g.towerAction('boost')&&g.salvage===0,'insufficient salvage is not spent');
      g.salvage=12;p.y=t.y+200;
      check(!g.towerAction('boost')&&g.salvage===12,'out of range tower cannot be boosted');
      p.y=t.y+50;
      check(g.towerAction('boost')&&g.salvage===7&&t.overdrive===10,'boost spends five salvage');
      check(!g.towerAction('boost')&&g.salvage===7,'active boost cannot be stacked');
      t.cd=5;g.enemies=[];g.updateDefenseTowers(1);
      check(Math.abs(t.cd-3.4)<1e-9&&t.overdrive===9,'overdrive accelerates cooldown for ten seconds');
      g.spawnEnemy('gunner',{x:350,y:300});const e=g.enemies[0];
      e.spawnTimer=e.shield=e.frozen=0;e.skillPending=true;e.skillWindup=.65;e.skillDir=2;
      g.freezeTimer=0;g.bullets=[];
      g.updateEnemies(.3);check(!g.bullets.length&&e.skillPending,'enemy cannot attack during warning');
      e.frozen=1;const remaining=e.skillWindup;g.updateEnemies(.2);
      check(e.skillWindup===remaining,'freeze pauses windup');
      e.frozen=0;g.updateEnemies(.36);
      check(!e.skillPending&&g.bullets.length===3&&g.bullets.every(b=>b.dir===2),'volley fires along indicated direction after warning');
      e.skillPending=true;e.skillWindup=.4;
      g.saveGame(true);const save=g.readSave();g.restoreSave(save);
      check(g.salvage===7&&g.defenseTowers.find(t=>t.team==='player').overdrive===9,'tower resources and timers survive save');
      check(g.enemies[0].skillPending&&g.enemies[0].skillWindup===.4,'enemy warning survives save');
      check(g.battleReport.towerRepairs===1&&g.battleReport.towerBoosts===1,'battle report tracks actual operations');
      const simulate=quality=>{
        d.Controls.data.quality=quality;g.nextRunSeed=912;g.start('DETERMINISM','cyan','normal','solo','assault','engineer','campaign');
        g.players[0].shield=999;g.autosaveAcc=-100;g.baseHp=g.enemyBaseHp=999;
        for(let i=0;i<180;i++){g.update(1/60);if(i%7===0){g.render();g.spark(220,220,'#fff',20,90);}}
        return JSON.stringify({random:d.BattleRandom.state,map:g.map,enemies:g.enemies.map(e=>[e.x,e.y,e.hp,e.cd]),score:g.score,time:g.time,baseHp:g.baseHp});
      };
      check(simulate('high')===simulate('low'),'graphics quality does not alter gameplay or random stream');
      check(g.particles.length<=180,'performance preset bounds particles');
      d.Controls.data.quality='high';
      for(const lang of ['zh-CN','zh-TW','yue','en','ja','ko','fr','ru','es','ar']){
        __SF_I18N.setLanguage(lang,false);
        __SF_UI.showReward(g.pickUpgrades(),g.upgradeLevels,g.wave,g.theme);
        check(document.querySelectorAll('.rc-route').length===3,lang+' route UI renders');
        __SF_UI.showGameOver(g);
        check(!!document.querySelector('#battleReview').textContent,lang+' battle report renders');
      }
      __SF_I18N.setLanguage('en',false);
      __SF_UI.showReward(g.pickUpgrades(),g.upgradeLevels,g.wave,g.theme);
      __SF_I18N.setLanguage('zh-CN',false);
      check([...document.querySelectorAll('.rc-route')].every(el=>/路线/.test(el.textContent)),'open reward routes switch from English back to Chinese');
      __SF_I18N.setLanguage('en',false);__SF_UI.showGameOver(g);
      __SF_I18N.setLanguage('zh-CN',false);
      check(document.querySelector('#battleReview').textContent.includes('战斗复盘'),'open report switches from English back to Chinese');
      __SF_I18N.setLanguage('en',false);
      check(document.querySelector('#battleReview').textContent.includes('Battle review'),'open report switches back to English without resetting statistics');
      __SF_UI.openSettings();
      check(!/[\u4e00-\u9fff]/.test(document.getElementById('settingsScreen').textContent),'English settings contain no untranslated Chinese');
      __SF_I18N.setLanguage('zh-CN',false);__SF_UI.hideAll();
      g.themeChoice='jurassic';g.nextRunSeed=215031;g.start('COMMANDER','cyan','normal','coop','assault','engineer','campaign');
      g.players.forEach(p=>{p.spawnTimer=p.shield=0;});g.banner=null;g.state='paused';g.render();
      window.requestAnimationFrame=()=>0;
      return out;
    });
    await page.waitForTimeout(50);
    await page.screenshot({path:'/private/tmp/sf-v215-jurassic-review.png'});
    await page.evaluate(()=>{const g=__STEEL;g.theme=__SF_DATA.THEMES.find(t=>t.id==='industrial');g.themeCache=null;g.render();});
    await page.screenshot({path:'/private/tmp/sf-v215-industrial-review.png'});
    assert.deepEqual(errors,[]);
    console.log('PASS '+result.length+' '+JSON.stringify(result));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
