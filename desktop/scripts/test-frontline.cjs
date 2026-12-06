/* v3 integration contracts: map mobility, contested facilities, support and migration. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8130/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-classic').click();
    await page.locator('#startBtn').click();
    const results=await page.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA,checks=[];
      const check=(v,msg)=>{if(!v)throw Error(msg);checks.push(msg);};
      const start=mode=>{g.nextRunSeed=300;g.start('FAULTLINE','cyan','normal','coop','assault','engineer',mode||'campaign');g.banner=null;g.enemies=[];g.spawnQueue=[];};
      // Every road must pass a full-size tank without destroying cover.
      const sectors=new Set();
      for(let seed=0;seed<120;seed++){
        const m=d.generateMap(seed,d.THEMES[seed%d.THEMES.length]);sectors.add(m.sectorId);
        const seen=new Set(['9,22']),q=[[9,22]];
        while(q.length){
          const [x,y]=q.pop();
          for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
            const nx=x+dx,ny=y+dy,key=nx+','+ny;
            if(nx<0||ny<0||nx>=24||ny>=24||seen.has(key)||![0,4].includes(m.map[ny][nx]))continue;
            seen.add(key);q.push([nx,ny]);
          }
        }
        for(const [x,y] of [[14,22],[1,5],[11,5],[22,5],...d.RELAY_CELLS])
          if(!seen.has(x+','+y))throw Error('blocked route '+seed+': '+x+','+y);
      }
      check(sectors.size===3,'120 seeds / 12 themes: all spawns and relays connected across three sectors');
      start();const r=g.relays[0],p=g.players[0];
      g.players[1].alive=false;Object.assign(p,{x:r.x,y:r.y,spawnTimer:0});
      g.updateFrontline(2);check(r.owner===null&&r.progress===.5,'partial capture requires four seconds');
      g.spawnEnemy('scout',{x:r.x+20,y:r.y});const e=g.enemies[0];e.spawnTimer=0;
      g.updateFrontline(1);check(r.contested&&r.progress===.5,'contested relay cannot progress');
      e.alive=false;g.updateFrontline(2);check(r.owner==='player'&&r.progress===1,'friendly capture completes');
      const energy=g.commandEnergy,parts=g.salvage;g.updateFrontline(8);
      check(g.commandEnergy>energy&&g.salvage===parts+1,'held facility generates energy and salvage');
      p.y+=150;e.alive=true;g.updateFrontline(4);
      check(r.owner===null&&Math.abs(r.progress)<1e-9,'enemy neutralizes friendly station first');
      g.updateFrontline(4);check(r.owner==='enemy'&&r.progress===-1,'enemy can recapture a station');
      g.commandEnergy=59;check(!g.useCommand()&&g.commandEnergy===59,'insufficient energy is preserved');
      g.commandEnergy=100;g.commandId='strike';g.enemies=[];
      check(!g.useCommand()&&g.commandEnergy===100,'strike without a visible enemy does not consume energy');
      g.spawnEnemy('heavy',{x:320,y:330});const target=g.enemies[0];
      target.spawnTimer=target.shield=0;target.hp=target.maxHp=20;
      check(g.useCommand()&&g.commandEnergy===40,'command spends exactly sixty energy');
      check(!g.useCommand(),'pending command cannot be stacked');
      const pending=JSON.stringify(g.commandPending);
      g.state='paused';g.frame(1);
      check(JSON.stringify(g.commandPending)===pending,'pause freezes command windup');
      g.saveGame(true);const save=g.readSave();g.restoreSave(save);
      check(g.relays[0].owner==='enemy'&&g.commandEnergy===40&&JSON.stringify(g.commandPending)===pending,'relay and pending support survive save');
      g.updateFrontline(.5);check(g.enemies[0].hp===20,'strike respects warning delay');
      g.updateFrontline(.61);check(g.enemies[0].hp===15&&!g.commandPending,'strike resolves once after warning');
      check(g.particles.every(particle=>Number.isFinite(particle.x)&&Number.isFinite(particle.y)),'support particles remain finite');
      g.commandId='repair';g.commandEnergy=100;g.players[0].hp=1;g.players[0].shield=0;
      const tower=g.defenseTowers.find(t=>t.team==='player');tower.hp=0;
      check(g.useCommand(),'repair support deploys');g.updateFrontline(1.11);
      check(g.players[0].hp>1&&g.players[0].shield===4&&tower.hp>0,'repair restores armor, tower and temporary shield');
      g.commandId='emp';g.commandEnergy=100;g.enemies[0].skillPending=true;
      check(g.useCommand(),'EMP support deploys');g.updateFrontline(1.11);
      check(g.enemies[0].frozen===4&&!g.enemies[0].skillPending,'EMP freezes enemies and cancels windup');
      g.saveGame(true);g.restoreSave(g.readSave());
      check(g.enemies[0].frozen===4,'EMP freeze duration survives save');
      const flowA=g.flowTo(g.relays[0].x,g.relays[0].y);
      g.flowTo(g.relays[1].x,g.relays[1].y);
      check(g.flowTo(g.relays[0].x,g.relays[0].y)===flowA,'two relay objectives share cached flows without thrashing');
      delete save.frontline;const map=JSON.stringify(save.map);
      check(g.restoreSave(save)&&JSON.stringify(g.map)===map&&g.relays.length===2,'legacy save migration preserves map and creates reachable relays');
      g.saveGame(true);const migrated=g.readSave();g.restoreSave(migrated);
      check(JSON.stringify(g.relays)===JSON.stringify(migrated.frontline.relays),'migrated relay sites survive subsequent restore');
      for(const mode of ['team','ranked','football','zone']){
        start(mode);g.commandEnergy=100;const before=g.commandEnergy;g.updateFrontline(10);
        check(!g.relays.length&&!g.useCommand()&&g.commandEnergy===before,mode+' retains its own rules without campaign economy');
      }
      return checks;
    });
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({passed:results.length,checks:results},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
