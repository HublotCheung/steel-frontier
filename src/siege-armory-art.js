// © 2026 Hublot Cheung · Articulated Canvas rigs and command-support choreography.
const ArmoryArt=(()=>{
  function rig(c,style,pal,time,p,detail){
    const clamp=v=>Math.max(0,Math.min(1,v)),age=at=>at==null?Infinity:Math.max(0,time-at);
    const tank=style==='assault',smith=style==='engineer',air=!tank&&!smith;
    const deploy=clamp((12-p.mech)/.58),fold=clamp(p.mech/.36),open=Math.sin(deploy*Math.PI/2)*fold;
    const shot=age(p.shotAt),kick=(1-clamp(shot/(tank?.34:smith?.25:.19)))**2;
    const hit=1-clamp(age(p.hitAt)/.26),land=1-clamp(age(p.landedAt)/.26);
    const leap=p.leap?Math.sin(clamp(p.leap.t/.6)*Math.PI):0,boost=clamp((p.dashTime||0)*6);
    const run=p.motion||0,cycle=(p.stride||0)*Math.PI*2/(tank?60:smith?45:36);
    const step=Math.sin(cycle)*run,bob=Math.abs(step)*(tank?2:smith?3:4);
    const aim=kick>.02?(p.shotDir??p.dir):(p.aimDir??p.dir),facing=Math.cos(aim)<-.05?-1:1;
    const pitch=Math.sin(aim)*.55,ink='#19282c';
    c.save();c.scale(facing,1);
    const poly=(fill,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1.3;c.stroke();};
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const link=(x,y,X,Y,w,col)=>{c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=ink;c.lineWidth=w+2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();};
    const hub=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();box('#a5b1aa',x-1,y-1,3,3);};
    const body=tank?'#827762':smith?'#bd854b':'#608ba2',hi=tank?'#c8ba96':smith?'#efbe70':'#c1e9e5',glow=tank?'#ffab56':smith?'#8fffc5':'#8de7ff';
    function sparks(x,y,amount,spread,count,back=1){
      if(amount<=0)return;
      c.save();c.globalAlpha=amount*.85;
      for(let i=0;i<count;i++){
        const a=i*2.4,r=(.25+i/count)*spread;
        const dx=Math.cos(a)*r+back*spread*.7,dy=Math.sin(a)*r*.65;
        link(x+dx,y+dy,x+dx+back*(3+i%4),y+dy-2,i%3?1:2,i%3?glow:'#fff3d0');
      }
      c.restore();
    }
    if(deploy<1){
      c.save();c.globalAlpha=(1-deploy)*.85;c.strokeStyle=glow;c.lineWidth=2;
      const ring=19+deploy*39;c.beginPath();c.ellipse(0,21,ring,ring*.33,0,0,Math.PI*2);c.stroke();c.restore();
      sparks(0,11,1-deploy,18+deploy*32,detail?15:6,0);
    }
    const trail=Math.max(boost,leap,air?run*.65:0);
    if(trail>.08){
      c.save();c.globalAlpha=trail*.48;
      for(let i=0;i<(detail?4:2);i++){
        const x=-14-i*10,y=13-i*4;
        poly(i%2?hi:body,[[x+13,y-11],[x-4,y-13],[x-18,y+4],[x+1,y+7]]);
      }
      c.restore();sparks(-17,18,trail,16+trail*11,detail?10:4,-1);
    }
    sparks(0,25,land,25,detail?10:4,0);
    const traversal=1-clamp(age(p.skillAt)/.58),exit=1-fold;
    if(exit>0)sparks(0,0,exit,22+exit*32,detail?19:7,0);
    if(traversal>0){
      c.save();c.globalAlpha=traversal*.77;c.strokeStyle=glow;c.lineWidth=2;
      const spread=22+(1-traversal)*42;
      if(smith){for(const side of [-1,1])c.strokeRect(side*15-10,13-spread*.16,20,spread*.43);}
      else{c.beginPath();c.ellipse(0,24,spread,spread*.31,0,0,Math.PI*2);c.stroke();}
      c.restore();
    }
    if(shot<(tank?.46:.24)){
      const f=clamp(shot/(tank?.46:.24));
      c.save();c.globalAlpha=(1-f)*.7;
      if(tank){
        c.strokeStyle=glow;c.lineWidth=2;c.beginPath();c.ellipse(36+f*10,-1,7+f*14,12+f*10,pitch,0,Math.PI*2);c.stroke();
        for(let i=0;i<4;i++)box(i%2?'#e6c682':'#8d623e',12-i*4-f*(7+i*5),-7-f*(13-i*2),3,6);
      }else if(smith){
        for(let i=0;i<3;i++)link(19+i*5,-13+i*2,24+i*5,-19+Math.sin(time*71+i)*7,1,glow);
      }else{
        for(const y of [-15,-8])poly(glow,[[20,y],[37+f*16,y-3],[24,y+2]]);
      }
      c.restore();
    }
    if(!air&&run>.2)sparks(-10,25,Math.abs(step)*.6,12,detail?6:2,-1);
    c.scale(.64+.36*open,.49+.51*open);c.translate(0,4+land*5-bob-air*leap*4);
    for(const side of [-1,1]){
      const swing=step*side,h=Math.max(0,swing),x=side*(tank?11:8);
      const foot=x+side*(tank?4:smith?2:7)+swing*(tank?9:smith?11:13)-leap*(side>0?3:13);
      const yFoot=24-h*(tank?4:smith?7:9)-leap*(side>0?12:4)+bob;
      const k=(x+foot)*.5+4*h+leap*7,y=12-h*4-leap*3;
      link(x,3,k,y,tank?9:5,body);hub(k,y,3.5);link(k,y,foot,yFoot,tank?7:4,hi);
      poly(body,[[foot-5,yFoot-4],[foot+4,yFoot-4],[foot+9,yFoot+2],[foot-7,yFoot+2]]);box(ink,foot-6,yFoot+2,14,2);
    }
    c.save();c.translate(-3*hit,2*hit);c.rotate((tank?.1:smith?.16:.24)*run+.24*boost-.16*hit+.5*(1-open));
    const arm=(x,y,angle,back,draw)=>{
      c.save();c.translate(x-back,y);c.rotate(angle);c.translate(-x,-y);draw();c.restore();
    };
    const flare=(x,y,length)=>{
      const flash=(1-clamp(shot/.105))**.55;
      if(flash>0){
        c.save();c.globalAlpha=flash;
        poly(glow,[[x-3,y-3],[x+length*.4,y-7],[x+length,y],[x+length*.39,y+6],[x-3,y+3]]);
        box('#fff4c6',x,y-1,length*.66,3);c.restore();
        sparks(x,y,flash,14,detail?7:3);
      }
    };
    if(tank){
      // Siege knight: asymmetrical slab shield, recoil carriage and belt-fed cannon.
      poly(body,[[-18,-25],[11,-27],[20,-16],[13,1],[0,8],[-16,0],[-22,-14]]);
      poly(hi,[[-20,-21],[-9,-27],[12,-26],[15,-21],[-4,-17]]);
      arm(-18,-13,-.20*step+.36*hit-.32*boost,0,()=>{
        poly('#4d6263',[[-29,-18],[-18,-22],[-10,-13],[-13,10],[-23,18],[-32,7]]);
        poly(hi,[[-28,-16],[-21,-19],[-16,-14],[-18,5],[-23,10],[-29,4]]);
        for(let j=0;j<3;j++)box('#5b5546',-26,-11+j*5,9,2);
      });
      arm(13,-17,pitch-.29*kick+.24*(1-open),kick*10,()=>{
        link(13,-17,21,-5,9,body);hub(20,-5,5);
        poly('#47565a',[[14,-9],[38,-12],[44,-8],[44,-2],[19,3],[12,0]]);
        box('#ccd3c0',25,-10,17,2);box(ink,39,-12,7,12);box(glow,42,-9,2,5);
        for(let j=0;j<4;j++)box('#e3b76e',10+j*3,1-j%2,2,5);
        flare(45,-6,29);
      });
      poly(body,[[-9,-29],[-6,-37],[4,-39],[11,-33],[9,-26],[-6,-24]]);
      box(glow,0,-32,10,3);box('#514b42',-8,-4,16,4);
    }else if(smith){
      // Field artificer: suspended backpack coils, offset shoulder crane and open manipulator.
      for(const x of [-16,-6]){box(ink,x-3,-33,8,27);for(let j=0;j<5;j++)box(j%2?glow:'#688e72',x-2,-30+4*j,6,2);}
      poly(body,[[-13,-21],[-5,-26],[9,-22],[14,-10],[9,1],[-4,6],[-13,-2]]);
      box('#374846',-9,-17,14,12);box(glow,-6,-14,8,5);
      arm(-12,-17,-.3*step-.45*boost+.55*(1-open),0,()=>{
        link(-12,-17,-21,-28,4,hi);link(-21,-28,-32,-16,3,body);hub(-21,-28,4);
        link(-32,-16,-32,-5,1.5,'#b9cec6');link(-32,-5,-36,-1-4*boost,2,hi);link(-32,-5,-29,-1+3*boost,2,hi);
      });
      arm(12,-17,pitch-.37*kick+.2*step+.7*(1-open),0,()=>{
        const elbow=23+6*kick,tip=32+10*kick;
        link(12,-17,elbow,-8,6,body);hub(elbow,-8,4);link(elbow,-8,tip,-15,4,hi);
        link(tip-1,-14,tip+6,-19-4*kick,2,glow);link(tip-1,-12,tip+7,-12+4*kick,2,glow);
        if(shot<.15)link(tip+6,-19-4*kick,tip+11+5*kick,-16,2,'#fff3c0');
        flare(tip+6,-16,18);
      });
      poly(hi,[[-6,-27],[-6,-34],[2,-36],[9,-31],[8,-26],[1,-23]]);
      box(ink,0,-32,10,5);box(glow,4,-31,4,3);link(0,-34,-4,-41,1,pal.stripe);
    }else{
      // Aerial lancer: swept double wings, narrow waist, split tail and long energy lance.
      const lift=Math.sin(time*6)*1.5+leap*11+run*5;
      for(const s of [-1,1]){
        c.save();c.translate(s*9,-12);c.rotate(s*(.8*(1-open)-.25*leap+.17*hit));c.translate(-s*9,12);
        poly('#405c76',[[s*7,-17],[s*18,-23],[s*40,-35-lift],[s*28,-12],[s*12,-3]]);
        poly(hi,[[s*14,-16],[s*35,-29-lift],[s*21,-12],[s*10,-7]]);
        poly(body,[[s*10,-5],[s*29,-11],[s*20,2],[s*11,7]]);
        link(s*8,-16,s*15,-6,4,body);hub(s*15,-6,2.5);
        poly(glow,[[s*9,7],[s*15,6],[s*18,17+3*step],[s*12,12]]);
        if(trail>.08)poly(glow,[[s*12,11],[s*16,11],[s*19,17+trail*14],[s*14,15]]);
        c.restore();
      }
      poly(body,[[-9,-21],[2,-25],[11,-18],[7,-4],[1,6],[-6,-4]]);
      poly(hi,[[-5,-19],[4,-21],[7,-16],[0,-8]]);
      arm(11,-7,pitch+.48*kick+.4*leap+.9*(1-open),kick*4,()=>{
        link(15,-6,24,-12,3,hi);link(18,-4,38,-26,2,'#72848e');
        poly(glow,[[31,-21],[47,-39],[39,-23],[32,-18]]);flare(43,-32,23);
      });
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
    c.restore();sparks(-5,-14,hit,17+(1-hit)*16,detail?9:4,-1);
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
  const recipes={
    bore:['#ff9862','spokes'],loader:['#ffd878','ticks'],leech:['#ff89c3','inward'],blast:['#ffa960','blast'],
    plate:['#9afbe9','shield'],regen:['#9eee9c','cross'],turret:['#f7c783','aim'],discount:['#75dfc2','grid'],
    income:['#ffe08a','coins'],medic:['#8df9ba','ripple'],ultimate:['#dfaaff','pillar'],engine:['#aeeaf6','wake'],
    slow:['#a5eaff','snow'],dash:['#b7a0ff','chevron'],chain:['#c6b6ff','arc']
  };
  function gear(c,id,x,y,t,size=40,detail=true,seed=1){
    const item=Ironclash.GEAR[id],key=item?Object.keys(item.effects)[0]:id,recipe=recipes[key];
    if(!recipe)return;
    const [color,shape]=recipe,accent=item?.theme?SiegeWorld.THEMES[item.theme].accent:color;
    t=Math.max(0,Math.min(1,t));c.save();c.translate(x,y);c.strokeStyle=color;c.fillStyle=accent;
    c.globalAlpha=1-t;c.lineWidth=1.7;
    const ring=(r,lo=0,hi=Math.PI*2)=>{c.beginPath();c.ellipse(0,0,r,r*.65,0,lo,hi);c.stroke();};
    const line=points=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
    const radius=size*(.2+t*.8);
    if(shape==='blast'||shape==='ripple'){ring(radius);ring(Math.max(2,radius*.69));}
    if(shape==='shield')line([[-radius,-radius*.46],[0,-radius*.85],[radius,-radius*.46],[radius*.65,radius*.52],[0,radius*.85],[-radius*.65,radius*.52],[-radius,-radius*.46]]);
    if(shape==='aim'||shape==='ticks')for(let j=0;j<4;j++)ring(radius,j*Math.PI/2+.18,j*Math.PI/2+.97);
    if(shape==='grid')for(const scale of [1,.62])c.strokeRect(-radius*scale*.7,-radius*scale*.5,radius*scale*1.4,radius*scale);
    if(shape==='pillar')for(const dx of [-.3,0,.3])line([[dx*radius,8],[dx*radius,-radius*1.4]]);
    if(shape==='chevron')for(const dy of [-.3,.12,.54])line([[-radius*.5,dy*radius],[0,(dy-.35)*radius],[radius*.5,dy*radius]]);
    const n=detail?18:7;
    for(let i=0;i<n;i++){
      const a=i*2.399+seed*.17,r=(shape==='inward'?1-t:.17+t*.83)*size*(.56+(i%5)*.10);
      let px=Math.cos(a)*r,py=Math.sin(a)*r*.66;
      if(shape==='cross'||shape==='coins'||shape==='pillar')py-=t*size*.62;
      if(shape==='wake'){px=-Math.abs(px)*1.6;py*=.43;}
      c.fillStyle=i%4?accent:'#fff1ce';c.strokeStyle=i%3?color:'#fff1ce';
      if(shape==='cross'){c.fillRect(px-2,py-1,5,2);c.fillRect(px,py-3,1,6);}
      else if(shape==='snow'){line([[px-3,py],[px+3,py]]);line([[px-1,py-3],[px+1,py+3]]);}
      else if(shape==='arc'){line([[px,py],[px+3,py-4],[px+6,py],[px+10,py-3]]);}
      else if(shape==='spokes'||shape==='inward'||shape==='wake')line([[px,py],[px+Math.cos(a)*8,py+Math.sin(a)*5]]);
      else c.fillRect(px,py,shape==='coins'?4:2.5,shape==='coins'?5:2);
    }
    c.restore();
  }
  // The same equipment silhouette and effect recipe are used by the codex, drops and pickups.
  function equipment(c,id,x,y,time,{level=1,size=32,detail=true,label=true,burst=0}={}){
    const item=Ironclash.GEAR[id];if(!item)return;
    const key=Object.keys(item.effects)[0],color=['','#83cbe8','#c49af6','#ffd47b'][level]||'#83cbe8';
    const phase=((time%1.35)+1.35)%1.35/1.35,accent=item.theme?SiegeWorld.THEMES[item.theme].accent:recipes[key][0];
    gear(c,id,x,y,.12+phase*.62,size*(1+burst*.5),detail,7);
    c.save();c.translate(x,y-Math.sin(time*3)*2);c.scale(size/32,size/32);
    c.fillStyle='#0d211ec9';c.strokeStyle=color;c.lineWidth=1.2;
    c.beginPath();c.ellipse(0,12,18,6,0,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#2c4543';c.strokeStyle=accent;c.lineWidth=1.5;
    const box=(x,y,w,h)=>{c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);};
    const line=pts=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
    if(['bore','blast','slow'].includes(key)){
      for(const dx of [-7,3]){box(dx,-5,5,16);c.fillStyle=accent;c.beginPath();c.moveTo(dx,-5);c.lineTo(dx+2.5,-12);c.lineTo(dx+5,-5);c.fill();c.fillStyle='#2c4543';}
      if(key==='blast'){c.strokeStyle=color;line([[-13,-9],[-17,-13]]);line([[12,-10],[17,-14]]);}
      if(key==='slow'){line([[-13,0],[13,0]]);line([[0,-15],[0,12]]);}
    }else if(key==='plate'){
      c.beginPath();for(const [i,p] of [[-11,-10],[0,-14],[11,-10],[8,6],[0,13],[-8,6]].entries())i?c.lineTo(...p):c.moveTo(...p);c.closePath();c.fill();c.stroke();
      line([[0,-10],[0,8]]);line([[-7,-6],[7,-6]]);
    }else if(['engine','loader','dash'].includes(key)){
      box(-12,-8,24,18);c.beginPath();c.arc(0,1,6,0,Math.PI*2);c.stroke();
      for(let i=0;i<5;i++){const a=time*2+i*Math.PI*2/5;line([[0,1],[Math.cos(a)*5,1+Math.sin(a)*5]]);}
      for(const dx of [-9,5])box(dx,-13,4,5);
      if(key==='engine'){c.fillStyle=color;c.fillRect(-9,12,4,4+phase*4);c.fillRect(5,12,4,4+phase*4);}
    }else if(['regen','leech','medic'].includes(key)){
      box(-11,-9,22,20);c.fillStyle=accent;c.fillRect(-2,-6,4,13);c.fillRect(-6,-2,12,4);
      if(key==='leech'){c.strokeStyle=color;line([[-15,4],[-15,-13],[3,-13]]);}
      if(key==='medic'){box(-18,-3,5,5);box(13,-3,5,5);}
    }else if(['chain','ultimate'].includes(key)){
      box(-7,-12,14,23);for(const dx of [-13,10])box(dx,-8,3,16);
      c.strokeStyle='#fff4cf';line([[2,-10],[-4,0],[4,-1],[-2,9]]);
    }else if(key==='income'){
      box(-12,-9,24,20);line([[-12,-3],[12,-3]]);c.fillStyle=accent;c.fillRect(-3,-6,6,7);
    }else if(key==='turret'){
      box(-12,2,24,9);box(-7,-6,14,11);box(-2,-16,4,13);
      c.beginPath();c.arc(0,-2,16,-2.8,-.3);c.stroke();
    }else{
      box(-10,-10,20,20);box(-5,-5,10,10);
      for(const dx of [-15,12])for(const dy of [-6,3])box(dx,dy,3,3);
    }
    if(item.theme){c.fillStyle=accent;c.fillRect(-12,13,24,2);}
    c.fillStyle=color;for(let i=0;i<level;i++)c.fillRect(-level*4+i*8,18,6,2);
    if(label){c.font='bold 9px monospace';c.textAlign='center';c.fillStyle='#13231e';c.fillRect(-15,23,30,11);c.fillStyle=color;c.fillText('LV'+level,0,32);}
    c.restore();
  }
  function brick(c,e,detail){
    const t=1-e.ttl/.52,n=e.broken?(detail?24:12):(detail?13:7);
    c.save();c.translate(e.x,e.y);c.rotate(e.angle);c.translate(e.broken?0:-(e.size||28)/4,0);c.globalAlpha=1-t;
    for(let i=0;i<n;i++){
      const a=(i%9-4)*.18,r=(6+i*3%39)*(e.broken?1:.54);
      c.save();c.translate(Math.cos(a)*r*t,Math.sin(a)*r*t+(i%3-1)*t*8);c.rotate(i+t*6);
      c.fillStyle=i%5===0?'#ffecad':i%3===0?'#dfb58c':'#ad694c';
      c.fillRect(-2,-1,2+i%6,e.broken?2+i%3:2);c.restore();
    }
    if(e.broken){c.fillStyle='#d5ad8560';for(let i=0;i<5;i++){c.beginPath();c.ellipse(17+t*(i+1)*7,i*6-12,3+t*8,4+t*6,0,0,Math.PI*2);c.fill();}}
    c.restore();
  }
  return {rig,command,gear,equipment,brick};
})();
