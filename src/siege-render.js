// © 2026 Hublot Cheung · Original procedural pixel artwork.
(function(){
  'use strict';
  const THEMES=SiegeWorld.THEMES;
  const {W,H}=Ironclash,CX=W/2,CY=H/2;
  const TEAM=[{body:'#407f78',light:'#a6d3bb',dark:'#234a48',stripe:'#86f1d4'},{body:'#994c42',light:'#df9a6e',dark:'#582d31',stripe:'#ffb775'}];
  class SiegeRenderer{
    constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');canvas.width=W;canvas.height=H;this.cache=null;}
    rect(c,x,y,w,h){this.ctx.fillStyle=c;this.ctx.fillRect(Math.round(x),Math.round(y),w,h);}
    terrain(s){
      const cache=document.createElement('canvas');cache.width=W;cache.height=H;
      const old=this.ctx;this.ctx=cache.getContext('2d');const p=THEMES[s.theme]||THEMES.foundry;
      this.rect(p.ground,0,0,W,H);
      let rnd=s.seed;const random=()=>{rnd=(rnd*1664525+1013904223)>>>0;return rnd/4294967296;};
      for(let i=0;i<(Controls.data.quality==='low'?600:2600);i++)this.rect(i%3?p.grain:p.road,random()*W,random()*H,2+Math.floor(random()*3),2);
      const c=this.ctx;c.lineJoin='round';c.lineCap='round';
      FieldScenery.ground(c,s,p,random);
      for(const b of s.patches||[]){
        const col=SiegeWorld.SURFACES[b.type].color;
        if(b.unit&&SiegeWorld.foliage(b.type)){FieldScenery.flora(c,b,random,s.theme);continue;}
        this.polygon(col,b.points);c.strokeStyle=p.edge;c.lineWidth=b.river?5:1;c.stroke();
        c.save();this.path(b.points);c.clip();
        FieldScenery.skin(c,b,random);
        if(b.type==='brush'){
          const xs=b.points.map(a=>a[0]),ys=b.points.map(a=>a[1]);
          for(let i=0;i<180;i++){
            const x=Math.min(...xs)+random()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+random()*(Math.max(...ys)-Math.min(...ys));
            this.polygon(i%3?'#779452':'#304b38',[[x-3,y],[x-5,y-9],[x,y-3],[x+3,y-12],[x+3,y]]);
          }
        }
        if(Controls.data.quality!=='low')for(let i=0;i<(b.unit?4:240);i++){
          const x=b.unit?b.points[0][0]+random()*b.unit:random()*W,y=b.unit?b.points[0][1]+random()*b.unit:random()*H;
          c.strokeStyle=b.type==='lava'?'#efb36266':b.type==='water'?'#b1e1d955':p.light+'44';
          c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y-3,x+12,y);c.stroke();
        }c.restore();
      }
      for(const b of s.bridges||[]){
        this.rect(p.edge,b.x-b.w/2,b.y-b.h/2,b.w,b.h);
        this.rect(p.road,b.x-b.w/2+4,b.y-b.h/2,b.w-8,b.h);
        for(let y=b.y-b.h/2+4;y<b.y+b.h/2;y+=11)this.rect(p.top,b.x-b.w/2+6,y,b.w-12,3);
      }
      // Quiet neutral zone, no persistent range circles or environmental labels.
      for(const x of [12,W-25]){
        this.rect(p.edge,x,20,13,H-40);this.rect(p.side,x,20,9,H-42);
        for(let y=24;y<H-22;y+=32){this.rect(p.top,x,y,10,3);this.rect(p.light,x+2,y+4,3,3);}
      }
      for(const y of [8,H-18]){
        this.rect(p.edge,24,y,W-48,10);this.rect(p.side,24,y,W-48,5);
        for(let x=40;x<W-30;x+=32)this.rect(p.light,x,y,4,3);
      }
      FieldScenery.plate(c,s,random);
      this.ctx=old;this.cache=cache;this.cacheKey=s.theme+':'+s.seed+':'+Controls.data.quality+':'+s.terrainRevision;
    }
    path(points){const c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
    polygon(color,points){
      const c=this.ctx;c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
    }
    prop({x,y,variant},theme,p){
      const c=this.ctx;
      this.rect('#17282144',x-28,y+17,80,11);
      if(theme==='jurassic'){
        this.rect('#574d34',x+5,y-5,10,34);
        for(const [dx,dy] of [[-34,-8],[-21,-22],[12,-28],[35,-17],[42,4],[-36,9]]){
          this.polygon('#304d35',[[x+10,y],[x+dx,y+dy-8],[x+dx+5,y+dy+9]]);
          this.polygon('#6b8952',[[x+10,y-3],[x+dx,y+dy-8],[x+dx+3,y+dy]]);
        }
        // Fossil ribs distinguish this biome from ordinary forest scenery.
        for(let i=0;i<5;i++)this.rect('#c6c5a0',x+34+i*5,y+8-i%2*4,3,13);
      }else if(theme==='arcade'){
        this.rect('#d1bd89',x+3,y,13,28);this.rect('#706849',x+12,y,4,28);
        this.polygon('#a95847',[[x-20,y+4],[x-13,y-12],[x+8,y-22],[x+31,y-11],[x+40,y+4]]);
        for(const [dx,dy] of [[-9,-5],[6,-15],[24,-3]])this.rect('#f2d5a0',x+dx,y+dy,8,6);
        this.rect('#746951',x-18,y+4,57,4);
        this.rect('#47634f',x+40,y+9,20,19);this.rect('#84a76f',x+37,y+4,26,7);
      }else if(theme==='cyber'){
        this.rect('#273142',x-22,y-19,50,47);this.rect('#687c88',x-23,y-21,52,4);
        this.rect('#182a38',x-14,y-12,33,21);this.rect('#7fd8df',x-12,y-10,29,4);
        this.rect('#b497cf',x-12,y-3,17,3);this.rect('#a7d5cc',x+12,y-2,5,7);
        this.rect('#78979e',x-18,y+15,41,3);this.rect('#c6aa79',x+36,y-14,5,40);
        this.rect('#69bec6',x+29,y-16,19,6);
      }else if(theme==='dwarf'){
        this.polygon(p.edge,[[x-31,y+28],[x-31,y-10],[x,y-27],[x+32,y-10],[x+32,y+28]]);
        this.rect(p.top,x-25,y-5,50,29);this.rect('#382e2e',x-12,y-4,25,29);
        this.polygon('#e7a356',[[x-9,y+22],[x-6,y+6],[x+1,y+13],[x+6,y+1],[x+11,y+22]]);
        for(const dx of [-23,18]){this.rect(p.light,x+dx,y-4,5,29);this.rect('#afc9ac',x+dx,y+2,5,4);}
      }else if(theme==='frost'||theme==='desert'){
        const ice=theme==='frost';
        this.polygon(p.side,[[x-33,y+26],[x-13,y-23-variant*3],[x+8,y-3],[x+22,y-16],[x+48,y+26]]);
        this.polygon(ice?'#d1e1dc':p.light,[[x-25,y+8],[x-13,y-23-variant*3],[x+5,y-3],[x-8,y-8]]);
        this.rect(p.top,x-25,y+24,65,4);
        if(!ice){this.rect('#60724c',x+40,y-7,7,32);this.rect('#60724c',x+34,y,18,5);}
      }else{
        this.rect(p.side,x-27,y-4,67,29);this.rect(p.top,x-28,y-8,68,7);
        for(const dx of [-18,8,29]){this.rect(p.edge,x+dx,y-9,5,35);this.rect(p.light,x+dx,y-8,5,3);}
        this.rect('#e2b264',x-8,y+3,16,9);
      }
    }
    cover(b,p){
      const {x,y,w,h}=b;
      if(b.unit){FieldScenery.wall(this.ctx,b,p);return;}
      if(b.points){
        const c=this.ctx;
        this.polygon('#14231c55',b.points.map(([x,y])=>[x+7,y+9]));
        this.polygon(b.hp<=0?p.road:p.side,b.points);
        if(b.hp>0){
          this.polygon(b.crossing?'#b99c6f':p.top,b.points.map(([x,y])=>[x,y-7]));
          c.strokeStyle=p.light;c.lineWidth=2;c.beginPath();c.moveTo(...b.points[6]);c.lineTo(...b.points[7]);c.lineTo(...b.points[8]);c.stroke();
          this.polygon(p.edge,[[x+w*.5,y],[x+w*.35,y+h*.35],[x+w*.6,y+h*.6],[x+w*.42,y+h]]);
          if(b.armored){this.polygon('#555b5c',[[x+w*.18,y+h*.35],[x+w*.33,y-5],[x+w*.69,y-7],[x+w*.8,y+h*.27]]);for(const k of [.32,.63])this.rect('#dde1c4',x+w*k,y,3,3);}
          if(b.crossing){c.fillStyle='#ffe1a4';c.font='9px monospace';c.textAlign='center';c.fillText('BREACH',x+w/2,y-16);}
          if(b.hp<b.maxHp)this.bar(x,y-13,w,2,b.hp/b.maxHp,p.accent);
        }return;
      }
      if(b.hp<=0){
        this.rect('#262d2855',x,y,w,h);
        for(let i=0;i<7;i++)this.rect(i%2?p.side:p.top,x+3+(i*13)%(w-9),y+3+(i*7)%(h-8),6,4);
        return;
      }
      if(b.material==='barrel'){
        this.rect('#302e2c',x-1,y-5,w+2,h+6);this.rect('#a96548',x,y-4,w,h+4);
        for(const dy of [-3,7,h-3])this.rect('#d0b080',x,y+dy,w,3);
        this.rect('#4e392b',x+6,y+6,6,8);return;
      }
      this.rect('#252e2c66',x+7,y+10,w+6,h+7);
      this.rect('#29352f',x-2,y-8,w+4,h+12);
      this.rect(p.side,x,y+2,w,h);
      this.rect(p.top,x,y-8,w,h-1);this.rect(p.light,x,y-8,w,3);
      // All texture marks are clipped to the wall silhouette.
      const c=this.ctx;c.save();c.beginPath();c.rect(x,y-8,w,h+10);c.clip();
      if(b.material==='wood'){
        for(let dx=2;dx<w;dx+=11){this.rect('#48533a',x+dx,y-7,3,h+8);this.rect(p.light,x+dx+4,y-6,2,h-4);}
        this.rect(p.edge,x,y+8,w,5);
      }else if(b.material==='ice'){
        for(let dx=3;dx<w;dx+=15)this.polygon('#dae5d7',[[x+dx,y-6],[x+dx+12,y-6],[x+dx+2,y+h-5]]);
      }else{
        for(let dy=-3;dy<h;dy+=11)for(let dx=(dy%2?0:7);dx<w;dx+=17){
          this.rect(p.side,x+dx,y+dy,15,9);this.rect(p.light,x+dx,y+dy,15,1);
        }
        if(b.material==='steel'){this.rect(p.edge,x,y+h-5,w,5);this.rect(p.accent,x+8,y+h-4,15,2);}
      }
      if(b.hp<b.maxHp){this.polygon(p.edge,[[x+w*.5,y-7],[x+w*.4,y+6],[x+w*.6,y+11],[x+w*.48,y+h]]);}
      c.restore();
      if(b.hp<b.maxHp)this.bar(x,y-13,w,2,b.hp/b.maxHp,p.accent);
    }
    tank(p,scale=1){
      const c=this.ctx,col=TEAM[p.team]||TEAM[1],style=Ironclash.rig(p)||'assault',t=p.animTime||0;
      const accent=style==='engineer'?'#efc578':style==='scout'?'#a4d7ed':col.stripe;
      c.save();c.translate(p.x,p.y);c.scale(scale,scale);
      c.fillStyle='#0b181660';c.beginPath();c.ellipse(2,12,25,13,0,0,Math.PI*2);c.fill();
      if(p.leap)c.translate(0,-Math.sin(p.leap.t/.6*Math.PI)*35);
      c.rotate(p.dir);
      if(p.mech>0){
        c.rotate(-p.dir);
        ArmoryArt.rig(c,style,col,t,p,Controls.data.quality==='high');
      }else if(p.chassis==='bulwark'){
        for(const y of [-23,13]){this.rect('#20282b',-26,y,47,10);for(let x=-23;x<20;x+=7)this.rect('#817973',x,y+2,4,6);}
        this.polygon(col.body,[[-28,-13],[-12,-21],[13,-19],[27,-12],[27,12],[13,19],[-12,21],[-28,13]]);
        for(const side of [-1,1])this.polygon(col.light,[[-21,side*12],[-7,side*17],[16,side*11],[10,side*7]]);
      }else if(p.chassis==='warden'){
        for(const y of [-20,12])for(const x of [-19,-4,11,23]){this.rect('#24292b',x-4,y,8,8);this.rect(col.light,x-2,y+2,3,4);}
        this.polygon(col.body,[[-24,-15],[13,-15],[26,-7],[17,15],[-24,15]]);
        for(const y of [-11,6])this.rect('#e8c16c',-24,y,15,4);
        this.rect('#bd9664',-29,-17,5,34);
      }else if(p.chassis==='raptor'){
        this.polygon(col.dark,[[-23,-17],[-8,-12],[14,-14],[30,0],[14,14],[-8,12],[-23,17],[-17,0]]);
        this.polygon(col.body,[[-20,-10],[5,-10],[29,0],[5,10],[-20,10]]);
        for(const y of [-9,6])this.rect(col.light,-26,y,10,3);
      }else if(style==='assault'){
        for(const side of [-1,1]){this.rect('#17241f',-24,side*16-6,46,12);for(let i=-22;i<20;i+=6)this.rect('#819080',i,side*16-5,3,9);}
        this.polygon(col.dark,[[-23,-13],[15,-13],[25,-6],[25,6],[15,13],[-23,13]]);
        this.rect(col.body,-20,-12,37,24);this.rect(col.light,-18,-12,29,4);this.rect(accent,-13,-12,5,24);
      }else if(style==='engineer'){
        for(const side of [-1,1])for(const x of [-18,0,18]){c.fillStyle='#18251f';c.beginPath();c.arc(x,side*15,7,0,Math.PI*2);c.fill();this.rect('#b69c65',x-3,side*15-3,6,6);}
        this.rect('#a68a4d',-23,-12,43,24);this.rect('#ecd08a',-21,-12,37,4);this.rect(col.body,-18,-8,22,16);
        this.rect('#e0b565',-29,-20,8,40);this.rect('#4a5140',-29,-3,24,6);
      }else{
        for(const side of [-1,1])this.polygon('#293e40',[[-24,side*10],[-16,side*19],[17,side*13],[25,side*7]]);
        this.polygon(col.body,[[-26,-7],[4,-13],[29,0],[4,13],[-26,7]]);
        this.polygon('#b2dbe0',[[-15,-4],[5,-7],[20,0],[5,3],[-15,3]]);
        this.rect(accent,-25,-5,7,10);
      }
      if(!(p.mech>0)){
        // Different machines, with team colour retained on the identification panels.
        if(style==='assault'){
          for(const y of [-15,9])for(let i=0;i<3;i++){const x=-19+i*13;this.polygon(col.dark,[[x,y],[x+11,y-1],[x+9,y+7],[x,y+7]]);this.rect(col.light,x+1,y,8,1);this.rect('#d1c8a8',x+2,y+2,2,2);}
          for(let y=-6;y<=6;y+=3)this.rect('#26332c',-20,y,9,1.5);
        }else if(style==='engineer'){
          for(const y of [-17,11]){this.rect('#4f5350',-19,y,33,6);for(let x=-17;x<12;x+=8)this.polygon('#e6bc63',[[x,y],[x+4,y],[x+1,y+6],[x-3,y+6]]);}
          this.rect('#495858',-19,-9,9,18);for(let y=-7;y<8;y+=4)this.rect('#b2bbb0',-19,y,9,2);
          for(let y of [-10,7]){this.rect('#414e49',13,y,13,4);this.rect('#e5d9a0',20,y,8,2);}
        }else{
          for(const a of [-1,1]){
            this.polygon('#5d909e',[[-22,a*10],[-30,a*22],[3,a*12],[13,a*8]]);
            this.polygon('#cbf0e4',[[-24,a*17],[-14,a*12],[-5,a*11]]);
            this.rect('#7be0f4',-26,a*10-2,4,5);
          }
        }
        c.rotate((p.aimDir??p.dir)-p.dir);
        this.rect(col.dark,-9,-8,20,16);this.rect(style==='engineer'?'#d7b774':col.light,-7,-7,15,12);
        for(const y of style==='scout'?[-5,3]:[-3]){this.rect('#23332c',5,y,30,5);this.rect('#bfc4ae',9,y,22,2);}
        if(style==='assault'){this.rect('#47564f',26,-5,12,9);this.rect('#13201f',35,-3,3,5);this.rect('#576b60',-7,-5,9,9);this.rect('#b0eadb',-3,-5,6,2);}
        else if(style==='engineer'){this.rect('#654d35',19,-6,6,11);this.rect('#bed5c9',24,-6,10,3);this.rect('#bed5c9',24,2,10,3);this.rect('#84e7b8',-4,-4,5,6);}
        else{this.polygon('#314f64',[[-10,0],[-3,-7],[9,-3],[12,0],[4,5]]);this.rect('#94e9ef',0,-4,7,2);}
      }
      if(!(p.mech>0)&&p.flash>0)this.polygon('#fff0b1',[[33,-5],[49,0],[33,5]]);
      c.restore();
      c.save();c.translate(p.x,p.y+12);c.strokeStyle=col.stripe;c.lineWidth=2.4;c.beginPath();
      if(p.team){c.moveTo(-22,3);c.lineTo(-14,22);c.lineTo(0,26);c.lineTo(14,22);c.lineTo(22,3);}
      else{c.moveTo(-25,3);c.lineTo(-25,14);c.lineTo(-12,14);c.moveTo(25,3);c.lineTo(25,14);c.lineTo(12,14);}
      c.stroke();c.restore();
      if(p.hp<p.maxHp)this.bar(p.x-20,p.y-34,40,3,p.hp/p.maxHp,accent);
      c.font='bold 9px monospace';c.textAlign='center';c.fillStyle=p.rank==='boss'?'#ffda8e':accent;
      c.fillText(p.rank?p.rank.toUpperCase():p.raider?'CONVOY':(p.human?'P':'AI')+(p.id+1),p.x,p.y+34);
      if(p.inv>0){c.strokeStyle=accent;c.beginPath();c.arc(p.x,p.y,28,0,Math.PI*2);c.stroke();}
    }
    legacyTank(p,scale=1){
      const c=this.ctx,pal=p.raider?{body:'#665a54',light:'#a59a84',dark:'#3b3834',stripe:'#e08369'}:TEAM[p.team];
      c.save();c.translate(Math.round(p.x),Math.round(p.y));
      this.rect('#18242270',-16,0,37,22);
      c.rotate(p.dir);c.scale(scale,scale);
      // Hull, individual steel track plates, sloped armor and small rivets.
      this.rect('#192522',-21,-18,40,36);this.rect('#303b36',-20,-17,38,34);
      for(const y of [-17,11])for(let x=-19;x<18;x+=6){
        this.rect('#171f1e',x,y,5,7);this.rect('#687168',x,y,4,2);this.rect('#414a43',x,y+3,3,2);
      }
      this.rect(pal.dark,-19,-10,37,20);this.rect(pal.body,-18,-10,34,17);
      if(p.chassis==='engineer'){this.rect('#cdb477',-19,-14,10,4);this.rect('#cdb477',-19,10,10,4);}
      if(p.chassis==='scout'){this.rect(pal.stripe,-21,-6,3,12);}
      this.rect(pal.light,-17,-10,30,3);this.rect(pal.dark,-17,5,32,3);
      this.rect(pal.light,9,-7,5,13);this.rect(pal.stripe,-13,-10,4,19);
      this.rect('#18241f',-20,-9,3,18);this.rect('#a0a58d',-20,-8,2,5);
      this.rect(pal.dark,12,-9,5,3);this.rect(pal.dark,12,5,5,3);
      for(const x of [-8,-3,2]){this.rect(pal.light,x,7,2,2);this.rect('#2e3b30',x,-7,2,1);}
      for(const y of [-6,3]){this.rect('#25322e',-17,y,5,3);this.rect('#c5c5a4',6,y,2,2);}
      c.rotate((p.aimDir??p.dir)-p.dir);
      this.rect('#25312d',-10,-9,23,18);this.rect(pal.dark,-9,-8,21,16);
      this.rect(p.flash>0?'#ded5aa':pal.body,-9,-9,19,14);this.rect(pal.light,-8,-9,17,3);
      this.rect(pal.dark,-5,-6,8,7);this.rect(pal.light,-4,-6,6,2);
      this.rect('#9caa8b',-7,-2,2,2);this.rect('#24342b',-8,4,15,2);
      this.rect('#182820',-6,9,2,8);
      this.rect('#1d2926',6,-4,25,8);this.rect('#b2b8a2',9,-3,20,3);this.rect('#616b5e',9,0,20,3);
      this.rect('#26322e',25,-5,7,10);this.rect('#87917b',25,-5,7,2);
      if(p.flash>0){this.rect('#ffe2a0',33,-4,12,8);this.rect('#fff5ca',32,-2,20,4);}
      c.restore();
      if(p.hp<p.maxHp)this.bar(p.x-18,p.y-28,36,3,p.hp/p.maxHp,pal.stripe);
      if(!p.raider){
        c.font='bold 10px ui-monospace,monospace';c.textAlign='center';c.fillStyle='#172621';c.fillRect(p.x-14,p.y+24,28,13);
        c.fillStyle=pal.stripe;c.fillText((p.human?'P':'AI')+(p.id+1),p.x,p.y+34);
        if(p.inv>0){c.strokeStyle=pal.stripe;c.lineWidth=1;c.strokeRect(p.x-24,p.y-22,47,44);}
        if(p.stun>0){c.fillStyle='#c6e8ed';c.fillText('EMP',p.x,p.y-33);}
      }
    }
    bar(x,y,w,h,v,color){this.rect('#202a28',x-1,y-1,w+2,h+2);this.rect(color,x,y,Math.max(0,w*v),h);}
    core(p,time){
      const col=TEAM[p.team];
      this.rect('#20322d70',p.x-28,p.y-19,68,64);
      this.rect('#23332e',p.x-31,p.y-35,62,64);this.rect(col.dark,p.x-28,p.y-31,56,59);
      this.rect(col.body,p.x-26,p.y-37,52,49);this.rect(col.light,p.x-26,p.y-37,52,4);
      for(const dx of [-23,15]){
        this.rect('#303d37',p.x+dx,p.y-29,9,45);
        for(let y=-26;y<16;y+=8)this.rect('#899481',p.x+dx,p.y+y,9,2);
      }
      this.rect('#202f29',p.x-12,p.y-25,24,31);
      this.rect(p.flash>0?'#fff0ca':col.stripe,p.x-8,p.y-20,16,23);
      this.rect('#e2e5b9',p.x-6,p.y-18,4,17);
      this.rect(col.light,p.x-21,p.y+19,42,4);
      this.bar(p.x-29,p.y-46,58,5,p.hp/p.maxHp,col.stripe);
    }
    tower(t,p){
      const pal=TEAM[t.team],c=this.ctx;
      this.rect('#1d29266b',t.x-15,t.y-7,39,35);
      this.rect('#23332d',t.x-19,t.y-19,38,37);
      this.rect(p.side,t.x-17,t.y-17,34,29);this.rect(p.light,t.x-17,t.y-17,34,3);
      if(p.material==='wood')for(const dx of [-20,15])this.rect('#8d9870',t.x+dx,t.y-20,5,37);
      if(p.material==='rock')for(const dx of [-20,13])this.rect(p.top,t.x+dx,t.y-12,7,25);
      if(p.material==='brick'){this.rect('#ce9964',t.x-21,t.y+7,42,7);}
      if(p.material==='ice')this.polygon('#cce6df',[[t.x-22,t.y+10],[t.x-16,t.y-27],[t.x-10,t.y+10]]);
      if(p===THEMES.cyber){this.rect(p.accent,t.x-19,t.y+10,38,2);}
      this.rect(pal.dark,t.x-14,t.y-13,28,24);this.rect(pal.body,t.x-13,t.y-16,26,22);
      if(t.type===2){
        this.rect('#c7d2ad',t.x-8,t.y-14,16,18);this.rect('#35594a',t.x-2,t.y-12,4,14);this.rect('#35594a',t.x-6,t.y-7,12,4);
        this.rect(pal.stripe,t.x-9,t.y+10,18,3);
      }else if(t.type>=3){
        const glow=['#b5f0ef','#c3abef','#ffb968'][t.type-3];
        this.rect('#273c3c',t.x-8,t.y-27,16,29);
        for(let dy=-24;dy<0;dy+=7)this.rect(glow,t.x-10,t.y+dy,20,3);
        if(t.type===3)this.polygon(glow,[[t.x,t.y-36],[t.x-8,t.y-25],[t.x,t.y-14],[t.x+8,t.y-25]]);
        if(t.type===4){this.rect(glow,t.x-14,t.y-32,4,17);this.rect(glow,t.x+10,t.y-32,4,17);}
        if(t.type===5){this.rect('#784e39',t.x-13,t.y-24,26,16);this.rect(glow,t.x-6,t.y-25,12,5);}
      }else{
        c.save();c.translate(t.x,t.y-4);c.rotate(t.dir);
        this.rect('#28372d',-9,-9,19,18);this.rect(pal.light,-8,-9,16,4);
        if(t.type===1){this.rect('#222e29',-3,-6,25,12);this.rect('#87917a',-2,-6,23,4);}
        else for(const y of [-6,3]){this.rect('#1d2923',4,y,29,4);this.rect('#c2c2a2',8,y,24,1);}
        if(t.flash>0)this.rect('#ffe8a7',32,-5,10,10);
        c.restore();
      }
      for(let i=0;i<t.level;i++)this.rect(pal.stripe,t.x-8+i*6,t.y+15,4,3);
      if(t.hp<t.maxHp)this.bar(t.x-17,t.y-26,34,3,t.hp/t.maxHp,pal.stripe);
    }
    render(s,{focus=0,menu=false,placement=null}={}){
      const c=this.ctx,p=THEMES[s.theme]||THEMES.foundry;c.imageSmoothingEnabled=false;
      if(!this.cache||this.cacheKey!==s.theme+':'+s.seed+':'+Controls.data.quality+':'+s.terrainRevision)this.terrain(s);
      c.drawImage(this.cache,0,0);
      if(Controls.data.quality==='high'){
        for(const b of s.patches||[]){
          if(!['puddle','water','lava','ice'].includes(b.type))continue;
          c.save();this.path(b.points);c.clip();
          c.globalAlpha=.3;c.fillStyle=b.type==='lava'?'#ffc86a':'#dbebd3';
          for(let i=0;i<(b.unit?3:35);i++){const x=b.unit?b.points[0][0]+(i*7+s.time*6)%b.unit:(i*29+s.time*14)%W,y=b.unit?b.points[0][1]+(i*11)%b.unit:CY-38+(i*17)%76;c.fillRect(x,y,9,1);}
          c.restore();
        }
      }
      // Objective markings are quiet ground decals; units and cover draw above them.
      if(s.rule==='football'){
        c.strokeStyle='#c6c8a67a';c.lineWidth=2;c.strokeRect(CX-70,54,140,H-108);
        c.beginPath();c.moveTo(CX-70,CY);c.lineTo(CX+70,CY);c.stroke();
        for(const base of s.cores){c.strokeStyle=TEAM[base.team].stripe;c.lineWidth=4;c.strokeRect(CX-66,base.y-13,132,26);}
      }else{
        const r=s.relay;c.strokeStyle=r.contested?'#ede1b3':r.owner>=0?TEAM[r.owner].stripe:'#bbc5ac88';c.lineWidth=s.rule==='zone'?3:1;
        c.beginPath();c.arc(r.x,r.y,r.r,0,Math.PI*2);c.stroke();
        this.rect('#35473f',r.x-9,r.y-9,18,18);this.rect(r.owner>=0?TEAM[r.owner].stripe:'#a7b19a',r.x-5,r.y-5,10,10);
        c.font='bold 10px ui-monospace,monospace';c.textAlign='center';c.fillStyle='#edf0ce';
        c.fillText(r.contested?'CONTESTED':s.rule==='zone'?'CONTROL / 45s':'RELAY / ENERGY',CX,CY+82);
      }
      for(const base of s.cores){c.font='bold 10px ui-monospace,monospace';c.textAlign='center';c.fillStyle=TEAM[base.team].stripe;
        c.fillText((base.team?'AMBER / NORTH':'TEAL / SOUTH')+(s.rule==='football'?' · GOAL':Ironclash.coreRule(s.rule)?' · CORE':' · BASE'),CX,base.team?32:H-26);}
      const objects=[...s.covers.map(b=>({...b,ySort:b.y+32,kind:'cover'})),
        ...(Ironclash.coreRule(s.rule)?s.cores:[]).map(b=>({...b,ySort:b.y+22,kind:'core'})),
        ...s.towers.filter(t=>t.hp>0).map(b=>({...b,ySort:b.y+16,kind:'tower'})),
        ...[...s.tanks,...s.raiders].filter(t=>t.hp>0&&(menu||SiegeWorld.visible(s,s.tanks[focus],t))).map(b=>({...b,ySort:b.y+15,kind:'tank'}))].sort((a,b)=>a.ySort-b.ySort);
      for(const o of objects){if(o.kind==='cover')this.cover(o,p);else if(o.kind==='core'){
        this.core(o,s.time);
        if(s.towers.filter(t=>t.generator&&t.team===o.team&&t.hp>0).length===2){c.strokeStyle=TEAM[o.team].stripe;c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,42,46,0,0,Math.PI*2);c.stroke();}
      }else if(o.kind==='tower'){this.tower(o,p);if(o.fixed){c.fillStyle='#e9db97';c.font='9px monospace';c.textAlign='center';c.fillText(o.generator&&Ironclash.coreRule(s.rule)?'SHIELD':'FORT',o.x,o.y-31);}}
      else this.tank({...o,animTime:s.time},o.rank==='boss'?1.5:o.raider?.8:1);}
      for(const loot of s.loot||[]){
        ArmoryArt.equipment(c,loot.key,loot.x,loot.y,s.time,{level:Ironclash.LOOT_LEVELS[loot.rarity],size:25,detail:Controls.data.quality==='high'});
      }
      const player=s.tanks[focus],locked=player?.autoFire&&player.hp>0&&s.phase==='battle'&&Number.isInteger(player.autoTarget)?s.tanks[player.autoTarget]:null;
      if(locked?.hp>0&&SiegeWorld.visible(s,player,locked)){
        c.strokeStyle=TEAM[player.team].stripe;c.lineWidth=1.5;
        for(const dx of [-1,1])for(const dy of [-1,1]){
          c.beginPath();c.moveTo(locked.x+dx*25,locked.y+dy*17);c.lineTo(locked.x+dx*25,locked.y+dy*25);
          c.lineTo(locked.x+dx*17,locked.y+dy*25);c.stroke();
        }
      }
      if(s.rule==='football'){
        const b=s.ball;this.rect('#15282088',b.x-10,b.y+6,28,13);
        c.fillStyle='#283732';c.beginPath();c.arc(b.x,b.y,14,0,Math.PI*2);c.fill();
        c.fillStyle='#e1d5aa';c.beginPath();c.arc(b.x,b.y-2,11,0,Math.PI*2);c.fill();
        this.rect('#53685a',b.x-4,b.y-7,8,10);this.rect('#fff3c3',b.x-8,b.y-9,4,4);
      }
      for(const o of s.orders){
        ArmoryArt.command(c,o.type,o.x,o.y,1-o.ttl/1.1,1.75,Controls.data.quality==='high');
        c.strokeStyle=o.type==='repair'?'#b0f1bc':'#f5bd7b';c.lineWidth=2;c.setLineDash([6,5]);
        c.beginPath();c.arc(o.x,o.y,o.type==='repair'?100:90,0,Math.PI*2);c.stroke();c.setLineDash([]);
        c.font='bold 11px monospace';c.textAlign='center';c.fillStyle='#fff1c2';c.fillText(o.type.toUpperCase()+' '+Math.max(0,o.ttl).toFixed(2),o.x,o.y-10);
      }
      for(const b of s.bullets){
        c.save();c.translate(Math.round(b.x),Math.round(b.y));c.rotate(Math.atan2(b.vy,b.vx));
        this.rect('#262f2677',-10,4,17,4);this.rect(b.heavy?'#ff9a68':b.team===0?'#8ee9df':b.team===1?'#ffc56c':'#ed8f79',b.heavy?-21:-12,-2,b.heavy?27:16,4);
        this.rect('#fff4c4',-4,-2,8,4);c.restore();
      }
      for(const e of s.effects){
        if(e.type==='brick'){ArmoryArt.brick(c,e,Controls.data.quality==='high');continue;}
        if(e.type==='equipment'){
          if(e.pickup&&e.team!==player?.team&&!SiegeWorld.visible(s,player,{...s.tanks[e.owner],x:e.x,y:e.y}))continue;
          c.save();c.globalAlpha=Math.min(1,e.ttl*3);
          ArmoryArt.equipment(c,e.key,e.x,e.y-(e.pickup?(1-e.ttl/.9)*30:0),s.time,{level:e.level,size:e.size,detail:Controls.data.quality==='high',label:!e.pickup,burst:1-e.ttl/.9});
          if(e.pickup){c.fillStyle='#fff0b9';c.textAlign='center';c.font='bold 12px monospace';c.fillText(e.added?`+${e.added} LV${e.overflow?' / +'+e.overflow*30+' ⚙':''}`:`+${e.overflow*30} ⚙`,e.x,e.y-42-(1-e.ttl/.9)*30);}
          c.restore();continue;
        }
        if(e.type==='gear'){
          const owner=e.team===player?.team?null:[...s.tanks,...s.raiders].find(t=>t.id===e.owner&&t.team===e.team);
          if(owner&&!SiegeWorld.visible(s,player,{...owner,x:e.x,y:e.y}))continue;
          ArmoryArt.gear(c,e.key,e.x,e.y,1-e.ttl/.64,e.size,Controls.data.quality==='high',e.id);continue;
        }
        if(e.type==='transform'&&!menu&&Number.isInteger(e.owner)&&!SiegeWorld.visible(s,player,{...s.tanks[e.owner],x:e.x,y:e.y}))continue;
        if(e.type.startsWith('order-')){ArmoryArt.command(c,e.type.slice(6),e.x,e.y,.65+.35*(1-e.ttl/.65),2.2,Controls.data.quality==='high');continue;}
        if(e.type==='emp'||e.type==='transform'){
          c.strokeStyle=e.type==='emp'?'#b5b8f9':'#a9ebdc';c.lineWidth=3;
          for(const radius of [20,40,65]){c.beginPath();c.arc(e.x,e.y,radius*(1.2-e.ttl),0,Math.PI*2);c.stroke();}continue;
        }
        if(e.type==='arc'){c.strokeStyle='#d1b9ff';c.lineWidth=3;c.beginPath();c.moveTo(e.x,e.y);c.lineTo((e.x+e.tx)/2+9,(e.y+e.ty)/2-9);c.lineTo(e.tx,e.ty);c.stroke();continue;}
        const life=e.type==='boom'?.55:.2,progress=1-e.ttl/life;
        if(e.type==='repair'||e.type==='build'){
          c.strokeStyle='#b6f2ba';c.lineWidth=2;c.strokeRect(e.x-12-progress*8,e.y-12-progress*8,24+progress*16,24+progress*16);continue;
        }
        const size=e.type==='boom'?16:5;
        const count=Controls.data.quality==='low'?4:8;
        for(let i=0;i<count;i++){
          const a=i*Math.PI*2/count+e.id,r=progress*size*1.8;
          this.rect(progress<.35?'#fff2b0':progress<.7?'#eaaa58':'#666151',e.x+Math.cos(a)*r-3,e.y+Math.sin(a)*r-3,Math.max(2,size*(1-progress)),Math.max(2,size*(1-progress)));
        }
      }
      if(Controls.data.quality==='high'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        c.globalAlpha=.28;
        for(let i=0;i<24;i++){
          const flow=(i*137+s.time*(s.theme==='cyber'?-30:9))%W,x=(flow+W)%W,y=(i*71+s.time*24)%H;
          this.rect(s.theme==='dwarf'?'#ffca7c':s.theme==='jurassic'?'#d2e694':p.light,x,y,s.theme==='cyber'?1:2,s.theme==='cyber'?9:2);
        }c.globalAlpha=1;
      }
      if(placement){
        c.save();c.strokeStyle=placement.valid?'#adf8d2':'#ff8877';c.lineWidth=2;c.setLineDash([4,3]);
        c.strokeRect(placement.x-22,placement.y-22,44,44);c.setLineDash([]);
        c.beginPath();c.arc(placement.x,placement.y,10,0,Math.PI*2);c.stroke();c.restore();
      }
      if(menu){c.fillStyle='#0c181829';c.fillRect(0,0,W,H);}
    }
  }
  window.SiegeRenderer=SiegeRenderer;window.SiegeThemes=THEMES;
})();
