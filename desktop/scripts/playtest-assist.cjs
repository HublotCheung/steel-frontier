// Browser integration: actual input handlers + controlled combat fixtures.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const url=process.env.SF_TEST_URL||'http://127.0.0.1:8152/';
const out=process.env.SF_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'sf-assist-'));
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
  // Position two opponents in the clear middle lane; bots cannot disturb the fixture.
  async function arena(p){
    await p.evaluate(()=>{
      const s=__IRON.state;s.phase='battle';s.remaining=60;s.waveClock=100;s.bullets=[];s.raiders=[];s.towers=[];
      for(const t of s.tanks){t.inv=0;t.cd=0;t.hp=t.maxHp=2000;}
      Object.assign(s.tanks[0],{x:480,y:400,dir:0});
      Object.assign(s.tanks[1],{x:480,y:230,dir:0});
      for(const id of [2,3])Object.assign(s.tanks[id],{hp:0,dead:100});
      __IRON.paused=false;
    });
  }
  try{
    const p=await page({viewport:{width:1440,height:1000}});
    assert.equal(await p.locator('#ic-auto-setting').inputValue(),'on');
    await p.screenshot({path:path.join(out,'menu.png'),fullPage:true});
    await p.locator('#ic-local').click();
    await p.keyboard.press('v');await p.keyboard.press('Backslash');
    await p.waitForFunction(()=>__IRON.state.tanks.slice(0,2).every(t=>!t.autoFire));
    await p.locator('#ic-auto').click();
    await p.waitForFunction(()=>__IRON.state.tanks[0].autoFire&&!__IRON.state.tanks[1].autoFire);
    await arena(p);
    await p.waitForFunction(()=>__IRON.state.tanks[1].hp<2000);
    results.automaticDamage=await p.evaluate(()=>2000-__IRON.state.tanks[1].hp);
    await p.keyboard.down('d');await p.waitForFunction(()=>__IRON.state.tanks[0].x>500);await p.keyboard.up('d');
    assert.ok(await p.evaluate(()=>__IRON.state.tanks[0].dir===0&&__IRON.state.tanks[0].aimDir<-1));
    await p.keyboard.down('Space');
    await p.waitForFunction(()=>__IRON.state.bullets.some(b=>b.owner===0&&b.vx>400&&Math.abs(b.vy)<1));
    await p.keyboard.up('Space');results.manualOverride=true;
    await p.screenshot({path:path.join(out,'auto-battle.png')});
    await p.keyboard.press('p');const tick=await p.evaluate(()=>__IRON.state.tick);
    await p.keyboard.press('v');assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].autoFire),true);
    await p.screenshot({path:path.join(out,'paused.png')});
    assert.equal(await p.evaluate(()=>__IRON.state.tick),tick);
    await p.locator('#ic-save-exit').click();await p.reload();await p.locator('#ic-continue').click();
    assert.deepEqual(await p.evaluate(()=>__IRON.state.tanks.slice(0,2).map(t=>t.autoFire)),[true,false]);
    await p.locator('#ic-exit').click();await p.locator('#ic-auto-setting').selectOption('off');
    await p.reload();assert.equal(await p.locator('#ic-auto-setting').inputValue(),'off');
    await p.locator('#ic-solo').click();assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].autoFire),false);
    await p.locator('#ic-exit').click();results.localControlsPersistencePause='passed';
    const mobile=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
    await mobile.locator('#ic-local').tap();await mobile.locator('#ic-auto-p2').tap();
    await mobile.waitForFunction(()=>__IRON.state.tanks[0].autoFire&&!__IRON.state.tanks[1].autoFire);
    await mobile.locator('#ic-auto').tap();
    await mobile.waitForFunction(()=>!__IRON.state.tanks[0].autoFire);
    for(const [name,width,height] of [['portrait',390,844],['landscape',844,390]]){
      await mobile.setViewportSize({width,height});
      if(name==='landscape')await mobile.waitForFunction(()=>document.querySelector('#ic-touch').getBoundingClientRect().bottom<=document.querySelector('.ic-footer').getBoundingClientRect().top+1);
      await mobile.screenshot({path:path.join(out,'mobile-'+name+'.png')});
      assert.equal(await mobile.evaluate(()=>document.querySelector('#ironclash').scrollWidth>innerWidth),false);
    }
    results.mobileIndependentToggles=true;await mobile.close();
    if(!url.startsWith('file:')&&!process.env.SF_SKIP_NET){
      // Host off, guest default on: independent lobby preferences survive slot assignment.
      await p.locator('#ic-online').click();await p.locator('#ic-create').click();
      await p.waitForFunction(()=>__IRON.net?.code,{},{timeout:25000});
      const code=await p.evaluate(()=>__IRON.net.code),g=await page();
      await g.locator('#ic-online').click();await g.locator('#ic-code').fill(code);await g.locator('#ic-join').click();
      await p.waitForFunction(()=>__IRON.slots.length===2,{},{timeout:25000});
      const rejected=await g.evaluate(async code=>{
        const peer=new Peer();await new Promise(resolve=>peer.on('open',resolve));
        const c=peer.connect(code,{reliable:true,serialization:'json'});
        return new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>{peer.destroy();reject(Error('v5 reject timeout'));},10000);
          c.on('open',()=>c.send({type:'hello',version:5}));
          c.on('data',d=>{if(d.type==='reject'){clearTimeout(timer);peer.destroy();resolve(d.reason);}});
        });
      },code);
      assert.equal(rejected,'Version mismatch');results.oldProtocolRejected=true;
      await p.locator('#ic-launch').click();await g.locator('#ic-field').waitFor();
      assert.deepEqual(await p.evaluate(()=>__IRON.state.tanks.slice(0,2).map(t=>t.autoFire)),[false,true]);
      await arena(p);
      await p.waitForFunction(()=>__IRON.state.tanks[0].hp<2000);
      await g.waitForFunction(()=>__IRON.state.tanks[0].hp<2000);
      results.networkDamage=await p.evaluate(()=>2000-__IRON.state.tanks[0].hp);
      await g.keyboard.press('v');await p.waitForFunction(()=>!__IRON.state.tanks[1].autoFire);
      assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].autoFire),false);
      await g.waitForFunction(()=>document.querySelector('#ic-auto').getAttribute('aria-pressed')==='false');
      await g.evaluate(()=>__IRON.net.upstream.send({type:'action',kind:'autofire',slot:0}));
      await p.waitForFunction(()=>__IRON.state.tanks[1].autoFire);
      assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].autoFire),false);
      results.autoSlotSpoofIgnored=true;
      assert.equal(await g.evaluate(()=>__IRON.net.upstream.peerConnection.connectionState),'connected');
      await g.screenshot({path:path.join(out,'network-guest.png')});
      results.network='public PeerJS + real WebRTC; independent loadouts, remote auto damage and toggle';
      await g.close();
    }
    assert.deepEqual(errors,[]);assert.equal(external,0);
    results.errors=errors;results.externalRequests=external;
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(results,null,2));
    console.log(JSON.stringify({out,...results},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
