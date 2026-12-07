// Real Chrome UI / WebRTC tests. Gamepad fixtures below are simulated, not physical hardware.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=process.env.SF_TEST_OUT||'/private/tmp/sf-v7-playtest',url=process.env.SF_TEST_URL||'http://127.0.0.1:8153/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[],results={url,gamepads:'simulated standard API devices; physical hardware not tested'};let external=0;
  const pick=(p,g,v)=>p.locator(`[data-pick="${g}"][data-value="${v}"]`).click();
  const launch=p=>p.locator('#ic-launch-config').click();
  async function page(options={}){
    const p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));
    if(url.startsWith('file:'))await p.route(/^https?:/,r=>{external++;r.abort();});
    await p.goto(url);await p.locator('#ic-solo').waitFor();return p;
  }
  try{
    const p=await page({viewport:{width:1440,height:1100}});
    if(!process.env.SF_ONLY_NET){
    assert(await p.evaluate(()=>document.querySelector('.ic-deployment').getBoundingClientRect().top<document.querySelector('.ic-hero').getBoundingClientRect().top));
    assert(await p.locator('.ic-mast [data-share="game"]').isVisible());
    await p.locator('#ic-volume').fill('23');assert.equal(await p.evaluate(()=>localStorage.getItem('sf.music.volume')),'23');
    await p.locator('#ic-local').click();await p.locator('[data-crew="1"]').click();await pick(p,'chassis2','scout');await p.locator('[data-crew="0"]').click();await pick(p,'chassis','engineer');await pick(p,'support','emp');
    await p.evaluate(()=>document.querySelector('#ironclash').scrollTop=0);
    await p.screenshot({path:path.join(out,'menu.png'),fullPage:true});
    await p.locator('#ic-settings').click();await p.locator('[data-key="fire"][data-player="0"]').click();await p.keyboard.press('g');
    assert.equal(await p.locator('[data-key="fire"][data-player="0"]').textContent(),'KeyG');
    await p.locator('[data-layout="ultimate"]').click();await p.locator('#ic-layout-size').fill('90');
    await p.screenshot({path:path.join(out,'controls.png')});
    await p.locator('#ic-settings-close').click();
    await launch(p);assert.equal(await p.evaluate(()=>__IRON.state.tanks[1].chassis),'scout');
    await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await p.waitForTimeout(300);await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');
    assert(await p.evaluate(()=>__IRON.state.tanks[0].x>Ironclash.W/2+20&&__IRON.state.tanks[1].x<Ironclash.W/2-20));
    await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.tanks[0].cd=0;__IRON.state.tanks[0].autoFire=false;});
    await p.keyboard.down('g');await p.waitForTimeout(50);await p.keyboard.up('g');assert(await p.evaluate(()=>__IRON.state.bullets.some(b=>b.owner===0)));
    await p.locator('#ic-exit').click();await p.reload();
    assert.equal(await p.evaluate(()=>__IRON.controls.data.keys[0].fire),'KeyG');
    assert.equal(await p.evaluate(()=>__IRON.controls.data.layout.ultimate.size),90);
    const seeds=new Set();
    for(const theme of ['foundry','desert','frost','jurassic','arcade','cyber','dwarf']){
      await pick(p,'theme',theme);await launch(p);seeds.add(await p.evaluate(()=>__IRON.state.seed));
      await p.evaluate(()=>{__IRON.paused=true;__IRON.state.tanks.forEach(t=>t.inv=0);__IRON.updateHUD();});
      await p.screenshot({path:path.join(out,theme+'.png')});await p.locator('#ic-exit').click();
    }
    assert.equal(seeds.size,7);results.biomes=7;
    for(const chassis of ['assault','engineer','scout','bulwark','warden','raptor']){
      await pick(p,'chassis',chassis);await launch(p);
      await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.tanks[0].ult=100;});
      await p.keyboard.press('x');await p.waitForFunction(()=>__IRON.state.tanks[0].mech>0);
      await p.screenshot({path:path.join(out,'mech-'+chassis+'.png')});
      await p.locator('#ic-exit').click();
    }
    await pick(p,'chassis','engineer');await launch(p);
    // Sparse Gamepad array and stable device indices, matching the browser API.
    await p.evaluate(()=>{
      window.fakePads=[];Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>fakePads});
      window.installPad=(index,id)=>fakePads[index]={index,id,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      installPad(2,'Xbox Wireless Controller (simulated)');__IRON.sim.nextPhase();
    });
    const x=await p.evaluate(()=>__IRON.state.tanks[0].x);
    await p.evaluate(()=>fakePads[2].axes[0]=1);await p.waitForTimeout(260);await p.evaluate(()=>fakePads[2].axes[0]=0);
    assert(await p.evaluate(x=>__IRON.state.tanks[0].x>x+15,x));
    await p.evaluate(()=>{__IRON.state.tanks[0].ult=100;fakePads[2].buttons[5]={pressed:true,value:1};});
    await p.waitForFunction(()=>__IRON.state.tanks[0].mech>0);
    await p.evaluate(()=>{fakePads[2]=null;});
    await p.waitForTimeout(80);assert.deepEqual(await p.evaluate(()=>__IRON.controls.padInputs[0]),{});
    for(const name of ['Nintendo Switch Pro Controller (simulated)','DualSense Wireless Controller (simulated)']){
      await p.evaluate(name=>installPad(1,name),name);await p.waitForTimeout(50);
      await p.evaluate(()=>{__IRON.state.tanks[0].actionCd=0;fakePads[1].buttons[4]={pressed:true,value:1};});
      const before=await p.evaluate(()=>__IRON.state.tanks[0].buildType);await p.waitForTimeout(90);
      assert.notEqual(await p.evaluate(()=>__IRON.state.tanks[0].buildType),before);
      await p.evaluate(()=>fakePads[1]=null);await p.waitForTimeout(50);
    }
    await p.evaluate(()=>{installPad(0,'P1 simulated');installPad(3,'P2 simulated');});
    await p.waitForTimeout(60);await p.evaluate(()=>fakePads[0]=null);await p.waitForTimeout(60);
    assert.equal(await p.evaluate(()=>__IRON.controls.slots[1]),3,'P2 stays P2 after P1 disconnect');
    await p.evaluate(()=>{installPad(4,'P1 replacement simulated');fakePads[4].axes[0]=1;fakePads[4].buttons[7]={pressed:true,value:1};__IRON.controls.settings();});
    await p.waitForTimeout(60);assert.deepEqual(await p.evaluate(()=>__IRON.controls.input(0)),{x:0,y:0,fire:false});
    await p.locator('#ic-settings-close').click();await p.evaluate(()=>{fakePads=[];});await p.waitForTimeout(60);
    await p.keyboard.press('p');await p.locator('#ic-save-exit').click();await p.reload();await p.locator('#ic-continue').click();
    assert(await p.evaluate(()=>__IRON.state.version===Ironclash.VERSION));results.keyboardSaveMech='passed';
    await p.locator('#ic-exit').click();
    for(const quality of ['low','high']){
      await p.locator('#ic-quality').selectOption(quality);await launch(p);
      await p.evaluate(()=>{__IRON.paused=true;__IRON.fpsSince=performance.now();__IRON.fpsFrames=0;});
      await p.waitForTimeout(1600);results[quality+'Fps']=await p.evaluate(()=>__IRON.fps);
      assert(results[quality+'Fps']>(quality==='low'?22:43)&&results[quality+'Fps']<=(quality==='low'?32:65));
      assert(await p.evaluate(()=>{const before=JSON.stringify(__IRON.state);__IRON.renderer.render(__IRON.state);return before===JSON.stringify(__IRON.state);}));
      await p.locator('#ic-exit').click();
    }
    const m=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
    await m.screenshot({path:path.join(out,'mobile-menu.png'),fullPage:true});await launch(m);
    const cdp=await m.context().newCDPSession(m),box=await m.locator('[data-touch="stick"]').boundingBox(),mx=await m.evaluate(()=>__IRON.state.tanks[0].x);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*.8,y:box.y+box.height*.5}]});
    await m.waitForTimeout(300);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert(await m.evaluate(x=>__IRON.state.tanks[0].x>x+15,mx));
    for(const [name,width,height] of [['portrait',390,844],['landscape',844,390]]){
      await m.setViewportSize({width,height});await m.waitForTimeout(100);await m.screenshot({path:path.join(out,'mobile-'+name+'.png')});
      assert.equal(await m.evaluate(()=>document.querySelector('#ironclash').scrollWidth>innerWidth),false);
    }
    await m.close();results.mobile='portrait / landscape + analog touch movement passed';
    }
    if(!url.startsWith('file:')&&!process.env.SF_SKIP_NET){
      await p.locator('#ic-online').click();await launch(p);await p.locator('#ic-create').click();
      await p.waitForFunction(()=>__IRON.net?.code,{},{timeout:25000});
      const code=await p.evaluate(()=>__IRON.net.code),guests=[];
      for(let i=0;i<3;i++){
        const g=await page();await pick(g,'chassis','scout');await g.locator('#ic-online').click();await launch(g);await g.locator('#ic-code').fill(code);await g.locator('#ic-join').click();
        await p.waitForFunction(n=>__IRON.slots.length===n,i+2,{timeout:25000});guests.push(g);
      }
      await p.bringToFront();await p.locator('#ic-launch').click();for(const g of guests)await g.locator('#ic-field').waitFor();
      await p.evaluate(()=>{
        const a=__IRON;a.sim=new Ironclash.SiegeSim({seed:100,theme:'arcade',humans:[0,1,2,3],loadouts:a.net.loadouts()});a.state=a.sim.s;a.state.matchId=a.matchId;a.net.snapshot(a.state);
      });
      for(const g of guests)await g.waitForFunction(()=>__IRON.state.seed===100);
      assert(await p.evaluate(()=>__IRON.state.patches.length>=8),'sync biome polygons');
      const world=await p.evaluate(()=>({seed:__IRON.state.seed,covers:__IRON.state.covers,patches:__IRON.state.patches}));
      for(const g of guests){assert.deepEqual(await g.evaluate(()=>({seed:__IRON.state.seed,covers:__IRON.state.covers,patches:__IRON.state.patches})),world);assert.equal(await g.evaluate(()=>__IRON.net.upstream.peerConnection.connectionState),'connected');}
      const g=guests[0],before=await g.evaluate(()=>__IRON.state.tanks[1].x);
      await g.keyboard.down('a');await g.waitForTimeout(300);await g.keyboard.up('a');await p.waitForFunction(x=>__IRON.state.tanks[1].x<x-20,before);
      await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.tanks[1].ult=100;});
      await g.keyboard.press('x');await p.waitForFunction(()=>__IRON.state.tanks[1].mech>0);
      await p.evaluate(()=>__IRON.sim.damageCover(__IRON.state.covers.find(b=>b.material==='brick'),999,0));
      for(const g of guests)await g.waitForFunction(()=>__IRON.state.covers.some(b=>b.hp===0));
      await p.evaluate(()=>{
        const a=__IRON,t=a.state.tanks[1];a.state.raiders=[];
        a.state.loot=[{id:99999,x:t.x,y:t.y,team:t.team,key:'engine',rarity:'legendary',level:3,ttl:90}];
      });
      await p.waitForFunction(()=>__IRON.state.tanks[1].mods.engine===3);
      for(const peer of guests)await peer.waitForFunction(()=>__IRON.state.tanks[1].mods.engine===3);
      await p.screenshot({path:path.join(out,'network.png')});
      await guests[2].locator('#ic-exit').click();await p.waitForFunction(()=>!__IRON.state.tanks[3].human);
      await p.locator('#ic-exit').click();for(const g of guests.slice(0,2))await g.waitForFunction(()=>__IRON.paused);
      for(const g of guests)await g.close();results.webrtc='4 real peers: terrain snapshots, movement, ultimate, destruction, LV3 equipment pickup, disconnect takeover';
    }
    assert.deepEqual(errors,[]);assert.equal(external,0);results.errors=errors;results.externalRequests=external;
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
  }catch(error){
    console.error('PAGE ERRORS',errors);
    for(const context of browser.contexts())for(const p of context.pages())console.error(await p.evaluate(()=>({mode:window.__IRON?.mode,tick:window.__IRON?.state?.tick,paused:window.__IRON?.paused,host:window.__IRON?.net?.host,slot:window.__IRON?.slot,packet:window.__IRON?.lastPacket,phase:window.__IRON?.state?.phase,status:document.querySelector('#ic-net-status')?.textContent})).catch(()=>({closed:true})));
    throw error;
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
