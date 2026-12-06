// © 2026 Hublot Cheung · Articulated Canvas rigs and command-support choreography.
const ArmoryArt=(()=>{
  function rig(c,style,pal,time,remaining,dir,detail){
    c.save();c.rotate(-dir);const facing=Math.cos(dir)<-.05?-1:1;
    const open=Math.min(1,(12-remaining)*3+.12),step=Math.sin(time*5),ink='#19282c';
    c.scale(facing*(.62+.38*open),.58+.42*open);c.translate(0,4);
    const poly=(fill,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1.3;c.stroke();};
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const link=(x,y,X,Y,w,col)=>{c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=ink;c.lineWidth=w+2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();};
    const hub=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();box('#a5b1aa',x-1,y-1,3,3);};
    const tank=style==='assault',smith=style==='engineer',body=tank?'#827762':smith?'#bd854b':'#608ba2',hi=tank?'#c8ba96':smith?'#efbe70':'#c1e9e5',glow=tank?'#ffab56':smith?'#8fffc5':'#8de7ff';
    for(const side of [-1,1]){
      const x=side*(tank?11:8),k=x+side*(tank?5:smith?2:8),y=12+step*side*2;
      link(x,3,k,y,tank?9:5,body);hub(k,y,3.5);link(k,y,k-side*2,23,tank?7:4,hi);
      poly(body,[[k-5,20],[k+4,20],[k+9,26],[k-7,26]]);box(ink,k-6,26,14,2);
    }
    if(tank){
      // Siege knight: asymmetrical slab shield, recoil carriage and belt-fed cannon.
      poly(body,[[-18,-25],[11,-27],[20,-16],[13,1],[0,8],[-16,0],[-22,-14]]);
      poly(hi,[[-20,-21],[-9,-27],[12,-26],[15,-21],[-4,-17]]);
      poly('#4d6263',[[-29,-18],[-18,-22],[-10,-13],[-13,10],[-23,18],[-32,7]]);
      poly(hi,[[-28,-16],[-21,-19],[-16,-14],[-18,5],[-23,10],[-29,4]]);
      for(let j=0;j<3;j++)box('#5b5546',-26,-11+j*5,9,2);
      link(13,-17,21,-5,9,body);hub(20,-5,5);
      poly('#47565a',[[14,-9],[38,-12],[44,-8],[44,-2],[19,3],[12,0]]);
      box('#ccd3c0',25,-10,17,2);box(ink,39,-12,7,12);box(glow,42,-9,2,5);
      for(let j=0;j<4;j++)box('#e3b76e',10+j*3,1-j%2,2,5);
      poly(body,[[-9,-29],[-6,-37],[4,-39],[11,-33],[9,-26],[-6,-24]]);
      box(glow,0,-32,10,3);box('#514b42',-8,-4,16,4);
    }else if(smith){
      // Field artificer: suspended backpack coils, offset shoulder crane and open manipulator.
      for(const x of [-16,-6]){box(ink,x-3,-33,8,27);for(let j=0;j<5;j++)box(j%2?glow:'#688e72',x-2,-30+4*j,6,2);}
      poly(body,[[-13,-21],[-5,-26],[9,-22],[14,-10],[9,1],[-4,6],[-13,-2]]);
      box('#374846',-9,-17,14,12);box(glow,-6,-14,8,5);
      link(-12,-17,-21,-28,4,hi);link(-21,-28,-32,-16,3,body);hub(-21,-28,4);
      link(-32,-16,-32,-5,1.5,'#b9cec6');link(-32,-5,-36,-1,2,hi);link(-32,-5,-29,-1,2,hi);
      link(12,-17,23,-8,6,body);hub(23,-8,4);link(23,-8,32,-15,4,hi);
      link(31,-14,38,-19,2,glow);link(31,-12,39,-12,2,glow);
      poly(hi,[[-6,-27],[-6,-34],[2,-36],[9,-31],[8,-26],[1,-23]]);
      box(ink,0,-32,10,5);box(glow,4,-31,4,3);link(0,-34,-4,-41,1,pal.stripe);
    }else{
      // Aerial lancer: swept double wings, narrow waist, split tail and long energy lance.
      const lift=Math.sin(time*6)*2;
      for(const s of [-1,1]){
        poly('#405c76',[[s*7,-17],[s*18,-23],[s*40,-35-lift],[s*28,-12],[s*12,-3]]);
        poly(hi,[[s*14,-16],[s*35,-29-lift],[s*21,-12],[s*10,-7]]);
        poly(body,[[s*10,-5],[s*29,-11],[s*20,2],[s*11,7]]);
        link(s*8,-16,s*15,-6,4,body);hub(s*15,-6,2.5);
        poly(glow,[[s*9,7],[s*15,6],[s*18,17+3*step],[s*12,12]]);
      }
      poly(body,[[-9,-21],[2,-25],[11,-18],[7,-4],[1,6],[-6,-4]]);
      poly(hi,[[-5,-19],[4,-21],[7,-16],[0,-8]]);
      link(15,-6,24,-12,3,hi);link(18,-4,38,-26,2,'#72848e');
      poly(glow,[[31,-21],[47,-39],[39,-23],[32,-18]]);
      poly(hi,[[-6,-27],[-11,-39],[-1,-34],[6,-37],[9,-29],[4,-23]]);
      box('#27445c',0,-31,8,4);box(glow,4,-30,4,2);
    }
    if(tank){
      poly('#675f51',[[-15,-17],[-5,-18],[-6,-10],[-13,-8]]);
      for(const x of [-12,-8,-4])box('#c6b299',x,-16,2,4);
      poly('#5d6765',[[1,-17],[12,-18],[10,-10],[2,-8]]);box('#efd096',5,-15,6,2);
      for(const x of [-13,9]){box('#574f46',x,3,7,5);box('#baac8a',x,3,7,1);}
      box('#b8a688',-7,-36,6,2);box('#5b5349',-5,-29,4,2);
    }else if(smith){
      for(let j=0;j<3;j++)box(j%2?'#302e29':'#f4c884',-11+j*3,-1,3,4);
      link(11,-12,17,-4,1.7,'#d5cec3');link(-14,-17,-19,-24,1.6,'#c0d3be');
      box('#e2bf8b',-6,4,8,2);box('#5ce1bd',-14,-27,2,7);
    }else{
      for(const s of [-1,1]){link(s*15,-13,s*29,-24,1,'#d1fcf2');link(s*10,2,s*20,-4,1.2,'#8cacc6');}
      poly('#34536f',[[-5,-10],[0,-7],[5,-12],[1,1],[-2,2]]);
    }
    box(pal.stripe,-5,-5,9,2);
    if(detail){for(const [x,y] of [[-8,-19],[6,-17],[-5,1],[7,0]])box('#ecddbd',x,y,1.6,1.6);}
    c.restore();
  }
  function command(c,type,x,y,t,size=1,detail=true){
    c.save();c.translate(x,y);c.scale(size,size);t=Math.max(0,Math.min(1,t));const tau=2*Math.PI;
    const line=(pts,color,w)=>{c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.strokeStyle=color;c.lineWidth=w;c.stroke();};
    const ring=(r,color,from=0,to=tau)=>{c.beginPath();c.ellipse(0,0,Math.max(1,r),Math.max(1,r*.56),0,from,to);c.strokeStyle=color;c.lineWidth=2;c.stroke();};
    const col=type==='strike'?'#ffc37a':type==='emp'?'#c1a9ff':'#91f0bc';
    if(type==='strike'){
      for(let i=0;i<4;i++){const a=i*tau/4;ring(34-t*20,col,a+.12,a+.9);}
      for(let i=0;i<3;i++){const f=(t*1.5-i*.12);if(f<0||f>1)continue;const a=-43+f*47+i*6,b=-52+f*50;line([[a-14,b-18],[a,b]],'#df7853',4);line([[a-6,b-8],[a,b]],'#fff0bd',2);}
      if(t>.64)ring((t-.64)*104,'#ffdb92');
    }else if(type==='repair'){
      ring(22+t*14,'#6db698');for(const s of [-1,1]){
        const dx=s*(23+Math.sin(t*tau)*5),dy=-17+Math.cos(t*tau+s)*3;c.fillStyle='#b9c7a6';c.fillRect(dx-5,dy-3,10,6);
        line([[dx-9,dy-4],[dx+9,dy-4]],col,2);line([[dx,dy+2],[s*4,2]],'#83efb677',2);}
      c.fillStyle=col;c.fillRect(-2,-9,4,13);c.fillRect(-7,-5,14,4);
    }else{
      for(let i=0;i<3;i++)ring(5+((t+i/3)%1)*38,col);
      for(let i=0;i<5;i++){const a=i*tau/5+t*2,r=9+t*22;line([[0,0],[Math.cos(a+.3)*r*.45,Math.sin(a+.3)*r*.5],[Math.cos(a-.12)*r*.7,Math.sin(a-.12)*r*.5],[Math.cos(a)*r,Math.sin(a)*r*.75]],i%2?col:'#e8edff',1.5);}
    }
    if(detail)for(let i=0;i<15;i++){const a=i*2.4,r=(t*35+i*7)%41;c.fillStyle=i%3?col:'#fff4d5';c.fillRect(Math.cos(a)*r,Math.sin(a)*r*.6-t*9,2,2);}
    c.restore();
  }
  return {rig,command};
})();
