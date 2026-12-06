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
    brush:{zh:'草丛 · 隐蔽 / 近距视野',en:'Brush · concealed / short sight',color:'#3d6347',speed:.9},
    forest:{zh:'树林 · 隐蔽',en:'Grove · concealed',color:'#395944',speed:.9},
    mushroom:{zh:'蘑菇林 · 隐蔽',en:'Spore grove · concealed',color:'#56654a',speed:.9},
    puddle:{zh:'浅水洼 · 可涉水',en:'Puddle · fordable',color:'#729d99',speed:.75},
    swamp:{zh:'沼泽 · 减速 42%',en:'Swamp · 42% slow',color:'#3e6250',speed:.58},
    water:{zh:'深河 · 需要桥梁或穿越技能',en:'River · bridge or traversal required',color:'#527f8b',speed:1},
    ice:{zh:'冰面 · 加速 15%',en:'Ice · 15% faster',color:'#b3dad9',speed:1.15},
    lava:{zh:'熔岩 · 需要桥梁或穿越技能',en:'Lava · bridge or traversal required',color:'#a75836',speed:1}};
  function generate(seed,requested){
    let rng=seed>>>0||1;const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;rng>>>=0;return rng/4294967296;};
    const keys=Object.keys(THEMES),theme=THEMES[requested]?requested:keys[Math.floor(random()*keys.length)],def=THEMES[theme];
    rng=(rng^Math.imul(keys.indexOf(theme)+1,2246822519))>>>0||1;
    const covers=[],patches=[],props=[],bridges=[],routes=[];
    const ecology={foundry:['lava','sand','puddle'],desert:['sand','brush','puddle'],frost:['ice','water','forest'],
      jurassic:['forest','swamp','brush','puddle'],arcade:['mushroom','brush','puddle'],cyber:['puddle','water','brush'],dwarf:['lava','sand','lava']}[theme];
    const unit=24,rect=(x,y)=>[[x,y],[x+unit,y],[x+unit,y+unit],[x,y+unit]];
    // Only interactive features use cells. Keep the middle and both goal mouths open.
    for(let side=0;side<2;side++){
      const offset=Math.floor(random()*ecology.length);
      for(let i=0;i<4;i++){
        const x=(side*20+3+(i%2)*8+Math.floor(random()*3))*unit,y=(8+Math.floor(i/2)*5+Math.floor(random()*2))*unit;
        const type=ecology[(i+offset)%ecology.length],cols=2+Math.floor(random()*2),lean=random()<.5?1:0;
        for(let row=0;row<2;row++)for(let col=0;col<cols;col++){
          if(row===1&&col===cols-1&&random()<.55)continue;
          patches.push({type,unit,points:rect(x+(col+row*lean)*unit,y+row*unit)});
        }
        const flank=random()<.55,n=2+Math.floor(random()*2);
        for(let k=0;k<n;k++){const bx=flank?x-unit:x+k*unit,by=flank?y+k*unit:y-unit;
          covers.push({x:bx,y:by,w:unit,h:unit,points:rect(bx,by),material:i===0&&k===0?'bunker':i===2&&k===0?'alloy':'brick',
            permanent:i===0&&k===0,armored:i===2&&k===0,hp:96,maxHp:96,unit});
        }
      }
    }
    covers.forEach((b,i)=>b.id='cover'+i);
    for(let i=0;i<28;i++)props.push({x:40+random()*875,y:i%2?30+random()*32:510+random()*30,variant:Math.floor(random()*3)});
    return {theme,covers,patches,props,bridges,routes,terrainRevision:0};
  }
  function contains(points,x,y){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    return inside;
  }
  function intersects(points,x,y,r=0){
    if(contains(points,x,y))return true;
    return points.some(([ax,ay],i)=>{
      const [bx,by]=points[(i+1)%points.length],dx=bx-ax,dy=by-ay;
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
      return Math.hypot(x-ax-dx*t,y-ay-dy*t)<r;
    });
  }
  const onBridge=(s,p,r=0)=>(s.bridges||[]).some(b=>Math.abs(p.x-b.x)<=b.w/2-r&&Math.abs(p.y-b.y)<=b.h/2-r);
  const surface=(s,p)=>onBridge(s,p)?undefined:(s.patches||[]).find(b=>contains(b.points,p.x,p.y));
  const hazard=(s,x,y,r=0)=>!onBridge(s,{x,y},r)&&(s.patches||[]).some(b=>['water','lava'].includes(b.type)&&intersects(b.points,x,y,r));
  const foliage=type=>['forest','mushroom','brush'].includes(type);
  const inBrush=(s,p)=>(s.patches||[]).some(b=>foliage(b.type)&&contains(b.points,p.x,p.y));
  const sight=112;
  function visible(s,viewer,target){
    if(!viewer||target.team===viewer.team)return true;
    const near=Math.hypot(viewer.x-target.x,viewer.y-target.y)<=sight;
    if(inBrush(s,target))return false;
    return near||!inBrush(s,viewer);
  }
  const api={THEMES,SURFACES,generate,surface,contains,intersects,hazard,onBridge,inBrush,visible,sight,foliage};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.SiegeWorld=api;
})(typeof window==='undefined'?globalThis:window);
