// © 2026 Hublot Cheung · Read-only expedition plates. All geometry here is paint.
const FieldScenery=(()=>{
  // Primary landmark, secondary landmark, small props; hazard imagery stays inside actual hazards.
  const decks={
    foundry:['industrial:0','industrial:2','industrial:1','industrial:4','industrial:3','industrial:5'],
    desert:['desert:2','desert:1','desert:0','desert:3','desert:4','desert:5'],
    frost:['blizzard:1','snow:1','blizzard:2','snow:4','snow:5','blizzard:3'],
    jurassic:['jurassic:0','jurassic:1','rainforest:2','jurassic:3','jurassic:2','rainforest:5'],
    arcade:['mushroom:0','mushroom:1','mushroom:5','mushroom:3','mushroom:2','mushroom:4'],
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
  return {plate,ground,skin};
})();
