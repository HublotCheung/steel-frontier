// Paired in-engine captures. Seed and fixed-step input are identical across locales.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(__dirname,'../../docs/media/v9.0'),scenes=[
  ['foundry','siege','solo'],['desert','deathmatch','solo'],['frost','ranked','solo'],
  ['jurassic','siege','local'],['arcade','football','solo'],['cyber','zone','solo'],['dwarf','siege','solo']
];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{for(const lang of ['zh-CN','en']){
  const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{const old=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=80614;return a;}return old(a);};});
  await p.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8171/');await p.selectOption('#ic-lang',lang);await p.click('#ic-local');await p.click('[data-pick="theme"][data-value="jurassic"]');
  const dir=path.join(out,lang);fs.mkdirSync(dir,{recursive:true});
  const shot=name=>p.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
  await p.evaluate(()=>__IRON.root.scrollTop=0);await shot('menu');
  await p.locator('[data-codex]').click();await p.waitForTimeout(300);await shot('codex');await p.keyboard.press('Escape');
  await p.click('#ic-solo');await p.click('.ic-rig-switch');
  for(const [chassis,support] of [['assault','strike'],['engineer','repair'],['scout','emp']]){
    await p.click(`[data-pick="chassis"][data-value="${chassis}"]`);await p.click(`[data-pick="support"][data-value="${support}"]`);
    await p.waitForTimeout(150);
    await p.locator('.ic-hangar').screenshot({path:path.join(dir,'rig-'+chassis+'.png')});
    await p.locator('#ic-support-preview').screenshot({path:path.join(dir,'order-'+support+'.png')});
  }
  for(const [theme,rule,mode] of scenes){
    await p.evaluate(([theme,rule,mode])=>{const a=__IRON;a.theme=theme;a.rule=rule;a.chassis=theme==='dwarf'?'engineer':'assault';a.start(mode);a.paused=true;
      const sim=a.sim;sim.nextPhase();sim.setInput(0,{x:0,y:-1,fire:true});for(let i=0;i<95;i++)sim.tick();
      sim.setInput(0,{});if(theme==='jurassic'){sim.s.tanks[0].ult=100;sim.action(0,'ultimate');for(let i=0;i<25;i++)sim.tick();}
      a.updateHUD();a.render();
    },[theme,rule,mode]);
    assert.equal(await p.evaluate(()=>__IRON.state.rule),rule);await p.waitForTimeout(120);await shot(theme);
    if(theme==='jurassic'&&process.env.SF_FRAME_DIR){
      const frames=path.join(process.env.SF_FRAME_DIR,lang);fs.mkdirSync(frames,{recursive:true});
      for(let f=0;f<20;f++){await p.evaluate(f=>{const a=__IRON;
        a.sim.setInput(0,{x:f<12?.65:-.65,y:-.2,fire:true});
        if(f===0){const p2=a.state.tanks[1];Object.assign(p2,{x:352,y:404,chassis:'scout',ult:100});a.sim.action(1,'ultimate');
          const p3=a.state.tanks[2];Object.assign(p3,{x:261,y:382,chassis:'engineer',ult:100,human:true});a.sim.action(2,'ultimate');}
        a.sim.setInput(1,{x:-.65,y:.25,fire:true});a.sim.setInput(2,{x:.6,y:.16,fire:true});
        if(f===10){a.state.tanks[0].inv=0;a.sim.hurt(a.state.tanks[0],22,1,1);}
        for(let i=0;i<6;i++)a.sim.tick();a.updateHUD();a.lastRender=0;a.render();},f);
        await p.screenshot({path:path.join(frames,String(f).padStart(2,'0')+'.png')});}
    }
    if(theme==='cyber'){await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);await shot('mobile');await p.setViewportSize({width:1440,height:1000});}
    if(theme==='arcade'){await p.evaluate(()=>{const a=__IRON;a.state.score[0]=1;Object.assign(a.state.ball,{x:Ironclash.W/2,y:60});a.sim.tick();a.updateHUD();});await p.click('#ic-over [data-share="result"]');await shot('report');await p.locator('.ic-share-dialog').evaluate(d=>d.close());}
    await p.evaluate(()=>__IRON.menu());
  }
  await p.click('#ic-online');await p.click('#ic-launch-config');await shot('room');assert.deepEqual(errors,[]);await p.close();
  console.log(lang,'11 captures');
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
