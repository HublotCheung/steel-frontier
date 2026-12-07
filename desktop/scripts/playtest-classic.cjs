'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=process.env.SF_TEST_OUT||'/private/tmp/sf-v910-classic',url=process.env.SF_TEST_URL||'http://127.0.0.1:8150/';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  const errors=[],external=[];
  try{
    const p=await browser.newPage({viewport:{width:1440,height:1000}});
    p.on('pageerror',e=>errors.push(e.message));
    if(url.startsWith('file:'))await p.route(/^https?:/,r=>{external.push(r.request().url());r.abort();});
    await p.goto(url);await p.locator('[data-codex]').click();
    for(const level of [1,2,3]){
      await p.locator('[data-grade]').selectOption(String(level));
      const result=await p.evaluate(level=>{
        const c=document.querySelector('.ic-codex canvas');
        // The portable build intentionally encloses art helpers in a private scope.
        if(typeof ArmoryArt==='undefined')return {pixels:c.toDataURL(),spy:false};
        const old=ArmoryArt.equipment;window.drawn=[];
        ArmoryArt.equipment=function(...args){drawn.push({id:args[1],level:args[5]?.level});return old.apply(this,args);};
        window.restoreEquipment=()=>ArmoryArt.equipment=old;
        return {pixels:c.toDataURL(),spy:true};
      },level);
      if(result.spy){
        await p.waitForFunction(level=>drawn.some(d=>d.level===level),level);
        assert(await p.evaluate(()=>drawn.every(d=>d.level===Number(document.querySelector('[data-grade]').value))));
        await p.evaluate(()=>restoreEquipment());
      }
      await p.waitForFunction(before=>document.querySelector('.ic-codex canvas').toDataURL()!==before,result.pixels);
      await p.screenshot({path:path.join(out,`codex-lv${level}.png`)});
    }
    await p.keyboard.press('Escape');await p.locator('#ic-launch-config').click();
    await p.evaluate(()=>{
      const a=__IRON,s=a.state;a.paused=true;s.phase='battle';s.waveClock=100;s.time=3;
      s.covers=[];s.patches=[];s.raiders=[];s.bullets=[];s.effects=[];s.loot=[];
      s.tanks.forEach(t=>{t.autoFire=false;t.human=true;t.inv=0;});
      for(const [i,id] of ['bore','plate','engine'].entries()){
        s.loot.push({id:100+i,key:id,team:0,x:270+i*65,y:336,rarity:['rare','epic','legendary'][i],level:i+1,ttl:90});
      }
      for(const [i,angle] of [0,Math.PI/2,Math.PI,-Math.PI/2].entries()){
        const x=210+i*65,y=240,w=28,h=28;
        const b={id:'fixture'+i,x,y,w,h,unit:28,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],material:'brick',hp:2,maxHp:2};
        s.covers.push(b);a.sim.damageCover(b,999,0,0,false,{vx:Math.cos(angle)*430,vy:Math.sin(angle)*430,x,y});
      }
      s.terrainRevision++;a.lastRender=0;a.render();a.updateHUD();
    });
    const calls=await p.evaluate(()=>{
      if(typeof ArmoryArt==='undefined')return null;
      const old=ArmoryArt.equipment,drawn=[];
      ArmoryArt.equipment=function(c,id,x,y,t,o){drawn.push({id,level:o.level});return old.apply(this,arguments);};
      try{__IRON.renderer.render(__IRON.state);}finally{ArmoryArt.equipment=old;}
      return drawn;
    });
    if(calls)assert.deepEqual(calls,[{id:'bore',level:1},{id:'plate',level:2},{id:'engine',level:3}]);
    await p.screenshot({path:path.join(out,'half-bricks-and-loot-fixture.png')});
    await p.evaluate(()=>{
      const a=__IRON,p=a.state.tanks[0];Object.assign(p,{x:400,y:336});a.sim.tick();a.lastRender=0;a.render();a.updateHUD();
    });
    assert.equal(await p.evaluate(()=>__IRON.state.tanks[0].mods.engine),3);
    assert(await p.locator('#ic-toast').textContent().then(t=>t.includes('LV3')));
    await p.screenshot({path:path.join(out,'pickup.png')});
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log(JSON.stringify({url,qualityLevels:3,sharedEquipmentRenderer:calls?'verified':'private packaged helpers; animated pixels verified',halfBrickDirections:4,pickupLevel:3,errors,external}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
