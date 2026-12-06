// © 2026 Hublot Cheung · Original procedural pixel artwork.
(function(){
  'use strict';
  const THEMES={
    foundry:{ground:'#666556',grain:'#6e6d5c',road:'#54564c',edge:'#363c37',top:'#929589',side:'#62685e',light:'#b6b7a1',title:'FOUNDRY / 07'},
    desert:{ground:'#a58b60',grain:'#af966c',road:'#8e7857',edge:'#5b5341',top:'#b3a17c',side:'#7b7056',light:'#d1c39a',title:'DUST BASIN / 12'},
    frost:{ground:'#9aa8a9',grain:'#a5b1b0',road:'#788d91',edge:'#475e63',top:'#b1bdb6',side:'#70898b',light:'#d8e0cf',title:'FROST LINE / 03'}
  };
  const TEAM=[{body:'#577e73',light:'#9fba9f',dark:'#304b45',stripe:'#88e4cf'},{body:'#977044',light:'#d6b279',dark:'#59422f',stripe:'#ffbe66'}];
  class SiegeRenderer{
    constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');canvas.width=960;canvas.height=576;this.cache=null;}
    rect(c,x,y,w,h){this.ctx.fillStyle=c;this.ctx.fillRect(Math.round(x),Math.round(y),w,h);}
    terrain(s){
      const cache=document.createElement('canvas');cache.width=960;cache.height=576;
      const old=this.ctx;this.ctx=cache.getContext('2d');const p=THEMES[s.theme]||THEMES.foundry;
      this.rect(p.ground,0,0,960,576);
      let rnd=817;const random=()=>{rnd=(rnd*1664525+1013904223)>>>0;return rnd/4294967296;};
      for(let i=0;i<(Controls.data.quality==='low'?600:2600);i++)this.rect(i%3?p.grain:p.road,random()*960,random()*576,2+Math.floor(random()*3),2);
      for(const x of [192,480,768]){
        this.rect(p.road,x-34,24,68,528);this.rect(p.edge,x+33,24,2,528);
        for(let y=40;y<540;y+=48){this.rect(p.ground,x-27,y,2,24);this.rect(p.ground,x+25,y,2,24);}
        for(let y=48;y<530;y+=7){this.rect(p.ground,x-16,y,3,3);this.rect(p.ground,x+14,y,3,3);}
      }
      for(const y of [136,288,440]){this.rect(p.road,40,y-20,880,40);this.rect(p.edge,40,y+19,880,1);}
      // Quiet neutral zone, no persistent range circles or environmental labels.
      for(const x of [24,920]){
        this.rect(p.edge,x,20,16,536);this.rect(p.side,x,20,12,534);
        for(let y=24;y<554;y+=32){this.rect(p.top,x,y,10,3);this.rect(p.light,x+2,y+4,3,3);}
      }
      for(const y of [8,558]){
        this.rect(p.edge,24,y,912,10);this.rect(p.side,24,y,912,5);
        for(let x=40;x<930;x+=32)this.rect(p.light,x,y,4,3);
      }
      // Theme-specific material edges stay outside the three combat lanes.
      for(const y of [34,516])for(const x of [64,288,596,824]){
        if(s.theme==='foundry'){
          this.rect('#343e37',x+3,y+6,83,23);this.rect('#858574',x,y,80,18);
          this.rect('#b1b097',x,y,80,3);this.rect('#4e5a4d',x,y+13,80,5);
          for(const dx of [7,36,69]){this.rect('#414c41',x+dx,y-2,5,23);this.rect('#9fa288',x+dx,y,5,3);}
          this.rect('#414e42',x+25,y+26,36,2);
        }else if(s.theme==='frost'){
          this.rect('#b5c3c1',x,y,74,17);this.rect('#d2ddd4',x+5,y-3,57,14);
          this.rect('#e0e4d8',x+13,y-5,33,8);this.rect('#788e91',x+16,y+14,51,3);
          for(let i=0;i<9;i++)this.rect('#c9d6cf',x+random()*90,y+random()*40,3,2);
        }else{
          this.rect('#998155',x,y+8,78,9);this.rect('#b79a66',x+6,y,66,13);
          this.rect('#c1a56e',x+15,y-3,41,5);this.rect('#816d49',x+18,y+14,53,2);
          for(let i=0;i<7;i++)this.rect('#877450',x+random()*90,y+random()*35,3,2);
        }
      }
      this.ctx=old;this.cache=cache;this.cacheTheme=s.theme;
    }
    cover(b,p){
      const {x,y,w,h}=b;
      this.rect('#252e2c66',x+7,y+10,w+6,h+7);
      this.rect('#29352f',x-2,y-8,w+4,h+12);
      this.rect(p.side,x,y+2,w,h);
      this.rect(p.top,x,y-8,w,h-1);this.rect(p.light,x,y-8,w,3);
      this.rect(p.edge,x,y+20,w,4);
      for(let dx=6;dx<w;dx+=14){this.rect(p.side,x+dx,y-2,9,13);this.rect(p.light,x+dx,y-2,9,2);this.rect(p.edge,x+dx+2,y+25,4,3);}
      this.rect('#d1bc7b',x+25,y+24,15,3);
    }
    tank(p,scale=1){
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
    tower(t){
      const pal=TEAM[t.team],c=this.ctx;
      this.rect('#1d29266b',t.x-15,t.y-7,39,35);
      this.rect('#23332d',t.x-19,t.y-19,38,37);
      this.rect('#767e69',t.x-17,t.y-17,34,29);this.rect('#a9ac8b',t.x-17,t.y-17,34,3);
      this.rect(pal.dark,t.x-14,t.y-13,28,24);this.rect(pal.body,t.x-13,t.y-16,26,22);
      if(t.type===2){
        this.rect('#c7d2ad',t.x-8,t.y-14,16,18);this.rect('#35594a',t.x-2,t.y-12,4,14);this.rect('#35594a',t.x-6,t.y-7,12,4);
        this.rect(pal.stripe,t.x-9,t.y+10,18,3);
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
    render(s,{focus=0,menu=false}={}){
      const c=this.ctx,p=THEMES[s.theme]||THEMES.foundry;c.imageSmoothingEnabled=false;
      if(!this.cache||this.cacheTheme!==s.theme)this.terrain(s);
      c.drawImage(this.cache,0,0);
      // Objective markings are quiet ground decals; units and cover draw above them.
      if(s.rule==='football'){
        c.strokeStyle='#c6c8a67a';c.lineWidth=2;c.strokeRect(410,54,140,468);
        c.beginPath();c.moveTo(410,288);c.lineTo(550,288);c.stroke();
        for(const base of s.cores){c.strokeStyle=TEAM[base.team].stripe;c.lineWidth=4;c.strokeRect(414,base.y-13,132,26);}
      }else{
        const r=s.relay;c.strokeStyle=r.contested?'#ede1b3':r.owner>=0?TEAM[r.owner].stripe:'#bbc5ac88';c.lineWidth=s.rule==='zone'?3:1;
        c.beginPath();c.arc(r.x,r.y,r.r,0,Math.PI*2);c.stroke();
        this.rect('#35473f',r.x-9,r.y-9,18,18);this.rect(r.owner>=0?TEAM[r.owner].stripe:'#a7b19a',r.x-5,r.y-5,10,10);
        c.font='bold 10px ui-monospace,monospace';c.textAlign='center';c.fillStyle='#edf0ce';
        c.fillText(r.contested?'CONTESTED':s.rule==='zone'?'CONTROL / 45s':'RELAY / ENERGY',480,370);
      }
      for(const base of s.cores){c.font='bold 10px ui-monospace,monospace';c.textAlign='center';c.fillStyle=TEAM[base.team].stripe;
        c.fillText((base.team?'AMBER / NORTH':'TEAL / SOUTH')+(s.rule==='football'?' · GOAL':s.rule==='siege'?' · CORE':' · BASE'),480,base.team?18:563);}
      for(const pad of s.pads){
        if(s.towers.some(t=>t.pad===pad.id&&t.hp>0))continue;
        const near=Ironclash.dist(s.tanks[focus]||s.tanks[0],pad)<77;
        this.rect(p.edge,pad.x-19,pad.y-18,38,36);this.rect(p.side,pad.x-16,pad.y-15,32,30);
        this.rect(near?TEAM[pad.team].stripe:p.top,pad.x-6,pad.y-1,12,2);
        this.rect(near?TEAM[pad.team].stripe:p.top,pad.x-1,pad.y-6,2,12);
        for(const dx of [-17,12])for(const dy of [-16,11])this.rect(TEAM[pad.team].stripe,pad.x+dx,pad.y+dy,5,5);
      }
      const objects=[...s.covers.map(b=>({...b,ySort:b.y+32,kind:'cover'})),
        ...(s.rule==='football'?[]:s.cores).map(b=>({...b,ySort:b.y+22,kind:'core'})),
        ...s.towers.filter(t=>t.hp>0).map(b=>({...b,ySort:b.y+16,kind:'tower'})),
        ...[...s.tanks,...s.raiders].filter(t=>t.hp>0).map(b=>({...b,ySort:b.y+15,kind:'tank'}))].sort((a,b)=>a.ySort-b.ySort);
      for(const o of objects){if(o.kind==='cover')this.cover(o,p);else if(o.kind==='core')this.core(o,s.time);else if(o.kind==='tower')this.tower(o);else this.tank(o,o.raider?.68:1);}
      const player=s.tanks[focus],locked=player?.autoFire&&player.hp>0&&s.phase==='battle'&&Number.isInteger(player.autoTarget)?s.tanks[player.autoTarget]:null;
      if(locked?.hp>0){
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
        c.strokeStyle=o.type==='repair'?'#b0f1bc':'#f5bd7b';c.lineWidth=2;c.setLineDash([6,5]);
        c.beginPath();c.arc(o.x,o.y,o.type==='repair'?100:90,0,Math.PI*2);c.stroke();c.setLineDash([]);
        c.font='bold 11px monospace';c.textAlign='center';c.fillStyle='#fff1c2';c.fillText(o.type.toUpperCase()+' '+Math.max(0,o.ttl).toFixed(1),o.x,o.y-10);
      }
      for(const b of s.bullets){
        c.save();c.translate(Math.round(b.x),Math.round(b.y));c.rotate(Math.atan2(b.vy,b.vx));
        this.rect('#262f2677',-10,4,17,4);this.rect(b.team===0?'#8ee9df':b.team===1?'#ffc56c':'#ed8f79',-12,-2,16,4);
        this.rect('#fff4c4',-4,-2,8,4);c.restore();
      }
      for(const e of s.effects){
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
      if(menu){c.fillStyle='#0c181829';c.fillRect(0,0,960,576);}
    }
  }
  window.SiegeRenderer=SiegeRenderer;window.SiegeThemes=THEMES;
})();
