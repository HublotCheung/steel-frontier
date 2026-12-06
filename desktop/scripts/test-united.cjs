// v5 deterministic rules, navigation, persistence and scoring regression checks.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {SiegeSim,RULES,CHASSIS,CARDS,TOWERS}=require('../../src/siege-sim');
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name);}
const sim=rule=>new SiegeSim({seed:101,rule,humans:[0,1,2,3],autoFire:false});
test('All fifteen rule / theme combinations share symmetric north/south geometry',()=>{
  for(const rule of Object.keys(RULES))for(const theme of ['foundry','desert','frost']){
    const s=new SiegeSim({rule,theme});
    assert.equal(s.s.cores[0].x,s.s.cores[1].x);assert.ok(s.s.cores[0].y>s.s.cores[1].y);
    for(const p of s.s.pads)assert.ok(s.s.pads.some(q=>q.team!==p.team&&q.x===960-p.x&&q.y===576-p.y));
    for(const x of [192,480,768])for(let y=100;y<480;y+=12)assert.equal(s.blocked(x,y),false);
  }
});
test('All tower slots can be built without blocking the three vertical lanes',()=>{
  const s=sim('siege');s.s.parts=[9999,9999];
  for(const pad of s.s.pads){const p=s.s.tanks[pad.team];p.x=pad.x;p.y=pad.y;p.actionCd=0;assert.ok(s.action(p.id,'build').ok);}
  for(const x of [192,480,768])for(let y=100;y<480;y+=12)assert.ok(s.s.towers.every(t=>Math.hypot(x-t.x,y-t.y)>=30));
});
test('Chassis health, speed and engineering discount differ',()=>{
  for(const [chassis,c] of Object.entries(CHASSIS)){
    const s=new SiegeSim({chassis,humans:[0,1,2,3]}),p=s.s.tanks[0];assert.equal(p.maxHp,c.hp);
    const pad=s.s.pads[0];p.x=pad.x;p.y=pad.y;const result=s.action(0,'build');assert.equal(result.cost,Math.ceil(65*c.cost));
    s.spawn(p);const y=p.y;s.setInput(0,{y:-1});s.tick();assert.ok(Math.abs((y-p.y)*60-c.speed)<.001);
  }
});
test('Only enemy tanks count toward elimination and ranked objectives',()=>{
  for(const rule of ['deathmatch','ranked']){
    const s=sim(rule);s.s.phase='battle';s.s.waveClock=100;s.s.tanks[1].inv=0;
    s.hurt({id:50,team:1,hp:1,x:20,y:20},5,0);s.hurt({id:51,team:-1,raider:true,hp:1,x:20,y:20},5,0);
    assert.equal(s.s.kills[0],0);s.s.kills[0]=19;s.hurt(s.s.tanks[1],1000,0,0);s.tick();
    assert.equal(s.s.winner,0);assert.equal(s.s.phase,'over');
  }
});
test('Protected bases cannot take damage; core siege still ends on core destruction',()=>{
  for(const rule of Object.keys(RULES)){
    const s=sim(rule);s.hurt(s.s.cores[1],5000,0);s.tick();
    assert.equal(s.s.cores[1].hp,rule==='siege'?0:RULES.siege.target);
    assert.equal(s.s.phase,rule==='siege'?'over':'build');
  }
});
test('Football shell and hull impulses, both goals, two goal victory',()=>{
  const s=sim('football');s.s.phase='battle';s.s.waveClock=100;
  s.s.bullets.push({id:200,x:480,y:310,vx:0,vy:-430,ttl:1,team:0,owner:0,damage:24});
  s.tick();assert.ok(s.s.ball.vy<0);
  const p=s.s.tanks[0];Object.assign(p,{x:480,y:310});Object.assign(s.s.ball,{x:480,y:288,vx:0,vy:0});s.objectives(1/60);assert.ok(s.s.ball.vy<0);
  for(const [y,team] of [[60,0],[516,1],[60,0]]){
    Object.assign(s.s.ball,{x:480,y,vx:0,vy:0,lock:0});s.tick();assert.ok(s.s.score[team]>0);
  }
  assert.equal(s.s.winner,0);assert.deepEqual(s.s.score,[2,1]);
});
test('Relay accumulation freezes on contest and all modes gain shared support energy',()=>{
  const s=sim('zone');s.s.phase='battle';s.s.waveClock=100;
  Object.assign(s.s.tanks[0],{x:470,y:288});s.tick();assert.ok(s.s.score[0]>0);
  Object.assign(s.s.tanks[1],{x:510,y:288});const before=s.s.score[0];s.tick();
  assert.equal(s.s.score[0],before);assert.equal(s.s.relay.contested,true);
  s.spawn(s.s.tanks[1]);s.s.score[0]=44.995;s.tick();assert.equal(s.s.winner,0);
});
test('Command support costs, warning delay, repair and EMP',()=>{
  for(const support of ['strike','repair','emp']){
    const s=new SiegeSim({support,humans:[0,1,2,3],autoFire:false});s.s.phase='battle';s.s.waveClock=100;s.s.energy[0]=60;
    const p=s.s.tanks[0],enemy=s.s.tanks[1];p.hp=50;Object.assign(enemy,{x:480,y:320,inv:0});
    assert.ok(s.action(0,'support').ok);assert.equal(s.s.energy[0],0);
    const hp=enemy.hp;for(let i=0;i<60;i++)s.tick();assert.equal(enemy.hp,hp);
    for(let i=0;i<7;i++)s.tick();
    if(support==='repair')assert.ok(p.hp>50);else assert.ok(enemy.hp<hp);
    if(support==='emp')assert.ok(enemy.stun>2);
  }
});
test('Offline restore preserves simulation, next IDs and random choices exactly',()=>{
  const a=new SiegeSim({seed:9,humans:[],rule:'football'});
  for(let i=0;i<1600;i++)a.tick();const b=SiegeSim.restore(a.save());
  for(let i=0;i<2400;i++){a.tick();b.tick();}
  assert.deepEqual(a.save(),b.save());assert.throws(()=>SiegeSim.restore({version:4}));
});
test('All twelve upgrades affect real combat, construction and recovery',()=>{
  for(const [key] of CARDS){
    const s=sim('siege'),p=s.s.tanks[0],enemy=s.s.tanks[1],hp=p.maxHp;
    p.chosen=false;p.choices=[key];const initial=s.s.parts[0];assert.ok(s.action(0,'choose',0).ok);
    assert.equal(s.action(0,'choose',0).ok,false);
    if(key==='bore'){s.shoot(p);assert.equal(s.s.bullets[0].damage,30);}
    if(key==='loader'){s.shoot(p);assert.ok(p.cd<.48);}
    if(key==='leech'){p.hp=70;enemy.inv=0;s.hurt(enemy,20,0,0);assert.equal(p.hp,72.4);}
    if(key==='blast'){s.shoot(p);assert.equal(s.s.bullets[0].blast,28);}
    if(key==='plate'){assert.equal(p.maxHp,hp+45);assert.equal(p.hp,hp+45);}
    if(key==='regen'){p.hp=70;s.tick();assert.ok(p.hp>70);}
    if(key==='engine'){s.setInput(0,{x:1});const x=p.x;s.tick();assert.ok(p.x-x>CHASSIS[p.chassis].speed/60);}
    if(key==='dash'){s.action(0,'dash');assert.equal(p.dashCd,3.5);}
    if(key==='income')assert.equal(s.s.parts[0],initial+90);
    if(key==='discount'){Object.assign(p,{x:s.s.pads[0].x,y:s.s.pads[0].y});assert.equal(s.action(0,'build').cost,52);}
    if(key==='turret'){s.shoot({team:0,type:0,x:0,y:0,dir:0,level:1},enemy,true);assert.equal(s.s.bullets[0].damage,12);}
    if(key==='medic'){
      s.s.phase='battle';s.s.waveClock=100;p.hp=50;s.s.towers.push({id:50,team:0,type:2,x:p.x,y:p.y,hp:100,maxHp:100,cd:0,level:1});
      s.tick();assert.equal(p.hp,50+9*1.35);
    }
  }
});
test('Tower upgrades, repair, caps, friendly fire, shells and respawn',()=>{
  for(let type=0;type<3;type++){
    const s=sim('siege'),p=s.s.tanks[0];Object.assign(p,{x:240,y:464,buildType:type});s.s.parts[0]=1000;
    assert.equal(s.action(0,'build').cost,TOWERS[type].cost);const t=s.s.towers[0];
    p.actionCd=0;assert.equal(s.action(0,'build').mode,'upgrade');assert.equal(t.level,2);
    t.hp=20;p.actionCd=0;assert.equal(s.action(0,'build').mode,'repair');assert.equal(t.hp,t.maxHp);
    p.actionCd=0;s.action(0,'build');p.actionCd=0;assert.equal(s.action(0,'build').reason,'max');
    p.inv=0;s.hurt(p,100,0);assert.equal(p.hp,p.maxHp);
  }
  const s=sim('siege'),a=s.s.tanks[0],b=s.s.tanks[1];s.s.phase='battle';s.s.waveClock=100;
  Object.assign(a,{x:480,y:400,dir:-Math.PI/2});Object.assign(b,{x:480,y:300,inv:0});s.shoot(a);
  for(let i=0;i<18;i++)s.tick();assert.equal(b.hp,b.maxHp-24);
  Object.assign(a,{x:336,y:260});Object.assign(b,{x:336,y:160});const hp=b.hp;s.shoot(a);
  for(let i=0;i<30;i++)s.tick();assert.equal(b.hp,hp,'cover blocks shells');
  s.hurt(b,1000,0);assert.equal(b.dead,5);for(let i=0;i<310;i++)s.tick();assert.ok(b.hp>0);
});
test('Local rating settlement is atomic and idempotent while retaining old rank/save',()=>{
  const data={'sf.rank.v1':JSON.stringify({rp:80,wins:2,losses:1,bestRp:90,season:1}),'sf.save.v2':'old-game'};
  const context={Store:{get:(k,d)=>data[k]??d,set:(k,v)=>data[k]=v},Ironclash:{SiegeSim}};
  vm.createContext(context);vm.runInContext(fs.readFileSync(require.resolve('../../src/siege-profile.js'),'utf8')+'\nglobalThis.profile=SiegeProfile;',context);
  assert.equal(context.profile.settle('match-a',0,0),22);assert.equal(context.profile.settle('match-a',0,0),0);
  assert.equal(JSON.parse(data['sf.rank.v1']).rp,102);assert.equal(data['sf.save.v2'],'old-game');
});
test('Mode-specific bots route into objectives and finish six-round simulations',()=>{
  for(const rule of Object.keys(RULES)){
    const s=new SiegeSim({seed:33,rule,humans:[]});let central=false,ballMoved=false;
    for(let i=0;i<23000&&s.s.phase!=='over';i++){
      s.tick();central ||= s.s.tanks.some(p=>Math.hypot(p.x-480,p.y-288)<64);
      ballMoved ||= Math.hypot(s.s.ball.x-480,s.s.ball.y-288)>25;
      assert.ok(s.s.tanks.every(p=>Number.isFinite(p.x+p.y)));
    }
    assert.equal(s.s.phase,'over',rule+' terminates');
    if(rule==='zone')assert.ok(central&&s.s.score.some(v=>v>0),'zone AI enters and captures');
    if(rule==='football')assert.ok(ballMoved,'football AI pushes the ball');
    console.log(JSON.stringify({rule,round:s.s.round,score:s.scores(),winner:s.s.winner}));
  }
});
console.log(`${passed} suites passed`);
