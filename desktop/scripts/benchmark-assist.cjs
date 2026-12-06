// Reproducible controlled pressure comparison. Requires the v5.0.0 git tag.
'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {SiegeSim}=require('../../src/siege-sim');
const old={module:{exports:{}}};vm.runInNewContext(execFileSync('git',['show','v5.0.0:src/siege-sim.js'],{encoding:'utf8'}),old);
function trial(Sim,seed,moving){
  const a=new Sim({seed,rule:'deathmatch',humans:[0,2,3],autoFire:false});a.s.phase='battle';a.s.remaining=45;a.s.waveClock=100;a.s.covers=[];
  const player=a.s.tanks[0],bot=a.s.tanks[1];
  Object.assign(player,{x:480,y:400,hp:100000,maxHp:100000,inv:0,autoFire:false});
  Object.assign(bot,{x:480,y:240,inv:0,botSupportCd:100});
  for(const p of a.s.tanks.slice(2)){p.hp=0;p.dead=100;p.autoFire=false;}
  a.s.energy=[0,0];
  let shots=0;const shoot=a.shoot.bind(a);a.shoot=(p,...args)=>{if(p.id===1)shots++;return shoot(p,...args);};
  for(let i=0;i<1200;i++){a.setInput(0,{x:moving?(Math.floor(i/90)%2?-1:1):0});a.tick();}
  return {damage:100000-player.hp,shots};
}
const results={scenario:'20 seconds; empty arena; one stationary bot vs high-HP human, support and raids disabled; auto-attack off to isolate AI pressure',seeds:20,results:[]};
for(const moving of [false,true]){
  const samples=[];
  for(let seed=1;seed<=20;seed++)samples.push({seed,before:trial(old.module.exports.SiegeSim,seed,moving),after:trial(SiegeSim,seed,moving)});
  const mean=key=>samples.reduce((n,s)=>n+s[key].damage,0)/samples.length;
  const before=mean('before'),after=mean('after');
  assert.ok(after>0&&after<before*.7,'AI pressure should be materially lower');
  results.results.push({moving,beforeMeanDamage:before,afterMeanDamage:after,reduction:1-after/before,samples});
}
console.log(JSON.stringify(results,null,2));
