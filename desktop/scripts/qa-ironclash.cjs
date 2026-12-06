'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=path.resolve(__dirname,'../../release/v4-playtest');fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[],results={};const url=process.env.SF_TEST_URL||'http://127.0.0.1:8150/';
  async function page(options={}){const p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.locator('#ic-solo').waitFor();return p;}
  try{
    const p=await page({viewport:{width:1440,height:900}});
    for(const theme of ['foundry','desert','frost']){
      await p.locator('#ic-theme').selectOption(theme);await p.locator('#ic-solo').click();
      await p.evaluate(()=>{__IRON.paused=true;for(let i=0;i<1450;i++)__IRON.sim.tick();__IRON.updateHUD();});
      await p.screenshot({path:path.join(out,theme+'.png')});
      const dims=await p.locator('#ic-field').boundingBox();assert.ok(dims.width>960);
      await p.locator('#ic-exit').click();
    }
    for(const lang of ['zh-CN','zh-TW','yue','en','ja','ko','fr','ru','es','ar']){
      await p.locator('#ic-lang').selectOption(lang);assert.ok((await p.locator('#ic-solo').innerText()).length>5);
    }
    await p.locator('#ic-quality').selectOption('low');await p.locator('#ic-solo').click();
    await p.evaluate(()=>{__IRON.paused=true;const before=JSON.stringify(__IRON.state);for(let i=0;i<30;i++)__IRON.render();if(before!==JSON.stringify(__IRON.state))throw Error('Rendering changed simulation');});
    await p.screenshot({path:path.join(out,'low-detail.png')});await p.locator('#ic-exit').click();await p.locator('#ic-quality').selectOption('high');
    results.lowDetail='renders without changing simulation';
    await p.locator('#ic-lang').selectOption('en');await p.screenshot({path:path.join(out,'menu-en.png')});
    await p.locator('#ic-classic').click();await p.locator('#startBtn').click();
    await p.waitForFunction(()=>__STEEL.state==='playing');
    await p.evaluate(()=>{__STEEL.pause();__SF_UI.showMenu(true);});
    await p.locator('#iron-return').click();await p.locator('#ic-solo').waitFor();
    results.themes=3;results.menuLanguages=10;results.classicEntry='passed';
    const mobile=await page({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    await mobile.screenshot({path:path.join(out,'mobile-menu.png'),fullPage:true});
    await mobile.locator('#ic-solo').click();
    // Real touchscreen events exercise pointer capture and release.
    const button=await mobile.locator('[data-hold="right"]').boundingBox(),session=await mobile.context().newCDPSession(mobile);
    const before=await mobile.evaluate(()=>__IRON.state.tanks[0].x);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+15,y:button.y+15}]});
    await mobile.waitForTimeout(350);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(await mobile.evaluate(x=>__IRON.state.tanks[0].x>x+20,before));
    await mobile.screenshot({path:path.join(out,'mobile-battle.png')});
    assert.equal(await mobile.evaluate(()=>document.querySelector('#ironclash').scrollWidth>innerWidth),false);
    await mobile.setViewportSize({width:844,height:390});await mobile.screenshot({path:path.join(out,'mobile-landscape.png')});
    results.mobileTouch='passed';await mobile.close();
    await p.locator('#ic-online').click();await p.locator('#ic-create').click();
    await p.waitForFunction(()=>__IRON.net?.code,{},{timeout:25000});
    const code=await p.evaluate(()=>__IRON.net.code),guests=[];
    for(let i=0;i<3;i++){
      const guest=await page();await guest.locator('#ic-online').click();await guest.locator('#ic-code').fill(code);await guest.locator('#ic-join').click();
      await p.waitForFunction(n=>__IRON.slots.length===n,i+2,{timeout:25000});guests.push(guest);
    }
    assert.deepEqual(await p.evaluate(()=>__IRON.net.slots()),[0,1,2,3]);
    const extra=await page();await extra.locator('#ic-online').click();await extra.locator('#ic-code').fill(code);await extra.locator('#ic-join').click();
    await extra.waitForFunction(()=>document.querySelector('#ic-net-status').textContent.includes('Room full'),{},{timeout:25000});
    results.fourPlayers='real WebRTC';results.fifthPlayer='rejected';
    await p.locator('#ic-launch').click();for(const g of guests)await g.locator('#ic-field').waitFor();
    // Send another player's identity: server must bind action to authenticated connection slot 1.
    await guests[0].evaluate(()=>__IRON.net.upstream.send({type:'action',kind:'cycle',slot:0}));
    await p.waitForFunction(()=>__IRON.state.tanks[1].buildType===1);
    assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].buildType),0);
    await guests[0].evaluate(()=>__IRON.net.input({x:Infinity,y:NaN,fire:true}));
    await p.waitForTimeout(100);assert.ok(await p.evaluate(()=>__IRON.state.tanks.every(t=>Number.isFinite(t.x+t.y))));
    await p.locator('#ic-exit').click();
    for(const g of guests)await g.waitForFunction(()=>__IRON.paused===true);
    results.slotSpoof='bound to real slot';results.invalidInput='sanitized';results.hostLeave='all guests notified';
    assert.deepEqual(errors,[]);results.errors=errors;
    fs.writeFileSync(path.join(out,'qa.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
