// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
Object.assign(Game.prototype,{
  drawTerrain(g,theme,rng){
    const profiles={
      industrial:['#677885','#e0c18b','slab'],
      wasteland:['#897262','#d7bfa0','crater'],
      rainforest:['#51755a','#a3af72','grove'],
      snow:['#a2bcc5','#f5faf4','drift'],
      jurassic:['#8c8261','#dacaa0','strata'],
      mushroom:['#7a9570','#d8d7a4','grove'],
      desert:['#b28c61','#edd6a7','dune'],
      volcano:['#514b49','#b2795b','fault'],
      neon:['#525c79','#8aaac4','street'],
      cyberpunk:['#53596d','#9b94ba','circuit'],
      blizzard:['#889eac','#d5e8ec','ice'],
      heroes:['#8294a8','#c6d3d6','plaza']
    };
    const [dark,light,kind]=profiles[theme.id]||profiles.industrial;
    g.save();g.translate(FIELD.x,FIELD.y);
    // Large quiet regions anchor the props in one continuous material.
    for(let i=0;i<14;i++){
      const x=rng()*FIELD.w,y=rng()*FIELD.h,r=55+rng()*120;
      const wash=g.createRadialGradient(x,y,5,x,y,r);
      wash.addColorStop(0,hexA(i%2?light:dark,.14));wash.addColorStop(1,hexA(dark,0));
      g.fillStyle=wash;g.fillRect(x-r,y-r,r*2,r*2);
    }
    if(['slab','street','circuit','plaza'].includes(kind)){
      const size=kind==='slab'?112:kind==='plaza'?84:168;
      g.strokeStyle=hexA(dark,.18);g.lineWidth=1;
      for(let y=0;y<FIELD.h;y+=size)for(let x=0;x<FIELD.w;x+=size){
        g.strokeRect(x+.5,y+.5,size,size);
        g.fillStyle=hexA(light,.12);g.fillRect(x+2,y+2,size-4,2);
        if(kind==='slab'){
          g.fillStyle=hexA(dark,.35);
          for(const [dx,dy] of [[5,5],[size-5,5],[5,size-5],[size-5,size-5]])g.fillRect(x+dx,y+dy,2,2);
        }
      }
      if(kind==='street'){
        g.fillStyle=hexA(dark,.3);g.fillRect(0,FIELD.h*.45,FIELD.w,65);
        g.strokeStyle=hexA(light,.4);g.setLineDash([22,18]);g.lineWidth=2;
        g.beginPath();g.moveTo(0,FIELD.h*.45+32);g.lineTo(FIELD.w,FIELD.h*.45+32);g.stroke();g.setLineDash([]);
      }else if(kind==='circuit'){
        for(let i=0;i<5;i++){
          const y=74+i*123;
          g.strokeStyle=hexA(light,.23);g.lineWidth=2;
          g.beginPath();g.moveTo(0,y);g.lineTo(120+i*30,y);g.lineTo(156+i*30,y-36);g.lineTo(FIELD.w,y-36);g.stroke();
        }
      }
    }else{
      for(let i=0;i<18;i++){
        const y=i*43-40,offset=rng()*55;
        g.strokeStyle=hexA(i%3?dark:light,kind==='strata'?.19:.14);
        g.lineWidth=['ice','fault'].includes(kind)?1.5:3+rng()*9;
        g.beginPath();g.moveTo(-30,y+offset);
        if(['ice','fault'].includes(kind)){
          for(let x=0;x<=FIELD.w+60;x+=55)g.lineTo(x,y+rng()*38-x*.17);
        }else g.bezierCurveTo(160,y-50,410,y+100,FIELD.w+30,y-40);
        g.stroke();
      }
      if(kind==='grove'||kind==='crater'){
        for(let i=0;i<25;i++){
          const x=rng()*FIELD.w,y=rng()*FIELD.h,r=8+rng()*24;
          g.fillStyle=hexA(dark,.1);g.beginPath();g.ellipse(x,y,r*1.7,r,.3,0,TAU);g.fill();
          g.strokeStyle=hexA(light,.22);g.lineWidth=1;g.beginPath();g.ellipse(x-1,y-2,r*1.7,r,.3,Math.PI,TAU);g.stroke();
        }
      }
    }
    g.restore();
  }
});
