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
    const flip=rng()>.5,anchors=[[178,64,1.65],[776,500,1.55],[795,68,1],[138,483,1],[82,300,.78],[878,280,.85]];
    c.save();c.imageSmoothingEnabled=false;
    anchors.forEach(([ax,ay,z],i)=>{
      const x=(flip?960-ax:ax)+Math.round(rng()*25-12),y=ay+Math.round(rng()*13-6);
      const tile=stamp(deck[i]),w=Math.round(tile.width*z),h=Math.round(tile.height*z);
      c.drawImage(tile,Math.round(x-w/2),Math.round(y-h/2),w,h);
    });c.restore();
  }
  function ground(c,s,p,rng){
    c.save();
    const industrial=['foundry','cyber','dwarf'].includes(s.theme);
    for(let i=0;i<110;i++){
      const x=rng()*960|0,y=rng()*576|0,w=12+rng()*78|0,h=3+rng()*8|0;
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
    const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    const leaf=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
    for(let i=0;i<3;i++){
      const X=4+(i*8+rng()*4)%20,Y=8+(i*6+rng()*4)%15;
      if(b.type==='forest'){
        rect('#44392d',X-2,Y,4,9);leaf([[X-8,Y+4],[X-7,Y-3],[X-4,Y-4],[X-3,Y-10],[X+3,Y-12],[X+7,Y-5],[X+9,Y+2],[X+3,Y+5]],'#213e39');
        leaf([[X-7,Y],[X-3,Y-7],[X+2,Y-10],[X+5,Y-4],[X+1,Y-1]],theme==='frost'?'#b8d8c9':'#79a16b');rect('#547957',X+1,Y-2,5,3);
      }else if(b.type==='mushroom'){
        rect('#baa783',X-2,Y,5,8);rect('#f6deaa',X-2,Y,2,6);
        leaf([[X-8,Y],[X-6,Y-5],[X-2,Y-9],[X+3,Y-9],[X+8,Y-3],[X+8,Y],[X+3,Y+2]],i%2?'#b87790':'#bd6356');
        rect('#f5dbaa',X-4,Y-5,3,2);rect('#f5dbaa',X+2,Y-7,2,2);rect('#794e55',X-5,Y,11,2);
      }else for(let j=0;j<6;j++){const n=X+(j%3)*3-4,m=Y+j%2*4;leaf([[n-2,m],[n-4,m-8],[n,m-3],[n+2,m-11],[n+2,m]],j%2?'#719850':'#91ac64');}
    }c.restore();
  }
  function wall(c,b,p){
    const {x,y,w,h}=b,brick=b.material==='brick',steel=b.permanent;
    const r=(col,a,d,w,h)=>{c.fillStyle=col;c.fillRect(x+a,y+d,w,h);};
    if(!b.hp){for(let i=0;i<6;i++)r(i%2?'#a87f65':'#66594b',(i*7)%20,(i*13)%21,4,2);return;}
    r('#19252370',3,4,w,h);r(brick?'#523c35':'#353e42',0,-3,w,h+3);
    if(brick){for(let row=0;row<3;row++)for(let col=-1;col<2;col++){
      const left=col*12+(row%2)*6,start=Math.max(left,0),width=Math.min(w,left+11)-start;if(width<=0)continue;
      r((row+col)%2?'#b47c58':'#9e654e',start,row*8-2,width,7);r('#dca582',start,row*8-2,width,1);}
      if(b.hp<b.maxHp){c.strokeStyle='#492c29';c.lineWidth=2;c.beginPath();c.moveTo(x+9,y);c.lineTo(x+14,y+8);c.lineTo(x+8,y+13);c.lineTo(x+11,y+22);c.stroke();}
    }else{
      r(steel?'#66767b':'#877f67',1,-3,w-2,h-1);r(steel?'#b5c8c3':'#d1bc8d',2,-3,w-4,3);
      r('#424d50',4,3,16,12);for(let k=0;k<3;k++)r(steel?'#91a4a5':'#beab75',6,5+k*3,12,1);
      for(const a of [2,19])for(const d of [1,17])r('#d9d6b9',a,d,2,2);
    }
  }
  return {plate,ground,skin,flora,wall};
})();
