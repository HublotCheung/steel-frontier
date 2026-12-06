// Actual keyboard input, screenshots, and public-signaling WebRTC smoke test.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=path.resolve(__dirname,'../../release/v4-playtest');fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[];
  try{
    const host=await browser.newPage({viewport:{width:1440,height:1000}});
    host.on('pageerror',e=>errors.push(e.message));
    const url=process.env.SF_TEST_URL||'http://127.0.0.1:8150/';
    await host.goto(url);await host.locator('#ic-solo').waitFor();
    await host.screenshot({path:path.join(out,'menu.png')});
    await host.locator('#ic-local').click();
    const initial=await host.evaluate(()=>__IRON.state.tanks.map(p=>({x:p.x,y:p.y})));
    await host.keyboard.down('d');await host.keyboard.down('ArrowLeft');
    await host.waitForTimeout(550);await host.keyboard.up('d');await host.keyboard.up('ArrowLeft');
    const moved=await host.evaluate(()=>__IRON.state.tanks.map(p=>({x:p.x,y:p.y})));
    assert.ok(moved[0].x>initial[0].x+30);assert.ok(moved[1].x<initial[1].x-30);
    // Set the phase only; fire through actual keyboard listeners.
    await host.evaluate(()=>{__IRON.sim.s.phase='battle';__IRON.sim.s.remaining=40;});
    await host.keyboard.down('Space');await host.keyboard.down('Enter');await host.waitForTimeout(180);
    const teams=await host.evaluate(()=>__IRON.state.bullets.map(b=>b.team));
    assert.ok(teams.includes(0)&&teams.includes(1));await host.keyboard.up('Space');await host.keyboard.up('Enter');
    await host.screenshot({path:path.join(out,'battle.png')});
    await host.evaluate(()=>{__IRON.sim.nextPhase();});
    await host.waitForTimeout(200);await host.screenshot({path:path.join(out,'draft.png')});
    await host.keyboard.press('1');await host.keyboard.press('7');await host.waitForTimeout(200);
    assert.ok(await host.evaluate(()=>__IRON.state.tanks[0].chosen&&__IRON.state.tanks[1].chosen));
    await host.locator('#ic-exit').click();await host.locator('#ic-online').click();await host.locator('#ic-create').click();
    await host.waitForFunction(()=>document.querySelector('#ic-room-code')?.textContent.length>8,{},{timeout:25000});
    const code=await host.locator('#ic-room-code').textContent();
    const guest=await browser.newPage({viewport:{width:1280,height:850}});guest.on('pageerror',e=>errors.push(e.message));
    await guest.goto(url);await guest.locator('#ic-online').click();await guest.locator('#ic-code').fill(code);await guest.locator('#ic-join').click();
    await host.waitForFunction(()=>__IRON.slots?.length===2,{},{timeout:25000});
    await host.screenshot({path:path.join(out,'lobby.png')});
    await host.locator('#ic-launch').click();await guest.locator('#ic-field').waitFor();
    await guest.bringToFront();const x=await guest.evaluate(()=>__IRON.state.tanks[1].x);
    await guest.keyboard.down('a');await guest.waitForTimeout(700);await guest.keyboard.up('a');await guest.waitForTimeout(200);
    const hx=await host.evaluate(()=>__IRON.state.tanks[1].x),gx=await guest.evaluate(()=>__IRON.state.tanks[1].x);
    assert.ok(hx<x-40);assert.ok(Math.abs(hx-gx)<5);
    const conn=await guest.evaluate(()=>({open:__IRON.net.upstream.open,type:__IRON.net.upstream.peerConnection.connectionState,slot:__IRON.slot}));
    assert.equal(conn.open,true);assert.equal(conn.type,'connected');assert.equal(conn.slot,1);
    await guest.evaluate(()=>__IRON.net.upstream.send({type:'state',seq:999999,state:{version:4,cores:[]}}));
    await guest.waitForTimeout(150);assert.equal(await host.evaluate(()=>__IRON.state.cores.length),2);
    await guest.locator('#ic-exit').click();await host.waitForFunction(()=>!__IRON.state.tanks[1].human);
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({localInput:'passed',localFiring:'passed',dualDraft:'passed',publicPeerSignaling:'passed',realDataChannel:conn,remoteMovement:{before:x,host:hx,guest:gx},forgedState:'ignored',disconnect:'AI takeover',errors},null,2));
    console.log(fs.readFileSync(path.join(out,'result.json'),'utf8'));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
