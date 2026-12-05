/* Deterministic local CPU measurements, not an FPS or device certification. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1120}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#startBtn').click();
    const result=await page.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA;
      const stats=a=>{a.sort((x,y)=>x-y);return {samples:a.length,p50:+a[Math.floor(a.length*.5)].toFixed(3),p95:+a[Math.floor(a.length*.95)].toFixed(3),max:+a.at(-1).toFixed(3)};};
      const setup=theme=>{
        let seed=215031;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        g.nextRunSeed=215031;g.themeChoice=theme;
        g.start('BENCH','cyan','hard','coop','assault','engineer','campaign');
        // Keep geometry identical across versions with different gameplay RNGs.
        const fixture=d.generateMap(215031,g.theme);
        g.map=fixture.map;g.mask=fixture.mask;
        g.brickHp=g.map.map(row=>row.map(t=>t===1?2:0));
        g.brickSide=g.map.map(row=>row.map(()=>-1));
        g.mapVersion++;g.flowDirty=true;g.themeCache=null;
        g.state='paused';g.banner=null;g.clock=12;g.enemies=[];g.powerups=[];g.particles=[];g.texts=[];
        for(let i=0;i<10;i++){g.spawnEnemy(i%3?'grunt':'heavy',{x:100+(i%5)*100,y:200+Math.floor(i/5)*120});g.enemies.at(-1).spawnTimer=0;}
        g.players.forEach(p=>{p.spawnTimer=0;p.shield=999;p.hp=p.maxHp=999;});
        for(let i=0;i<120;i++)g.spark(100+i%10*45,200+Math.floor(i/10)*20,'#ffc56a',3,90);
        g.render();
      };
      const themes=[];
      for(const theme of ['industrial','jurassic','blizzard','cyberpunk']){
        setup(theme);
        const cache=[],render=[],update=[],save=[];
        for(let i=0;i<8;i++){const t=performance.now();g.buildThemeCache(g.theme);cache.push(performance.now()-t);}
        for(let i=0;i<150;i++){g.clock+=1/60;const t=performance.now();g.render();if(i>=30)render.push(performance.now()-t);}
        g.state='playing';g.autosaveAcc=-100;g.baseHp=g.baseMax=999;g.enemyBaseHp=g.enemyBaseMax=999;
        for(let i=0;i<360;i++){
          g.state='playing';if(i%6===0){for(const e of g.enemies){e.cd=0;g.enemyFire(e);}g.players.forEach((p,j)=>{p.cd=0;g.playerFire(j);});}
          const t=performance.now();g.update(1/60);if(i>=60)update.push(performance.now()-t);
        }
        g.state='paused';
        for(let i=0;i<10;i++){const t=performance.now();g.saveGame(true);save.push(performance.now()-t);}
        themes.push({id:theme,cacheMs:stats(cache),renderMs:stats(render),updateMs:stats(update),saveMs:stats(save)});
      }
      return {userAgent:navigator.userAgent,dpr:g.dpr,viewport:[innerWidth,innerHeight],seed:215031,units:'milliseconds',
        note:'Cache/render use identical geometry and unit fixtures. Live update trajectories differ between gameplay versions; those timings are descriptive, not an isolated speedup.',themes};
    });
    if(errors.length)throw new Error(errors.join('\n'));
    result.url=process.env.SF_TEST_URL||'http://127.0.0.1:8124/';
    result.timestamp=new Date().toISOString();
    if(process.env.SF_BENCH_OUTPUT)fs.writeFileSync(process.env.SF_BENCH_OUTPUT,JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
