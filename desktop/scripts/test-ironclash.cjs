// © 2026 Hublot Cheung · deterministic simulation regression contracts.
'use strict';
const assert=require('node:assert/strict');
const {SiegeSim,CARDS,TOWERS}=require('../../src/siege-sim.js');
let checks=0;function test(name,fn){fn();checks++;console.log('PASS '+name);}
test('same seed and inputs produce the same full match',()=>{
  const a=new SiegeSim({seed:147,humans:[]}),b=new SiegeSim({seed:147,humans:[]});
  for(let i=0;i<24000;i++){a.tick();b.tick();}
  assert.deepEqual(a.s,b.s);assert.equal(a.s.phase,'over');
  assert.ok(a.s.damage[0]>0&&a.s.damage[1]>0);assert.ok(a.s.kills[0]+a.s.kills[1]>0);
});
test('three lanes stay traversable in both directions',()=>{
  const s=new SiegeSim();
  for(const y of [128,288,448])for(let x=48;x<913;x+=8)assert.equal(s.blocked(x,y),false);
});
test('input values are finite and bounded',()=>{
  const s=new SiegeSim();s.setInput(0,{x:Infinity,y:99,fire:'yes'});assert.deepEqual(s.inputs[0],{x:0,y:1,fire:false});
  assert.equal(s.setInput(10,{}),false);assert.equal(s.setInput(0,null),false);
});
test('all tower types consume parts, upgrade, repair and enforce caps',()=>{
  for(let type=0;type<3;type++){
    const s=new SiegeSim(),p=s.s.tanks[0];p.x=192;p.y=88;p.buildType=type;s.s.parts[0]=1000;
    assert.equal(s.action(0,'build').cost,TOWERS[type].cost);const t=s.s.towers[0];assert.equal(t.type,type);
    p.actionCd=0;assert.equal(s.action(0,'build').mode,'upgrade');assert.equal(t.level,2);
    t.hp=20;p.actionCd=0;assert.equal(s.action(0,'build').mode,'repair');assert.equal(t.hp,t.maxHp);
    p.actionCd=0;s.action(0,'build');p.actionCd=0;assert.equal(s.action(0,'build').reason,'max');
    p.x=800;assert.equal(s.action(0,'build').reason,'pad');
  }
});
test('no free build, no friendly fire, enemy player damage and respawn',()=>{
  const s=new SiegeSim(),p=s.s.tanks[0],enemy=s.s.tanks[1];p.x=192;p.y=88;s.s.parts[0]=0;
  assert.equal(s.action(0,'build').reason,'parts');
  p.inv=0;s.hurt(p,100,0);assert.equal(p.hp,140);
  enemy.inv=0;s.hurt(enemy,200,0,0);assert.equal(enemy.hp,0);assert.equal(enemy.dead,5);
  for(let i=0;i<310;i++)s.tick();assert.ok(enemy.hp>0);
});
test('shells hit enemies and stop at cover',()=>{
  const s=new SiegeSim({humans:[0,1,2,3]}),a=s.s.tanks[0],b=s.s.tanks[1];s.s.phase='battle';s.s.waveClock=100;
  a.x=300;a.y=288;a.dir=0;b.x=400;b.y=288;b.inv=0;s.shoot(a);
  for(let i=0;i<18;i++)s.tick();assert.equal(b.hp,116);
  a.x=300;a.y=208;b.x=440;b.y=208;b.hp=140;s.shoot(a);
  for(let i=0;i<30;i++)s.tick();assert.equal(b.hp,140);
});
test('core destruction, six-round comparison and draw',()=>{
  const s=new SiegeSim();s.s.cores[1].hp=0;s.tick();assert.equal(s.s.winner,0);
  const b=new SiegeSim();b.s.round=6;b.s.phase='battle';b.s.remaining=0;b.tick();assert.equal(b.s.winner,-1);
});
test('draft is unique, validated and reset each match',()=>{
  const s=new SiegeSim();s.s.phase='battle';s.nextPhase();const p=s.s.tanks[0];
  assert.equal(new Set(p.choices).size,3);assert.equal(s.action(0,'choose',-1).ok,false);
  const card=p.choices[0];assert.equal(s.action(0,'choose',0).ok,true);assert.equal(p.mods[card],1);
  assert.equal(s.action(0,'choose',1).ok,false);assert.deepEqual(new SiegeSim().s.tanks[0].mods,{});
});
test('each of twelve cards changes its gameplay contract',()=>{
  for(const [key] of CARDS){
    const s=new SiegeSim({humans:[0,1,2,3]}),p=s.s.tanks[0],enemy=s.s.tanks[1];
    p.chosen=false;p.choices=[key];const initial=s.s.parts[0];assert.equal(s.action(0,'choose',0).ok,true);
    if(key==='bore'){s.shoot(p);assert.equal(s.s.bullets[0].damage,30);}
    if(key==='loader'){s.shoot(p);assert.ok(p.cd<.48);}
    if(key==='leech'){p.hp=70;enemy.inv=0;s.hurt(enemy,20,0,0);assert.equal(p.hp,72.4);}
    if(key==='blast'){s.shoot(p);assert.equal(s.s.bullets[0].blast,28);}
    if(key==='plate'){assert.equal(p.maxHp,185);assert.equal(p.hp,185);}
    if(key==='regen'){p.hp=70;s.tick();assert.ok(p.hp>70);}
    if(key==='engine'){s.setInput(0,{x:1});const x=p.x;s.tick();assert.ok(p.x-x>132/60);}
    if(key==='dash'){s.action(0,'dash');assert.equal(p.dashCd,3.5);}
    if(key==='income')assert.equal(s.s.parts[0],initial+90);
    if(key==='discount'){p.x=192;p.y=88;assert.equal(s.action(0,'build').cost,52);}
    if(key==='turret'){s.shoot({team:0,type:0,x:0,y:0,dir:0,level:1},enemy,true);assert.equal(s.s.bullets[0].damage,12);}
    if(key==='medic'){
      s.s.phase='battle';s.s.waveClock=100;p.hp=50;s.s.towers.push({id:50,team:0,type:2,x:p.x,y:p.y,hp:100,maxHp:100,cd:0,level:1});
      s.tick();assert.equal(p.hp,50+9*1.35);
    }
  }
});
console.log(JSON.stringify({checks,cards:CARDS.length,towerTypes:TOWERS.length}));
