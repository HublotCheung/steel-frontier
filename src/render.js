// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
Object.assign(Game.prototype, {
    ensureCaches(){
      if(!this._vig){
        const g = this.ctx.createRadialGradient(VIEW_W/2, VIEW_H/2, VIEW_H*0.32, VIEW_W/2, VIEW_H/2, VIEW_H*0.85);
        g.addColorStop(0,'rgba(0,0,0,0)');
        g.addColorStop(1,'rgba(0,0,0,.16)');
        this._vig = g;
      }
      if(!this._bgGlow){
        const g = this.ctx.createRadialGradient(380,360,30,380,360,760);
        g.addColorStop(0,'rgba(22,90,100,.22)');
        g.addColorStop(0.55,'rgba(10,40,52,.08)');
        g.addColorStop(1,'rgba(0,0,0,0)');
        this._bgGlow = g;
      }
    },

    render(){
      const ctx = this.ctx;
      const stageEl = this.stageEl || (this.stageEl = document.getElementById('stage'));
      if(stageEl){
        stageEl.classList.toggle('portrait-play', !!(this.isTouch && this.state === 'playing' && window.innerHeight > window.innerWidth));
      }
      ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      ctx.clearRect(0,0,VIEW_W,VIEW_H);
      this.ensureCaches();

      if(this.layoutEditing){
        this.drawBackdrop();
        this.drawLayoutEditor();
        return;
      }

      if(this.state === 'menu'){
        this.drawBackdrop();
        return;
      }

      ctx.fillStyle = '#0d1416';
      ctx.fillRect(0,0,VIEW_W,VIEW_H);

      ctx.save();
      if(this.shake > 0.1){
        ctx.translate(rnd(-1,1)*this.shake*0.55, rnd(-1,1)*this.shake*0.55);
      }
      this.drawField();
      ctx.restore();

      this.drawFieldFrame();
      this.drawHUD();
      this.drawLoadoutRibbon(this.ctx);
      this.drawCombo();
      this.drawBossBar();
      this.drawBanner();
      this.drawTouchControls();
      this.drawEffects();
    },

    drawBackdrop(){
      const ctx = this.ctx, t = this.clock;
      const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      bg.addColorStop(0, '#071016');
      bg.addColorStop(.45, '#05090d');
      bg.addColorStop(1, '#030507');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      const glow = ctx.createRadialGradient(300, 210, 20, 300, 210, 620);
      glow.addColorStop(0, 'rgba(118,178,188,.17)');
      glow.addColorStop(.5, 'rgba(60,100,112,.06)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      const hz = 438;
      ctx.save();
      ctx.strokeStyle = 'rgba(170,215,228,.07)';
      ctx.lineWidth = 1;
      for(let i = -14; i <= 14; i++){
        const x = VIEW_W/2 + i * 78;
        ctx.beginPath();
        ctx.moveTo(VIEW_W/2, hz - 24);
        ctx.lineTo(x, VIEW_H + 30);
        ctx.stroke();
      }
      for(let k = 0; k <= 9; k++){
        const y = hz + Math.pow(k / 9, 1.75) * (VIEW_H - hz + 66);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(VIEW_W, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(180,225,238,.15)';
      ctx.beginPath();
      ctx.moveTo(56, hz);
      ctx.lineTo(VIEW_W - 56, hz);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = .075;
      drawTankIcon(ctx, 468, 424, 520, '#a9e7df', 0);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = .05;
      const scan = ctx.createLinearGradient(0, 0, VIEW_W, 0);
      scan.addColorStop(0, 'rgba(169,231,223,0)');
      scan.addColorStop(.48, 'rgba(169,231,223,.6)');
      scan.addColorStop(.52, 'rgba(169,231,223,.6)');
      scan.addColorStop(1, 'rgba(169,231,223,0)');
      ctx.fillStyle = scan;
      for(let y = 60; y < VIEW_H; y += 6) ctx.fillRect(56, y, VIEW_W - 112, .6);
      ctx.restore();

      ctx.save();
      ctx.translate(806, 286);
      ctx.rotate(-t * .07);
      ctx.strokeStyle = 'rgba(178,224,232,.16)';
      ctx.lineWidth = 1;
      for(const r of [44, 78, 118, 162]){
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      }
      ctx.setLineDash([8, 12]);
      ctx.strokeStyle = 'rgba(178,224,232,.12)';
      ctx.beginPath(); ctx.arc(0, 0, 140, -1.1, -.2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(178,224,232,.2)';
      for(let i = 0; i < 24; i++){
        const a = i / 24 * TAU;
        const r1 = i % 3 === 0 ? 152 : 158;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * 164, Math.sin(a) * 164);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-182, 0); ctx.lineTo(-118, 0);
      ctx.moveTo(118, 0); ctx.lineTo(182, 0);
      ctx.moveTo(0, -182); ctx.lineTo(0, -118);
      ctx.moveTo(0, 118); ctx.lineTo(0, 182);
      ctx.stroke();
      for(let i = 0; i < 4; i++){
        const a = t * .12 + i * TAU / 4;
        ctx.fillStyle = 'rgba(196,239,232,.42)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 118, Math.sin(a) * 118, 2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(180,225,238,.13)';
      ctx.lineWidth = 1;
      for(let i = 0; i < 7; i++){
        const y = 216 + i * 34;
        ctx.beginPath();
        ctx.moveTo(58, y); ctx.lineTo(i % 2 === 0 ? 76 : 68, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(160,200,214,.28)';
      ctx.font = '500 7px ' + FONT_NUM;
      ctx.fillText('SYS / 04', 58, 200);
      ctx.fillText('READY', 58, 472);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(190,225,235,.42)';
      ctx.font = '600 8px ' + FONT_NUM;
      spacedText(ctx, 'STEEL FRONTIER / TACTICAL SYSTEM', 56, 30, 2.2, 'left');
      ctx.fillStyle = 'rgba(160,205,218,.36)';
      spacedText(ctx, 'FUTURE CONFLICT · BUILD 2.7.1 · NONCOMMERCIAL', 56, 46, 1.6, 'left');
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(160,205,218,.34)';
      ctx.fillText('SECTOR 07 · 2026', VIEW_W - 56, 30);
      ctx.fillText('COMMAND LINK / ONLINE', VIEW_W - 56, 46);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(140,178,192,.26)';
      ctx.fillText('36.21N 117.82E', 56, VIEW_H - 28);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(170,215,228,.34)';
      ctx.fillText('HUBLOT CHEUNG · CREATOR', VIEW_W - 56, VIEW_H - 44);
      ctx.fillStyle = 'rgba(140,178,192,.24)';
      ctx.fillText('© 2026 ALL RIGHTS RESERVED · NONCOMMERCIAL USE ONLY', VIEW_W - 56, VIEW_H - 28);
      ctx.textAlign = 'left';
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = .055;
      ctx.fillStyle = '#d7eef1';
      ctx.font = '600 54px ' + FONT_NUM;
      ctx.translate(58, VIEW_H - 92);
      ctx.rotate(-Math.PI / 2);
      spacedText(ctx, 'HUBLOT CHEUNG', 0, 0, 8, 'left');
      ctx.restore();

      for(const a of this.ambient){
        ctx.fillStyle = 'rgba(180,225,232,' + (a.a * .6) + ')';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r * .8, 0, TAU);
        ctx.fill();
      }

      const sy = (t * 42) % (VIEW_H + 160) - 80;
      const sg = ctx.createLinearGradient(0, sy - 70, 0, sy + 70);
      sg.addColorStop(0, 'rgba(169,231,223,0)');
      sg.addColorStop(.5, 'rgba(169,231,223,.045)');
      sg.addColorStop(1, 'rgba(169,231,223,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, sy - 70, VIEW_W, 140);

      ctx.fillStyle = this._vig;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    },

    getThemeCache(theme){
      if(this.themeCache && this.themeCacheId === theme.id && this.themeCacheMap === this.map) return this.themeCache;
      if(this.cachedMap!==this.map){
        this.cachedMap=this.map;
        this.themeCaches=new Map();
      }
      this.themeCaches=this.themeCaches||new Map();
      this.themeCache = this.themeCaches.get(theme.id)||this.buildThemeCache(theme);
      this.themeCaches.set(theme.id,this.themeCache);
      this.themeCacheId = theme.id;
      this.themeCacheMap = this.map;
      // Only current + next: bound high-DPI canvas memory, never retain twelve maps.
      for(const id of this.themeCaches.keys()) if(id!==theme.id) this.themeCaches.delete(id);
      const map=this.map;
      const next=THEMES[(THEMES.findIndex(t=>t.id===theme.id)+1)%THEMES.length];
      const warm=()=>{
        if(this.map!==map || this.theme.id!==theme.id || this.themeChoice!=='auto') return;
        if(!this.themeCaches.has(next.id)) this.themeCaches.set(next.id,this.buildThemeCache(next));
      };
      if(window.requestIdleCallback) requestIdleCallback(warm,{timeout:2000});
      else setTimeout(warm,120);
      return this.themeCache;
    },

    drawEnvironmentProp(g,id,v){
      const ellipse=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();};
      const line=(p,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
      const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
      const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      const ring=(x,y,r,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();};
      const rock=(x,y,s,c)=>{poly([[x-s,y],[x-s*.6,y-s*.7],[x+s*.4,y-s],[x+s,y-s*.3],[x+s*.7,y+s*.4],[x-s*.3,y+s*.5]],c);line([[x-s*.6,y-s*.7],[x,y-s*.3],[x+s*.4,y-s]],'#ffffff35',1);};
      const leaf=(x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-s*.48,-s*.6,0,-s);g.quadraticCurveTo(s*.48,-s*.6,0,0);g.fill();line([[0,0],[0,-s*.87]],'#d4e8a65c',.65);g.restore();};
      const flower=(x,y,c)=>{for(let k=0;k<5;k++)ellipse(x+Math.cos(k*TAU/5)*3,y+Math.sin(k*TAU/5)*3,2.5,2,c);ellipse(x,y,1.5,1.5,'#ffe29b');};
      const bone=(p,w=3)=>{line(p,'#6d604d',w+2);line(p,'#e6d8b4',w);p.forEach(([x,y])=>ellipse(x,y,w*.58,w*.58,'#f3e6c7'));};
      g.lineJoin='round';g.lineCap='round';
      if(id==='jurassic'){
        if(v===0){
          // Side-on theropod excavation: massive skull, S-neck, pelvis, short arms,
          // weight-bearing bent hindlimbs and a long, progressively tapering tail.
          ellipse(-3,8,90,45,'#55624255');ellipse(4,8,79,38,'#cab99024');
          const spine=[[-81,19],[-68,15],[-53,8],[-38,-1],[-22,-10],[-6,-13],[9,-11],[23,-6],[33,-13],[36,-25],[48,-31]];
          bone(spine,3);
          for(let i=0;i<spine.length-1;i++){const [x,y]=spine[i];bone([[x-1,y-3],[x+2,y+3]],1.3+i*.12);}
          for(let k=0;k<7;k++){
            const x=-19+k*6,y=-11+Math.abs(k-3)*1.2;
            g.strokeStyle='#71624d';g.lineWidth=3.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-9,y+10,x-8,20,x+2,20);g.stroke();
            g.strokeStyle='#e8d9b5';g.lineWidth=2;g.stroke();
          }
          bone([[-22,-9],[-29,0],[-19,11],[-12,0],[-22,-9]],4);
          bone([[-22,5],[-9,26],[-23,41],[-7,43]],4.8);
          bone([[-16,4],[0,24],[-8,39],[6,41]],3.6);
          for(let k=0;k<3;k++){bone([[-7,43],[-1+k*4,46+k]],1.5);bone([[6,41],[13+k*3,43+k]],1.3);}
          bone([[20,-1],[25,10],[33,8]],2.2);bone([[24,-3],[31,6],[36,3]],1.8);
          bone([[33,8],[36,12]],1);bone([[33,8],[39,9]],1);
          poly([[39,-38],[53,-43],[74,-38],[80,-30],[77,-23],[57,-22],[48,-26],[39,-25]],'#786a51');
          poly([[40,-39],[53,-42],[74,-37],[79,-30],[74,-26],[56,-26],[48,-29],[41,-27]],'#ecdfbd');
          poly([[48,-34],[55,-38],[59,-33],[54,-28],[49,-29]],'#596047');
          poly([[62,-34],[69,-35],[72,-30],[64,-29]],'#7a765a');
          ellipse(75,-33,1.3,1.2,'#646048');
          bone([[43,-24],[54,-18],[73,-20],[78,-24]],2.4);
          for(let x=57;x<76;x+=4)poly([[x,-26],[x+2,-26],[x+1,-22]],'#fff0ce');
          for(let k=0;k<5;k++)rock(-55+k*25,48+(k%2)*4,2,'#a29872');
        }else if(v===1){
          // Ceratopsian skull: scalloped neck frill, two brow horns and nasal horn.
          ellipse(0,0,34,25,'#5f674840');
          poly([[-22,-12],[-14,-23],[-5,-20],[4,-24],[14,-15],[12,0],[4,12],[-14,12],[-25,0]],'#d5c69f');
          for(let k=0;k<7;k++){const a=Math.PI+k*Math.PI/6;ellipse(-5+Math.cos(a)*18,-2+Math.sin(a)*17,3,3,'#eadcba');}
          poly([[-11,-8],[5,-10],[26,1],[23,13],[8,17],[-9,9]],'#efe0b9');
          poly([[1,-8],[15,-29],[8,-5]],'#fff0d0');poly([[-6,-5],[-1,-28],[1,-3]],'#fff0d0');
          poly([[21,2],[33,-9],[26,8]],'#f6e8c6');
          ellipse(7,0,4,3,'#697052');ellipse(20,9,2,2,'#847956');line([[4,12],[21,14]],'#8c795c',1.5);
        }else if(v===2){
          for(let i=0;i<3;i++){g.save();g.translate(-12+i*13,-15+i*15);ellipse(0,2,4,5,'#52654680');for(let j=-1;j<=1;j++)poly([[j*2,-1],[j*6,-12+Math.abs(j)*3],[j*2+2,1]],'#52654680');g.restore();}
        }else if(v===3){
          ellipse(0,3,23,15,'#596346');for(let k=0;k<14;k++){const a=k*TAU/14;line([[Math.cos(a)*23,Math.sin(a)*14+3],[Math.cos(a+.3)*19,Math.sin(a+.3)*12+3]],'#a28f61',2);}
          for(const [x,y] of [[-9,1],[3,5],[7,-6]]){ellipse(x,y,6,8,'#e5d2a5');ellipse(x-2,y-2,2,3,'#f7e7c4');line([[x-2,y+2],[x+1,y],[x+3,y+3]],'#af9d77',.7);}
        }else if(v===4){
          rock(0,0,16,'#c18534');poly([[-9,-8],[1,-15],[8,-3],[3,8],[-8,4]],'#eec16b');line([[-4,-2],[3,1],[5,5]],'#6e602f',1);line([[1,0],[-2,6],[5,-5]],'#6e602f',1);
        }else{for(let k=0;k<10;k++)leaf(0,7,k*TAU/10,23+k%3*4,k%2?'#577c49':'#789853');ellipse(0,6,4,5,'#9c8057');}
      }else if(id==='industrial'){
        if(v===0){line([[-48,13],[-22,13],[-22,-10],[44,-10]],'#425d62',13);line([[-48,10],[-25,10],[-25,-13],[44,-13]],'#abc3bc',4);for(let x=-10;x<40;x+=15){box(x,-20,4,18,'#627e80');box(x,-20,4,2,'#d5d9bd');}ring(-24,8,10,'#ad7655',3);line([[-31,8],[-17,8]],'#e4b379',2);}
        else if(v===1){box(-30,-19,60,38,'#586b69');box(-27,-16,54,32,'#92a39a');for(let x=-24;x<28;x+=6)line([[x,-13],[x,13]],'#566b67',2);for(const x of [-28,25])for(const y of [-17,14])ellipse(x,y,1,1,'#e5dcad');}
        else if(v===2){ring(0,0,20,'#425e60',5);ring(0,0,13,'#a2b7aa',4);for(let k=0;k<4;k++){g.rotate(Math.PI/2);line([[0,0],[17,0]],'#667c70',2);}ellipse(0,0,4,4,'#ba8754');}
        else if(v===3){box(-26,-6,52,12,'#e0bf6b');for(let x=-25;x<20;x+=11)poly([[x,-6],[x+6,-6],[x+13,6],[x+7,6]],'#576863');}
        else if(v===4){for(let r=5;r<22;r+=4)ring(0,0,r,'#495f67',2);box(-4,-4,8,8,'#b09b77');line([[18,0],[29,6],[34,18]],'#475b61',3);}
        else{box(-20,-13,40,26,'#596c71');box(-17,-10,34,20,'#859a97');for(let x=-12;x<14;x+=7)box(x,-7,3,14,'#465f66');}
      }else if(id==='desert'){
        if(v===0){g.fillStyle='#dfc38d';g.beginPath();g.moveTo(-57,20);g.bezierCurveTo(-35,-40,29,-34,59,9);g.bezierCurveTo(11,-9,-12,0,-57,20);g.fill();line([[-47,13],[-22,-7],[4,-13],[30,-7]],'#f6ddb1',2);line([[-34,26],[-7,13],[24,15],[46,23]],'#b39469',1);}
        else if(v===1){for(let k=0;k<4;k++){poly([[-30+k*3,10-k*7],[-16+k,-4-k*7],[16-k,-7-k*7],[29-k*3,8-k*7]],['#af8660','#c69b6c','#d9b684','#eed0a0'][k]);}}
        else if(v===2){line([[-27,22],[-6,-26],[7,-26],[28,22]],'#8e8068',4);line([[-20,10],[19,10],[-10,-13],[12,-13],[-20,10]],'#bda67c',2);line([[-6,-26],[23,-32],[32,-24]],'#6e7260',4);ellipse(29,-26,6,4,'#b49a6e');}
        else if(v===3){for(let k=0;k<3;k++){ellipse(-12+k*13,k%2*9,7,10,'#a78e64');ring(-12+k*13,k%2*9,5,'#d6bc8c',1.5);}}
        else if(v===4){line([[-26,-10],[-8,-4],[0,8],[20,14]],'#a48862',1);line([[-8,-4],[2,-14],[23,-18]],'#a48862',1);line([[0,8],[-9,22]],'#a48862',1);}
        else for(let k=0;k<5;k++)rock(-18+k*9,Math.sin(k*2)*8,3+k%3,'#aa8c67');
      }else if(id==='snow'){
        if(v===0){ellipse(0,0,55,29,'#f3fbfd');ellipse(0,1,49,24,'#a6cadb');ellipse(-5,-3,35,17,'#bedee7');line([[-40,5],[-12,0],[0,-17],[7,4],[29,13],[39,8]],'#e9faff',1.8);line([[7,4],[-3,17]],'#7ca9c0',1);}
        else if(v===1){for(let k=0;k<4;k++){const x=k*10-17;poly([[x-8,10],[x-3,-21+k*5],[x+8,8]],'#8ebdd5');poly([[x-3,-21+k*5],[x+1,9],[x+8,8]],'#edfaff');}}
        else if(v===2){for(let k=0;k<6;k++){g.rotate(TAU/6);line([[0,0],[12,4],[30,1]],'#88b2ca',1);line([[12,4],[17,13]],'#a0c7d8',.7);}}
        else if(v===3){poly([[-28,4],[-18,-12],[9,-16],[28,0],[19,13],[-13,15]],'#accfdf');poly([[-28,1],[-17,-14],[9,-18],[28,-3],[16,9],[-13,11]],'#f3fbfa');}
        else if(v===4){ellipse(0,1,30,12,'#c4dce5');ellipse(-4,-2,25,10,'#eff9fa');}
        else{rock(-9,3,13,'#88a9b8');rock(11,-2,9,'#94b5c4');line([[-17,-3],[-11,-8],[-4,-9]],'#f6ffff',4);}
      }else if(id==='blizzard'){
        if(v===0){poly([[-54,17],[-18,-5],[3,-9],[40,-28],[52,-23],[18,0],[-2,5],[-43,27]],'#6e9ab7');line([[-55,16],[-18,-7],[1,-11],[40,-30]],'#f5fdff',5);line([[-41,23],[-3,4],[17,-1],[45,-23]],'#a7d4e7',2);}
        else if(v===1){box(-22,-16,44,30,'#718da4');box(-18,-13,36,24,'#a6bfcd');line([[-25,-16],[0,-20],[24,-16]],'#f5fcff',6);line([[0,-18],[0,-41],[12,-47]],'#688ba4',2);ring(13,-48,7,'#d4ecf6',2);box(-12,-7,10,6,'#7194af');box(4,-7,10,6,'#7194af');}
        else if(v===2){line([[0,20],[0,-21]],'#7b9caf',3);poly([[0,-21],[23,-17],[16,-9],[0,-13]],'#e9eff0');line([[0,-21],[23,-17]],'#aabfcb',1);}
        else if(v===3){for(let k=0;k<4;k++){g.strokeStyle=k%2?'#f2fbff':'#a4c7da';g.lineWidth=2;g.beginPath();g.moveTo(-35,k*6);g.quadraticCurveTo(-5,-14+k*5,35,-5+k*5);g.stroke();}}
        else if(v===4){poly([[-24,8],[-12,-12],[14,-10],[25,11]],'#88a7ba');line([[-22,4],[-10,-15],[13,-13],[23,7]],'#eefaff',5);line([[-6,-6],[2,7],[12,-3]],'#688eaa',2);}
        else for(let k=0;k<6;k++)line([[-28+k*8,8-k*2],[-14+k*8,2-k*2]],'#f5ffff99',1);
      }else if(id==='volcano'){
        if(v===0){const p=[[-52,-24],[-28,-18],[-15,1],[9,6],[22,25],[52,31]];line(p,'#483e49',16);line(p,'#c87860',9);line(p,'#edab73',4);line(p,'#ffe1a0',1);line([[-15,1],[-25,24],[-45,31]],'#d99769',3);}
        else if(v===1){ellipse(0,0,34,25,'#554b55');ellipse(0,-2,25,18,'#ac735f');ellipse(0,-2,18,12,'#e6a26d');ellipse(-2,-3,11,7,'#ffd196');for(let k=0;k<6;k++){const a=k*TAU/6;rock(Math.cos(a)*28,Math.sin(a)*19,6,'#64535a');}}
        else if(v===2){for(let k=0;k<5;k++){const x=k*10-20,y=k%2*8;poly([[x-7,y+5],[x-7,y-10],[x,y-15],[x+7,y-11],[x+7,y+5],[x,y+9]],'#574d59');poly([[x-7,y-10],[x,y-15],[x+7,y-11],[x,y-6]],'#8a747a');line([[x,y-6],[x,y+8]],'#9b7d7e',1);}}
        else if(v===3){box(-26,-13,52,26,'#544a52');for(let x=-21;x<23;x+=7){box(x,-10,3,20,'#ae8475');box(x,-8,2,16,'#db9e76');}}
        else if(v===4){for(let k=0;k<5;k++)rock(-18+k*9,Math.sin(k)*9,4+k%2*3,k%2?'#a97663':'#5e5059');}
        else{ellipse(0,0,24,13,'#9a807033');for(let k=0;k<8;k++)ellipse(Math.cos(k*2)*20,Math.sin(k*3)*10,1.5,1,'#e6c4a566');}
      }else if(id==='neon'){
        if(v===0){box(-48,-29,96,58,'#3c435b');for(let x=-42;x<44;x+=12)box(x,-25,6,50,'#bec6cb80');line([[-49,-32],[49,-32]],'#e9b1d5',2);line([[-49,32],[49,32]],'#82c8d5',2);}
        else if(v===1){box(-30,-18,60,36,'#39465c');box(-27,-15,54,30,'#785681');line([[-27,15],[-27,-15],[27,-15]],'#dfb4dc',2);for(let k=0;k<3;k++)box(-19+k*14,-8,7,16,['#eeaccb','#95d5e7','#b6b0e9'][k]);}
        else if(v===2){box(-25,-17,50,34,'#68718a');for(let x of [-12,12]){ring(x,0,9,'#343f58',3);for(let k=0;k<3;k++){g.save();g.translate(x,0);g.rotate(k*TAU/3);poly([[0,0],[7,-4],[6,3]],'#a9b5c5');g.restore();}}}
        else if(v===3){line([[-25,0],[23,0]],'#b3c9d1',3);poly([[23,0],[12,-9],[12,9]],'#b3c9d1');}
        else if(v===4){box(-20,-11,40,22,'#39465e');for(let x=-15;x<17;x+=6)box(x,-8,2,16,'#818fab');}
        else{box(-25,-15,50,30,'#50617b');line([[-20,9],[-20,-9],[20,-9],[20,9]],'#82c9dd',2);box(-12,4,24,2,'#ccb7df');}
      }else if(id==='cyberpunk'){
        if(v===0){for(let k=0;k<7;k++){const y=k*9-27;line([[-54,y],[-34,y],[-24,y-8],[20,y-8],[32,y+3],[52,y+3]],k%2?'#72c4ce88':'#b6a1d588',1.5);ellipse(52,y+3,2,2,'#c2e9e1');}box(-19,-26,38,40,'#293b53');box(-14,-21,28,30,'#678c9b');box(-10,-17,20,22,'#8bbcc0');}
        else if(v===1){poly([[0,-24],[22,-12],[22,12],[0,24],[-22,12],[-22,-12]],'#526680');ring(0,0,13,'#a3e7e2',2);ring(0,0,6,'#b4a4de',3);for(let k=0;k<6;k++){g.rotate(TAU/6);line([[17,0],[25,0]],'#a0d8d8',2);}}
        else if(v===2){for(let k=0;k<3;k++){box(-24+k*17,-22,13,44,'#263e55');for(let j=0;j<5;j++){box(-22+k*17,-18+j*8,9,4,'#7893b0');box(-22+k*17,-18+j*8,2,2,'#b2e9d5');}}}
        else if(v===3){for(let k=0;k<4;k++){ellipse(-16+k*11,4-k%2*10,5,9,'#708fac');ellipse(-16+k*11,-2-k%2*10,5,3,'#bfbbdc');}}
        else if(v===4){box(-24,-20,48,40,'#4e637775');for(let k=-18;k<21;k+=6){line([[k,-17],[k,17]],'#82a9b455',.6);line([[-21,k],[21,k]],'#82a9b455',.6);}line([[-22,4],[22,4]],'#a9dadb',2);}
        else{for(let k=0;k<3;k++)line([[-30,k*7],[-4,k*7],[8,-14+k*7],[30,-14+k*7]],['#829fd0','#90c7c7','#b9a2ce'][k],1.5);}
      }else if(id==='wasteland'){
        if(v===0){poly([[-42,9],[-28,-23],[21,-27],[42,-4],[29,23],[-20,26]],'#817767');line([[-35,7],[-12,0],[-1,-19],[3,8],[30,17]],'#bbaa87',2);line([[-12,0],[-22,19]],'#514e48',2);}
        else if(v===1){g.rotate(-.15);box(-32,-21,64,42,'#7e7665');box(-27,-17,54,34,'#a18f6e');box(-17,-12,25,23,'#756e5e');poly([[10,-12],[24,-8],[24,10],[10,12]],'#5f6960');line([[-23,-16],[17,15]],'#c3a77c',2);for(const x of [-26,21])for(const y of [-22,18])box(x,y,9,5,'#5f645b');}
        else if(v===2){for(let k=0;k<3;k++){ring(-12+k*13,-3+k%2*12,9,'#66685a',5);ring(-12+k*13,-3+k%2*12,5,'#ab9d7c',1);}}
        else if(v===3){ellipse(0,0,30,21,'#a4906d');ellipse(2,2,21,14,'#857d65');ellipse(4,4,12,8,'#75735f');line([[-24,-8],[-10,-18],[10,-19],[25,-9]],'#dcc8a1',2);}
        else if(v===4){for(let k=0;k<4;k++){g.save();g.translate(-18+k*11,k%2*10);g.rotate(k);poly([[-7,-8],[9,-5],[4,9],[-6,5]],k%2?'#a68163':'#808775');line([[-5,-5],[4,5]],'#ddbe93',1);g.restore();}}
        else{line([[-30,-10],[30,9]],'#837e66',3);line([[-26,5],[24,22]],'#958668',2);for(let x=-23;x<27;x+=10)line([[x,-14+x*.3],[x-3,12+x*.3]],'#b5a17c',2);}
      }else if(id==='rainforest'){
        if(v===0){ellipse(0,5,46,23,'#44685055');for(let k=0;k<7;k++){const a=k*TAU/7;g.strokeStyle='#9a956b';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+.3)*22,Math.sin(a+.3)*15,Math.cos(a)*44,Math.sin(a)*26);g.stroke();}ellipse(0,0,13,11,'#687653');ring(0,0,8,'#b7a879',1);}
        else if(v===1){for(let k=0;k<9;k++)leaf(0,0,k*TAU/9,34+k%3*4,k%2?'#537e59':'#799362');ellipse(0,1,4,4,'#b2a073');}
        else if(v===2){line([[-30,9],[29,-9]],'#526c52',16);line([[-31,4],[27,-14]],'#9b9d71',6);for(let k=0;k<5;k++)leaf(-22+k*11,3-k*3,k%2?1:-1,12,'#8eaa68');ellipse(30,-8,6,8,'#bcab7d');ring(30,-8,3,'#7f8760',1);}
        else if(v===3){ellipse(0,0,30,19,'#628f8266');for(const [x,y] of [[-12,0],[10,7],[7,-9]]){g.fillStyle='#92b77d';g.beginPath();g.moveTo(x,y);g.arc(x,y,9,.3,TAU-.3);g.closePath();g.fill();}flower(9,-10,'#eed0b7');}
        else if(v===4){for(let k=0;k<7;k++){leaf(-18+k*6,8,Math.sin(k),13,'#658955');flower(-18+k*6,-k%3*7,k%2?'#efc9ad':'#c1d5a0');}}
        else{for(let k=0;k<5;k++){g.save();g.rotate((k-2)*.5);line([[0,12],[0,-24]],'#b1bf8a',1);for(let j=0;j<6;j++){leaf(0,-18+j*5,-.9,8+j*.5,'#89a770');leaf(0,-18+j*5,.9,8+j*.5,'#a3bb7d');}g.restore();}}
      }else if(id==='mushroom'){
        if(v===0){for(const [x,y,r,c] of [[-28,10,18,'#d78375'],[4,-2,25,'#ba7988'],[31,15,13,'#d6ae68']]){ellipse(x,y+12,r*.8,5,'#537b6566');box(x-4,y-4,8,17,'#efddb0');ellipse(x,y-3,r,r*.5,c);ellipse(x-5,y-5,4,2.5,'#fff0ce');ellipse(x+7,y-2,3,2,'#fff0ce');line([[x-r+3,y+2],[x+r-3,y+2]],'#f7cbb0',1);}}
        else if(v===1){g.strokeStyle='#507e5c';g.lineWidth=8;g.beginPath();g.arc(0,10,29,Math.PI,TAU);g.stroke();for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;leaf(Math.cos(a)*29,10+Math.sin(a)*29,a,12,'#94b67c');}flower(-22,-8,'#eeb2b2');flower(24,-5,'#eadca7');}
        else if(v===2){for(let k=0;k<4;k++){box(-28+k*17,4-k*5,15,11,['#d5aa79','#b6be8a','#a6bac8','#c1a0b5'][k]);box(-28+k*17,4-k*5,15,3,'#f0dcaf');}}
        else if(v===3){ellipse(0,0,23,16,'#4e856c');ellipse(0,-3,23,14,'#98bd89');ellipse(0,-3,16,9,'#386b60');line([[-18,-9],[-10,-14],[6,-15]],'#cfdfad',2);}
        else if(v===4){ellipse(0,0,30,17,'#719e7555');for(let k=0;k<8;k++)flower(Math.cos(k*2)*23,Math.sin(k*2)*11,k%2?'#f0d8aa':'#e8afb5');}
        else{box(-20,13,40,6,'#a8896a');line([[-12,10],[12,5],[-12,0],[12,-5],[-12,-10]],'#d5c19a',3);box(-21,-16,42,7,'#ce8e7c');box(-18,-16,36,2,'#f7c7aa');}
      }else if(id==='heroes'){
        if(v===0){for(let k=0;k<6;k++){g.save();g.rotate(k*TAU/6);poly([[27,-13],[44,-18],[52,0],[44,18],[27,13]],'#6d819c');line([[32,-10],[44,-13],[48,0]],'#b2c8d8',2);g.restore();}ring(0,0,28,'#364c6b',8);ring(0,0,23,'#a9d3e1',3);poly([[0,-16],[15,9],[-15,9]],'#c2e4ea');poly([[0,-9],[8,5],[-8,5]],'#779db7');}
        else if(v===1){for(const [x,y] of [[-13,0],[13,0],[0,-22]]){poly([[x,y-15],[x+13,y-7],[x+13,y+7],[x,y+15],[x-13,y+7],[x-13,y-7]],'#788caa');line([[x-10,y-6],[x,y-12],[x+10,y-6]],'#c0d6e1',2);}}
        else if(v===2){line([[-22,-15],[22,15]],'#8fabc3',5);line([[-22,15],[22,-15]],'#8fabc3',5);for(let x of [-23,23])for(let y of [-16,16])ring(x,y,8,'#526b88',3);poly([[0,-13],[11,0],[0,15],[-11,0]],'#afc5d3');ellipse(0,-3,3,4,'#6996bd');}
        else if(v===3){poly([[-20,-18],[20,-18],[18,7],[0,25],[-18,7]],'#6e8fab');poly([[-14,-12],[14,-12],[12,5],[0,17],[-12,5]],'#b3d6dc');line([[0,-8],[0,10]],'#718ca4',3);}
        else if(v===4){for(let y of [-9,9]){line([[-34,y],[34,y]],'#6b8fab',5);line([[-29,y],[29,y]],'#b5dde2',1);}for(let x=-25;x<30;x+=12)box(x,-6,3,12,'#8eabc1');}
        else{ring(0,0,22,'#abc6d3',2);box(-5,-14,10,28,'#d4dde0');box(-14,-5,28,10,'#d4dde0');}
      }
    },

    drawThemeProps(g,theme){
      const rng=mulberry32(theme.id.split('').reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),17));
      g.save();g.beginPath();g.rect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);g.clip();
      g.fillStyle=theme.floor;g.fillRect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);
      this.drawTerrain(g,theme,rng);
      for(let i=0;i<3800;i++){g.fillStyle=i%3?'#26332912':'#fff2d425';g.fillRect(FIELD.x+rng()*FIELD.w,FIELD.y+rng()*FIELD.h,.5+rng()*1.6,.5+rng());}
      // Unique large landmark + secondary landmark + eight varied accents.
      // Fixed, spread-out anchors avoid core/tower strips and keep the centre readable.
      const placements=[[.26,.12,0,1.12,-.08],[.76,.78,1,1.2,.18],
        [.77,.21,2,.86,-.3],[.17,.68,3,.96,.2],[.51,.45,4,.8,-.2],[.84,.46,5,.96,.1],
        [.19,.46,5,.72,-.6],[.48,.77,2,.7,.5],[.48,.16,3,.68,-.15],[.69,.87,4,.68,.3]];
      const occupied=[];
      for(const [x,y,v,s,a] of placements){
        const hw=(v===0?(theme.id==='jurassic'?99:66):v===1?42:36)*s,hh=(v===0?58:v===1?53:36)*s;
        let px=x*FIELD.w,py=y*FIELD.h,best=Infinity;
        // Read the current map once at cache creation to avoid hiding a landmark under cover.
        for(let cy=hh+8;cy<FIELD.h-hh-8;cy+=14)for(let cx=hw+8;cx<FIELD.w-hw-8;cx+=14){
          let score=Math.hypot(cx-x*FIELD.w,cy-y*FIELD.h)*.025;
          for(let row=Math.floor((cy-hh)/TILE);row<=Math.floor((cy+hh)/TILE);row++)
            for(let col=Math.floor((cx-hw)/TILE);col<=Math.floor((cx+hw)/TILE);col++)
              if(this.map?.[row]?.[col])score+=12;
          if(Math.abs(cx-FIELD.w/2)<hw+70&&(cy-hh<145||cy+hh>FIELD.h-145))score+=400;
          for(const t of this.defenseTowers||[])if(Math.abs(cx-(t.x-FIELD.x))<hw+25&&Math.abs(cy-(t.y-FIELD.y))<hh+25)score+=200;
          for(const r of occupied)if(Math.abs(cx-r.x)<hw+r.hw+10&&Math.abs(cy-r.y)<hh+r.hh+10)score+=300;
          if(score<best){best=score;px=cx;py=cy;}
        }
        occupied.push({x:px,y:py,hw,hh});
        g.save();g.translate(FIELD.x+px,FIELD.y+py);g.rotate(a);g.scale(s,s);
        this.drawEnvironmentProp(g,theme.id,v);g.restore();
      }
      const light=g.createLinearGradient(FIELD.x,FIELD.y,FIELD.x+FIELD.w,FIELD.y+FIELD.h);
      light.addColorStop(0,'#fff3d00e');light.addColorStop(1,'#23384f0a');
      g.fillStyle=light;g.fillRect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);g.restore();
    },

    buildThemeCache(theme){
      const scale = Controls.data.quality==='low'?1:2;
      const fw = FIELD.w * scale, fh = FIELD.h * scale;

      const fc = document.createElement('canvas');
      fc.width = fw; fc.height = fh;
      const g = fc.getContext('2d');
      g.setTransform(scale,0,0,scale,-FIELD.x*scale,-FIELD.y*scale);

      this.drawThemeProps(g, theme);
      const cache = { floor: fc, bricks: [], bricksDamaged: [[],[],[],[]] };
      const size = TILE * scale;
      for(let v=0;v<3;v++){
        const c1 = document.createElement('canvas');
        c1.width = size; c1.height = size;
        const cg1 = c1.getContext('2d');
        cg1.setTransform(scale,0,0,scale,0,0);
        drawBrickTile(cg1, v*7, v*3, 0, 0, theme, -1);
        if(theme.motif==='mushroom' && v===1){
          cg1.fillStyle='#f5c56a';cg1.fillRect(3,3,TILE-6,TILE-6);
          cg1.strokeStyle='#87512d';cg1.strokeRect(4.5,4.5,TILE-9,TILE-9);
          cg1.fillStyle='#8a5228';cg1.font='bold 20px '+FONT_NUM;cg1.textAlign='center';cg1.fillText('?',TILE/2,23);
        }
        cache.bricks.push(c1);

        for(let side=0; side<4; side++){
          const c2 = document.createElement('canvas');
          c2.width = size; c2.height = size;
          const cg2 = c2.getContext('2d');
          cg2.setTransform(scale,0,0,scale,0,0);
          drawBrickTile(cg2, v*7, v*3, 0, 0, theme, side);
          cache.bricksDamaged[side][v] = c2;
        }
      }
      const sc = document.createElement('canvas');
      sc.width = size; sc.height = size;
      const sg = sc.getContext('2d');
      sg.setTransform(scale,0,0,scale,0,0);
      drawSteelTile(sg, 0, 0, theme);
      if(theme.motif==='mushroom'){
        sg.fillStyle='#318365';sg.fillRect(5,1,TILE-10,TILE-2);
        sg.fillStyle='#52bc8d';sg.fillRect(2,2,TILE-4,7);
        sg.fillStyle='#7bdbab';sg.fillRect(7,10,3,TILE-12);
        sg.strokeStyle='#204d40';sg.strokeRect(2.5,2.5,TILE-5,7);
      }
      cache.steel = sc;
      return cache;
    },

    playerInTrees(){
      for(const p of this.players){
        if(!p || !p.alive) continue;
        const h = p.half;
        const x0 = Math.floor((p.x - h + 0.01 - FIELD.x) / TILE);
        const x1 = Math.floor((p.x + h - 0.01 - FIELD.x) / TILE);
        const y0 = Math.floor((p.y - h + 0.01 - FIELD.y) / TILE);
        const y1 = Math.floor((p.y + h - 0.01 - FIELD.y) / TILE);
        for(let ty=y0; ty<=y1; ty++){
          for(let tx=x0; tx<=x1; tx++){
            if(tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS &&
               this.map[ty][tx] === TREE) return true;
          }
        }
      }
      return false;
    },

    drawTreeLayer(ctx, trees, clock){
      const scale = 1.5;
      const size = Math.round(FIELD.w * scale);
      if(!this.treeCanvas){
        this.treeCanvas = document.createElement('canvas');
        this.treeCanvas.width = size;
        this.treeCanvas.height = size;
      }
      const tg = this.treeCanvas.getContext('2d');
      tg.setTransform(scale,0,0,scale,0,0);
      tg.clearRect(0,0,FIELD.w,FIELD.h);
      const theme=this.theme||THEMES[0];
      if(this.treeSpriteTheme!==theme.id){this.treeSpriteTheme=theme.id;this.treeSprites=new Map();}
      for(const [x,y] of trees){
        const hash=tileHash(x,y),key=(hash>>>0)%32;
        if(!this.treeSprites.has(key)){
          const sprite=document.createElement('canvas');sprite.width=sprite.height=72;
          const sg=sprite.getContext('2d');sg.scale(1.5,1.5);drawTreeTile(sg,x,y,10,10,0,theme);
          this.treeSprites.set(key,sprite);
        }
        tg.drawImage(this.treeSprites.get(key),x*TILE-10+Math.sin(clock*.8+hash%100)*.45,y*TILE-10,48,48);
      }

      const inTrees = this.playerInTrees();
      if(inTrees){
        for(const p of this.players){
          if(!p || !p.alive) continue;
          const px = p.x - FIELD.x, py = p.y - FIELD.y;
          const R = 72;
          const grad = tg.createRadialGradient(px,py,R*0.44,px,py,R);
          grad.addColorStop(0,'rgba(0,0,0,.88)');
          grad.addColorStop(0.65,'rgba(0,0,0,.82)');
          grad.addColorStop(1,'rgba(0,0,0,0)');
          tg.save();
          tg.globalCompositeOperation = 'destination-out';
          tg.fillStyle = grad;
          tg.beginPath();
          tg.arc(px,py,R,0,TAU);
          tg.fill();
          tg.restore();
        }
        for(const p of this.players){
          if(!p || !p.alive) continue;
          const px = p.x - FIELD.x, py = p.y - FIELD.y;
          const ring = tg.createRadialGradient(px,py,44,px,py,98);
          ring.addColorStop(0,'rgba(0,0,0,0)');
          ring.addColorStop(0.72,'rgba(0,0,0,.26)');
          ring.addColorStop(1,'rgba(0,0,0,0)');
          tg.fillStyle = ring;
          tg.beginPath();
          tg.arc(px,py,98,0,TAU);
          tg.fill();
        }
      }

      ctx.drawImage(this.treeCanvas, FIELD.x, FIELD.y, FIELD.w, FIELD.h);

      if(inTrees){
        for(const p of this.players){
          if(!p || !p.alive) continue;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const vg = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 60);
          vg.addColorStop(0, hexA((this.theme || THEMES[0]).accent, .08));
          vg.addColorStop(1, hexA((this.theme || THEMES[0]).accent, 0));
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 60, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      }
    },

    drawField(){
      const ctx = this.ctx, clock = this.clock;
      const theme = this.theme || THEMES[0];
      const cache = this.getThemeCache(theme);
      ctx.drawImage(cache.floor, FIELD.x, FIELD.y, FIELD.w, FIELD.h);
      this.drawTacticalGround(ctx);
      this.drawGroundMarks(ctx);

      const trees = [];
      for(let y=0;y<ROWS;y++){
        for(let x=0;x<COLS;x++){
          const type = this.map[y][x];
          if(type === EMPTY || type === BASE || type === ENEMY_BASE) continue;
          const px = FIELD.x + x*TILE, py = FIELD.y + y*TILE;
          if(type===BRICK||type===STEEL){
            ctx.fillStyle='#16293328';
            if(!this.map[y+1]?.[x])ctx.fillRect(px+3,py+TILE,TILE,4);
            if(!this.map[y]?.[x+1])ctx.fillRect(px+TILE,py+4,3,TILE);
          }
          if(type === WATER){
            drawWaterTile(ctx, x, y, px, py, clock, theme);
            // Connected banks: only exposed edges receive foam and a shallow shoreline.
            ctx.save();ctx.strokeStyle=theme.motif==='lava'?'#ffca8580':'#e8f5d080';ctx.lineWidth=2;ctx.beginPath();
            for(const [dx,dy,a,b,c,d] of [[0,-1,0,1,TILE,1],[1,0,TILE-1,0,TILE-1,TILE],[0,1,0,TILE-1,TILE,TILE-1],[-1,0,1,0,1,TILE]]){
              if(this.map[y+dy]?.[x+dx]!==WATER){ctx.moveTo(px+a,py+b);ctx.lineTo(px+c,py+d);}
            }
            ctx.stroke();ctx.restore();
          }else if(type === TREE){
            trees.push([x,y,px,py]);
          }else if(type === BRICK){
            const v = tileHash(x,y) % 3;
            const hp = this.brickHp[y][x] == null ? 2 : this.brickHp[y][x];
            let sprite;
            if(hp > 1){
              sprite = cache.bricks[v];
            }else{
              let side = this.brickSide && this.brickSide[y] ? this.brickSide[y][x] : -1;
              if(side < 0 || side > 3) side = 3;
              sprite = cache.bricksDamaged[side][v];
            }
            if(sprite) ctx.drawImage(sprite, px, py, TILE, TILE);
          }else if(type === STEEL){
            ctx.drawImage(cache.steel, px, py, TILE, TILE);
          }
        }
      }

      if(this.modeCfg.core){
        drawBase(ctx, this, clock);
        drawEnemyBase(ctx, this, clock);
      }else{
        this.drawMatchField(ctx, clock);
      }
      this.drawDefenseTowers(ctx, clock);
      this.drawTacticalFields(ctx, clock);
      this.drawEnemyWarnings(ctx);

      for(const pu of this.powerups) drawPowerup(ctx, pu, clock);
      this.drawTurrets(ctx, clock);

      for(const e of this.enemies){
        if(e.alive) drawTank(ctx, e, clock);
      }
      for(const a of this.allies || []){
        if(a && a.alive) drawTank(ctx, a, clock);
      }
      for(const p of this.players){
        if(p && p.alive){
          drawTank(ctx, p, clock);
          ctx.save();
          if(p.rageTime>0 || (buffLevel(p,'fortress') && !p.fortressCd)){
            ctx.strokeStyle=p.rageTime>0?'#ffad63':'#8bc8ff';ctx.lineWidth=1.4;
            ctx.beginPath();ctx.arc(p.x,p.y,23+Math.sin(clock*5),0,TAU);ctx.stroke();
          }
          ctx.fillStyle='#092034';ctx.fillRect(p.x-15,p.y+22,30,3);
          ctx.fillStyle=p.hp<=1?'#ff8692':'#88d3ff';ctx.fillRect(p.x-15,p.y+22,30*p.hp/p.maxHp,3);
          ctx.restore();
        }
      }
      this.drawAllyBars(ctx);
      for(const a of this.allies || []){
        if(!a || a.alive) continue;
        const spot = this.allySpawnPoint(a.allyIndex || 0);
        ctx.save();
        ctx.font = '700 8px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(143,216,255,.85)';
        ctx.shadowColor = 'rgba(0,0,0,.8)';
        ctx.shadowBlur = 3;
        ctx.fillText((a.name || 'SQUAD') + ' 重构 ' + Math.max(0, a.respawnTimer).toFixed(1) + 's', spot.x, spot.y - 18);
        ctx.restore();
      }
      for(let i=0;i<this.players.length;i++){
        const p = this.players[i];
        if(!p || p.alive) continue;
        const spot = this.playerSpawnPoint(i);
        ctx.save();
        ctx.font = '700 8px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(143,216,255,.85)';
        ctx.shadowColor = 'rgba(0,0,0,.8)';
        ctx.shadowBlur = 3;
        ctx.fillText('P' + (i+1) + ' 重构 ' + Math.max(0, p.respawnTimer).toFixed(1) + 's', spot.x, spot.y - 18);
        ctx.restore();
      }

      for(const b of this.bullets){
        if(!b.dead) drawBullet(ctx, b);
      }
      this.drawTacticalProjectiles(ctx, clock);

      if(trees.length) this.drawTreeLayer(ctx, trees, clock);
      this.drawFrontlineOverlay(ctx);
      this.drawDrones(ctx, clock);
      this.drawModuleEffects(ctx,clock);
      this.drawWeather(ctx, clock);
      this.drawParticles(ctx);
      this.drawTexts(ctx);
      this.drawKillFeed(ctx);

      if(!this._fieldVig){
        const fg = ctx.createRadialGradient(
          FIELD.x + FIELD.w/2, FIELD.y + FIELD.h/2, FIELD.h*0.3,
          FIELD.x + FIELD.w/2, FIELD.y + FIELD.h/2, FIELD.h*0.74
        );
        fg.addColorStop(0,'rgba(0,0,0,0)');
        fg.addColorStop(1,'rgba(0,4,8,.42)');
        this._fieldVig = fg;
      }
      ctx.fillStyle = this._fieldVig;
      ctx.fillRect(FIELD.x, FIELD.y, FIELD.w, FIELD.h);

      ctx.save();
      ctx.fillStyle = 'rgba(190,225,235,.20)';
      ctx.font = '500 6.5px ' + FONT_NUM;
      ctx.textAlign = 'right';
      ctx.fillText('© 2026 HUBLOT CHEUNG · NONCOMMERCIAL', FIELD.x + FIELD.w - 8, FIELD.y + FIELD.h - 6);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(190,225,235,.10)';
      ctx.font = '500 6px ' + FONT_NUM;
      ctx.fillText('STEEL FRONTIER / ' + (this.modeCfg ? this.modeCfg.en : 'TACTICAL'), FIELD.x + 8, FIELD.y + FIELD.h - 6);
      ctx.restore();
    },

    drawAllyBars(ctx){
      const units = (this.isMatchMode() ? this.players : []).concat(this.allies || []);
      for(const a of units){
        if(!a || !a.alive || a.spawnTimer > 0) continue;
        const isPlayer = !a.isAlly;
        const w = isPlayer ? 28 : 24, h = isPlayer ? 3.4 : 3;
        const x = a.x - w/2, y = a.y - a.half - (isPlayer ? 12 : 11);
        ctx.save();
        ctx.fillStyle = 'rgba(3,10,16,.72)';
        roundRect(ctx, x-1, y-1, w+2, h+2, 2); ctx.fill();
        const ratio = clamp(a.hp / Math.max(1, a.maxHp), 0, 1);
        ctx.fillStyle = isPlayer ? '#5cf0ff' : (a.classCfg ? a.classCfg.color : a.main);
        roundRect(ctx, x, y, w*ratio, h, 1.5); ctx.fill();
        if(isPlayer && a.slowTime > 0){
          ctx.strokeStyle = 'rgba(159,208,255,.85)';
          ctx.lineWidth = 1;
          roundRect(ctx, x-1, y-1, w+2, h+2, 2); ctx.stroke();
        }
        ctx.restore();
      }
    },

    drawKillFeed(ctx){
      if(!this.isMatchMode() || !this.feed || !this.feed.length) return;
      ctx.save();
      ctx.textAlign = 'right';
      ctx.font = '600 7.5px ' + FONT_UI;
      let y = FIELD.y + 18;
      for(const f of this.feed){
        const a = clamp(f.life / Math.max(.001, f.maxLife), 0, 1);
        ctx.globalAlpha = Math.min(1, a*2.2);
        const text = tr(f.text);
        const w = ctx.measureText(text).width + 10;
        ctx.fillStyle = 'rgba(4,10,16,.66)';
        roundRect(ctx, FIELD.x + FIELD.w - 12 - w, y - 9, w, 14, 7); ctx.fill();
        ctx.fillStyle = f.color;
        ctx.fillText(text, FIELD.x + FIELD.w - 17, y + 1);
        y += 17;
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    },

    drawMatchField(ctx, clock){
      const cx = FIELD.x + FIELD.w/2;
      // 双方出生区
      for(let i=0;i<PLAYER_SPAWNS.length;i++){
        const p = this.playerSpawnPoint(i);
        ctx.save();
        ctx.strokeStyle = 'rgba(92,225,255,.28)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4,4]);
        ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(92,225,255,.06)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, TAU); ctx.fill();
        ctx.restore();
      }
      for(const p of SPAWN_POINTS){
        ctx.save();
        ctx.strokeStyle = 'rgba(255,123,107,.3)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4,4]);
        ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      if(this.gameMode === 'football'){
        const goalW = 7.6*TILE;
        const gh = 1.8*TILE;
        this.drawGoal(ctx, cx, FIELD.y + gh/2 + 4, goalW, gh, '#ff7b6b', '敌方球门', true, clock);
        this.drawGoal(ctx, cx, FIELD.y + FIELD.h - gh/2 - 4, goalW, gh, '#5ce1ff', '我方球门', false, clock);
        if(this.ball) this.drawBall(ctx, this.ball, clock);
      }
      if(this.gameMode === 'zone'){
        const z = this.zone;
        const pulse = .5 + Math.sin(clock*2.2)*.08;
        ctx.save();
        const g = ctx.createRadialGradient(z.x,z.y,8,z.x,z.y,z.r);
        g.addColorStop(0, 'rgba(255,182,72,.02)');
        g.addColorStop(.72, 'rgba(255,182,72,.07)');
        g.addColorStop(1, 'rgba(255,182,72,.02)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x,z.y,z.r,0,TAU); ctx.fill();
        ctx.strokeStyle = z.controller === 'player' ? 'rgba(92,225,255,'+pulse+')'
          : z.controller === 'enemy' ? 'rgba(255,123,107,'+pulse+')'
          : z.controller === 'contested' ? 'rgba(255,207,92,'+pulse+')'
          : 'rgba(255,255,255,.28)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7,6]);
        ctx.beginPath(); ctx.arc(z.x,z.y,z.r, -clock*.8, -clock*.8+TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(255,255,255,.12)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(z.x,z.y,z.r*.55,0,TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,214,140,.75)';
        ctx.font = '700 9px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillText('HOT ZONE / 中心区域', z.x, z.y - z.r - 10);
        ctx.font = '700 8px ' + FONT_UI;
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.fillText('占领并守卫 ' + this.modeCfg.hold + ' 秒', z.x, z.y - z.r + 4);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    },

    drawGoal(ctx, x, y, w, h, color, label, top, clock){
      ctx.save();
      ctx.fillStyle = hexA(color, .07);
      roundRect(ctx, x-w/2, y-h/2, w, h, 4); ctx.fill();
      ctx.strokeStyle = hexA(color, .55);
      ctx.lineWidth = 1.4;
      roundRect(ctx, x-w/2, y-h/2, w, h, 4); ctx.stroke();
      ctx.strokeStyle = hexA(color, .18);
      ctx.lineWidth = 1;
      for(let i=1;i<10;i++){
        const px = x-w/2 + w*i/10;
        ctx.beginPath(); ctx.moveTo(px, y-h/2); ctx.lineTo(px, y+h/2); ctx.stroke();
      }
      for(let i=1;i<3;i++){
        const py = y-h/2 + h*i/3;
        ctx.beginPath(); ctx.moveTo(x-w/2, py); ctx.lineTo(x+w/2, py); ctx.stroke();
      }
      ctx.fillStyle = hexA(color,.85);
      ctx.font = '700 8px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillText(label, x, top ? y + h/2 + 12 : y - h/2 - 6);
      ctx.textAlign = 'left';
      ctx.restore();
    },

    drawBall(ctx, b, clock){
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.ellipse(0, 7, b.r*.95, b.r*.45, 0, 0, TAU); ctx.fill();
      ctx.rotate(b.spin || 0);
      const g = ctx.createRadialGradient(-3,-4,1,0,0,b.r);
      g.addColorStop(0,'#ffffff');
      g.addColorStop(.55,'#e7f6ff');
      g.addColorStop(1,'#8fa9b8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0,0,b.r,0,TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(10,25,35,.65)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0,0,b.r,0,TAU); ctx.stroke();
      ctx.fillStyle = '#172a34';
      ctx.beginPath();
      for(let i=0;i<5;i++){
        const a = -Math.PI/2 + i*TAU/5;
        const px = Math.cos(a)*b.r*.38, py = Math.sin(a)*b.r*.38;
        if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(92,225,255,.55)';
      ctx.lineWidth = .9;
      ctx.beginPath(); ctx.arc(0,0,b.r+2.5,0,TAU); ctx.stroke();
      ctx.restore();
    },

    drawDefenseTowers(ctx, clock){
      if(!this.towerBeams) this.towerBeams = [];
      for(const b of this.towerBeams){
        const a = clamp(b.life / Math.max(.001,b.maxLife), 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexA(b.color, a*.9);
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(b.x1,b.y1); ctx.lineTo(b.x2,b.y2); ctx.stroke();
        ctx.strokeStyle = hexA('#ffffff', a*.5);
        ctx.lineWidth = .8;
        ctx.beginPath(); ctx.moveTo(b.x1,b.y1); ctx.lineTo(b.x2,b.y2); ctx.stroke();
        ctx.restore();
      }
      for(const t of this.defenseTowers){
        const alive = t.hp > 0;
        ctx.save();
        ctx.translate(t.x, t.y);
        if(t.overdrive>0){
          ctx.strokeStyle='#f0b64d';ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(0,0,25,-Math.PI/2,-Math.PI/2+TAU*t.overdrive/10);ctx.stroke();
        }
        if(!alive){
          ctx.globalAlpha=.35;this.drawTowerSkin(ctx,t,clock);ctx.globalAlpha=1;
          ctx.fillStyle = 'rgba(12,20,28,.8)';
          ctx.beginPath(); ctx.arc(0,0,8,0,TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(120,140,155,.35)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(0,0,8,0,TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(160,190,205,.5)';
          ctx.font = '600 6.5px ' + FONT_NUM;
          ctx.textAlign = 'center';
          ctx.fillText(Math.ceil(t.respawnTimer) + 's', 0, 2.2);
          ctx.textAlign = 'left';
          ctx.restore();
          continue;
        }
        const pulse = .55 + Math.sin(clock*3 + t.phase)*.12;
        this.drawTowerSkin(ctx,t,clock);
        ctx.fillStyle = 'rgba(4,10,16,.65)';
        ctx.beginPath(); ctx.arc(0, 3, 10.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(t.color, pulse);
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 3, 10.5, 0, TAU); ctx.stroke();
        const base = ctx.createLinearGradient(-7,-8,7,8);
        base.addColorStop(0, lighten(this.theme.brick.base,.3));
        base.addColorStop(1, darken(this.theme.brick.alt,.3));
        ctx.fillStyle = base;
        roundRect(ctx, -6.5, -7, 13, 13, 2.5); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.5)';
        ctx.lineWidth = .8;
        ctx.stroke();
        ctx.fillStyle = darken(t.color,.35);
        ctx.beginPath(); ctx.arc(0, -2, 4.2, 0, TAU); ctx.fill();
        const type = (t.cfg && t.cfg.id) || 'gatling';
        ctx.strokeStyle = 'rgba(255,255,255,.72)';
        ctx.lineWidth = 1;
        if(type === 'gatling'){
          ctx.beginPath(); ctx.moveTo(-2.4,-2); ctx.lineTo(-2.4,-12); ctx.moveTo(2.4,-2); ctx.lineTo(2.4,-12); ctx.stroke();
          ctx.fillStyle = hexA(t.color,.85);
          ctx.fillRect(-3.4,-13.2,2,2); ctx.fillRect(1.4,-13.2,2,2);
          ctx.strokeStyle = hexA(t.color,.45);
          ctx.beginPath(); ctx.arc(0,-2,6.2,clock*2.6,clock*2.6+TAU); ctx.stroke();
        }else if(type === 'frost'){
          ctx.fillStyle = hexA('#dff4ff',.9);
          ctx.beginPath();
          ctx.moveTo(0,-15); ctx.lineTo(4.6,-6); ctx.lineTo(0,-1.5); ctx.lineTo(-4.6,-6);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = hexA('#9fd0ff',.8);
          ctx.beginPath(); ctx.moveTo(0,-15); ctx.lineTo(0,-1.5); ctx.stroke();
          ctx.strokeStyle = hexA('#9fd0ff',.45);
          ctx.beginPath(); ctx.arc(0,-2,7.4,clock*1.8,clock*1.8+TAU); ctx.stroke();
        }else if(type === 'cannon'){
          ctx.fillStyle = darken(t.color,.25);
          roundRect(ctx,-3.2,-15,6.4,14,1.8); ctx.fill();
          ctx.strokeStyle = hexA('#ffffff',.65); ctx.lineWidth=1;
          roundRect(ctx,-3.2,-15,6.4,14,1.8); ctx.stroke();
          ctx.fillStyle = hexA(t.color,.9);
          ctx.fillRect(-3.6,-16.4,7.2,2.6);
          ctx.fillStyle = 'rgba(0,0,0,.35)';
          ctx.fillRect(-2.2,-14.2,1,4); ctx.fillRect(1.2,-14.2,1,4);
        }else{
          ctx.fillStyle = hexA(t.color,.9);
          ctx.fillRect(-1.2,-12.4,2.4,10);
          ctx.fillRect(-5,-9.2,10,2.4);
          ctx.strokeStyle = hexA(t.color,.55);
          ctx.beginPath(); ctx.arc(0,-3,7.6,clock*2,clock*2+TAU); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.1)';
        roundRect(ctx, -9, 12, 18, 2.6, 1.3); ctx.fill();
        ctx.fillStyle = t.hp / t.maxHp > .4 ? t.color : '#ff7b6b';
        roundRect(ctx, -9, 12, 18 * clamp(t.hp/t.maxHp,0,1), 2.6, 1.3); ctx.fill();
        ctx.fillStyle = hexA(t.color,.8);
        ctx.font = '700 5.6px ' + FONT_UI;
        ctx.textAlign = 'center';
        ctx.fillText(t.cfg ? t.cfg.en : (t.team === 'player' ? '防线' : '敌塔'), 0, 22);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    },

    drawTowerSkin(ctx,t,clock){
      const theme=this.theme,id=theme.id;
      ctx.save();
      ctx.fillStyle='rgba(15,24,27,.28)';ctx.beginPath();ctx.ellipse(2,7,18,10,0,0,TAU);ctx.fill();
      ctx.fillStyle=darken(theme.brick.alt,.15);roundRect(ctx,-13,-9,26,23,3);ctx.fill();
      ctx.fillStyle=theme.brick.base;roundRect(ctx,-13,-12,26,22,3);ctx.fill();
      ctx.strokeStyle=lighten(theme.brick.base,.25);ctx.lineWidth=1;ctx.stroke();
      const line=(pts,c,w=2)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
      if(id==='industrial'){
        for(let x=-12;x<12;x+=5)line([[x,8],[x+3,4]],'#dbc16a',2);
        ctx.fillStyle='#64737b';ctx.fillRect(-17,-6,4,12);ctx.fillRect(13,-6,4,12);
      }else if(id==='desert'){
        ctx.fillStyle='#c0ab85';for(const x of [-16,10])for(let y=-10;y<12;y+=7){roundRect(ctx,x,y,7,5,2);ctx.fill();}
      }else if(id==='snow'||id==='blizzard'){
        ctx.fillStyle=id==='snow'?'#eff3f3':'#b8dcea';
        for(const x of [-15,12]){ctx.beginPath();ctx.moveTo(x,-17);ctx.lineTo(x+4,5);ctx.lineTo(x-3,6);ctx.closePath();ctx.fill();}
        ctx.fillRect(-13,-12,26,3);if(id==='blizzard'){line([[-17,8],[-10,0],[-17,-8]],'#74b4cd');line([[17,8],[10,0],[17,-8]],'#74b4cd');}
      }else if(id==='volcano'){
        for(const x of [-16,12]){ctx.fillStyle='#4d4546';ctx.fillRect(x,-10,4,20);line([[x+1,-7],[x+2,0],[x+1,8]],'#e69859',2);}
      }else if(id==='neon'||id==='cyberpunk'){
        for(const x of [-17,14]){ctx.fillStyle='#293c50';ctx.fillRect(x,-14,3,25);line([[x,-12],[x,9]],id==='neon'?'#c393e7':'#68c4d2',1);}
        if(id==='cyberpunk'){ctx.strokeStyle='#66c3d5';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,-17,12,4,0,0,TAU);ctx.stroke();}
      }else if(id==='wasteland'){
        ctx.fillStyle='#806754';ctx.save();ctx.rotate(.25);ctx.fillRect(-16,-7,5,18);ctx.restore();line([[10,-12],[16,-3],[12,10]],'#ac8564',4);
      }else if(id==='rainforest'){
        line([[-15,10],[-11,-4],[-16,-12]],'#4c6e45',3);line([[15,10],[12,-4],[17,-10]],'#557b4c',3);
        for(const [x,y] of [[-16,-6],[15,-4],[-14,5]]){ctx.fillStyle='#638457';ctx.beginPath();ctx.ellipse(x,y,5,2,-.7,0,TAU);ctx.fill();}
      }else if(id==='jurassic'){
        line([[-17,10],[-15,-12],[-9,-16]],'#d9ceae',3);line([[17,10],[15,-12],[9,-16]],'#d9ceae',3);
        for(const x of [-17,17])line([[x,0],[x*.7,-3]],'#dfd4b8');
      }else if(id==='mushroom'){
        for(const x of [-15,15]){ctx.fillStyle='#eee2c2';ctx.fillRect(x-1,0,3,9);ctx.fillStyle='#c07862';ctx.beginPath();ctx.ellipse(x,-1,6,4,0,Math.PI,TAU);ctx.fill();ctx.fillStyle='#f5e4c9';ctx.fillRect(x-1,-4,2,2);}
      }else if(id==='heroes'){
        ctx.fillStyle='#8b9cae';for(const a of [-1,1]){ctx.beginPath();ctx.moveTo(a*10,-10);ctx.lineTo(a*19,-4);ctx.lineTo(a*15,10);ctx.lineTo(a*10,5);ctx.fill();}
        drawModule(ctx,'core',0,8,10,'#84d3e0',clock);
      }
      // Team stripe is retained across all material skins.
      ctx.fillStyle=t.team==='enemy'?'#e66b75':'#6bb6e9';ctx.fillRect(-7,9,14,2);
      ctx.restore();
    },

    drawParticles(ctx){
      // Smoke is behind the hot core, so the first explosion frames read as fire rather than soot.
      for(let pass=0;pass<2;pass++){
      for(const p of this.particles){
        if((p.type==='smoke')!==(pass===0)) continue;
        const a = clamp(p.life / p.maxLife, 0, 1);
        if(p.type==='impact'||p.type==='fireball'){
          const r=p.size*(p.type==='impact'?.6+.4*a:1);
          const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
          glow.addColorStop(0,hexA('#fff8e4',a*.95));
          glow.addColorStop(.28,hexA('#ffe19a',a*.9));
          glow.addColorStop(.62,hexA('#ff963e',a*.6));
          glow.addColorStop(1,'rgba(235,95,32,0)');
          ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fill();
        }else if(p.type==='ember'){
          // Opaque orange underlay stays visible on bright snow/sand; the white core adds heat.
          ctx.lineCap='round';ctx.strokeStyle=hexA('#a75b27',a*.6);ctx.lineWidth=p.size+1.4;
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-(p.vx||0)*.025,p.y-(p.vy||0)*.025);ctx.stroke();
          ctx.strokeStyle=hexA(p.color,a);ctx.lineWidth=p.size;ctx.stroke();
          ctx.fillStyle=hexA('#fff7d9',a);ctx.beginPath();ctx.arc(p.x,p.y,p.size*.6,0,TAU);ctx.fill();ctx.lineCap='butt';
        }else if(p.type === 'spark'){
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexA(p.color, a);
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - (p.vx||0)*0.02, p.y - (p.vy||0)*0.02);
          ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }else if(p.type === 'debris'){
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = hexA(p.color, a);
          ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.8);
          ctx.restore();
        }else if(p.type === 'smoke'){
          ctx.fillStyle = hexA(p.color, a*0.42);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, TAU);
          ctx.fill();
        }else if(p.type === 'ring'){
          ctx.strokeStyle = hexA(p.color, a*0.7);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, TAU);
          ctx.stroke();
        }
      }
      }
    },

    drawTurrets(ctx, clock){
      for(const t of this.turrets){
        const a = clamp(t.life / Math.max(0.1, t.maxLife), 0, 1);
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.fillStyle = 'rgba(0,0,0,.32)';
        ctx.beginPath(); ctx.ellipse(0,3,10,8,0,0,TAU); ctx.fill();
        ctx.strokeStyle = hexA(t.color, .25 + .25*a);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0,0,14,0,TAU); ctx.stroke();
        ctx.rotate(Math.sin(clock*2.2 + t.phase)*0.18);
        ctx.fillStyle = '#101820';
        roundRect(ctx,-8,-8,16,16,2); ctx.fill();
        ctx.strokeStyle = hexA(t.color, .8); ctx.lineWidth = 1;
        roundRect(ctx,-8,-8,16,16,2); ctx.stroke();
        ctx.fillStyle = t.color;
        ctx.beginPath(); ctx.arc(0,0,4.4,0,TAU); ctx.fill();
        ctx.fillStyle = '#eaffff';
        ctx.beginPath(); ctx.arc(0,0,1.7,0,TAU); ctx.fill();
        ctx.fillStyle = t.color;
        roundRect(ctx,-2,-14,4,9,1.5); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.4)';
        roundRect(ctx,-1.2,-13,2.4,3,1); ctx.fill();
        ctx.strokeStyle = hexA(t.color, .55);
        ctx.beginPath(); ctx.arc(0,0,11,-Math.PI/2,-Math.PI/2 + TAU*a); ctx.stroke();
        ctx.restore();
      }
    },

    drawDrones(ctx, clock){
      const n = this.mods.drone || 0;
      if(n <= 0) return;
      for(const p of this.players){
        if(!p || !p.alive) continue;
        for(let i=0;i<n;i++){
          const a = clock*2.1 + i*TAU/n + (p.playerIndex === 1 ? Math.PI : 0);
          const dx = Math.cos(a)*20, dy = Math.sin(a)*20;
          const x = p.x + dx, y = p.y + dy;
          ctx.save();
          ctx.strokeStyle = 'rgba(122,232,255,.14)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(x,y); ctx.stroke();
          ctx.translate(x,y);
          ctx.rotate(a + Math.PI/2);
          ctx.fillStyle = 'rgba(3,10,16,.85)';
          roundRect(ctx,-4,-4,8,8,1.5); ctx.fill();
          ctx.strokeStyle = hexA('#7ae8ff', .8);
          ctx.lineWidth = 1;
          roundRect(ctx,-4,-4,8,8,1.5); ctx.stroke();
          ctx.fillStyle = '#dffcff';
          ctx.beginPath(); ctx.arc(0,0,1.4,0,TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(180,250,255,.55)';
          ctx.beginPath(); ctx.moveTo(-5,-3); ctx.lineTo(5,3); ctx.moveTo(5,-3); ctx.lineTo(-5,3); ctx.stroke();
          ctx.restore();
        }
      }
    },

    drawWeather(ctx, clock){
      const theme = this.theme || THEMES[0];
      let color = 'rgba(200,240,255,.55)', streak = false, size = 1.4;
      if(theme.id === 'desert'){ color = 'rgba(255,214,150,.35)'; size = 1.1; }
      else if(theme.id === 'volcano'){ color = 'rgba(255,140,70,.62)'; size = 1.5; }
      else if(theme.id === 'neon'){ color = 'rgba(180,140,255,.42)'; size = 1.2; }
      else if(theme.id === 'industrial'){ color = 'rgba(140,200,220,.30)'; streak = true; }
      else { color = 'rgba(230,250,255,.55)'; streak = true; }
      if(theme.weather==='rain'){color='rgba(130,215,244,.5)';streak=true;}
      if(theme.weather==='snow'){color='rgba(235,250,255,.8)';streak=true;size=2;}
      if(theme.weather==='dust'){color='rgba(226,188,132,.5)';streak=false;size=1.8;}
      if(theme.weather==='spores'){color='rgba(192,229,120,.6)';streak=false;size=1.7;}
      if(theme.weather==='spark'){color=hexA(theme.accent,.55);streak=false;size=1.1;}
      ctx.save();
      ctx.beginPath(); ctx.rect(FIELD.x, FIELD.y, FIELD.w, FIELD.h); ctx.clip();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1;
      for(let i=0;i<this.weather.length;i+=Controls.data.quality==='low'?3:1){
        const w=this.weather[i];
        const tw = 0.6 + 0.4*Math.sin(clock*2 + w.p);
        ctx.globalAlpha = w.a * tw;
        if(streak){
          ctx.beginPath();
          ctx.moveTo(w.x, w.y);
          ctx.lineTo(w.x - (theme.weather==='snow'?12:w.vx*0.05), w.y - w.vy*(theme.weather==='rain'?.22:.08));
          ctx.stroke();
        }else{
          ctx.beginPath();
          ctx.arc(w.x + Math.sin(clock*1.4 + w.p)*2, w.y, w.r*size, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    },

    drawTexts(ctx){
      ctx.save();
      ctx.textAlign = 'center';
      for(const t of this.texts){
        const a = clamp(t.life / t.maxLife, 0, 1);
        ctx.font = '800 ' + Math.max(9, t.size) + 'px ' + FONT_UI;
        ctx.fillStyle = hexA(t.color, a);
        ctx.shadowColor = 'rgba(0,0,0,.65)';
        ctx.shadowBlur = 4;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.restore();
    },

    drawFieldFrame(){
      const ctx = this.ctx;
      ctx.save();
      const theme = this.theme || THEMES[0];
      ctx.strokeStyle = hexA(theme.accent, .18);
      ctx.lineWidth = 1;
      ctx.strokeRect(FIELD.x-1.5, FIELD.y-1.5, FIELD.w+3, FIELD.h+3);

      ctx.strokeStyle = hexA(theme.accent, .55);
      ctx.lineWidth = 2;
      const L = 22;
      const corners = [
        [FIELD.x-2, FIELD.y-2, 1, 1],
        [FIELD.x+FIELD.w+2, FIELD.y-2, -1, 1],
        [FIELD.x-2, FIELD.y+FIELD.h+2, 1, -1],
        [FIELD.x+FIELD.w+2, FIELD.y+FIELD.h+2, -1, -1]
      ];
      for(const c of corners){
        ctx.beginPath();
        ctx.moveTo(c[0] + c[2]*L, c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0], c[1] + c[3]*L);
        ctx.stroke();
      }

      ctx.fillStyle = '#9bac9f';
      ctx.font = '500 7px ' + FONT_NUM;
      spacedText(ctx,'TACTICAL GRID / 24 × 24', FIELD.x + 4, FIELD.y - 8, 1.5, 'left');
      ctx.textAlign = 'right';
      ctx.fillText((SECTORS.find(s=>s.id===this.sectorId)?.code||'LEGACY')+' / FAULTLINE · HUBLOT CHEUNG', FIELD.x + FIELD.w - 4, FIELD.y - 8);
      ctx.textAlign = 'left';
      ctx.restore();
    },

    hudCard(ctx, x, y, w, h, r){
      ctx.fillStyle = '#f3f7fb';
      roundRect(ctx, x, y, w, h, r || 13);
      ctx.fill();
      ctx.strokeStyle = '#e0e9f2';
      ctx.lineWidth = 1;
      ctx.stroke();
    },

    hudLabel(ctx, text, x, y, color){
      ctx.fillStyle = color || '#627b92';
      ctx.font = '600 6.5px ' + FONT_NUM;
      spacedText(ctx, text, x, y, 1.35, 'left');
    },

    hudShell(ctx, x, y, w, h){
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x, y, w, h, 22);
      ctx.fill();
      ctx.strokeStyle = '#dbe6f0';
      ctx.lineWidth = 1;
      ctx.stroke();
      const ag = ctx.createLinearGradient(x + 22, y, x + w - 22, y);
      ag.addColorStop(0, '#008cff');
      ag.addColorStop(.55, '#baddff');
      ag.addColorStop(1, '#ffffff');
      ctx.fillStyle = ag;
      ctx.fillRect(x + 22, y + 1, w - 44, 1);
    },

    hudHeader(ctx, x, y, w, title, en, rightTop, rightBottom){
      ctx.textAlign = 'left';
      this.hudLabel(ctx, 'STEEL FRONTIER / ' + en, x + 20, y + 22);
      ctx.fillStyle = '#eef5f7';
      ctx.font = '600 21px ' + FONT_UI;
      ctx.fillText(title, x + 20, y + 49);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(170,202,215,.62)';
      ctx.font = '600 7px ' + FONT_NUM;
      ctx.fillText(rightTop, x + w - 20, y + 23);
      ctx.fillStyle = 'rgba(150,170,182,.84)';
      ctx.font = '500 6.5px ' + FONT_NUM;
      ctx.fillText(rightBottom, x + w - 20, y + 36);
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(205,230,242,.075)';
      ctx.beginPath();
      ctx.moveTo(x + 20, y + 60);
      ctx.lineTo(x + w - 20, y + 60);
      ctx.stroke();
    },

    hudCommander(ctx, x, y, w, game){
      this.hudCard(ctx, x + 16, y + 70, w - 32, 56);
      ctx.fillStyle = 'rgba(255,255,255,.045)';
      roundRect(ctx, x + 26, y + 80, 36, 36, 11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(205,230,242,.09)';
      ctx.stroke();
      drawTankIcon(ctx, x + 44, y + 98, 21, this.paint.main, 0);
      ctx.fillStyle = '#edf5f7';
      ctx.font = '600 12.5px ' + FONT_UI;
      ctx.fillText(this.commander, x + 74, y + 95);
      const cls = PLAYER_CLASSES[this.p1ClassId] || PLAYER_CLASSES.assault;
      ctx.fillStyle = 'rgba(150,178,190,.78)';
      ctx.font = '600 7px ' + FONT_NUM;
      ctx.fillText('P1 · ' + cls.name + (this.mode === 'coop' ? '  /  P2 · ' + (PLAYER_CLASSES[this.p2ClassId] || PLAYER_CLASSES.engineer).name : ''), x + 74, y + 109);
      ctx.fillStyle = 'rgba(169,231,223,.58)';
      ctx.font = '600 6.5px ' + FONT_NUM;
      ctx.fillText('TACTICAL LINK · ONLINE', x + 74, y + 120);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(169,231,223,.7)';
      ctx.font = '600 7px ' + FONT_NUM;
      ctx.fillText(this.mode === 'coop' ? '2P' : '1P', x + w - 26, y + 93);
      ctx.textAlign = 'left';
    },

    drawHUD(){
      const c=this.ctx,x=HUD.x,y=HUD.y,w=HUD.w;
      c.save();this.hudShell(c,x,y,w,HUD.h);
      const text=(s,dy,size=10,color='#263c50',align='left',dx=26,max=w-52)=>{
        c.textAlign=align;c.font='500 '+size+'px '+FONT_UI;c.fillStyle=color;c.fillText(s,x+dx,y+dy,max);
      };
      const rule=dy=>{c.strokeStyle='#e9eef3';c.lineWidth=1;c.beginPath();c.moveTo(x+26,y+dy);c.lineTo(x+w-26,y+dy);c.stroke();};
      const bar=(dy,a,b,color)=>{c.fillStyle='#e8eef4';roundRect(c,x+26,y+dy,w-52,5,3);c.fill();
        c.fillStyle=color;roundRect(c,x+26,y+dy,(w-52)*clamp(a/Math.max(1,b),0,1),5,3);c.fill();};
      text(this.modeCfg.name,43,21,'#1b334c');
      text((this.theme||THEMES[0]).name+(this.themeChoice==='auto'?' · '+Math.ceil(this.themeRemaining??45)+'s':''),65,9,'#8794a2');
      const match=this.isMatchMode(),m=this.match||{},cfg=this.modeCfg,time=Math.ceil(Math.max(0,m.timeLeft||0));
      let score=fmt(this.score);
      if(match)score=this.gameMode==='football'?(m.goals||[0,0]).join(' : '):
        this.gameMode==='zone'?Math.floor(this.zone.holdP)+' : '+Math.floor(this.zone.holdE):(m.playerScore||0)+' : '+(m.enemyScore||0);
      text(score,118,32,'#203e59','left',26,w-128);
      text(match?String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0'):'W'+String(this.wave).padStart(2,'0'),
        115,16,'#177cce','right',w-26,78);
      text(match?'我方  /  敌方':'得分',142,8,'#8392a0');rule(165);
      if(match){
        text(cfg.desc,196,10);
        const value=this.gameMode==='zone'?this.zone.holdP:this.gameMode==='football'?(m.goals||[0])[0]:(m.playerScore||0);
        const target=cfg.hold||cfg.goals||cfg.killTarget;
        text(Math.floor(value)+' / '+target,227,18,'#177cce');bar(244,value,target,'#248dda');
        text('击毁 '+this.kills+' · SQUAD '+(this.allies||[]).filter(a=>a.alive).length+'/'+(this.allies||[]).length,276,9,'#7e8f9f');
      }else{
        text('我方核心',195,10);text(this.baseHp+'/'+this.baseMax,195,12,'#177cce','right',w-26);
        bar(209,this.baseHp,this.baseMax,'#3399df');
        text('敌方核心',245,10);text(this.enemyBaseHp+'/'+this.enemyBaseMax,245,12,'#c47889','right',w-26);
        bar(259,this.enemyBaseHp,this.enemyBaseMax,'#d8909f');
        text('重建 ×'+this.coreCharges+' · 敌核剩余 '+(this.enemyCoreDestroyLimit-this.enemyCoreDestroyed),280,8,'#8492a0');
      }
      rule(302);
      this.players.forEach((p,i)=>{
        if(!p)return;const base=324+i*108,cf=p.classCfg,sk=cf.tactical;
        text('P'+(i+1)+' · '+cf.name,base,10,'#36546d','left',26,142);
        text((p.alive?p.hp:0)+'/'+p.maxHp+' HP',base,11,'#177cce','right',w-26,64);
        const skills=[
          [i?' /':'Q',cf.skill.icon,cf.skill.name,p.skillCd,cf.skill.cd,false],
          [i?'.':'R',cf.ult.icon,cf.ult.name,p.ultActive?p.ultTime:p.ultCd,cf.ult.cd,p.ultActive],
          [i?',':'E',sk.icon,sk.name,p.tacActive?p.tacTime:p.tacCd,sk.cd,p.tacActive]
        ];
        skills.forEach((a,n)=>{const dx=26+n*70;c.textAlign='left';
          this.drawAbilityIcon(c,x+dx,y+base+12,32,a[0],a[1],'#168ad8',a[3],a[4],a[5],p.alive,0);
          text(a[2],base+57,7,'#8291a0','left',dx,64);
        });
        const active=Object.entries(BUFFS).filter(([id])=>buffLevel(p,id));
        if(!active.length)text('击毁敌军，拾取增强',base+88,9,'#95a1ac');
        active.forEach(([id,b],j)=>{
          const dx=26+j*43;
          c.fillStyle=hexA(b.color,.09);roundRect(c,x+dx,y+base+68,37,27,7);c.fill();
          text(b.icon+' '+buffLevel(p,id),base+85,11,b.color,'left',dx+5,29);
          if(this.players.length===1)text(b.name,base+107,6.5,'#7d8f9e','left',dx,39);
        });
      });
      if(this.players.length===1){
        const p=this.players[0],active=Object.keys(BUFFS).filter(id=>buffLevel(p,id));
        active.slice(0,3).forEach((id,i)=>text(tr(BUFFS[id].name)+'  Lv.'+buffLevel(p,id)+'   '+this.buffStatus(p,id),475+i*16,9,'#8392a0'));
      }
      this.drawTowerActions(c);
      text(match?'复苏 2.2s':'装甲储备 '+this.lives+' · 火力 Lv.'+this.weaponLevel,589,8,'#7c8fa0');
      this.drawHudButtons(c);
      text('© HUBLOT CHEUNG',HUD.h-5,5.5,'#a2acb5','center',w/2);
      c.restore();
    },

    drawHudButtons(ctx){
      const labels = { mute:'音效', pause:'暂停', full:'全屏', info:'详情' };
      for(const b of this.hudBtns){
        if(b.id==='repairTower'||b.id==='boostTower')continue;
        const hovered = this.hoverBtn === b.id;
        ctx.fillStyle = hovered ? '#33483a' : '#22322b';
        roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
        ctx.strokeStyle = hovered ? '#c5b07f' : '#405346';
        ctx.lineWidth = 1; ctx.stroke();
        this.drawHudBtnIcon(ctx, b.id, b.x + b.w/2, b.y + 16);
        ctx.fillStyle = hovered ? '#edd5a5' : '#bdcdbb';
        ctx.font = '500 7.5px ' + FONT_UI;
        ctx.textAlign = 'center';
        ctx.fillText(labels[b.id], b.x + b.w/2, b.y + 37);
        ctx.textAlign = 'left';
      }
    },

    drawSkillRow(ctx, p, x, rowY, index){
      if(!p || !p.classCfg) return;
      ctx.textAlign = 'left';
      const cfg = p.classCfg;
      const sk = cfg.tactical;
      const keyA = index === 0 ? 'Q' : '/';
      const keyB = index === 0 ? 'R' : '.';
      const keyC = index === 0 ? 'E' : ',';

      this.hudCard(ctx, x + 16, rowY, HUD.w - 32, 34, 10);
      ctx.fillStyle = p.alive ? '#087dd2' : '#899aa9';
      ctx.font = '600 7px ' + FONT_NUM;
      ctx.fillText('P' + (index + 1), x + 26, rowY + 13);
      ctx.fillStyle = p.alive ? '#526e83' : '#899aa9';
      ctx.font = '500 6.5px ' + FONT_UI;
      ctx.fillText(cfg.name, x + 26, rowY + 25, 36);

      const cdMul = (1 - (this.mods.skillCd || 0)) * (p.classId === 'engineer' ? 0.9 : 1);
      this.drawAbilityIcon(ctx, x + 68, rowY + 5, 24, keyA, cfg.skill.icon, cfg.color,
        p.skillCd, cfg.skill.cd * cdMul, false, p.alive, p.skillFlash);
      this.drawAbilityIcon(ctx, x + 96, rowY + 5, 24, keyB, cfg.ult.icon, cfg.color,
        p.ultActive ? p.ultTime : p.ultCd, cfg.ult.cd * cdMul, p.ultActive, p.alive, p.ultFlash);
      this.drawAbilityIcon(ctx, x + 124, rowY + 5, 24, keyC, sk.icon, sk.color,
        p.tacActive ? p.tacTime : (p.tacCd || 0), sk.cd * cdMul, p.tacActive, p.alive, p.tacFlash);

      ctx.fillStyle = p.alive ? '#36556c' : '#899aa9';
      ctx.font = '500 6.5px ' + FONT_UI;
      ctx.fillText(cfg.skill.name, x + 156, rowY + 12, HUD.w - 180);
      ctx.fillText(cfg.ult.name, x + 156, rowY + 22, HUD.w - 180);
      ctx.fillStyle = p.alive ? '#846237' : '#899aa9';
      ctx.fillText(sk.name, x + 156, rowY + 32, HUD.w - 180);
    },

    drawAbilityIcon(ctx, x, y, s, key, icon, color, cd, maxCd, active, alive, flash){
      if(LANG==='en' && icon==='哨')icon='S'; // Sentry glyph is not a standalone dictionary word.
      ctx.save();
      ctx.fillStyle = alive ? '#2d4538' : '#26312c';
      roundRect(ctx, x, y, s, s, 8); ctx.fill();
      ctx.strokeStyle = active
        ? 'rgba(216,189,147,.78)'
        : (flash > 0 ? hexA(color,.72) : 'rgba(205,230,242,.12)');
      ctx.lineWidth = 1;
      roundRect(ctx, x, y, s, s, 8); ctx.stroke();
      if(active){
        ctx.fillStyle = 'rgba(216,189,147,.10)';
        roundRect(ctx, x + 1, y + 1, s - 2, s - 2, 7); ctx.fill();
      }
      ctx.fillStyle = alive ? '#c7e3bd' : '#899aa9';
      ctx.font = '600 11px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillText(icon, x + s/2, y + s/2 + 4, s - 6);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#d9c08d';
      ctx.font = '500 5.5px ' + FONT_NUM;
      ctx.fillText(key, x + 3, y + 8);
      if(cd > 0.02){
        ctx.fillStyle = 'rgba(4,8,12,.74)';
        roundRect(ctx, x + 1, y + 1, s - 2, s - 2, 7); ctx.fill();
        ctx.fillStyle = active ? 'rgba(216,189,147,.95)' : 'rgba(226,238,242,.9)';
        ctx.font = '600 8px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillText(Math.ceil(cd) + '', x + s/2, y + s/2 + 3);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    },

    drawHudBtnIcon(ctx, id, cx, cy){
      ctx.save();
      const color = this.hoverBtn === id ? '#edd5a5' : '#bdcdbb';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.3;
      if(id === 'mute'){
        ctx.beginPath();
        ctx.moveTo(cx-6, cy-2);
        ctx.lineTo(cx-2, cy-2);
        ctx.lineTo(cx+2, cy-6);
        ctx.lineTo(cx+2, cy+6);
        ctx.lineTo(cx-2, cy+2);
        ctx.lineTo(cx-6, cy+2);
        ctx.closePath();
        ctx.fill();
        if(Sound.muted){
          ctx.strokeStyle = '#d98a8f';
          ctx.beginPath();
          ctx.moveTo(cx+4, cy-4); ctx.lineTo(cx+9, cy+4);
          ctx.moveTo(cx+9, cy-4); ctx.lineTo(cx+4, cy+4);
          ctx.stroke();
        }else{
          ctx.beginPath(); ctx.arc(cx+3, cy, 5, -0.9, 0.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx+3, cy, 8, -0.8, 0.8); ctx.stroke();
        }
      }else if(id === 'pause'){
        ctx.fillRect(cx-5, cy-6, 3.4, 12);
        ctx.fillRect(cx+1.6, cy-6, 3.4, 12);
      }else if(id==='info'){
        ctx.font='600 15px '+FONT_UI;ctx.textAlign='center';ctx.fillText('i',cx,cy+5);
      }else{
        const s = 6;
        ctx.beginPath();
        ctx.moveTo(cx-s, cy-s+2); ctx.lineTo(cx-s, cy-s); ctx.lineTo(cx-2, cy-s);
        ctx.moveTo(cx+2, cy-s); ctx.lineTo(cx+s, cy-s); ctx.lineTo(cx+s, cy-s+2);
        ctx.moveTo(cx+s, cy+s-2); ctx.lineTo(cx+s, cy+s); ctx.lineTo(cx+2, cy+s);
        ctx.moveTo(cx-2, cy+s); ctx.lineTo(cx-s, cy+s); ctx.lineTo(cx-s, cy+s-2);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawCombo(){
      if(this.combo < 2) return;
      const ctx = this.ctx;
      const x = FIELD.x + 14, y = FIELD.y + 14;
      const w = 118, h = 38;
      ctx.save();
      ctx.fillStyle = 'rgba(8,13,19,.78)';
      roundRect(ctx, x, y, w, h, 11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(216,189,147,.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#edf5f7';
      ctx.font = '600 14px ' + FONT_UI;
      ctx.fillText('连杀 ×' + this.combo, x + 10, y + 20);
      ctx.fillStyle = 'rgba(216,189,147,.78)';
      ctx.font = '500 7px ' + FONT_NUM;
      spacedText(ctx,'COMBO', x + w - 10, y + 20, 1.3, 'right');
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      roundRect(ctx, x + 10, y + 27, w - 20, 3, 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(216,189,147,.72)';
      roundRect(ctx, x + 10, y + 27, (w - 20) * clamp(this.comboTimer / 2.8, 0, 1), 3, 1.5); ctx.fill();
      ctx.restore();
    },

    drawBossBar(){
      const b = this.boss;
      if(!b || !b.alive || b.spawnTimer > 0) return;
      const ctx = this.ctx;
      const w = 330, h = 32;
      const x = FIELD.x + FIELD.w/2 - w/2, y = FIELD.y + 4*TILE + 14;
      ctx.save();
      ctx.fillStyle = 'rgba(8,13,19,.80)';
      roundRect(ctx, x, y, w, h, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(217,138,143,.30)';
      ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(226,178,182,.88)';
      ctx.font = '500 7.5px ' + FONT_NUM;
      spacedText(ctx, b.transformed ? ('BOSS // ' + b.formName) : 'BOSS // 指挥坦克', x + 12, y + 13, 1.3, 'left');
      ctx.fillStyle = 'rgba(200,218,226,.72)';
      ctx.font = '500 7.5px ' + FONT_NUM;
      ctx.textAlign = 'right';
      ctx.fillText(Math.max(0, Math.ceil(b.hp)) + ' / ' + b.maxHp, x + w - 12, y + 13);
      ctx.textAlign = 'left';
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      roundRect(ctx, x + 12, y + 19, w - 24, 5, 2.5); ctx.fill();
      const bg = ctx.createLinearGradient(x, 0, x + w, 0);
      bg.addColorStop(0, 'rgba(217,138,143,.78)');
      bg.addColorStop(1, 'rgba(216,189,147,.72)');
      ctx.fillStyle = bg;
      roundRect(ctx, x + 12, y + 19, (w - 24) * ratio, 5, 2.5); ctx.fill();
      ctx.restore();
    },

    drawBanner(){
      const b = this.banner;
      if(!b) return;
      const ctx = this.ctx;
      const fadeIn = clamp(b.t / 0.28, 0, 1);
      const fadeOut = clamp((b.dur - b.t) / 0.4, 0, 1);
      const alpha = Math.min(fadeIn, fadeOut);
      if(alpha <= 0) return;
      const danger = b.danger;
      const color = danger ? '#d98a8f' : 'rgba(190,226,230,.9)';
      const cx = FIELD.x + FIELD.w/2;
      const cy = FIELD.y + FIELD.h * 0.45;

      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createLinearGradient(FIELD.x, 0, FIELD.x + FIELD.w, 0);
      g.addColorStop(0, 'rgba(4,8,12,0)');
      g.addColorStop(0.22, 'rgba(4,8,12,.78)');
      g.addColorStop(0.5, 'rgba(7,12,17,.90)');
      g.addColorStop(0.78, 'rgba(4,8,12,.78)');
      g.addColorStop(1, 'rgba(4,8,12,0)');
      ctx.fillStyle = g;
      ctx.fillRect(FIELD.x, cy - 46, FIELD.w, 92);

      ctx.fillStyle = hexA(color, .6);
      ctx.fillRect(FIELD.x, cy - 46, FIELD.w, 1);
      ctx.fillRect(FIELD.x, cy + 45, FIELD.w, 1);

      ctx.fillStyle = hexA(color, .82);
      ctx.font = '500 8px ' + FONT_NUM;
      spacedText(ctx, b.label || (danger ? 'WARNING / 警报' : 'INCOMING / 敌军来袭'), cx, cy - 24, 2.4, 'center');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f1f8fa';
      ctx.font = '600 30px ' + FONT_UI;
      ctx.fillText(b.main, cx, cy + 8);
      ctx.fillStyle = 'rgba(164,188,198,.82)';
      ctx.font = '500 9.5px ' + FONT_UI;
      ctx.fillText(b.sub, cx, cy + 30);
      ctx.textAlign = 'left';
      ctx.restore();
    },

    drawTouchControls(){
      if(!this.isTouch || this.state !== 'playing' || this.layoutEditing) return;
      const ctx = this.ctx;
      const scale = Controls.scale();
      const scheme = Controls.scheme();
      const move = Controls.pos('move');
      ctx.save();

      if(scheme === 'dpad'){
        const r = 22 * scale, gap = 31 * scale;
        const pads = [
          { d:0, x:0, y:-gap, label:'▲' },
          { d:1, x:gap, y:0, label:'▶' },
          { d:2, x:0, y:gap, label:'▼' },
          { d:3, x:-gap, y:0, label:'◀' }
        ];
        for(const pad of pads){
          const active = Input.dpad.active && Input.dpad.dir === pad.d;
          ctx.globalAlpha = active ? .95 : .5;
          ctx.fillStyle = active ? '#b6ddff' : '#f3f8ff';
          ctx.beginPath(); ctx.arc(move.x + pad.x, move.y + pad.y, r, 0, TAU); ctx.fill();
          ctx.strokeStyle = active ? '#008cff' : '#87bcec';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(move.x + pad.x, move.y + pad.y, r, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#1673b7';
          ctx.font = '700 ' + Math.round(11*scale) + 'px ' + FONT_UI;
          ctx.textAlign = 'center';
          ctx.fillText(pad.label, move.x + pad.x, move.y + pad.y + 4*scale);
        }
        ctx.globalAlpha = .55;
        ctx.fillStyle = 'rgba(169,231,223,.7)';
        ctx.font = '600 ' + Math.round(7*scale) + 'px ' + FONT_UI;
        ctx.textAlign = 'center';
        ctx.fillText('D-PAD', move.x, move.y + gap + r + 14*scale);
        ctx.textAlign = 'left';
      }else{
        if(Input.joy.active){
          const j = Input.joy;
          ctx.globalAlpha = .9;
          ctx.fillStyle = 'rgba(241,248,255,.7)';
          ctx.beginPath(); ctx.arc(j.ox, j.oy, 40*scale, 0, TAU); ctx.fill();
          ctx.setLineDash([4,5]);
          ctx.strokeStyle = 'rgba(169,231,223,.32)';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(j.ox, j.oy, 40*scale, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#97ccfa';
          ctx.beginPath(); ctx.arc(j.x, j.y, 20*scale, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(169,231,223,.62)';
          ctx.beginPath(); ctx.arc(j.x, j.y, 20*scale, 0, TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(220,242,242,.72)';
          ctx.beginPath(); ctx.arc(j.x, j.y, 4*scale, 0, TAU); ctx.fill();
        }else{
          ctx.globalAlpha = .3;
          ctx.setLineDash([3,6]);
          ctx.strokeStyle = 'rgba(169,231,223,.38)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(move.x, move.y, 32*scale, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(169,231,223,.62)';
          ctx.font = '600 ' + Math.round(8*scale) + 'px ' + FONT_UI;
          ctx.textAlign = 'center';
          ctx.fillText('拖动移动', move.x, move.y + 4*scale);
          ctx.textAlign = 'left';
        }
      }

      const fire = Controls.pos('fire');
      const fireScale = Controls.scale('fire');
      const fr = Controls.radius('fire');
      ctx.globalAlpha = Input.fireTouch.active ? 0.95 : 0.52;
      ctx.fillStyle = Input.fireTouch.active ? '#a7d5ff' : '#f1f8ff';
      ctx.beginPath(); ctx.arc(fire.x, fire.y, fr, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#168be6';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(fire.x, fire.y, fr, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#1673b7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fire.x-fr*0.38, fire.y); ctx.lineTo(fire.x+fr*0.38, fire.y);
      ctx.moveTo(fire.x, fire.y-fr*0.38); ctx.lineTo(fire.x, fire.y+fr*0.38);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(fire.x, fire.y, fr*0.36, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(216,189,147,.75)';
      ctx.font = '600 ' + Math.round(8*fireScale) + 'px ' + FONT_NUM;
      ctx.textAlign = 'center';
      ctx.fillText('FIRE', fire.x, fire.y + fr + 12*fireScale);
      ctx.textAlign = 'left';

      const p0 = this.players[0];
      if(p0 && p0.classCfg){
        const buttons = [
          { id:'skill', icon: p0.classCfg.skill.icon, cd: p0.skillCd, color: p0.classCfg.color, label:'Q' },
          { id:'ult', icon: p0.classCfg.ult.icon, cd: p0.ultActive ? p0.ultTime : p0.ultCd, color:'#d8bd93', label:'R' },
          { id:'tac', icon: p0.classCfg.tactical.icon, cd: p0.tacActive ? p0.tacTime : (p0.tacCd || 0), color: p0.classCfg.tactical.color, label:'E' }
        ];
        for(const b of buttons){
          const scale = Controls.scale(b.id);
          const pos = Controls.pos(b.id);
          const br = 25 * scale;
          ctx.save();
          ctx.globalAlpha = b.cd > 0 ? 0.35 : 0.78;
          ctx.fillStyle = '#f1f8ff';
          ctx.beginPath(); ctx.arc(pos.x, pos.y, br, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(b.color, .45);
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(pos.x, pos.y, br, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#1673b7';
          ctx.font = '800 ' + Math.round(14*scale) + 'px ' + FONT_UI;
          ctx.textAlign = 'center';
          ctx.fillText(b.icon, pos.x, pos.y + 5*scale);
          ctx.fillStyle = 'rgba(230,250,255,.85)';
          ctx.font = '700 ' + Math.round(7*scale) + 'px ' + FONT_NUM;
          ctx.fillText(b.label, pos.x, pos.y - br - 5*scale);
          if(b.cd > 0.02){
            ctx.fillStyle = '#294e70';
            ctx.font = '800 ' + Math.round(9*scale) + 'px ' + FONT_NUM;
            ctx.fillText(Math.ceil(b.cd) + '', pos.x, pos.y + br*0.95);
          }
          ctx.restore();
        }
      }
      ctx.restore();
    },

    drawLayoutEditor(){
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = 'rgba(3,8,14,.72)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.strokeStyle = 'rgba(120,200,210,.10)';
      ctx.lineWidth = 1;
      for(let x=0; x<VIEW_W; x+=50){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,VIEW_H); ctx.stroke(); }
      for(let y=0; y<VIEW_H; y+=50){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(VIEW_W,y); ctx.stroke(); }
      const scheme = Controls.scheme();
      const labels = { move:'MOVE', fire:'FIRE', skill:'SKILL Q', ult:'ULT R', tac:'TACTIC E' };
      for(const id of ['move','fire','skill','ult','tac']){
        const scale = Controls.scale(id, this.layoutCustom);
        const q = Controls.pos(id, this.layoutCustom);
        const dragging = this.layoutSelected === id;
        const color = id === 'fire' ? '#d8bd93'
          : id === 'move' ? '#5ce1ff'
          : id === 'skill' ? '#ff9a5c'
          : id === 'ult' ? '#d8bd93' : '#c8a2ff';
        ctx.save();
        if(id === 'move' && scheme === 'dpad'){
          const r = 22 * scale, gap = 31 * scale;
          for(const [dx,dy,lbl] of [[0,-gap,'▲'],[gap,0,'▶'],[0,gap,'▼'],[-gap,0,'◀']]){
            ctx.globalAlpha = dragging ? .95 : .72;
            ctx.fillStyle = 'rgba(92,225,255,.08)';
            ctx.beginPath(); ctx.arc(q.x+dx, q.y+dy, r, 0, TAU); ctx.fill();
            ctx.strokeStyle = hexA(color, .55);
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(q.x+dx, q.y+dy, r, 0, TAU); ctx.stroke();
            ctx.fillStyle = '#dffcff';
            ctx.font = '700 ' + Math.round(10*scale) + 'px ' + FONT_UI;
            ctx.textAlign = 'center';
            ctx.fillText(lbl, q.x+dx, q.y+dy+3.5*scale);
          }
        }else{
          const r = Controls.radius(id, this.layoutCustom);
          ctx.globalAlpha = dragging ? .95 : .72;
          ctx.fillStyle = dragging ? hexA(color, .22) : 'rgba(255,255,255,.04)';
          ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(color, dragging ? .95 : .55);
          ctx.lineWidth = dragging ? 2.4 : 1.4;
          ctx.setLineDash(dragging ? [] : [5,5]);
          ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = color;
          ctx.font = '800 ' + Math.round((id === 'move' || id === 'fire' ? 12 : 15)*scale) + 'px ' + FONT_UI;
          ctx.textAlign = 'center';
          ctx.fillText(id === 'move' ? '✥' : (id === 'fire' ? '✛' : (id === 'skill' ? 'Q' : (id === 'ult' ? 'R' : 'E'))), q.x, q.y + 5*scale);
        }
        ctx.globalAlpha = .9;
        ctx.fillStyle = hexA(color, .9);
        ctx.font = '700 ' + Math.round(8*scale) + 'px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillText(labels[id], q.x, q.y - (id === 'move' ? 58 : 40) * scale);
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(150,172,184,.65)';
      ctx.font = '500 10px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillText('提示：按钮可以拖到画面任意位置；建议保持按钮之间留有间隔。', VIEW_W/2, VIEW_H - 72);
      ctx.restore();
    },

    drawEffects(){
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();ctx.rect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);ctx.clip();
      if(this.flash > 0){
        ctx.fillStyle = hexA(this.flashColor, this.flash*0.32);
        ctx.fillRect(0,0,VIEW_W,VIEW_H);
      }
      if(this.baseHp === 1 && this.state === 'playing'){
        const a = 0.04 + Math.sin(this.clock*4)*0.02;
        const g = ctx.createLinearGradient(0,VIEW_H,0,VIEW_H-100);
        g.addColorStop(0,'rgba(255,50,60,' + Math.max(0,a) + ')');
        g.addColorStop(1,'rgba(255,50,60,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, VIEW_H-100, VIEW_W, 100);
      }
      ctx.fillStyle = this._vig;
      ctx.fillRect(0,0,VIEW_W,VIEW_H);
      ctx.restore();
    }
  });

  /* ============================================================
     9. 线上排行榜客户端（真实 HTTP，不内置任何假数据）
  ============================================================ */
