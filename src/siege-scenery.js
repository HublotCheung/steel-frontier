// © 2026 Hublot Cheung · Read-only expedition plates. All geometry here is paint.
const FieldScenery=(()=>{
  // Primary landmark, secondary landmark, small props; hazard imagery stays inside actual hazards.
  const decks={
    foundry:['industrial:0','industrial:2','industrial:1','industrial:4','industrial:3','industrial:5'],
    desert:['desert:2','desert:1','desert:0','desert:3','desert:4','desert:5'],
    frost:['blizzard:1','snow:1','blizzard:2','snow:4','snow:5','blizzard:3'],
    jurassic:['jurassic:0','jurassic:1','rainforest:2','jurassic:3','jurassic:2','rainforest:5'],
    arcade:['mushroom:5','mushroom:3','mushroom:5','mushroom:3','mushroom:2','mushroom:4'],
    cyber:['cyberpunk:0','neon:1','neon:2','cyberpunk:2','neon:4','cyberpunk:5'],
    dwarf:['forge:0','volcano:2','volcano:3','industrial:4','volcano:4','industrial:1']
  };
  function hammer(c){
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    box(-46,17,94,9,'#29292b');box(-44,15,89,5,'#a29379');
    for(const x of [-38,31]){box(x,-31,9,48,'#40363b');box(x,-29,3,45,'#b78e64');for(let y=-25;y<16;y+=9)box(x,y,9,2,'#665052');}
    box(-45,-36,92,8,'#3e3438');box(-43,-36,88,3,'#d0a174');box(-8,-30,14,16,'#76666a');
    box(-19,-16,37,11,'#382f35');box(-17,-15,33,4,'#c49976');box(-13,-5,25,3,'#eead69');
    box(-23,9,46,4,'#45434a');box(-15,13,29,6,'#65575b');box(-6,6,13,3,'#ffc17c');
    for(const x of [-37,-28,25,34])box(x,-33,2,2,'#e6c8a3');
  }
  const stamps=new Map();
  function stamp(key){
    if(stamps.has(key))return stamps.get(key);
    const tile=document.createElement('canvas');tile.width=106;tile.height=68;
    const g=tile.getContext('2d');g.translate(53,34);g.scale(.55,.55);
    const [id,v]=key.split(':');if(id==='forge')hammer(g);else drawFieldLandmark(g,id,Number(v));
    stamps.set(key,tile);return tile;
  }
  function plate(c,s,rng){
    const deck=decks[s.theme];if(!deck)return;
    const {W,H}=SiegeWorld,flip=rng()>.5,anchors=[[100,64,1.34],[W-100,H-62,1.29],[W-90,68,.8],[92,H-66,.86],[75,H/2,.72],[W-75,H/2,.76]];
    c.save();c.imageSmoothingEnabled=false;
    anchors.forEach(([ax,ay,z],i)=>{
      const x=(flip?W-ax:ax)+Math.round(rng()*25-12),y=ay+Math.round(rng()*13-6);
      const tile=stamp(deck[i]),w=Math.round(tile.width*z),h=Math.round(tile.height*z);
      c.drawImage(tile,Math.round(x-w/2),Math.round(y-h/2),w,h);
    });c.restore();
  }
  function ground(c,s,p,rng){
    c.save();
    const industrial=['foundry','cyber','dwarf'].includes(s.theme);
    for(let i=0;i<110;i++){
      const x=rng()*SiegeWorld.W|0,y=rng()*SiegeWorld.H|0,w=12+rng()*78|0,h=3+rng()*8|0;
      c.fillStyle=i%2?p.edge+'19':p.light+'1c';c.beginPath();c.moveTo(x,y);
      if(industrial){c.lineTo(x+w,y);c.lineTo(x+w+h,y+h);c.lineTo(x+w-8,y+h);}
      else{c.quadraticCurveTo(x+w/2,y-h*2,x+w,y-h);c.quadraticCurveTo(x+w/2,y-h,x,y+1);}
      c.fill();
    }c.restore();
  }
  function skin(c,b,rng){
    // Called inside the real terrain silhouette. Draw contours, then material-specific marks.
    const xs=b.points.map(q=>q[0]),ys=b.points.map(q=>q[1]),left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
    const liquid=['water','puddle','swamp','lava'].includes(b.type),lava=b.type==='lava';
    c.save();c.lineJoin='round';
    if(liquid){
      c.strokeStyle=lava?'#512f33':b.type==='water'?'#294c59':'#425d54';c.lineWidth=9;c.stroke();
      c.strokeStyle=lava?'#ffae64':'#b0c4a0';c.lineWidth=2;c.stroke();
    }
    if(b.type!=='brush')for(let i=0;i<Math.min(85,w*.46);i++){
      const x=left+rng()*w|0,y=top+rng()*h|0,n=3+rng()*12|0;
      c.strokeStyle=lava?(i%4?'#db783d':'#ffcf75'):b.type==='water'?'#91c4cb':b.type==='ice'?'#e2f1e7':b.type==='sand'?'#dbb77e':'#a6ba99';
      c.globalAlpha=.35+rng()*.45;c.lineWidth=i%5?1:2;c.beginPath();c.moveTo(x,y);
      if(lava||b.type==='ice'){c.lineTo(x+n*.4,y-4);c.lineTo(x+n,y-2);if(!i||i%5===0)c.lineTo(x+n+6,y-8);}
      else{c.lineTo(x+n,y);c.lineTo(x+n+3,y-2);}
      c.stroke();
    }c.restore();
  }
  function flora(c,b,rng,theme){
    const [x,y]=b.points[0];c.save();c.translate(x,y);
    const ellipse=(col,x,y,rx,ry)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
    const px=8+rng()*8,py=15+rng()*5;
    ellipse('#283e2c65',px,py+2,13,7);
    if(b.type==='forest'){
      c.fillStyle='#4a3d2c';c.fillRect(px-1,py-4,4,9);
      const cols=theme==='frost'?['#365951','#52766b','#87a698','#cae2d7']:['#254530','#37613d','#58814b','#88a86c'];
      for(let j=0;j<9;j++){const a=j*2.39,rad=2+j*.88,dx=Math.cos(a)*rad,dy=Math.sin(a)*rad*.65;
        const n=5+rng()*4;ellipse(cols[j%3],px+dx,py-6+dy,n,n*.73);
        ellipse(cols[j%3+1],px+dx-1,py-8+dy,n*.63,n*.42);
      }
      for(let j=0;j<13;j++){c.fillStyle=cols[1+j%3];c.fillRect(px+rng()*16-8,py-14+rng()*12,1.2,1);}
    }else if(b.type==='mushroom'){
      const n=rng()>.56?2:1;
      for(let i=0;i<n;i++){
        const x=px+(i?7:-2),y=py+(i?4:-2),z=i?.64:1+(rng()-.5)*.25;
        c.save();c.translate(x,y);c.scale(z,z);ellipse('#31382970',2,5,9,3);
        c.fillStyle='#e8ce9f';c.beginPath();c.moveTo(-2,-4);c.quadraticCurveTo(0,0,-3,5);c.quadraticCurveTo(0,7,3,5);c.lineTo(2,-4);c.fill();
        ellipse('#795444',0,-2,8.5,3.3);
        c.fillStyle=i?'#a17b53':'#a85e4d';c.beginPath();c.moveTo(-9,-3);c.bezierCurveTo(-7,-12,4,-14,8,-6);c.quadraticCurveTo(13,1,-9,-3);c.fill();
        ellipse('#d29166',-2,-8,4.4,2.2);ellipse('#e8b98a',-4,-9,1.4,.8);ellipse('#e8b98a',3,-7,1.2,.8);c.restore();
      }
    }else{
      for(let j=0;j<27;j++){
        const bx=px+(rng()-.5)*28,by=py+(rng()-.5)*17,h=4+rng()*10,lean=(rng()-.5)*10;
        c.fillStyle=['#354e32','#5c773d','#81934b','#a7a25f'][j%4];
        c.beginPath();c.moveTo(bx-1,by);c.quadraticCurveTo(bx+lean*.1,by-h*.65,bx+lean,by-h);
        c.quadraticCurveTo(bx+lean*.65,by-h*.3,bx+1,by);c.fill();
      }
    }c.restore();
  }
  function wall(c,b,p){
    const {x,y,w,h}=b,brick=b.material==='brick',steel=b.permanent;
    const r=(col,a,d,w,h)=>{c.fillStyle=col;c.fillRect(x+a,y+d,w,h);};
    if(!b.hp){const a=b.impact||0;for(let i=0;i<11;i++)r(i%2?'#a87f65':'#66594b',8+Math.cos(a)*(i*2)+(i*7)%14-7,8+Math.sin(a)*(i*2)+(i*11)%14-7,3+i%3,2);return;}
    if(brick){
      const broken=b.hp<b.maxHp,shape=broken?SiegeWorld.brickShape(b):null;
      const path=pts=>{c.beginPath();pts.forEach(([a,d],i)=>i?c.lineTo(a,d):c.moveTo(a,d));};
      c.save();
      if(shape){path(shape);c.closePath();c.clip();}
      r('#392b25',0,0,w,h);r('#a56e4d',1,1,w-2,h-2);
      const rowH=(h-2)/3;
      for(let row=0;row<3;row++){
        const yy=1+row*rowH;r(row%2?'#a56e4d':'#946044',1,yy,w-2,rowH-1.2);
        r('#dca582',1,yy,w-2,1.1);r('#674530',1,yy+rowH-2.1,w-2,.9);
        for(let xx=(row%2?4.5:8.5);xx<w-3;xx+=9.5)r('#392b25',1+xx,yy,1.1,rowH-1.2);
      }
      c.strokeStyle='#e4b78e40';c.lineWidth=1;c.strokeRect(x+1.5,y+1.5,w-3,h-3);c.restore();
      if(shape){
        path(shape.slice(2));c.strokeStyle='#30291de0';c.lineWidth=1.2;c.stroke();
        // Scatter rubble in the missing, incoming half, as in the V2 tile sprite.
        const a=b.impact||0,ux=Math.cos(a),uy=Math.sin(a);
        for(let i=0;i<4;i++)r(i%2?'#8b573f':'#b47c58',w/2-ux*(6+i%2*4)-uy*(i*5-7),h/2-uy*(6+i%2*4)+ux*(i*5-7),2.4,1.8);
      }
    }else{
      r('#19252370',3,4,w,h);r('#353e42',0,-3,w,h+3);
      r(steel?'#66767b':'#877f67',1,-3,w-2,h-1);r(steel?'#b5c8c3':'#d1bc8d',2,-3,w-4,3);
      r('#424d50',4,3,16,12);for(let k=0;k<3;k++)r(steel?'#91a4a5':'#beab75',6,5+k*3,12,1);
      for(const a of [2,19])for(const d of [1,17])r('#d9d6b9',a,d,2,2);
    }
  }
  return {plate,ground,skin,flora,wall};
})();
