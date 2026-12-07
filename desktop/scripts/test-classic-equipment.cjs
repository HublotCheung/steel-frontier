'use strict';
const assert=require('node:assert/strict'),{SiegeSim,GEAR,LOOT_LEVELS}=require('../../src/siege-sim'),World=require('../../src/siege-world');
assert.deepEqual([World.W,World.H,World.COLS,World.ROWS,World.TILE],[672,672,24,24,28]);
let variants=0;
for(const key of Object.keys(GEAR))for(const [rarity,levels] of Object.entries(LOOT_LEVELS)){
  const sim=new SiegeSim({humans:[0,1,2,3],autoFire:false}),s=sim.s,p=s.tanks[0];s.phase='battle';s.waveClock=100;
  s.loot=[{id:999,key,rarity,level:levels,team:0,x:p.x,y:p.y,ttl:90}];const hp=p.maxHp;
  sim.tick();assert.equal(p.mods[key],levels);assert.equal(s.loot.length,0);
  const e=s.effects.find(e=>e.type==='equipment'&&e.pickup);assert.equal(e.key,key);assert.equal(e.level,levels);assert.equal(e.added,levels);
  if(GEAR[key].effects.plate)assert(Math.abs(p.maxHp-hp-45*GEAR[key].effects.plate*levels)<1e-9);
  variants++;
}
// A multi-level pickup must cross branch thresholds and convert only the excess.
{
  const sim=new SiegeSim({autoFire:false}),s=sim.s,p=s.tanks[0];s.phase='battle';s.waveClock=100;
  p.mods={bore:4,loader:1};const parts=s.parts[0];
  s.loot=[{id:999,key:'bore',rarity:'legendary',team:0,x:p.x,y:p.y,ttl:90}];sim.tick();
  assert.equal(p.mods.bore,5);assert.equal(s.parts[0]-parts,60);assert.equal(sim.branch(p,'fire'),6);
  assert(s.effects.some(e=>e.type==='gear'&&e.size===88));
  const saved=sim.save();assert.deepEqual(SiegeSim.restore(saved).save(),saved);
}
// Four incoming directions: near half removed, far half remains, second hit clears the tile.
{
  const sim=new SiegeSim(),p=sim.s.tanks[0];p.mods.foundry0=1;
  sim.upgrade(p,'bore',2);
  assert(sim.s.effects.some(e=>e.type==='gear'&&e.key==='bore'&&e.size===70),'pickup uses the actual item recipe even when a themed variant is installed');
}
for(const [vx,vy] of [[430,0],[0,430],[-430,0],[0,-430]]){
  const sim=new SiegeSim(),b=sim.s.covers.find(b=>b.material==='brick'),cx=b.x+14,cy=b.y+14,ux=vx/430,uy=vy/430;
  const shell={vx,vy,x:cx-ux*14,y:cy-uy*14};
  sim.damageCover(b,999,0,0,false,shell);assert.equal(b.hp,1);
  const polygon=World.brickShape(b);
  assert(!World.contains(polygon,cx-ux*9,cy-uy*9));assert(World.contains(polygon,cx+ux*9,cy+uy*9));
  assert(sim.blocked(cx,cy,1),'V2 keeps the whole damaged cell solid until cleared');
  assert.deepEqual(SiegeSim.restore(sim.save()).s.covers.find(c=>c.id===b.id),b);
  sim.damageCover(b,1,0,0,false,shell);assert.equal(b.hp,0);assert(!sim.blocked(cx,cy,1));
}
console.log(`PASS V2 board, ${variants} item/quality pickups, branch crossing, overflow, saves and four half-brick directions`);
