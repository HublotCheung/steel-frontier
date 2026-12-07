// Deterministic contracts for Mech Frontier; run with node.
'use strict';
const assert=require('node:assert/strict');
const {SiegeSim,CARDS,GEAR}=require('../../src/siege-sim.js');
const World=require('../../src/siege-world.js');
let checks=0;
const test=(name,fn)=>{fn();checks++;console.log('PASS '+name);};
const arena=(chassis='assault')=>{
  const sim=new SiegeSim({seed:72,chassis,humans:[0,1,2,3]});sim.s.phase='battle';sim.s.waveClock=100;
  sim.s.tanks.forEach(p=>{p.inv=0;p.autoFire=false;});return sim;
};
test('seven biomes: paired formations preserve fixed forts and ground routes',()=>{
  for(const theme of Object.keys(World.THEMES))for(let seed=1;seed<=30;seed++){
    const a=World.generate(seed,theme),b=World.generate(seed,theme);
    assert.deepEqual(a,b);assert.notDeepEqual(a,World.generate(seed+1,theme));
    assert(a.patches.every(p=>p.points.length===4&&p.unit===World.TILE&&!('w' in p)));
    assert(a.covers.every(c=>c.points?.length===4&&c.unit===World.TILE));
    assert(a.covers.length>=30&&a.patches.length>=35&&a.covers.some(b=>b.permanent)&&a.covers.some(b=>b.armored));
    const cells=[...a.patches,...a.covers].map(b=>b.points[0].join(','));
    assert.equal(new Set(cells).size,cells.length);
    assert.equal(a.bridges.length,0);assert(!a.patches.some(p=>p.river));
    const sim=new SiegeSim({seed,theme});
    for(const p of sim.s.tanks)assert(!sim.blocked(p.x,p.y,p.r),'spawn must be usable');
    for(const p of sim.s.towers)assert(!sim.blocked(p.x,p.y,18),`${theme}/${seed} usable fort`);
    // Both starting flanks must be able to reach the objective without traversal.
    const p=sim.s.tanks[0];sim.navigate(p,sim.s.tanks[1],0,0);
    assert(p.path.length&&World.visible(sim.s,p,sim.s.tanks[1]),`${theme}/${seed} route`);
    for(const q of sim.s.tanks.slice(2)){
      sim.navigate(q,sim.s.relay,0,0);
      assert(q.path.length&&Math.hypot(q.path.at(-1).x-World.W/2,q.path.at(-1).y-World.H/2)<30,`${theme}/${seed} flank`);
    }
  }
});
test('water and lava block ground movement while projectiles cross',()=>{
  for(const theme of ['frost','dwarf']){
    const sim=arena();Object.assign(sim.s,World.generate(99,theme));sim.s.covers=[];
    const b=sim.s.patches.find(b=>['water','lava'].includes(b.type)),x=b.points.reduce((n,a)=>n+a[0],0)/b.points.length,y=b.points.reduce((n,a)=>n+a[1],0)/b.points.length;
    assert(World.hazard(sim.s,x,y,14));assert(sim.blocked(x,y,14));assert(!sim.blocked(x,y,2,false,true));
  }
});
test('each chassis traverses terrain; scout lands safely; reinforced rock resists fire but breaks under Titan ultimate',()=>{
  for(const chassis of ['assault','engineer','scout']){
    const sim=arena(chassis),p=sim.s.tanks[0];p.x=288;p.y=370;p.dir=-Math.PI/2;
    assert(sim.action(0,'dash').ok);
    if(chassis==='scout'){assert(p.leap);for(let i=0;i<40;i++)sim.tick();assert(!p.leap);assert(p.y<240);assert(!sim.blocked(p.x,p.y,p.r));}
    else assert(sim.s.bridges.some(b=>b.team===0));
  }
  const sim=arena(),rock=sim.s.covers.find(c=>c.armored),p=sim.s.tanks[0];sim.damageCover(rock,999,0);assert(rock.hp>0);Object.assign(p,{x:rock.x-22,y:rock.y,ult:100});sim.action(0,'ultimate');assert.equal(rock.hp,0);
});
test('mech cost, duration, class combat bonus and safe expiry',()=>{
  for(const chassis of ['assault','engineer','scout']){
    const sim=arena(chassis),p=sim.s.tanks[0];assert(!sim.action(0,'ultimate').ok);
    p.ult=100;assert(sim.action(0,'ultimate').ok);assert.equal(p.ult,0);assert.equal(p.mech,12);
    sim.s.covers=[];p.x=100;p.y=288;p.mech=.001;sim.tick();
    assert.equal(p.mech,0);assert(!sim.blocked(p.x,p.y,p.r));
    p.mech=10;sim.shoot(p);assert(sim.s.bullets.at(-1).damage>24);
  }
});
test('mech cues are driven by actual movement, firing, damage and landing',()=>{
  for(const chassis of ['assault','engineer','scout']){
    const sim=arena(chassis),s=sim.s,p=s.tanks[0];s.covers=[];s.patches=[];s.towers=[];
    for(const unit of s.tanks.slice(1)){unit.hp=0;unit.dead=20;}
    Object.assign(p,{x:288,y:380,dir:-Math.PI/2,ult:100});
    assert(sim.action(0,'ultimate').ok);
    if(chassis==='scout'){
      assert(p.leap);for(let i=0;i<40;i++)sim.tick();
      assert(!p.leap&&p.landedAt>0);
    }
    sim.setInput(0,{x:1,fire:true});
    for(let i=0;i<12;i++)sim.tick();
    assert(p.stride>0&&p.motion>0&&p.shotAt>0);
    assert.equal(p.shotDir,0);
    p.inv=0;sim.hurt(p,20,1);assert.equal(p.hitAt,s.time);
    const stride=p.stride;sim.setInput(0,{});
    for(let i=0;i<15;i++)sim.tick();
    assert.equal(p.stride,stride);assert.equal(p.motion,0);
    assert.deepEqual(SiegeSim.restore(sim.save()).s.tanks[0],p);
  }
});
test('each team has four forts and only humans can place two more',()=>{
  const sim=new SiegeSim({seed:12,humans:[0,1]}),{s}=sim;
  for(let team=0;team<2;team++){
    const forts=s.towers.filter(t=>t.team===team&&t.fixed);
    assert.equal(forts.length,4);assert.equal(new Set(forts.map(t=>t.y)).size,2);
    assert.equal(forts.filter(t=>t.generator).length,2);
  }
  s.covers=[];s.patches=[];s.parts=[1e4,1e4];
  const p=s.tanks[0],reset=()=>Object.assign(p,{x:336,y:530,actionCd:0});
  reset();assert.equal(sim.action(2,'build',{x:295,y:470}).reason,'player');
  assert.equal(sim.action(0,'build',{x:288,y:120}).reason,'site');
  for(const x of [280,390]){reset();assert(sim.action(0,'build',{x,y:510}).ok);}
  reset();assert.equal(sim.action(0,'build',{x:400,y:570}).reason,'limit');
  assert.equal(sim.action(0,'build',{x:280,y:510}).mode,'upgrade');
  s.towers.find(t=>!t.fixed).hp=0;
  reset();assert(sim.action(0,'build',{x:400,y:570}).ok);
});
test('friendly cores immune, shield gate enforced, only core destruction wins after round six',()=>{
  const sim=arena();sim.hurt(sim.s.cores[0],9999,0);assert.equal(sim.s.cores[0].hp,5000);
  sim.hurt(sim.s.cores[1],9999,0);assert.equal(sim.s.cores[1].hp,5000);
  sim.s.round=9;sim.s.kills=[999,0];sim.s.remaining=0;sim.tick();assert.equal(sim.s.phase,'build');
  sim.hurt(sim.s.towers.find(t=>t.team===1&&t.generator),9999,0);
  sim.hurt(sim.s.cores[1],9999,0);sim.tick();assert.equal(sim.s.phase,'over');assert.equal(sim.s.winner,0);
});
test('opposing fast shells cancel; same-team shells survive',()=>{
  for(const same of [false,true]){
    const sim=arena();sim.s.covers=[];sim.s.towers=[];
    sim.s.bullets=[{id:100,x:460,y:100,vx:2400,vy:0,team:0,ttl:1,damage:1},{id:101,x:500,y:100,vx:-2400,vy:0,team:same?0:1,ttl:1,damage:1}];
    sim.tick();assert.equal(sim.s.bullets.length,same?2:0);
  }
});
test('boss guarantees exactly 3 items; elite/normal probabilities and loot affiliation',()=>{
  const sim=arena(),counts={normal:0,elite:0,legend:0};
  for(let i=0;i<2000;i++){
    sim.s.loot=[];sim.drop({rank:'boss',x:400,y:200},0);
    assert.equal(sim.s.loot.length,3);assert.deepEqual(sim.s.loot.slice(0,2).map(l=>l.rarity),['epic','epic']);
    assert(['epic','legendary'].includes(sim.s.loot[2].rarity));counts.legend+=sim.s.loot[2].rarity==='legendary';
    assert(sim.s.loot.every(l=>l.team===0&&(!GEAR[l.key].theme||GEAR[l.key].theme===sim.s.theme)));
    sim.s.loot=[];sim.drop({rank:'elite',x:400,y:200},1);
    assert(sim.s.loot.length<=2);assert(sim.s.loot.every(l=>['epic','legendary'].includes(l.rarity)));counts.elite+=!!sim.s.loot.length;
    sim.s.loot=[];sim.drop({x:400,y:200},0);assert(sim.s.loot.every(l=>l.rarity==='rare'));counts.normal+=!!sim.s.loot.length;
  }
  assert(counts.normal>150&&counts.normal<330);assert(counts.elite>1150&&counts.elite<1450);assert(counts.legend>650&&counts.legend<950);
  sim.s.loot=[];const boss={id:99,hp:1,maxHp:1,x:500,y:200,team:1,raider:true,rank:'boss'};
  sim.hurt(boss,9,0,0);assert.equal(sim.s.loot.length,3);
});
test('all 33 items have a strict LV5 cap and functional themed effects',()=>{
  assert.equal(CARDS.length,33);
  for(const gear of Object.values(GEAR)){
    const sim=arena(),p=sim.s.tanks[0];
    for(let i=0;i<5;i++)assert(sim.upgrade(p,gear.id));
    assert(sim.s.effects.some(e=>e.type==='gear'&&e.key===gear.id));
    assert(!sim.upgrade(p,gear.id));assert.equal(p.mods[gear.id],5);
    for(const key in gear.effects)assert(sim.mod(p,key)>=gear.effects[key]*5);
  }
  const sim=arena(),p=sim.s.tanks[0];p.mods={bore:5,loader:1};assert.equal(sim.branch(p,'fire'),6);assert(sim.mod(p,'bore')>5);
});
test('loot pickup respects teams and maxed equipment converts to parts',()=>{
  const sim=arena(),p=sim.s.tanks[0],enemy=sim.s.tanks[1];
  sim.s.loot=[{id:999,x:enemy.x,y:enemy.y,team:0,key:'bore',rarity:'epic',ttl:90}];sim.tick();assert.equal(sim.s.loot.length,1);
  Object.assign(sim.s.loot[0],{x:p.x,y:p.y});sim.tick();assert.equal(p.mods.bore,2);
  p.mods.bore=5;const parts=sim.s.parts[0];sim.s.loot=[{id:1000,x:p.x,y:p.y,team:0,key:'bore',rarity:'epic',ttl:90}];sim.tick();assert.equal(sim.s.parts[0],parts+60);
});
test('save/restore preserves deterministic simulation and rejects incompatible saves',()=>{
  const a=arena('engineer');a.action(0,'dash');a.s.tanks[0].mods.cyber1=3;for(let i=0;i<400;i++)a.tick();
  const b=SiegeSim.restore(a.save());
  for(let i=0;i<800;i++){a.tick();b.tick();}assert.deepEqual(a.save(),b.save());
  assert.throws(()=>SiegeSim.restore({version:5,s:{version:5}}));
});
test('three restored rules score independently of core HP',()=>{
  for(const rule of ['football','zone','deathmatch']){
    const sim=new SiegeSim({rule,humans:[0,1,2,3]}),s=sim.s;s.phase='battle';s.waveClock=99;
    sim.hurt(s.cores[1],1e5,0);assert.equal(s.cores[1].hp,5000);
    if(rule==='football'){s.score[0]=1;Object.assign(s.ball,{x:World.W/2,y:60});}
    if(rule==='zone'){s.score[0]=44.99;Object.assign(s.tanks[0],s.relay);s.tanks[0].id=0;}
    if(rule==='deathmatch'){s.kills[0]=19;s.tanks[1].inv=0;sim.hurt(s.tanks[1],1e5,0,0);}
    sim.tick();assert.equal(s.phase,'over',rule);assert.equal(s.winner,0);
  }
});
test('foliage conceals distant tanks while exposing nearby and open targets',()=>{
  const sim=arena(),s=sim.s,[a,b]=s.tanks;s.rule='deathmatch';s.towers=[];s.covers=[];s.tanks.slice(2).forEach(p=>p.hp=0);
  s.patches=[{type:'brush',points:[[295,210],[330,210],[330,270],[295,270]]}];
  Object.assign(a,{x:140,y:240,autoFire:true});Object.assign(b,{x:310,y:240});
  assert(!World.visible(s,a,b));assert(World.visible(s,b,a));sim.autoAttack(a,false);assert.equal(a.autoTarget,null);
  a.x=b.x-World.sight-1;assert(!World.visible(s,a,b));
  a.x++;assert(World.visible(s,a,b));sim.autoAttack(a,false);assert.equal(a.autoTarget,b.id);
  a.x=300;b.x=327;assert(World.inBrush(s,a)&&World.inBrush(s,b)&&World.visible(s,a,b));
  assert(World.visible(s,{x:130,y:240,team:0},{x:310,y:240,team:1,type:0}));
});
test('shells break brick units, bunker survives mech breach; forest and mushroom concealment has the same range',()=>{
  const sim=arena(),s=sim.s,brick=s.covers.find(b=>b.material==='brick'),wall=s.covers.find(b=>b.permanent);
  const b={x:brick.x+12,y:brick.y+4,vx:0,vy:430,ttl:1,damage:100,team:0,owner:0,id:155,blast:6};
  s.bullets=[b];sim.tick();assert.equal(brick.hp,1);
  assert.equal(brick.impact,Math.PI/2);assert(s.effects.some(e=>e.type==='brick'&&e.angle===Math.PI/2&&!e.broken));
  s.bullets=[{...b,id:156,ttl:1}];sim.tick();assert.equal(brick.hp,0);assert(!sim.blocked(b.x,b.y,1,false,true));
  assert(s.effects.some(e=>e.type==='brick'&&e.broken));
  sim.damageCover(wall,9999,0,0,true);assert(wall.hp>0);assert(sim.blocked(wall.x+12,wall.y+12,1));
  for(const [theme,type] of [['jurassic','forest'],['arcade','mushroom']]){
    const w=World.generate(17,theme),patch=w.patches.find(p=>p.type===type),[x,y]=patch.points[0];
    const target={x:x+12,y:y+12,team:0,chassis:'assault'};
    assert(World.visible(w,{x:x-1,y:y+12,team:1},target));
    assert(!World.visible(w,{x:x+125,y:y+12,team:1},target));
    assert.equal(w.routes.length,0);
  }
});
console.log(`${checks} Steel Frontier contract suites passed`);
