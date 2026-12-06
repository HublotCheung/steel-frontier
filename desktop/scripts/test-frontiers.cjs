'use strict';
const assert=require('node:assert/strict');
const World=require('../../src/siege-world');
const {SiegeSim,TOWERS}=require('../../src/siege-sim');
let suites=0;function test(name,fn){fn();suites++;console.log('PASS '+name);}
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
test('700 maps are deterministic, symmetric and keep the central route, spawns and pads clear',()=>{
  for(const theme of Object.keys(World.THEMES))for(let seed=1;seed<=100;seed++){
    const s=new SiegeSim({seed,theme}),world=World.generate(seed,theme);
    assert.deepEqual(world,World.generate(seed,theme));
    for(const b of world.covers)assert.ok(world.covers.some(q=>q.x===960-b.x-b.w&&q.y===576-b.y-b.h&&q.w===b.w&&q.h===b.h));
    for(let y=40;y<540;y+=8)assert.equal(s.blocked(480,y),false,`${theme}/${seed}/480,${y}`);
    for(const p of [...s.s.pads,...s.s.tanks])assert.equal(s.blocked(p.x,p.y,18),false);
    assert.notDeepEqual(world.covers,World.generate(seed+1,theme).covers);
  }
});
test('Random selection reaches all themes and keeps selected theme stable in saves',()=>{
  const themes=new Set();for(let seed=1;seed<=300;seed++){const s=new SiegeSim({seed:seed*2654435761>>>0,theme:'random'});themes.add(s.s.theme);assert.equal(SiegeSim.restore(s.save()).s.theme,s.s.theme);}
  assert.equal(themes.size,7);
});
test('Shells demolish cover, rubble opens paths, barrels chain and damage nearby tanks',()=>{
  const s=new SiegeSim({humans:[0,1,2,3],autoFire:false}),b=s.s.covers.find(b=>b.material==='brick');
  const x=b.x+b.w/2,y=b.y+b.h/2;
  assert.equal(s.blocked(x,y,1),true);s.damageCover(b,120,0);
  assert.equal(s.blocked(x,y,1),false);assert.equal(s.s.terrainRevision,1);
  const barrel={id:'test',material:'barrel',x:470,y:275,w:20,h:20,points:rect(470,275,20,20),hp:32,maxHp:32};s.s.covers=[barrel];
  Object.assign(s.s.tanks[1],{x:520,y:288,inv:0});const hp=s.s.tanks[1].hp;s.damageCover(barrel,40,0);assert.equal(s.s.tanks[1].hp,hp-48);
  assert.equal(barrel.hp,0);assert.equal(SiegeSim.restore(s.save()).s.covers[0].hp,0);
  const wall={id:'shellwall',x:450,y:290,w:64,h:32,points:rect(450,290,64,32),hp:24,maxHp:24};s.s.covers=[wall];s.s.phase='battle';s.s.waveClock=100;
  s.s.bullets=[{id:900,x:480,y:330,vx:0,vy:-430,team:0,owner:0,damage:24,ttl:2,blast:0}];
  for(let i=0;i<4;i++)s.tick();assert.equal(wall.hp,0);
});
test('Terrain changes actual movement; a bridge clears the hazard and slow effects',()=>{
  for(const [type,def] of Object.entries(World.SURFACES)){
    const s=new SiegeSim({humans:[0,1,2,3],autoFire:false}),p=s.s.tanks[0];
    s.s.covers=[];s.s.patches=[{points:rect(200,300,200,100),type}];Object.assign(p,{x:250,y:350,inv:0});
    s.move(p,1,0,.1,100);assert.ok(Math.abs(p.x-250-(['water','lava'].includes(type)?0:10*def.speed))<1e-8);
    s.s.bridges=[{x:250,y:350,w:96,h:96}];
    p.x=250;s.move(p,1,0,.1,100);assert.equal(p.x,260);
  }
});
test('Six towers build, cycle, upgrade; cryo/flame/tesla effects change combat',()=>{
  const s=new SiegeSim({humans:[0,1,2,3],autoFire:false});s.s.parts=[9999,9999];s.s.covers=[];s.s.patches=[];
  for(let i=0;i<TOWERS.length;i++){
    const p=s.s.tanks[0],pad=s.s.pads[i];Object.assign(p,{x:pad.x,y:pad.y,actionCd:0});
    assert.ok(s.action(0,'tower',i).ok);assert.ok(s.action(0,'build').ok);assert.equal(s.s.towers.at(-1).type,i);
    p.actionCd=0;assert.equal(s.action(0,'build').mode,'upgrade');
  }
  assert.equal(s.action(0,'tower',6).ok,false);
  s.s.towers=[];const p=s.s.tanks[1],q=s.s.tanks[3];Object.assign(p,{x:480,y:270,inv:0});Object.assign(q,{x:510,y:270,inv:0});
  for(const status of ['cryo','flame','tesla']){
    p.hp=p.maxHp;q.hp=q.maxHp;s.explode({x:p.x,y:p.y,damage:10,team:0,owner:0,status,blast:0},p);
    if(status==='cryo')assert.equal(p.slow,1.8);
    if(status==='flame'){assert.equal(p.burn,2);assert.equal(p.burnTeam,0);}
    if(status==='tesla')assert.equal(q.hp,q.maxHp-4.5);
  }
  s.s.phase='battle';s.s.waveClock=100;const hp=p.hp;s.tick();assert.ok(p.hp<hp);
  q.x=600;const x=p.x;s.move(p,1,0,.1,100);assert.ok(Math.abs(p.x-x-5.5)<1e-8);
});
test('10 second opening, 5 second intermission, old saves migrate without changing geometry',()=>{
  const s=new SiegeSim({seed:9});assert.equal(s.s.remaining,10);s.nextPhase();assert.equal(s.s.remaining,75);s.nextPhase();assert.equal(s.s.remaining,5);
  const old=s.save();delete old.s.patches;delete old.s.props;delete old.s.terrainRevision;for(const b of old.s.covers){delete b.hp;delete b.maxHp;delete b.material;delete b.id;}
  const restored=SiegeSim.restore(old);assert.deepEqual(restored.s.covers.map(b=>[b.x,b.y,b.w,b.h]),old.s.covers.map(b=>[b.x,b.y,b.w,b.h]));assert.ok(restored.s.covers.every(b=>b.hp===120));
});
console.log(`${suites} frontier suites passed`);
