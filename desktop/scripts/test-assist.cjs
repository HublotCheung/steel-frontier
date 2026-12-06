// Regression contracts for human auto-attack and approachable bots.
'use strict';
const assert=require('node:assert/strict');
const {SiegeSim,COMBAT,RULES}=require('../../src/siege-sim');
let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name);}
function arena(rule='deathmatch'){
  const sim=new SiegeSim({seed:51,rule,humans:[0,1,2,3]});
  sim.s.phase='battle';sim.s.waveClock=100;sim.s.covers=[];
  for(const p of sim.s.tanks){p.autoFire=false;p.inv=0;p.cd=0;}
  Object.assign(sim.s.tanks[0],{x:480,y:400,dir:0,autoFire:true});
  Object.assign(sim.s.tanks[1],{x:480,y:230});
  Object.assign(sim.s.tanks[2],{x:50,y:50});Object.assign(sim.s.tanks[3],{x:900,y:50});
  return sim;
}
test('Auto-attack defaults on for every human side and all five rules',()=>{
  for(const rule of Object.keys(RULES)){
    const a=arena(rule);a.tick();
    assert.equal(a.s.tanks[0].autoTarget,1);assert.ok(a.s.bullets.some(b=>b.owner===0&&b.vy<0));
    const fresh=new SiegeSim({rule,humans:[0,1,2,3]});assert.ok(fresh.s.tanks.every(p=>p.autoFire));
  }
});
test('Turret aims independently while hull keeps driving direction',()=>{
  const a=arena(),p=a.s.tanks[0];a.setInput(0,{x:1});a.tick();
  assert.ok(p.x>480);assert.equal(p.dir,0);assert.ok(p.aimDir<-1);
  assert.ok(a.s.bullets.find(b=>b.owner===0).vy<0);
});
test('Manual fire overrides aim; off mode still permits manual fire',()=>{
  const a=arena();a.setInput(0,{fire:true});a.tick();let b=a.s.bullets.find(b=>b.owner===0);
  assert.ok(b.vx>400);assert.equal(b.vy,0);assert.equal(a.s.tanks[0].autoTarget,null);
  const c=arena();assert.equal(c.action(0,'autofire').autoFire,false);c.tick();assert.equal(c.s.bullets.length,0);
  c.setInput(0,{fire:true});c.tick();assert.ok(c.s.bullets.some(b=>b.owner===0));
});
test('Auto aim respects range, cover, spawn protection, death and stun',()=>{
  for(const condition of ['range','cover','inv','dead','stun','build','over']){
    const a=arena(),p=a.s.tanks[0],target=a.s.tanks[1];
    if(condition==='range')target.y=90;
    if(condition==='cover')a.s.covers=[{x:450,y:290,w:64,h:32,hp:120,maxHp:120}];
    if(condition==='inv')target.inv=1;
    if(condition==='dead'){p.hp=0;p.dead=5;}
    if(condition==='stun')p.stun=1;
    if(['build','over'].includes(condition))a.s.phase=condition;
    a.tick();assert.equal(a.s.bullets.filter(b=>b.owner===0).length,0,condition);
  }
});
test('Automatic targeting excludes allies, cores, towers, raiders and football',()=>{
  const a=arena('football');a.s.tanks[1].hp=0;a.s.tanks[1].dead=5;
  a.s.tanks[2].x=480;a.s.tanks[2].y=300;
  a.s.towers.push({id:10,team:1,x:480,y:340,type:2,hp:100,maxHp:100,cd:100,stun:0});
  a.s.raiders.push({id:11,team:-1,targetTeam:0,x:480,y:360,hp:100,maxHp:100,cd:100,stun:0});
  a.tick();assert.equal(a.s.tanks[0].autoTarget,null);assert.equal(a.s.bullets.filter(b=>b.owner===0).length,0);
});
test('Bot reaction delay, lower damage/reload and seeded angular error',()=>{
  const a=arena(),p=a.s.tanks[1],target=a.s.tanks[0];p.human=false;
  for(let i=0;i<30;i++)a.botFire(p,target,1/60);assert.equal(a.s.bullets.length,0);
  for(let i=0;i<11;i++)a.botFire(p,target,1/60);
  const shot=a.s.bullets[0];assert.equal(shot.damage,18);assert.equal(p.cd,.9);
  assert.ok(Math.abs(Math.atan2(shot.vy,shot.vx)-Math.PI/2)<=COMBAT.botSpread);
  assert.notEqual(shot.vx,0);
  a.botFire(p,null,1/60);p.cd=0;a.botFire(p,target,1/60);assert.equal(a.s.bullets.length,1,'reacquisition needs reaction');
});
test('AI teammates reserve parts and never spend human support energy',()=>{
  const a=new SiegeSim({humans:[0]}),p=a.s.tanks[2];p.x=240;p.y=400;p.buildType=1;
  assert.equal(a.action(2,'build').reason,'reserved');assert.equal(a.s.parts[0],180);
  a.s.parts[0]=300;assert.ok(a.action(2,'build').ok);assert.ok(a.s.parts[0]>=90);
  a.s.phase='battle';a.s.energy[0]=100;p.botSupportCd=0;a.random=()=>0;
  Object.assign(a.s.tanks[1],{x:p.x+60,y:p.y,inv:0});
  for(let i=0;i<300;i++)a.ai(p,1/60);assert.equal(a.s.energy[0],100);assert.equal(a.s.orders.length,0);
});
test('Slower neutral wave cadence and both AI teams use the same settings',()=>{
  const a=new SiegeSim({humans:[]});a.nextPhase();assert.equal(a.s.waveClock,6);
  a.s.waveClock=0;a.tick();assert.equal(a.s.raiders.length,4);assert.equal(a.s.waveClock,12);
  const shots=[];for(const p of a.s.tanks){a.shoot(p);shots.push(a.s.bullets.at(-1).damage);}
  assert.deepEqual(shots,[18,18,18,18]);
});
test('Old v5 saves default to auto on; current preferences and RNG survive restore',()=>{
  const a=arena();const old=a.save();
  for(const p of old.s.tanks)for(const k of ['autoFire','autoTarget','aimDir','botTarget','botReaction','botBuildCd','botSupportCd'])delete p[k];
  const migrated=SiegeSim.restore(old);assert.ok(migrated.s.tanks.every(p=>p.autoFire&&Number.isFinite(p.aimDir)));
  a.action(0,'autofire');a.s.tanks[1].human=false;
  for(let i=0;i<80;i++)a.tick();const b=SiegeSim.restore(a.save());
  assert.equal(b.s.tanks[0].autoFire,false);
  for(let i=0;i<600;i++){a.tick();b.tick();}assert.deepEqual(a.save(),b.save());
});
console.log(`${count} assist suites passed`);
