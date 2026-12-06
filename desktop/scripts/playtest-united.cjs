// Real browser controls, fifteen combinations, persistence, offline build and WebRTC.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const out=process.env.SF_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'sf-v5-playtest-'));
fs.mkdirSync(out,{recursive:true});
const url=process.env.SF_TEST_URL||'http://127.0.0.1:8151/';
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[],results={url};let external=0;
  async function page(options={}){
    const p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));
    if(url.startsWith('file:'))await p.route(/^https?:/,r=>{external++;r.abort();});
    await p.goto(url);await p.locator('#ic-solo').waitFor();return p;
  }
  try{
    const p=await page({viewport:{width:1440,height:1000}});
    assert.equal(await p.locator('#ic-classic').count(),0);
    assert.equal(await p.evaluate(()=>typeof Game),'undefined');
    await p.screenshot({path:path.join(out,'menu.png')});
    for(const rule of ['siege','deathmatch','ranked','football','zone']){
      await p.locator('#ic-rule').selectOption(rule);
      for(const theme of ['foundry','desert','frost']){
        await p.locator('#ic-theme').selectOption(theme);await p.locator('#ic-local').click();
        const initial=await p.evaluate(()=>__IRON.state.tanks.map(t=>({x:t.x,y:t.y})));
        await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await p.waitForTimeout(300);
        await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');
        const moved=await p.evaluate(()=>__IRON.state.tanks.map(t=>({x:t.x,y:t.y})));
        assert.ok(moved[0].x>initial[0].x+20&&moved[1].x<initial[1].x-20,rule+' '+theme+' local input');
        if(theme==='foundry'){
          // Accelerate phase boundaries only; firing/drafting use actual key listeners.
          await p.evaluate(()=>{__IRON.sim.nextPhase();});
          await p.keyboard.down('Space');await p.keyboard.down('Enter');await p.waitForTimeout(100);
          assert.ok(await p.evaluate(()=>[0,1].every(team=>__IRON.state.bullets.some(b=>b.team===team))));
          await p.keyboard.up('Space');await p.keyboard.up('Enter');
          await p.evaluate(()=>{__IRON.sim.nextPhase();});await p.locator('#ic-cards').waitFor();
          await p.screenshot({path:path.join(out,rule+'-draft.png')});
          await p.keyboard.press('1');await p.keyboard.press('7');
          assert.ok(await p.evaluate(()=>__IRON.state.tanks[0].chosen&&__IRON.state.tanks[1].chosen));
        }
        await p.evaluate(()=>{__IRON.paused=true;__IRON.sim.setInput(0,{});__IRON.sim.setInput(1,{});__IRON.sim.s.phase='battle';for(let i=0;i<300;i++)__IRON.sim.tick();__IRON.updateHUD();__IRON.render();});
        await p.screenshot({path:path.join(out,rule+'-'+theme+'.png')});
        const y=await p.evaluate(()=>__IRON.state.cores.map(c=>c.y));assert.deepEqual(y,[512,64]);
        if(rule==='zone')assert.equal(await p.locator('#ic-meter0').getAttribute('max'),'45');
        await p.locator('#ic-exit').click();
      }
    }
    results.ruleThemes=15;results.localMovement=15;results.localFireAndDraft=5;
    // Genuine build, support and save/continue through UI.
    await p.locator('#ic-rule').selectOption('siege');await p.locator('#ic-chassis').selectOption('engineer');
    await p.locator('#ic-support').selectOption('emp');await p.locator('#ic-solo').click();
    const parts=await p.evaluate(()=>__IRON.state.parts[0]);await p.keyboard.press('e');
    assert.equal(await p.evaluate(()=>__IRON.state.towers.filter(t=>t.team===0).length),1);
    assert.equal(parts-await p.evaluate(()=>__IRON.state.parts[0]),52);
    await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.energy[0]=60;__IRON.state.tanks[0].actionCd=0;});
    await p.keyboard.press('c');assert.equal(await p.evaluate(()=>__IRON.state.orders[0].type),'emp');
    await p.keyboard.press('p');const saveTick=await p.evaluate(()=>__IRON.state.tick);
    await p.locator('#ic-save-exit').click();await p.reload();await p.locator('#ic-continue').click();
    assert.ok(await p.evaluate(t=>__IRON.state.tick>=t&&__IRON.state.tick<t+30,saveTick));
    assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].chassis),'engineer');
    results.buildSupportSave='real keys, reload and continue passed';
    await p.locator('#ic-exit').click();
    await p.locator('#ic-quality').selectOption('low');await p.locator('#ic-solo').click();
    await p.evaluate(()=>{__IRON.paused=true;const before=JSON.stringify(__IRON.state);for(let i=0;i<30;i++)__IRON.render();if(before!==JSON.stringify(__IRON.state))throw Error('Render mutated state');});
    await p.screenshot({path:path.join(out,'low-detail.png')});await p.locator('#ic-exit').click();
    await p.locator('#ic-quality').selectOption('high');await p.locator('#ic-lang').selectOption('en');
    await p.screenshot({path:path.join(out,'menu-en.png')});results.languages=['zh-CN','en'];
    const mobile=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
    await mobile.screenshot({path:path.join(out,'mobile-menu.png')});
    await mobile.locator('#ic-solo').click();
    const session=await mobile.context().newCDPSession(mobile),button=await mobile.locator('[data-hold="right"]').boundingBox();
    const x=await mobile.evaluate(()=>__IRON.state.tanks[0].x);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+15,y:button.y+15}]});
    await mobile.waitForTimeout(350);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(await mobile.evaluate(x=>__IRON.state.tanks[0].x>x+20,x));
    assert.equal(await mobile.evaluate(()=>__IRON.touch.x),0);
    await mobile.screenshot({path:path.join(out,'mobile-battle.png')});
    assert.equal(await mobile.evaluate(()=>document.querySelector('#ironclash').scrollWidth>innerWidth),false);
    await mobile.setViewportSize({width:844,height:390});await mobile.screenshot({path:path.join(out,'mobile-landscape.png')});
    results.mobileTouch='passed; 390x844 and 844x390';await mobile.close();
    if(!url.startsWith('file:')&&!process.env.SF_SKIP_NET){
      await p.locator('#ic-rule').selectOption('football');await p.locator('#ic-theme').selectOption('desert');
      await p.locator('#ic-online').click();await p.locator('#ic-create').click();
      await p.waitForFunction(()=>__IRON.net?.code,{},{timeout:25000});
      const code=await p.evaluate(()=>__IRON.net.code),guests=[];
      for(let i=0;i<3;i++){
        const g=await page({viewport:{width:1280,height:850}});await g.locator('#ic-chassis').selectOption('scout');
        await g.locator('#ic-online').click();await g.locator('#ic-code').fill(code);await g.locator('#ic-join').click();
        await p.waitForFunction(n=>__IRON.slots.length===n,i+2,{timeout:25000});
        await g.waitForFunction(()=>__IRON.rule==='football'&&__IRON.theme==='desert');
        guests.push(g);
      }
      await p.screenshot({path:path.join(out,'lobby.png')});
      const extra=await page();await extra.locator('#ic-online').click();await extra.locator('#ic-code').fill(code);await extra.locator('#ic-join').click();
      await extra.waitForFunction(()=>document.querySelector('#ic-net-status').textContent.includes('Room full'),{},{timeout:25000});await extra.close();
      // A protocol-v4 client must be rejected before slot assignment.
      const rejected=await guests[0].evaluate(async code=>{
        const peer=new Peer();await new Promise(resolve=>peer.on('open',resolve));
        const c=peer.connect(code,{reliable:true,serialization:'json'});
        return await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>{peer.destroy();reject(Error('v4 reject timeout'));},10000);
          c.on('open',()=>c.send({type:'hello',version:4}));c.on('data',d=>{if(d.type==='reject'){clearTimeout(timer);peer.destroy();resolve(d.reason);}});
        });
      },code);
      assert.equal(rejected,'Version mismatch');
      await p.locator('#ic-launch').click();for(const g of guests)await g.locator('#ic-field').waitFor();
      assert.deepEqual(await p.evaluate(()=>__IRON.state.tanks.map(t=>t.human)),[true,true,true,true]);
      assert.deepEqual(await p.evaluate(()=>__IRON.state.tanks.map(t=>t.chassis)),['engineer','scout','scout','scout']);
      const g=guests[0],before=await g.evaluate(()=>__IRON.state.tanks[1].x);
      await g.keyboard.down('a');await g.waitForTimeout(400);await g.keyboard.up('a');await g.waitForTimeout(200);
      const hx=await p.evaluate(()=>__IRON.state.tanks[1].x),gx=await g.evaluate(()=>__IRON.state.tanks[1].x);
      assert.ok(hx<before-30);assert.ok(Math.abs(hx-gx)<5);
      assert.equal(await g.evaluate(()=>__IRON.net.upstream.peerConnection.connectionState),'connected');
      await g.evaluate(()=>__IRON.net.upstream.send({type:'action',kind:'cycle',slot:0}));
      await p.waitForFunction(()=>__IRON.state.tanks[1].buildType===1);assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].buildType),0);
      await g.evaluate(()=>__IRON.net.upstream.send({type:'state',seq:99999,state:{version:5,cores:[]}}));
      await g.waitForTimeout(100);assert.equal(await p.evaluate(()=>__IRON.state.cores.length),2);
      await guests[2].locator('#ic-exit').click();await p.waitForFunction(()=>!__IRON.state.tanks[3].human);
      await p.locator('#ic-exit').click();for(const guest of guests.slice(0,2))await guest.waitForFunction(()=>__IRON.paused);
      results.network={contexts:4,publicPeerJS:true,WebRTC:'connected',hostRules:'football / desert',remoteLoadout:'scout',
        movement:{before,host:hx,guest:gx},fifthPlayer:'rejected',v4Protocol:rejected,slotSpoof:'ignored',stateSpoof:'ignored',guestLeave:'AI takeover',hostLeave:'notified'};
    }
    assert.deepEqual(errors,[]);assert.equal(external,0);
    results.errors=errors;results.externalRequestsBlocked=external;
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({out,...results},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
