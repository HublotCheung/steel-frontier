/* Real input routes plus state assertions for the Faultline interface. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1120},hasTouch:true}),errors=[],checks=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8130/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-classic').click();
    const langs=await page.locator('#langSelect option').evaluateAll(es=>es.map(e=>e.value));
    for(const lang of langs){
      await page.locator('#langSelect').selectOption(lang);
      const names=await page.locator('#commandRow strong').allTextContents();
      assert.equal(new Set(names).size,3);
      if(!['zh-CN','zh-TW','yue'].includes(lang))assert(!names.includes('轨道打击'));
      for(const width of [390,1440]){
        await page.setViewportSize({width,height:width===390?844:1120});
        const fit=await page.locator('#commandRow').evaluate(e=>{
          const r=e.getBoundingClientRect();return {left:r.left,right:r.right,overflow:e.scrollWidth>e.clientWidth+2};
        });
        assert(fit.left>=0&&fit.right<=width&&!fit.overflow,lang+' support layout');
        await page.locator('#commandRow [data-command=emp]').click();
        assert.equal(await page.locator('#commandRow [data-command=emp]').getAttribute('aria-pressed'),'true');
      }
    }
    checks.push('10 languages × desktop/mobile: translated support controls fit and select');
    await page.reload();await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-classic').click();
    assert.equal(await page.locator('#commandRow [data-command=emp]').getAttribute('aria-pressed'),'true');
    checks.push('support choice persists after reload');
    await page.locator('#langSelect').selectOption('en');
    for(const mode of ['campaign','team','ranked','football','zone']){
      await page.locator(`[data-gamemode=${mode}]`).click();
      assert.equal(await page.locator('#commandLoadout').isVisible(),mode==='campaign');
      await page.locator('#modeRow [data-mode=coop]').click();
      await page.locator('#startBtn').click();
      assert.deepEqual(await page.evaluate(()=>[__STEEL.gameMode,__STEEL.players.length]),[mode,2]);
      await page.keyboard.press('p');
      await page.locator('#quitBtn').click();
      assert(await page.locator('#continueBtn').isVisible());
    }
    checks.push('five modes: actual co-op deployment, pause and save/exit');
    await page.locator('[data-gamemode=campaign]').click();
    for(const support of ['strike','repair','emp']){
      await page.locator(`[data-command=${support}]`).click();
      await page.locator('#startBtn').click();
      assert.equal(await page.evaluate(()=>__STEEL.commandId),support);
      // Deterministic charged fixture; dispatch remains real pointer / keyboard input.
      await page.evaluate(()=>{
        const g=__STEEL;g.commandEnergy=100;g.banner=null;g.enemies=[];
        g.players.forEach(p=>{p.spawnTimer=0;});
        g.spawnEnemy('heavy',{x:350,y:280});g.enemies[0].spawnTimer=0;
      });
      if(support==='repair'){
        const pos=await page.locator('#game').evaluate(e=>{
          const r=e.getBoundingClientRect();return {x:r.x+848*r.width/1000,y:r.y+537*r.height/740};
        });
        await page.touchscreen.tap(pos.x,pos.y);
      }else await page.keyboard.press('c');
      assert((await page.evaluate(()=>__STEEL.commandEnergy))<45,support+' input spent energy');
      await page.keyboard.press('p');await page.locator('#quitBtn').click();
      await page.locator('#continueBtn').click();
      assert.equal(await page.evaluate(()=>__STEEL.commandId),support);
      await page.keyboard.press('p');await page.locator('#quitBtn').click();
    }
    checks.push('all three supports: keyboard/touch dispatch and saved selection restore');
    assert.deepEqual(errors,[]);console.log(JSON.stringify({checks,errors},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
