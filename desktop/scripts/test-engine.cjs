/* Engine contracts: swept collisions, fixed clock, cosmetic isolation and saves. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../src/engine.js'),'utf8')+
  '\nglobalThis.engine={FixedStepClock,BulletGrid,BattleRandom};',context);
const {FixedStepClock,BulletGrid}=context.engine;
for(const hz of [30,60,90,120,144]){
  let ticks=0;const c=new FixedStepClock();
  for(let i=0;i<hz*10;i++) c.advance(1/hz,()=>ticks++);
  assert.equal(ticks,600,`${hz}Hz must simulate ten seconds`);
}
const stalled=new FixedStepClock();
assert.equal(stalled.advance(30,()=>{}),6);
stalled.reset();assert.equal(stalled.accumulator,0);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-classic').click();
    await page.locator('#startBtn').click();
    const result=await page.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA;
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      let seed=123;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      let candidates=0,naive=0;
      for(let round=0;round<100;round++){
        const bullets=Array.from({length:180},(_,i)=>{
          const x=rng()*800-100,y=rng()*800-100;
          return {px:x,py:y,x:x+(rng()-.5)*400,y:y+(rng()-.5)*400,team:i%2,dead:rng()<.05};
        });
        // Exact cell edge crossings and paths longer than a cell.
        bullets.push({px:0,py:64,x:600,y:64,team:0},{px:300,py:0,x:300,y:300,team:1});
        const grid=new d.BulletGrid();grid.rebuild(bullets);
        const collide=useGrid=>{
          const dead=new Set(),pairs=[];
          for(let i=0;i<bullets.length;i++){
            const a=bullets[i];if(a.dead||dead.has(i))continue;
            const ids=useGrid?grid.candidates(i):Array.from({length:bullets.length-i-1},(_,j)=>i+j+1);
            for(const j of ids){
              if(useGrid)candidates++;else naive++;
              const b=bullets[j];if(b.dead||dead.has(j)||b.team===a.team)continue;
              if(d.segDist(a.px,a.py,a.x-a.px,a.y-a.py,b.px,b.py,b.x-b.px,b.y-b.py)<10){
                dead.add(i);dead.add(j);pairs.push([i,j]);break;
              }
            }
          }
          return JSON.stringify(pairs);
        };
        check(collide(true)===collide(false),'broadphase changes collision order/outcome at round '+round);
      }
      g.nextRunSeed=90817;g.start('ENGINE','cyan','normal','solo','assault','engineer','campaign');g.state='paused';
      const state=d.BattleRandom.state;
      for(let i=0;i<30;i++){g.shake=3;g.render();g.spark(200,200,'#ffffff',25,90);g.updateWeather(.02);}
      g.buildThemeCache(d.THEMES[4]);
      check(d.BattleRandom.state===state,'cosmetics consumed battle randomness');
      g.saveGame(true);const save=g.readSave();
      const next=d.BattleRandom.next();
      check(g.restoreSave(save),'restore failed');
      check(d.BattleRandom.next()===next,'random stream did not resume');
      delete save.randomState;delete save.runSeed;
      check(g.restoreSave(save),'legacy save failed');
      check(Number.isFinite(d.BattleRandom.state),'legacy RNG missing');
      return {randomizedCollisionScenes:100,candidates,naive,fixedRates:[30,60,90,120,144],rngAndLegacySave:'pass'};
    });
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify(result,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
