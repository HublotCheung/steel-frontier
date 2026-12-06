// © 2026 Hublot Cheung · Original seeded battlefields.
(function(root){
  'use strict';
  const THEMES={
    foundry:{zh:'钢铁铸造厂',en:'Iron foundry',ground:'#666556',grain:'#747360',road:'#53594e',edge:'#343d37',top:'#929589',side:'#62685e',light:'#b6b7a1',accent:'#e9af61',material:'steel',terrain:['sand','lava'],title:'IRON FOUNDRY'},
    desert:{zh:'流沙前哨',en:'Dune outpost',ground:'#a58b60',grain:'#b3996b',road:'#8e7857',edge:'#5b5341',top:'#b3a17c',side:'#7b7056',light:'#d1c39a',accent:'#efd195',material:'rock',terrain:['sand','water'],title:'DUNE OUTPOST'},
    frost:{zh:'极地裂谷',en:'Polar rift',ground:'#9aa8a9',grain:'#b1bfbd',road:'#788d91',edge:'#475e63',top:'#b1bdb6',side:'#70898b',light:'#d8e0cf',accent:'#b1f5ed',material:'ice',terrain:['ice','water'],title:'POLAR RIFT'},
    jurassic:{zh:'远古雨林',en:'Primeval wilds',ground:'#536d50',grain:'#658254',road:'#6c7051',edge:'#2c483a',top:'#82916b',side:'#465e40',light:'#b8bf87',accent:'#d5db80',material:'wood',terrain:['swamp','water'],title:'PRIMEVAL WILDS'},
    arcade:{zh:'蘑菇机械岛',en:'Mushroom works',ground:'#79875e',grain:'#8c9a6c',road:'#ac9970',edge:'#554c3d',top:'#c18b66',side:'#8a5845',light:'#efc88c',accent:'#ffc87d',material:'brick',terrain:['sand','water'],title:'MUSHROOM WORKS'},
    cyber:{zh:'霓虹雨城',en:'Neon rain',ground:'#414f60',grain:'#506075',road:'#343f51',edge:'#263043',top:'#71889a',side:'#455269',light:'#b0c5ca',accent:'#80e2e8',material:'steel',terrain:['water','swamp'],title:'NEON RAIN'},
    dwarf:{zh:'矮人熔炉',en:'Dwarven forge',ground:'#6e5c51',grain:'#7d6a5b',road:'#534f4a',edge:'#352f31',top:'#a59580',side:'#69574d',light:'#d8bd8a',accent:'#ffb56b',material:'rock',terrain:['lava','sand'],title:'DWARVEN FORGE'}
  };
  const SURFACES={sand:{zh:'沙地 · 减速 18%',en:'Sand · 18% slow',color:'#bc9d64',speed:.82},
    swamp:{zh:'沼泽 · 减速 42%',en:'Swamp · 42% slow',color:'#3e6250',speed:.58},
    water:{zh:'浅水 · 减速 28%',en:'Shallows · 28% slow',color:'#527f8b',speed:.72},
    ice:{zh:'冰面 · 加速 15%',en:'Ice · 15% faster',color:'#b3dad9',speed:1.15},
    lava:{zh:'熔岩 · 每秒 9 伤害',en:'Lava · 9 damage/s',color:'#a75836',speed:.9}};
  function generate(seed,requested){
    let rng=seed>>>0||1;const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;rng>>>=0;return rng/4294967296;};
    const keys=Object.keys(THEMES),theme=THEMES[requested]?requested:keys[Math.floor(random()*keys.length)],def=THEMES[theme];
    rng=(rng^Math.imul(keys.indexOf(theme)+1,2246822519))>>>0||1;
    const covers=[],patches=[],props=[];
    // All obstacles live between three protected 68px lanes and away from pads/spawns.
    // Each northern obstacle and terrain patch gets an exact southern counterpart.
    const pair=(list,o)=>{list.push(o,{...o,x:960-o.x-o.w,y:576-o.y-o.h});};
    for(const center of [100,328,632,860]){
      const w=(theme==='desert'?44:36)+Math.floor(random()*5)*8,h=(theme==='cyber'?32:24)+Math.floor(random()*3)*8;
      const x=center-w/2+Math.floor(random()*17)-8,y=204+Math.floor(random()*13);
      pair(covers,{x,y,w,h,material:def.material,hp:120,maxHp:120});
      if(random()>.3)pair(covers,{x:center-9,y:173,w:18,h:22,material:'barrel',hp:32,maxHp:32});
      const type=def.terrain[Math.floor(random()*def.terrain.length)];
      pair(patches,{x:center-44+Math.floor(random()*17),y:185,w:80+Math.floor(random()*4)*8,h:76,type});
    }
    // A ford crosses the flanks, while the centre remains a safe bridge.
    const riverY=266+Math.floor(random()*9);
    patches.push({x:42,y:riverY,w:328,h:32,type:def.terrain[0]},
      {x:590,y:576-riverY-32,w:328,h:32,type:def.terrain[0]});
    covers.forEach((b,i)=>{b.id='cover'+i;});
    for(const y of [34,514])for(const x of [72,310,620,846])
      props.push({x:x+Math.floor(random()*14),y,variant:Math.floor(random()*3)});
    return {theme,covers,patches,props,terrainRevision:0};
  }
  const surface=(s,p)=>p.y>=261&&p.y<=315&&[192,480,768].some(x=>Math.abs(p.x-x)<33)?undefined:
    (s.patches||[]).find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
  const api={THEMES,SURFACES,generate,surface};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.SiegeWorld=api;
})(typeof window==='undefined'?globalThis:window);
