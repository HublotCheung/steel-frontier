// © 2026 Hublot Cheung · Original seeded battlefields.
(function(root){
  'use strict';
  const TILE=28,COLS=24,ROWS=24,W=COLS*TILE,H=ROWS*TILE;
  const positions=[
    {x:140,y:100,type:0},{x:W-140,y:100,type:2},
    {x:168,y:220,type:3,generator:true},{x:W-168,y:220,type:0,generator:true}
  ];
  const forts=team=>positions.map(({x,y,...def})=>({x:team?W-x:x,y:team?y:H-y,...def}));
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
    brush:{zh:'草丛 · 近距可侦破隐蔽',en:'Brush · concealment breaks at close range',color:'#3d6347',speed:.9},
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
    const ecology={foundry:['lava','sand','puddle','brush','sand','brush'],desert:['sand','brush','puddle','brush','sand','brush'],
      frost:['ice','water','forest','ice','forest','forest'],jurassic:['forest','swamp','brush','puddle','forest','brush'],
      arcade:['mushroom','brush','puddle','mushroom','sand','mushroom'],cyber:['puddle','water','brush','puddle','brush','brush'],
      dwarf:['lava','sand','lava','sand','brush','lava']}[theme];
    const unit=TILE,rect=(x,y)=>[[x,y],[x+unit,y],[x+unit,y+unit],[x,y+unit]];
    const occupied=new Set(),protectedSites=[...forts(1),{x:W/2,y:178},{x:W/2+36,y:208},{x:W/2-48,y:240}];
    const stamp=(col,row,type)=>{
      // Paired formations give both teams the same terrain; leave space around every spawn,
      // pad and convoy entry. The two-cell gaps between formations are drivable at radius 14.
      const x=col*unit,y=row*unit,key=row*COLS+col;
      if(col<1||col>22||row>=ROWS/2||Math.abs(x+unit/2-W/2)<57||occupied.has(key)||
        protectedSites.some(p=>Math.hypot(x+unit/2-p.x,y+unit/2-p.y)<47))return;
      occupied.add(key);
      for(const [a,b] of [[x,y],[W-unit-x,H-unit-y]]){
        const points=rect(a,b);
        if(SURFACES[type])patches.push({type,unit,points});
        else covers.push({x:a,y:b,w:unit,h:unit,points,material:type,permanent:type==='bunker',
          armored:type==='alloy',hp:type==='brick'?2:96,maxHp:type==='brick'?2:96,unit});
      }
      return true;
    };
    const walls=[[[0,0],[1,0],[2,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2],[2,2]],
      [[0,0],[1,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[2,0],[1,1],[2,1],[2,2]]];
    const offset=Math.floor(random()*ecology.length);
    const groves=[];
    for(let i=0;i<6;i++){
      const col=i%2?17:3,row=1+Math.floor(i/2)*3+Math.floor(random()*2);
      const flip=random()<.5,wall=walls[Math.floor(random()*walls.length)];
      const type=ecology[(i+offset)%ecology.length];
      let special=i%3===0?'bunker':i%3===1?'alloy':null;
      for(const [dx,dy] of wall){
        if(stamp(col+(flip?4-dx:dx),row+dy,special||'brick'))special=null;
      }
      groves.push({col,row,type,flip});
    }
    for(const [i,{col,row,type,flip}] of groves.entries()){
      for(let dy=0;dy<4;dy++)for(let dx=0;dx<3;dx++){
        if((dy===0&&dx!==0)||(dx===2&&dy>=2&&random()<.35))continue;
        stamp(col+(flip?dx:4-dx),row+dy+1,type);
      }
      if(!foliage(type)&&i%2===0){
        const fringe=theme==='arcade'?'mushroom':['jurassic','frost'].includes(theme)?'forest':'brush';
        for(let dx=0;dx<3;dx++)stamp(col+dx,row+4,fringe);
      }
    }
    for(const col of [1,22])for(const row of [3,7,10])stamp(col,row,'brick');
    covers.forEach((b,i)=>b.id='cover'+i);
    for(let i=0;i<28;i++)props.push({x:40+random()*(W-80),y:i%2?30+random()*32:H-62+random()*30,variant:Math.floor(random()*3)});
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
  const foliage=type=>['forest','mushroom','brush'].includes(type);
  const cellIndex=new WeakMap();
  function index(list){
    if(!list)return;
    if(cellIndex.has(list))return cellIndex.get(list);
    const grid=list.every(b=>b.unit===TILE&&b.points[0][0]%TILE===0&&b.points[0][1]%TILE===0)
      ?new Map(list.map(b=>[b.points[0][1]/TILE*COLS+b.points[0][0]/TILE,b])):null;
    cellIndex.set(list,grid);return grid;
  }
  const tile=(grid,col,row)=>col>=0&&col<COLS&&row>=0&&row<ROWS?grid.get(row*COLS+col):undefined;
  const patchAt=(s,p)=>{
    const grid=index(s.patches);
    return grid?tile(grid,Math.floor(p.x/TILE),Math.floor(p.y/TILE)):(s.patches||[]).find(b=>contains(b.points,p.x,p.y));
  };
  const surface=(s,p)=>onBridge(s,p)?undefined:patchAt(s,p);
  function someCell(list,x,y,r,match){
    const grid=index(list),hits=b=>match(b)&&intersects(b.points,x,y,r);
    if(!grid)return (list||[]).some(hits);
    for(let row=Math.floor((y-r)/TILE);row<=Math.floor((y+r)/TILE);row++)
      for(let col=Math.floor((x-r)/TILE);col<=Math.floor((x+r)/TILE);col++){
        const b=tile(grid,col,row);if(b&&hits(b))return true;
      }
    return false;
  }
  const isHazard=b=>b.type==='water'||b.type==='lava',isSolid=b=>b.hp>0;
  const hazard=(s,x,y,r=0)=>!onBridge(s,{x,y},r)&&someCell(s.patches,x,y,r,isHazard);
  const solid=(s,x,y,r)=>someCell(s.covers,x,y,r,isSolid);
  const inBrush=(s,p)=>foliage(surface(s,p)?.type);
  const sight=112;
  function visible(s,viewer,target){
    if(!viewer||target.team===viewer.team)return true;
    if(!target.chassis&&!target.raider)return true;
    return !inBrush(s,target)||Math.hypot(viewer.x-target.x,viewer.y-target.y)<=sight;
  }
  // V2: the first hit clips the near half visually; the tile remains solid until the second hit.
  function brickShape(b){
    const pts=[[0,0],[28,0],[28,14],[24,17],[22,12],[17,18],[16,12],[10,17],[9,12],[4,16],[0,13]];
    const side=((Math.round((b.impact||0)/(Math.PI/2))+1)%4+4)%4;
    return pts.map(([x,y])=>{
      const p=side===0?[x,y]:side===1?[28-y,x]:side===2?[28-x,28-y]:[y,28-x];
      return [b.x+p[0]*b.w/28,b.y+p[1]*b.h/28];
    });
  }
  const api={W,H,TILE,COLS,ROWS,forts,THEMES,SURFACES,generate,surface,contains,intersects,hazard,solid,onBridge,inBrush,visible,sight,foliage,brickShape};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.SiegeWorld=api;
})(typeof window==='undefined'?globalThis:window);
