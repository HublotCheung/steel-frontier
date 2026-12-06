'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({hasTouch:true,deviceScaleFactor:2}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-classic').click();
    for(const [width,height] of [[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,1120],[1920,1080]]){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>{__STEEL.toMenu();});
      await page.locator('#startBtn').scrollIntoViewIfNeeded();
      assert(await page.locator('#startBtn').isVisible());
      await page.locator('#startBtn').click();
      await page.waitForTimeout(80);
      const size=await page.locator('#game').boundingBox();
      assert(size.width>0&&size.height>0);
      assert(Math.abs(size.width/size.height-1000/740)<.02,`${width}x${height} aspect ratio`);
      assert(size.x>=-1&&size.x+size.width<=width+1,`${width}x${height} horizontal fit`);
      assert(size.y>=-1&&size.y+size.height<=height+1,`${width}x${height} vertical fit`);
    }
    await page.evaluate(()=>{__STEEL.toMenu();});
    await page.locator('#settingsBtn').click();
    await page.locator('#qualitySelect').selectOption('low');
    assert.equal(await page.evaluate(()=>__SF_DATA.Controls.data.quality),'low');
    await page.locator('#settingsDoneBtn').click();
    await page.locator('#startBtn').click();
    assert((await page.evaluate(()=>__STEEL.dpr))<=1);
    await page.evaluate(()=>{
      const g=__STEEL;g.enemies=[];g.defenseTowers=[];g.players[0].spawnTimer=0;g.players[0].cd=0;
      g.players[0].x=350;g.players[0].y=400;g.players[0].dir=0;g.banner=null;
    });
    const fire=await page.evaluate(()=>{
      const p=__SF_DATA.Controls.pos('fire'),r=document.querySelector('#game').getBoundingClientRect();
      return {x:r.x+p.x*r.width/1000,y:r.y+p.y*r.height/740,shots:__STEEL.shots};
    });
    await page.touchscreen.tap(fire.x,fire.y);
    assert((await page.evaluate(()=>__STEEL.shots))>fire.shots,'touch fire reaches gameplay');
    await page.evaluate(()=>{
      const g=__STEEL;g.buildDefenseTowers();const t=g.defenseTowers.find(t=>t.team==='player');
      g.players[0].x=t.x;g.players[0].y=t.y+40;t.hp=0;t.respawnTimer=10;g.salvage=3;g.render();
    });
    const repair=await page.evaluate(()=>{
      const r=document.querySelector('#game').getBoundingClientRect(),b=__STEEL.hudBtns.find(b=>b.id==='repairTower');
      return {x:r.x+(b.x+b.w/2)*r.width/1000,y:r.y+(b.y+b.h/2)*r.height/740};
    });
    await page.touchscreen.tap(repair.x,repair.y);
    assert.equal(await page.evaluate(()=>__STEEL.salvage),0,'touch repair spends salvage');
    assert.deepEqual(errors,[]);
    console.log('PASS seven viewports, graphics settings, touch fire and tower repair');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
