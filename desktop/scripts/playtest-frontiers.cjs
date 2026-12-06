// Actual browser controls, v6 terrain replication, responsive art and offline runtime.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=process.env.SF_TEST_OUT||'/private/tmp/sf-v6-playtest',url=process.env.SF_TEST_URL||'http://127.0.0.1:8153/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[],results={url};let external=0;
  async function page(options={}){
    const p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));
    if(url.startsWith('file:'))await p.route(/^https?:/,r=>{external++;r.abort();});
    await p.goto(url);await p.locator('#ic-solo').waitFor();return p;
  }
  const pick=(p,group,value)=>p.locator(`[data-pick="${group}"][data-value="${value}"]`).click();
  try{
    const p=await page({viewport:{width:1440,height:1050}});
    await p.setViewportSize({width:1440,height:1400});
    await p.screenshot({path:path.join(out,'menu.png'),fullPage:true});
    await p.setViewportSize({width:1440,height:1050});
    assert.equal(await p.locator('#ic-rule,#ic-chassis,#ic-support').count(),0);
    assert.ok(await p.evaluate(()=>document.querySelector('.ic-deployment').getBoundingClientRect().top>document.querySelector('#ic-quality').getBoundingClientRect().bottom));
    await pick(p,'chassis','engineer');await pick(p,'support','emp');
    const seeds=new Set();
    for(const theme of ['foundry','desert','frost','jurassic','arcade','cyber','dwarf']){
      await pick(p,'theme',theme);
      for(const rule of ['siege','deathmatch','ranked','football','zone']){
        await pick(p,'rule',rule);await p.locator('#ic-local').click();
        assert.equal(await p.evaluate(()=>__IRON.state.theme),theme);
        assert.equal(await p.evaluate(()=>__IRON.state.rule),rule);
        seeds.add(await p.evaluate(()=>__IRON.state.seed));
        await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await p.waitForTimeout(220);await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');
        assert.ok(await p.evaluate(()=>__IRON.state.tanks[0].x>495&&__IRON.state.tanks[1].x<465));
        if(rule==='siege'){
          await p.evaluate(()=>{__IRON.paused=true;__IRON.state.tanks.forEach(t=>t.inv=0);__IRON.updateHUD();});
          await p.screenshot({path:path.join(out,theme+'.png')});
        }
        await p.locator('#ic-exit').click();
      }
    }
    assert.equal(seeds.size,35);results.combinations=35;results.uniqueSeeds=seeds.size;
    await pick(p,'theme','cyber');await pick(p,'rule','siege');await p.locator('#ic-solo').click();
    await p.locator('[data-tower="3"]').click();await p.keyboard.press('e');
    assert.equal(await p.evaluate(()=>__IRON.state.towers[0].type),3);
    await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.energy[0]=60;__IRON.state.tanks[0].actionCd=0;});
    await p.keyboard.press('c');assert.equal(await p.evaluate(()=>__IRON.state.orders[0].type),'emp');
    await p.evaluate(()=>{const b=__IRON.state.covers[0];__IRON.sim.damageCover(b,999,0);});
    await p.keyboard.press('p');await p.locator('#ic-save-exit').click();await p.reload();await p.locator('#ic-continue').click();
    assert.equal(await p.evaluate(()=>__IRON.state.covers[0].hp),0);
    await p.evaluate(()=>{__IRON.paused=false;__IRON.state.phase='battle';__IRON.sim.nextPhase();});
    await p.locator('#ic-cards').waitFor();await p.keyboard.press('1');
    await p.waitForFunction(()=>__IRON.state.tanks[0].chosen);results.saveDraftTowerSupport='passed';
    await p.locator('#ic-exit').click();
    for(const quality of ['low','high']){
      await p.locator('#ic-quality').selectOption(quality);await p.locator('#ic-solo').click();
      await p.evaluate(()=>{__IRON.paused=true;__IRON.fpsSince=performance.now();__IRON.fpsFrames=0;});
      await p.waitForTimeout(2200);
      results[quality+'Fps']=await p.evaluate(()=>__IRON.fps);
      assert.ok(results[quality+'Fps']>(quality==='low'?24:45)&&results[quality+'Fps']<=(quality==='low'?32:65),quality+' measured FPS '+results[quality+'Fps']);
      await p.screenshot({path:path.join(out,quality+'-detail.png')});
      const pure=await p.evaluate(()=>{const before=JSON.stringify(__IRON.state);__IRON.renderer.render(__IRON.state);return before===JSON.stringify(__IRON.state);});assert.ok(pure);
      await p.locator('#ic-exit').click();
    }
    // Exercise the actual fallback dialog, including content and dismissal.
    await p.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});});
    await p.locator('[data-share="source"]').click();await p.locator('.ic-share-dialog').waitFor();
    assert.ok((await p.locator('.ic-share-dialog textarea').inputValue()).includes('github.com/HublotCheung/steel-frontier'));
    await p.locator('.ic-share-dialog button').click();results.sharing='source fallback verified';
    await p.locator('#ic-lang').selectOption('en');await p.setViewportSize({width:1440,height:1400});await p.screenshot({path:path.join(out,'menu-en.png'),fullPage:true});await p.setViewportSize({width:1440,height:1050});
    const m=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
    await m.screenshot({path:path.join(out,'mobile-menu.png'),fullPage:true});
    await m.locator('#ic-local').tap();await m.locator('#ic-auto-p2').tap();
    await m.waitForFunction(()=>!__IRON.state.tanks[1].autoFire&&__IRON.state.tanks[0].autoFire);
    const cdp=await m.context().newCDPSession(m),button=await m.locator('[data-hold="right"]').boundingBox(),x=await m.evaluate(()=>__IRON.state.tanks[0].x);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+15,y:button.y+15}]});
    await m.waitForTimeout(300);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(await m.evaluate(x=>__IRON.state.tanks[0].x>x+20,x));
    for(const [name,width,height] of [['portrait',390,844],['landscape',844,390]]){
      await m.setViewportSize({width,height});await m.waitForTimeout(150);
      await m.screenshot({path:path.join(out,'mobile-'+name+'.png')});
      assert.equal(await m.evaluate(()=>document.querySelector('#ironclash').scrollWidth>innerWidth),false);
      if(name==='landscape')assert.ok(await m.evaluate(()=>document.querySelector('.ic-fire').getBoundingClientRect().right<=document.querySelector('.ic-intel').getBoundingClientRect().left));
    }
    await m.close();results.mobile='portrait / landscape, touch movement, P2 auto toggle';
    if(!url.startsWith('file:')&&!process.env.SF_SKIP_NET){
      await pick(p,'theme','random');await p.locator('#ic-online').click();await p.locator('#ic-create').click();
      await p.waitForFunction(()=>__IRON.net?.code,{},{timeout:25000});const code=await p.evaluate(()=>__IRON.net.code),guests=[];
      for(let i=0;i<3;i++){
        const g=await page();await pick(g,'chassis','scout');await g.locator('#ic-online').click();await g.locator('#ic-code').fill(code);await g.locator('#ic-join').click();
        await p.waitForFunction(n=>__IRON.slots.length===n,i+2,{timeout:25000});guests.push(g);
      }
      await p.screenshot({path:path.join(out,'lobby.png')});
      const extra=await page();await extra.locator('#ic-online').click();await extra.locator('#ic-code').fill(code);await extra.locator('#ic-join').click();
      await extra.waitForFunction(()=>document.querySelector('#ic-net-status').textContent.includes('Room full'),{},{timeout:25000});await extra.close();
      const rejected=await guests[0].evaluate(async code=>{
        const peer=new Peer();await new Promise(r=>peer.on('open',r));const c=peer.connect(code,{reliable:true,serialization:'json'});
        return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{peer.destroy();reject(Error('Protocol test timeout'));},10000);
          c.on('open',()=>c.send({type:'hello',version:6}));c.on('data',d=>{if(d.type==='reject'){clearTimeout(timeout);peer.destroy();resolve(d.reason);}});
        });
      },code);assert.equal(rejected,'Version mismatch');
      await p.locator('#ic-launch').click();for(const g of guests)await g.locator('#ic-field').waitFor();
      const world=await p.evaluate(()=>({seed:__IRON.state.seed,theme:__IRON.state.theme,covers:__IRON.state.covers,patches:__IRON.state.patches}));
      for(const g of guests){
        assert.deepEqual(await g.evaluate(()=>({seed:__IRON.state.seed,theme:__IRON.state.theme,covers:__IRON.state.covers,patches:__IRON.state.patches})),world);
        assert.equal(await g.evaluate(()=>__IRON.net.upstream.peerConnection.connectionState),'connected');
      }
      assert.deepEqual(await p.evaluate(()=>__IRON.state.tanks.map(t=>t.human)),[true,true,true,true]);
      const g=guests[0],before=await g.evaluate(()=>__IRON.state.tanks[1].x);
      await g.keyboard.down('a');await g.waitForTimeout(400);await g.keyboard.up('a');
      await p.waitForFunction(x=>__IRON.state.tanks[1].x<x-25,before);
      await g.locator('[data-tower="5"]').click();await p.waitForFunction(()=>__IRON.state.tanks[1].buildType===5);
      assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].buildType),0);
      await p.evaluate(()=>__IRON.sim.damageCover(__IRON.state.covers[0],999,0));
      for(const g of guests)await g.waitForFunction(()=>__IRON.state.covers[0].hp===0&&__IRON.state.terrainRevision>0);
      await g.evaluate(()=>__IRON.net.upstream.send({type:'action',kind:'tower',value:4,slot:0}));
      await p.waitForFunction(()=>__IRON.state.tanks[1].buildType===4);assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].buildType),0);
      await guests[2].locator('#ic-exit').click();await p.waitForFunction(()=>!__IRON.state.tanks[3].human);
      await g.screenshot({path:path.join(out,'network-guest.png')});
      await p.locator('#ic-exit').click();for(const g of guests.slice(0,2))await g.waitForFunction(()=>__IRON.paused);
      results.network={players:4,terrain:'identical random world',destruction:'replicated to all guests',towerSelection:'remote and slot spoof guarded',oldProtocol:'rejected',fifthPlayer:'rejected',disconnect:'AI takeover / host notification'};
    }
    assert.deepEqual(errors,[]);assert.equal(external,0);results.errors=errors;results.externalRequests=external;
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({out,...results},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
