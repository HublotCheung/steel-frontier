// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
  function tileHash(x,y){
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function drawBrickTile(ctx,tx,ty,px,py,theme,damagedSide){
    const h = tileHash(tx,ty);
    const b = theme.brick;
    const paint = () => {
      ctx.fillStyle = b.mortar;
      ctx.fillRect(px,py,TILE,TILE);
      ctx.fillStyle = b.base;
      ctx.fillRect(px+1,py+1,TILE-2,TILE-2);

      const rows = 3;
      const rowH = (TILE-2)/rows;
      for(let r=0;r<rows;r++){
        const y = py + 1 + r*rowH;
        ctx.fillStyle = r % 2 ? b.base : b.alt;
        ctx.fillRect(px+1, y, TILE-2, rowH-1.2);
        ctx.fillStyle = b.hi;
        ctx.fillRect(px+1, y, TILE-2, 1.1);
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        ctx.fillRect(px+1, y+rowH-2.1, TILE-2, 0.9);
        ctx.fillStyle = b.mortar;
        const off = ((r + (h & 1)) % 2 === 0) ? 8.5 : 4.5;
        for(let bx = off; bx < TILE-3; bx += 9.5){
          const vx = px + 1 + bx;
          if(vx < px + TILE - 2) ctx.fillRect(vx, y, 1.1, rowH-1.2);
        }
      }
      ctx.strokeStyle = b.edge;
      ctx.lineWidth = 1;
      ctx.strokeRect(px+1.5,py+1.5,TILE-3,TILE-3);
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      ctx.fillRect(px+2,py+2,TILE-4,0.8);
      ctx.fillStyle = 'rgba(0,0,0,.13)';
      ctx.fillRect(px+2,py+TILE-3.2,TILE-4,0.8);
      if(h & 4){
        ctx.fillStyle = b.chip;
        ctx.fillRect(px+4,py+4,2,1);
      }
      if(h & 8){
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.fillRect(px+TILE-6,py+TILE-5,3,2);
      }
      if(h % 7 === 0){
        ctx.strokeStyle = 'rgba(0,0,0,.18)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(px+5,py+6);
        ctx.lineTo(px+9,py+11);
        ctx.lineTo(px+7,py+15);
        ctx.stroke();
      }
      // Soft bevels and theme-specific relief remain clipped when a wall is damaged.
      const glaze=ctx.createLinearGradient(px,py,px,py+TILE);
      glaze.addColorStop(0,'rgba(255,255,240,.25)');glaze.addColorStop(.5,'rgba(255,255,255,0)');glaze.addColorStop(1,'rgba(39,42,47,.2)');
      ctx.fillStyle=glaze;roundRect(ctx,px+1,py+1,TILE-2,TILE-2,4);ctx.fill();
      if(['fern','fossil'].includes(theme.motif)){
        ctx.fillStyle='#548456';roundRect(ctx,px+1,py+1,TILE-2,4+(h%3),2);ctx.fill();
        ctx.fillStyle='#a8bf79';ctx.fillRect(px+4,py+2,7,1);
        ctx.strokeStyle='#60794d';ctx.beginPath();ctx.moveTo(px+22,py+3);ctx.quadraticCurveTo(px+17,py+9,px+22,py+15);ctx.stroke();
      }else if(theme.motif==='ice'){
        ctx.fillStyle='#f0fafc';roundRect(ctx,px+1,py+1,TILE-2,6,3);ctx.fill();
        ctx.fillStyle='#d7f2f7';ctx.beginPath();ctx.moveTo(px+5,py+5);ctx.lineTo(px+8,py+12);ctx.lineTo(px+10,py+5);ctx.fill();
      }else if(theme.motif==='circuit'){
        ctx.fillStyle='#74e4ea';ctx.fillRect(px+4,py+3,TILE-8,1.5);
        ctx.fillStyle='#e4a3e1';ctx.fillRect(px+5,py+9,3,5);ctx.fillRect(px+11,py+9,3,5);
      }
    };

    if(damagedSide >= 0 && damagedSide < 4){
      // 保留炮弹前进方向一侧的半个砖块
      const basePts = [
        [0,0],[TILE,0],[TILE,14],[24,17],[22,12],[17,18],
        [16,12],[10,17],[9,12],[4,16],[0,13]
      ];
      const mapPt = (x,y) => {
        if(damagedSide === 0) return [x,y];
        if(damagedSide === 1) return [TILE-y,x];
        if(damagedSide === 2) return [TILE-x,TILE-y];
        return [y,TILE-x];
      };
      ctx.save();
      ctx.beginPath();
      for(let i=0;i<basePts.length;i++){
        const [mx,my] = mapPt(basePts[i][0], basePts[i][1]);
        if(i===0) ctx.moveTo(px+mx,py+my); else ctx.lineTo(px+mx,py+my);
      }
      ctx.closePath();
      ctx.clip();
      paint();
      ctx.restore();

      const edge = [[TILE,14],[24,17],[22,12],[17,18],[16,12],[10,17],[9,12],[4,16],[0,13]];
      ctx.strokeStyle = 'rgba(0,0,0,.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for(let i=0;i<edge.length;i++){
        const [mx,my] = mapPt(edge[i][0], edge[i][1]);
        if(i===0) ctx.moveTo(px+mx,py+my); else ctx.lineTo(px+mx,py+my);
      }
      ctx.stroke();
      ctx.strokeStyle = hexA('#ffffff', .08);
      ctx.lineWidth = 1;
      ctx.stroke();

      const rubbleMap = {
        0: [[6,21],[14,24],[20,20],[24,23]],
        1: [[3,6],[5,14],[3,22],[7,19]],
        2: [[7,4],[15,2],[21,5],[24,8]],
        3: [[21,5],[24,13],[21,21],[17,24]]
      };
      const rubble = rubbleMap[damagedSide];
      ctx.fillStyle = b.alt;
      for(const [rx,ry] of rubble) ctx.fillRect(px+rx,py+ry,2,1.6);
      const last = rubble[rubble.length-1];
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(px+last[0],py+last[1],3,2);
    }else{
      paint();
    }
  }

  function drawSteelTile(ctx,px,py,theme){
    const s = theme.steel;
    ctx.fillStyle = s.shadow;
    ctx.fillRect(px+2,py+3,TILE-2,TILE-2);
    ctx.fillStyle = s.base;
    ctx.fillRect(px+1,py+1,TILE-2,TILE-2);
    ctx.fillStyle = s.top;
    ctx.fillRect(px+2.5,py+2.5,TILE-5,TILE-5);
    ctx.strokeStyle = s.light;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px+3,py+TILE-4);
    ctx.lineTo(px+3,py+3);
    ctx.lineTo(px+TILE-4,py+3);
    ctx.stroke();
    ctx.strokeStyle = s.dark;
    ctx.beginPath();
    ctx.moveTo(px+TILE-3,py+4);
    ctx.lineTo(px+TILE-3,py+TILE-3);
    ctx.lineTo(px+4,py+TILE-3);
    ctx.stroke();
    ctx.fillStyle = s.rivet;
    for(const [ox,oy] of [[6,6],[TILE-6,6],[6,TILE-6],[TILE-6,TILE-6]]){
      ctx.beginPath(); ctx.arc(px+ox,py+oy,1.3,0,TAU); ctx.fill();
    }
    ctx.strokeStyle = s.shine;
    ctx.beginPath();
    ctx.moveTo(px+7,py+20);
    ctx.lineTo(px+20,py+7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px+5,py+TILE-6);
    ctx.lineTo(px+TILE-6,py+5);
    ctx.moveTo(px+5,py+5);
    ctx.lineTo(px+TILE-6,py+TILE-6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    for(const [ox,oy] of [[9,9],[TILE-9,9],[9,TILE-9],[TILE-9,TILE-9]]){
      ctx.beginPath(); ctx.arc(px+ox,py+oy,0.7,0,TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(px+2.5,py+TILE-3.5,TILE-5,1);
    if(['fern','fossil','ice'].includes(theme.motif)){
      const ice=theme.motif==='ice';
      ctx.fillStyle=ice?'#abd0e1':'#8c9c85';roundRect(ctx,px+2,py+2,TILE-4,TILE-4,5);ctx.fill();
      ctx.fillStyle=ice?'#e5f7ff':'#c2c9a8';ctx.beginPath();ctx.moveTo(px+4,py+5);ctx.lineTo(px+17,py+3);ctx.lineTo(px+23,py+9);ctx.lineTo(px+9,py+15);ctx.closePath();ctx.fill();
      ctx.strokeStyle=ice?'#f3ffff':'#697d68';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px+9,py+15);ctx.lineTo(px+11,py+24);ctx.moveTo(px+9,py+15);ctx.lineTo(px+4,py+5);ctx.stroke();
      if(!ice){ctx.fillStyle='#63845e';roundRect(ctx,px+3,py+20,17,4,2);ctx.fill();}
    }else if(theme.motif==='reactor'){
      ctx.strokeStyle='#bddcf5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px+14,py+14,8,0,TAU);ctx.stroke();
      ctx.fillStyle='#e6faff';ctx.beginPath();ctx.moveTo(px+14,py+8);ctx.lineTo(px+19,py+18);ctx.lineTo(px+9,py+18);ctx.fill();
    }else if(theme.motif==='circuit'){
      ctx.fillStyle='#b5f5fa';ctx.fillRect(px+4,py+3,20,2);
      ctx.fillStyle='#48728b';ctx.fillRect(px+7,py+7,14,14);
      ctx.strokeStyle='#88e4ed';ctx.strokeRect(px+9,py+9,10,10);
    }
  }

  function drawWaterTile(ctx,tx,ty,px,py,clock,theme){
    const w = theme.water;
    ctx.save();
    ctx.beginPath(); ctx.rect(px,py,TILE,TILE); ctx.clip();
    ctx.fillStyle = w.base;
    ctx.fillRect(px,py,TILE,TILE);
    const dg = ctx.createLinearGradient(0,FIELD.y,0,FIELD.y+FIELD.h);
    dg.addColorStop(0,'rgba(255,255,255,.06)');
    dg.addColorStop(0.45,'rgba(0,0,0,0)');
    dg.addColorStop(1,'rgba(0,0,0,.12)');
    ctx.fillStyle = dg;
    ctx.fillRect(px,py,TILE,TILE);
    ctx.fillStyle = w.tint;
    ctx.fillRect(px,py,TILE,TILE);
    for(let k=0;k<4;k++){
      ctx.beginPath();
      for(let i=0;i<=TILE;i+=4){
        const row=Math.floor(py/10)+k;
        const yy = row*10 + Math.sin((px+i)*0.045 + clock*1.2 + row*.7)*1.7;
        if(i===0) ctx.moveTo(px+i,yy); else ctx.lineTo(px+i,yy);
      }
      ctx.strokeStyle = k===1 ? w.hi : w.wave;
      ctx.lineWidth = .65;
      ctx.stroke();
    }
    const h = tileHash(tx,ty);
    if(h % 3 === 0){
      const sx = px + 5 + (h % 16);
      const sy = py + 6 + Math.floor(clock*12 + h % 5) % 14;
      ctx.fillStyle = w.spark;
      ctx.fillRect(sx,sy,2,1);
    }
    ctx.restore();
  }

  function drawTreeTile(g,tx,ty,px,py,clock,theme){
    const h=tileHash(tx,ty),s=Math.sin(clock*.8+(h%100))*.45,m=theme.motif;
    g.save();g.translate(px+14+s,py+14);
    const ellipse=(x,y,rx,ry,color,rot=0)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill();};
    ellipse(2,9,12,5,'rgba(27,48,44,.23)');
    if(m==='ice'){
      g.fillStyle='#6c8488';g.fillRect(-2,1,4,12);
      for(let k=2;k>=0;k--){
        const y=-12+k*7,w=6+k*3;
        g.fillStyle='#54857c';g.beginPath();g.moveTo(0,y-5);g.lineTo(w,y+9);g.quadraticCurveTo(0,y+13,-w,y+9);g.closePath();g.fill();
        g.fillStyle='#eefaff';g.beginPath();g.moveTo(0,y-5);g.lineTo(w*.8,y+5);g.quadraticCurveTo(0,y+8,-w*.8,y+5);g.fill();
      }
    }else if(m==='dunes'||m==='wreck'){
      g.strokeStyle='#638567';g.lineCap='round';g.lineWidth=6;g.beginPath();g.moveTo(0,9);g.lineTo(0,-10);g.moveTo(0,0);g.lineTo(-7,0);g.lineTo(-7,-5);g.moveTo(0,4);g.lineTo(7,4);g.lineTo(7,-2);g.stroke();
      g.strokeStyle='#a7bd83';g.lineWidth=1.4;g.beginPath();g.moveTo(-1,8);g.lineTo(-1,-10);g.stroke();
      ellipse(1,-11,3,2,'#e7b1a3');
    }else if(m==='mushroom'){
      g.fillStyle='#fff0cd';roundRect(g,-4,-1,8,12,3);g.fill();
      const cap=g.createLinearGradient(0,-12,0,3);cap.addColorStop(0,h%2?'#fa9e77':'#e57d83');cap.addColorStop(1,'#c85c6d');
      g.fillStyle=cap;g.beginPath();g.ellipse(0,-1,13,12,0,Math.PI,TAU);g.quadraticCurveTo(0,5,-13,-1);g.fill();
      ellipse(-5,-7,3,2,'#fff3db');ellipse(6,-5,3.5,2.5,'#fff3db');
      g.fillStyle='#bc946e';g.fillRect(-1,6,1,3);
    }else if(m==='fern'||m==='fossil'){
      g.fillStyle='#665e45';g.fillRect(-2,-1,4,13);
      for(let a=0;a<9;a++){
        g.save();g.rotate(a*TAU/9+(h%7)*.3);
        const length=12+((h>>a)&7);
        g.strokeStyle='#314e37';g.lineWidth=2;g.beginPath();g.moveTo(0,3);g.lineTo(1,-length);g.stroke();
        for(let j=0;j<6;j++){
          const y=-length+j*2.6,w=1+j*.45;
          ellipse(-w*.7,y,w+1,1.4,a%3===0?'#7b9a61':'#4f764e',-.65);
          ellipse(w*.7+1,y+1,w+1,1.4,a%3===0?'#638654':'#395e43',.65);
        }
        g.strokeStyle='#9ba87888';g.lineWidth=.5;g.beginPath();g.moveTo(0,1);g.lineTo(1,-length);g.stroke();g.restore();
      }
      ellipse(0,-1,2,2,'#5c744b');
    }else{
      g.fillStyle='#7c7860';g.fillRect(-2,0,4,12);
      for(let i=0;i<22;i++){
        const a=i*2.399+(h%9),radius=3+Math.sqrt(i/22)*11;
        const x=Math.cos(a)*radius,y=Math.sin(a)*radius-2;
        const color=i%4===0?lighten(theme.tree.colors[0],.32):theme.tree.colors[i%theme.tree.colors.length];
        ellipse(x,y,3.5+(h>>i%16&3)*.4,2.1,color,a);
        if(i%3===0){g.strokeStyle='#dbe9b940';g.lineWidth=.5;g.beginPath();g.moveTo(x-2,y-1);g.lineTo(x+2,y);g.stroke();}
      }
    }
    g.restore();
  }

  function drawBase(ctx, game, clock){
    const x = FIELD.x + 11*TILE, y = FIELD.y + 22*TILE, s = 2*TILE;
    const cx = x + s/2, cy = y + s/2;
    const hp = game.baseHp;
    const destroyed = hp <= 0;

    ctx.save();
    ctx.fillStyle = '#0a1119';
    roundRect(ctx, x+1, y+1, s-2, s-2, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,90,.25)';
    ctx.lineWidth = 1;
    roundRect(ctx, x+2.5, y+2.5, s-5, s-5, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,190,205,.14)';
    ctx.beginPath();
    ctx.moveTo(x+5, y+s*0.5); ctx.lineTo(x+s-5, y+s*0.5);
    ctx.moveTo(x+s*0.5, y+5); ctx.lineTo(x+s*0.5, y+s-5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180,220,235,.36)';
    for(const [ox,oy] of [[7,7],[s-7,7],[7,s-7],[s-7,s-7],[s*0.5,5],[s*0.5,s-5]]){
      ctx.beginPath(); ctx.arc(x+ox,y+oy,1.1,0,TAU); ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffb648';
    for(let i=0;i<7;i++){
      ctx.fillRect(x+3+i*7.4, y+s-4.5, 4, 1.2);
      ctx.fillRect(x+3+i*7.4, y+3.2, 4, 1.2);
    }
    ctx.restore();

    if(!destroyed){
      const pulse = 0.7 + Math.sin(clock*3)*0.12;
      const g = ctx.createRadialGradient(cx,cy,2,cx,cy,34);
      g.addColorStop(0,'rgba(255,214,120,'+(0.26*pulse)+')');
      g.addColorStop(0.5,'rgba(255,170,60,'+(0.10*pulse)+')');
      g.addColorStop(1,'rgba(255,150,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x-12,y-12,s+24,s+24);

      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(clock*0.7);
      for(let i=0;i<4;i++){
        ctx.beginPath();
        ctx.arc(0,0,20,i*TAU/4+0.2,i*TAU/4+1.1);
        ctx.strokeStyle = 'rgba(255,205,110,.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.rotate(-clock*1.3);
      ctx.setLineDash([3,5]);
      ctx.beginPath(); ctx.arc(0,0,25,0,TAU);
      ctx.strokeStyle = 'rgba(255,190,90,.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.save();
      ctx.translate(cx,cy);
      const eg = ctx.createLinearGradient(0,-16,0,16);
      eg.addColorStop(0,'#ffe9a8');
      eg.addColorStop(0.55,'#ffc247');
      eg.addColorStop(1,'#c07a1e');
      ctx.fillStyle = eg;
      ctx.strokeStyle = '#5a3608';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0,-16);
      ctx.lineTo(6,-7);
      ctx.lineTo(20,-9);
      ctx.lineTo(12,0);
      ctx.lineTo(18,10);
      ctx.lineTo(6,7);
      ctx.lineTo(0,17);
      ctx.lineTo(-6,7);
      ctx.lineTo(-18,10);
      ctx.lineTo(-12,0);
      ctx.lineTo(-20,-9);
      ctx.lineTo(-6,-7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,220,.65)';
      ctx.beginPath(); ctx.arc(0,-1,3.2,0,TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,180,.32)';
      ctx.lineWidth = 0.7;
      for(let i=0;i<4;i++){
        const a = i*TAU/4 + clock*0.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*8, Math.sin(a)*8);
        ctx.lineTo(Math.cos(a)*13, Math.sin(a)*13);
        ctx.stroke();
      }
      ctx.restore();

      if(game.coreRebuildFx > 0){
        const k = 1 - game.coreRebuildFx/1.6;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,209,102,'+((1-k)*0.9)+')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx,cy,22+70*k,0,TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(168,255,214,'+((1-k)*0.55)+')';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx,cy,18+46*k,0,TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,209,102,'+((1-k)*0.12)+')';
        ctx.beginPath(); ctx.arc(cx,cy,30+80*k,0,TAU); ctx.fill();
        ctx.restore();
      }

      if(hp < game.baseMax){
        ctx.strokeStyle = 'rgba(30,12,6,.75)';
        ctx.lineWidth = 1.6;
        const rng = mulberry32(7717);
        for(let i=0;i<3;i++){
          ctx.beginPath();
          let px = cx - 20 + rng()*40, py = cy - 20 + rng()*10;
          ctx.moveTo(px,py);
          for(let k=0;k<3;k++){
            px += -6 + rng()*12; py += 6 + rng()*5;
            ctx.lineTo(px,py);
          }
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,60,60,'+(0.10 + Math.sin(clock*6)*0.06)+')';
        ctx.fillRect(x,y,s,s);
      }
    }else{
      ctx.fillStyle = '#130d0b';
      ctx.fillRect(x+3,y+3,s-6,s-6);
      ctx.strokeStyle = 'rgba(255,90,60,.35)';
      ctx.lineWidth = 1;
      for(let i=0;i<4;i++){
        ctx.beginPath();
        ctx.moveTo(x+8+i*12, y+10);
        ctx.lineTo(x+14+i*10, y+s-8);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,80,40,'+(0.15+Math.sin(clock*8)*0.08)+')';
      ctx.beginPath(); ctx.arc(cx,cy,14,0,TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawEnemyBase(ctx, game, clock){
    const x = FIELD.x + 11*TILE, y = FIELD.y + 1*TILE, s = 2*TILE;
    const cx = x + s/2, cy = y + s/2;
    const hp = game.enemyBaseHp;
    const destroyed = hp <= 0;
    ctx.save();
    ctx.fillStyle = '#12090c';
    roundRect(ctx, x+1, y+1, s-2, s-2, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,90,100,.36)';
    ctx.lineWidth = 1;
    roundRect(ctx, x+2.5, y+2.5, s-5, s-5, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,120,120,.15)';
    ctx.beginPath();
    ctx.moveTo(x+5, y+s*0.5); ctx.lineTo(x+s-5, y+s*0.5);
    ctx.moveTo(x+s*0.5, y+5); ctx.lineTo(x+s*0.5, y+s-5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,190,.45)';
    for(const [ox,oy] of [[7,7],[s-7,7],[7,s-7],[s-7,s-7]]){
      ctx.beginPath(); ctx.arc(x+ox,y+oy,1.1,0,TAU); ctx.fill();
    }
    if(!destroyed){
      const pulse = 0.75 + Math.sin(clock*3.4)*0.14;
      const g = ctx.createRadialGradient(cx,cy,2,cx,cy,38);
      g.addColorStop(0,'rgba(255,80,90,'+(0.28*pulse)+')');
      g.addColorStop(0.55,'rgba(255,60,40,'+(0.11*pulse)+')');
      g.addColorStop(1,'rgba(255,40,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x-14,y-14,s+28,s+28);

      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(-clock*0.8);
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.arc(0,0,20,i*TAU/3+0.15,i*TAU/3+0.9);
        ctx.strokeStyle = 'rgba(255,120,100,.6)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.rotate(clock*1.5);
      ctx.setLineDash([3,5]);
      ctx.beginPath(); ctx.arc(0,0,25,0,TAU);
      ctx.strokeStyle = 'rgba(255,140,100,.24)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      const cg = ctx.createLinearGradient(0,-16,0,16);
      cg.addColorStop(0,'#ffd4b0');
      cg.addColorStop(0.45,'#ff6b4d');
      cg.addColorStop(1,'#8f1e1e');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#4d0d0d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const spikes = 8;
      for(let i=0;i<spikes*2;i++){
        const rr = i % 2 === 0 ? 17 : 8;
        const a = i / (spikes*2) * TAU - Math.PI/2;
        const px = cx + Math.cos(a)*rr, py = cy + Math.sin(a)*rr;
        if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,220,.7)';
      ctx.beginPath(); ctx.arc(cx,cy,3.2,0,TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,180,.28)';
      ctx.lineWidth = 0.8;
      for(let i=0;i<4;i++){
        const a = i*TAU/4 + clock*0.5;
        ctx.beginPath();
        ctx.moveTo(cx+Math.cos(a)*7, cy+Math.sin(a)*7);
        ctx.lineTo(cx+Math.cos(a)*12, cy+Math.sin(a)*12);
        ctx.stroke();
      }

      if(game.enemyCoreInvuln > 0){
        ctx.strokeStyle = 'rgba(255,240,200,'+(0.25 + Math.sin(clock*10)*0.15)+')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx,cy,27,0,TAU); ctx.stroke();
      }
      if(game.enemyCoreFx > 0){
        const k = 1 - game.enemyCoreFx/1.6;
        ctx.strokeStyle = 'rgba(255,120,80,'+((1-k)*0.9)+')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx,cy,22+70*k,0,TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,80,40,'+((1-k)*0.14)+')';
        ctx.beginPath(); ctx.arc(cx,cy,30+80*k,0,TAU); ctx.fill();
      }

      const segW = 18, gap = 3;
      const barW = game.enemyCoreMaxCharges * segW + (game.enemyCoreMaxCharges - 1) * gap;
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      roundRect(ctx, cx - barW/2 - 2, cy - 33, barW + 4, 5, 2); ctx.fill();
      for(let i=0;i<game.enemyCoreMaxCharges;i++){
        ctx.fillStyle = i < game.enemyCoreCharges ? '#ff8a6a' : 'rgba(255,255,255,.12)';
        ctx.fillRect(cx - barW/2 + i*(segW+gap), cy - 32, segW, 3);
      }
    }else{
      ctx.fillStyle = '#120b0a';
      ctx.fillRect(x+3,y+3,s-6,s-6);
      ctx.strokeStyle = 'rgba(255,90,60,.4)';
      for(let i=0;i<4;i++){
        ctx.beginPath();
        ctx.moveTo(x+8+i*12, y+10);
        ctx.lineTo(x+14+i*10, y+s-8);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,80,40,'+(0.16+Math.sin(clock*8)*0.08)+')';
      ctx.beginPath(); ctx.arc(cx,cy,14,0,TAU); ctx.fill();
    }
    ctx.restore();

    // 核心耐久条
    if(!destroyed){
      const w = 74, bx = cx - w/2, by = y + s + 7;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      roundRect(ctx, bx-2, by-2, w+4, 7, 3); ctx.fill();
      const ratio = clamp(hp / Math.max(1, game.enemyBaseMax), 0, 1);
      const hg = ctx.createLinearGradient(bx,0,bx+w,0);
      hg.addColorStop(0,'#ff5d68');
      hg.addColorStop(1,'#ffb648');
      ctx.fillStyle = hg;
      roundRect(ctx, bx, by, w*ratio, 3, 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,215,180,.9)';
      ctx.font = '700 7px ' + FONT_NUM;
      ctx.textAlign = 'center';
      ctx.fillText('敌方核心 ×' + game.enemyCoreCharges, cx, by + 16);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }

  function drawTankIcon(ctx,x,y,size,color,dir){
    ctx.save();
    ctx.translate(x,y);
    if(dir != null) ctx.rotate(dir*Math.PI/2);
    const s = size;
    // 履带
    ctx.fillStyle = '#070c12';
    roundRect(ctx,-s*0.5,-s*0.5,s*0.22,s,s*0.07); ctx.fill();
    roundRect(ctx,s*0.28,-s*0.5,s*0.22,s,s*0.07); ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,205,.22)';
    ctx.lineWidth = Math.max(0.6, s*0.03);
    roundRect(ctx,-s*0.5,-s*0.5,s*0.22,s,s*0.07); ctx.stroke();
    roundRect(ctx,s*0.28,-s*0.5,s*0.22,s,s*0.07); ctx.stroke();
    // 车体
    const g = ctx.createLinearGradient(-s*0.3,-s*0.4,s*0.3,s*0.4);
    g.addColorStop(0,lighten(color,.42));
    g.addColorStop(0.5,color);
    g.addColorStop(1,darken(color,.4));
    ctx.fillStyle = g;
    roundRect(ctx,-s*0.34,-s*0.45,s*0.68,s*0.9,s*0.1); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    ctx.lineWidth = Math.max(0.7, s*0.04);
    roundRect(ctx,-s*0.34,-s*0.45,s*0.68,s*0.9,s*0.1); ctx.stroke();
    // 炮塔
    ctx.fillStyle = lighten(color,.18);
    ctx.beginPath(); ctx.arc(0,s*0.02,s*0.21,0,TAU); ctx.fill();
    // 炮管
    ctx.fillStyle = lighten(color,.5);
    roundRect(ctx,-s*0.09,-s*0.78,s*0.18,s*0.42,s*0.04); ctx.fill();
    ctx.fillStyle = hexA('#ffffff',.5);
    ctx.fillRect(-s*0.06,-s*0.76,s*0.12,Math.max(0.8,s*0.045));
    // 标识
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = Math.max(0.8, s*0.045);
    ctx.beginPath();
    ctx.moveTo(-s*0.12,s*0.24);
    ctx.lineTo(0,s*0.12);
    ctx.lineTo(s*0.12,s*0.24);
    ctx.stroke();
    ctx.restore();
  }

  function drawPortal(ctx,t,clock){
    const p = clamp(1 - t.spawnTimer / t.spawnMax, 0, 1);
    const color = t.team === 'player' ? '#4ff0dc' : '#ff7a5c';
    ctx.save();
    ctx.translate(t.x,t.y);
    ctx.globalCompositeOperation = 'lighter';
    const r = 6 + p*14;
    ctx.strokeStyle = hexA(color, 0.30 + p*0.45);
    ctx.lineWidth = 1.5;
    for(let i=0;i<3;i++){
      ctx.beginPath();
      ctx.arc(0,0,r + i*4, clock*3 + i*1.6, clock*3 + i*1.6 + 2.1);
      ctx.stroke();
    }
    ctx.rotate(clock*4.5);
    ctx.fillStyle = hexA(color, 0.16 + p*0.2);
    drawStar(ctx,0,0,6,r*0.9,r*0.28,0);
    ctx.fill();
    ctx.fillStyle = hexA('#ffffff', 0.5 + Math.sin(clock*20)*0.2);
    ctx.beginPath(); ctx.arc(0,0,2.2,0,TAU); ctx.fill();
    ctx.restore();
  }

  function drawMecha(ctx,t,clock){
    const S = TANK_UNIT;
    const player = t.team === 'player';
    const boss = !!t.boss;
    const cls = t.classId;
    const form = t.type;
    const cfg = t.classCfg;
    const accent = player ? (cfg ? cfg.color : '#ffd166') : t.light;
    const edge = player ? (t.isAlly ? '#8ee85a' : '#5cf0ff') : '#ff4d5e';
    const main = t.main;
    const light = player ? lighten(t.main, .38) : t.light;
    const dark = player ? darken(t.main, .62) : t.dark;
    const scale = (player ? 1.16 : (t.formScale || 1.1)) * (boss ? 1.08 : 1);
    const unfold = 1 - clamp((t.transformT || 0) / 0.5, 0, 1);
    const phase = (t.track || 0) * 0.17 + (t.playerIndex || 0) * 1.7;
    const move = t.moving ? 1 : 0.32;
    const step = Math.sin(phase) * 3.4 * move;
    const bob = Math.sin(phase * 2) * 0.9 * move;
    const spread = 0.55 + 0.45 * unfold;

    ctx.save();
    ctx.translate(t.x, t.y);

    const sg = ctx.createRadialGradient(0, 8, 4, 0, 8, 34 * scale);
    sg.addColorStop(0, 'rgba(0,0,0,.55)');
    sg.addColorStop(0.65, 'rgba(0,0,0,.3)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 9, 24 * scale, 15 * scale, 0, 0, TAU);
    ctx.fill();

    if(player){
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(0, 0, 3, 0, 0, 42);
      pg.addColorStop(0, hexA(accent, .2));
      pg.addColorStop(.55, hexA(accent, .07));
      pg.addColorStop(1, hexA(accent, 0));
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexA(accent, .42 + Math.sin(clock * 4) * .1);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(0, 0, 30 * scale, clock * .9, clock * .9 + TAU); ctx.stroke();
      ctx.setLineDash([]);
      if(t.phaseTime > 0){
        ctx.strokeStyle = 'rgba(92,225,255,.6)';
        ctx.setLineDash([2,4]);
        ctx.beginPath(); ctx.arc(0, 0, 24, -clock*2.2, -clock*2.2+TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
    }else{
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eg = ctx.createRadialGradient(0, 0, 3, 0, 0, boss ? 46 : 36);
      eg.addColorStop(0, hexA(t.light, boss ? .22 : .13));
      eg.addColorStop(1, hexA(t.light, 0));
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(0, 0, boss ? 46 : 36, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexA(t.light, .38);
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(0, 0, 29, clock * 1.2, clock * 1.2 + TAU); ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate(t.dir * Math.PI / 2);
    ctx.scale(scale, scale * (0.78 + 0.22 * unfold));
    ctx.translate(0, bob);

    const plate = (x,y,w,h,r,fill,stroke) => {
      roundRect(ctx,x,y,w,h,r);
      ctx.fillStyle = fill;
      ctx.fill();
      if(stroke){
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    // 背包 / 推进器
    ctx.save();
    if(cls === 'assault'){
      ctx.fillStyle = dark;
      plate(-8, -9, 5, 15, 1.6, dark, hexA(light,.25));
      plate(3, -9, 5, 15, 1.6, dark, hexA(light,.25));
      ctx.fillStyle = hexA(accent, .8);
      for(const sx of [-6.5, 6.5]){
        ctx.beginPath();
        ctx.moveTo(sx, 5); ctx.lineTo(sx-2.6, 13); ctx.lineTo(sx+2.6, 13);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = hexA('#ffb648', .5 + Math.sin(clock*12)*.2);
      for(const sx of [-6.5, 6.5]) ctx.fillRect(sx-1.4, 12, 2.8, 4);
    }else if(cls === 'engineer'){
      plate(-11, -8, 22, 8, 2, dark, hexA(light,.3));
      ctx.fillStyle = hexA(accent, .35);
      for(let i=0;i<4;i++) ctx.fillRect(-7.5 + i*5, 1.5, 3, 2);
    }else if(cls === 'amphibious'){
      ctx.fillStyle = hexA(dark, .9);
      ctx.beginPath();
      ctx.moveTo(-13, -2); ctx.lineTo(-20, 10); ctx.lineTo(-8, 9);
      ctx.lineTo(0, 16); ctx.lineTo(8, 9); ctx.lineTo(20, 10); ctx.lineTo(13, -2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hexA(t.light, .45);
      ctx.lineWidth = 1;
      ctx.stroke();
    }else if(form === 'scout'){
      ctx.fillStyle = hexA(dark, .92);
      ctx.beginPath();
      ctx.moveTo(-9, -4); ctx.lineTo(-18, 8); ctx.lineTo(-5, 5);
      ctx.moveTo(9, -4); ctx.lineTo(18, 8); ctx.lineTo(5, 5);
      ctx.fill();
    }else if(form === 'boss'){
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-12, -3); ctx.lineTo(-19, 16); ctx.lineTo(-4, 10);
      ctx.lineTo(0, 20); ctx.lineTo(4, 10); ctx.lineTo(19, 16); ctx.lineTo(12, -3);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,206,110,.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // 背部能量翼 / 推进翼
    if(player){
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const wing = cls === 'engineer' ? 12 : (cls === 'amphibious' ? 16 : 19);
      ctx.strokeStyle = hexA(accent, .5);
      ctx.lineWidth = 1.6;
      for(const side of [-1,1]){
        ctx.beginPath();
        ctx.moveTo(side * 7, -7);
        ctx.lineTo(side * wing, -16 - (cls === 'assault' ? 3 : 0));
        ctx.lineTo(side * (wing - 3), -4);
        ctx.stroke();
        ctx.fillStyle = hexA(accent, .35);
        ctx.beginPath();
        ctx.moveTo(side * 7, -7);
        ctx.lineTo(side * wing, -16);
        ctx.lineTo(side * (wing - 2), -8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 腿部
    const drawLeg = (side, lift) => {
      const lx = side * (cls === 'engineer' ? 6.6 : 5.8);
      ctx.save();
      ctx.translate(lx, 4 - lift * .5);
      plate(-3.2, 0, 6.4, cls === 'engineer' ? 9 : 8.2, 1.8, dark, hexA(light,.18));
      ctx.fillStyle = hexA(light, .35);
      ctx.fillRect(-2.2, 1.4, 1.1, 5.4);
      ctx.fillStyle = darken(main, .35);
      ctx.beginPath(); ctx.arc(0, 8, 2.9, 0, TAU); ctx.fill();
      ctx.strokeStyle = hexA(accent, .55);
      ctx.lineWidth = .9;
      ctx.beginPath(); ctx.arc(0, 8, 2.9, 0, TAU); ctx.stroke();
      plate(-2.5, 8.2, 5, 8, 1.4, main, 'rgba(0,0,0,.4)');
      ctx.fillStyle = hexA(accent, .5);
      roundRect(ctx, -2.2, 7.2, 4.4, 2.4, 1); ctx.fill();
      ctx.fillStyle = hexA(light, .5);
      ctx.fillRect(-1.6, 9.2, .9, 5.6);
      const fw = cls === 'engineer' ? 10 : (cls === 'amphibious' ? 8.6 : 8);
      plate(-fw/2, 15.2 - lift*.2, fw, 3.8, 1.4, dark, hexA(light,.25));
      ctx.fillStyle = hexA(accent, .5);
      ctx.fillRect(-fw/2 + 1, 16.2 - lift*.2, fw - 2, .9);
      ctx.restore();
    };
    drawLeg(-1, step);
    drawLeg(1, -step);

    // 手臂
    const drawArm = (side) => {
      const ax = side * (11.5 * scale);
      ctx.save();
      ctx.translate(side * 10.4 * spread, -7);
      ctx.rotate(side * (0.12 + 0.28 * (1 - unfold)));
      plate(-2.5, -1, 5, 10, 1.7, dark, hexA(light,.2));
      ctx.fillStyle = hexA(light, .34);
      ctx.fillRect(-1.5, .6, .9, 6);
      ctx.fillStyle = darken(main,.25);
      ctx.beginPath(); ctx.arc(0, 9, 2.7, 0, TAU); ctx.fill();
      plate(-2.3, 9, 4.6, 8, 1.5, main, 'rgba(0,0,0,.45)');
      ctx.fillStyle = hexA(light, .45);
      ctx.fillRect(-1.4, 10.2, .9, 5);
      // 手部 / 武器
      if(cls === 'assault' && player){
        ctx.fillStyle = hexA(accent, .82);
        ctx.beginPath();
        ctx.moveTo(-1.6, 16); ctx.lineTo(0, 25); ctx.lineTo(1.6, 15);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = hexA('#fff1d0', .65);
        ctx.lineWidth = .8;
        ctx.beginPath(); ctx.moveTo(0, 16.5); ctx.lineTo(0, 23.5); ctx.stroke();
      }else if(cls === 'engineer' && player){
        ctx.fillStyle = dark;
        plate(-3, 15, 6, 6, 1.4, dark, hexA(accent,.6));
        ctx.fillStyle = hexA(accent, .7);
        ctx.fillRect(-1.6, 17, 3.2, 1.2);
      }else if(cls === 'amphibious' && player){
        ctx.fillStyle = hexA(accent, .65);
        ctx.beginPath();
        ctx.moveTo(-2, 15); ctx.lineTo(0, 24); ctx.lineTo(2, 15);
        ctx.closePath(); ctx.fill();
      }else if(form === 'grunt'){
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(-1.2, 15); ctx.lineTo(-3.2, 24); ctx.lineTo(2.4, 17);
        ctx.closePath(); ctx.fill();
      }else if(form === 'gunner' || form === 'heavy' || form === 'boss'){
        ctx.fillStyle = dark;
        plate(-2.6, 14, 5.2, 5, 1.2, dark, hexA(light,.35));
        ctx.fillStyle = hexA(light, .7);
        ctx.fillRect(-1.4, 15, 2.8, 1.1);
      }
      ctx.restore();
      return ax;
    };
    drawArm(-1);
    drawArm(1);

    // 躯干
    const chest = ctx.createLinearGradient(-10, -16, 10, 8);
    chest.addColorStop(0, light);
    chest.addColorStop(.45, main);
    chest.addColorStop(1, dark);
    ctx.fillStyle = chest;
    roundRect(ctx, -9.4, -15, 18.8, 19, 3.2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = hexA(light, .35);
    ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(-7.4, -11.8); ctx.lineTo(7.4, -11.8);
    ctx.moveTo(-6.2, -2.2); ctx.lineTo(6.2, -2.2);
    ctx.moveTo(-4.4, 1.8); ctx.lineTo(4.4, 1.8);
    ctx.stroke();

    // 胸甲 V 形能量饰条
    ctx.save();
    ctx.fillStyle = hexA(accent, .72);
    ctx.beginPath();
    ctx.moveTo(-7.2, -13.4);
    ctx.lineTo(0, -7.4);
    ctx.lineTo(7.2, -13.4);
    ctx.lineTo(5.2, -15.2);
    ctx.lineTo(0, -10.4);
    ctx.lineTo(-5.2, -15.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA('#ffffff', .3);
    ctx.lineWidth = .7;
    ctx.stroke();
    ctx.restore();

    // 腰
    plate(-5.6, 3.2, 11.2, 5.2, 1.6, dark, hexA(light,.2));
    ctx.fillStyle = hexA(accent, .45);
    ctx.fillRect(-3, 4.3, 6, .9);

    // 驾驶舱 / 核心
    const corePulse = .5 + Math.sin(clock * 5) * .18;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cg = ctx.createRadialGradient(0, -5, 1, 0, -5, 9);
    cg.addColorStop(0, hexA(accent, .85));
    cg.addColorStop(.5, hexA(accent, .28));
    cg.addColorStop(1, hexA(accent, 0));
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, -5, 9, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = hexA(accent, corePulse);
    ctx.beginPath(); ctx.arc(0, -5, 2.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = hexA('#ffffff', .55);
    ctx.lineWidth = .7;
    ctx.beginPath(); ctx.arc(0, -5, 3.6, 0, TAU); ctx.stroke();

    // 肩甲
    for(const side of [-1,1]){
      ctx.save();
      ctx.translate(side * 11.2 * spread, -11);
      ctx.rotate(side * .12);
      const pw = cls === 'engineer' ? 8.4 : (cls === 'amphibious' ? 6.4 : 7.2);
      plate(-pw/2, -4, pw, 8.4, 2, dark, hexA(accent, .55));
      ctx.fillStyle = hexA(accent, .55);
      ctx.fillRect(-pw/2 + 1.2, -2.6, pw - 2.4, 1.2);
      ctx.fillStyle = hexA(edge, .8);
      ctx.fillRect(-pw/2 + 1.2, 3.2, pw - 2.4, .9);
      ctx.fillStyle = hexA(light, .4);
      ctx.fillRect(-pw/2 + 1.2, 1.6, pw - 2.4, .8);
      if(cls === 'engineer' && player && side < 0){
        ctx.fillStyle = hexA(accent, .22);
        plate(-5.2, -7, 10.4, 14, 2, hexA(accent,.18), hexA(accent,.75));
        ctx.fillStyle = hexA(accent, .7);
        ctx.fillRect(-3.8, -4.4, 7.6, 1.1);
      }
      ctx.restore();
    }

    // 头部
    const headY = -21 - 2 * unfold;
    ctx.fillStyle = dark;
    roundRect(ctx, -4.8, headY, 9.6, 8.4, 2.2);
    ctx.fill();
    ctx.strokeStyle = hexA(light, .5);
    ctx.lineWidth = .8;
    ctx.stroke();
    ctx.fillStyle = '#071018';
    roundRect(ctx, -3.8, headY + 2.2, 7.6, 3.4, 1);
    ctx.fill();
    ctx.fillStyle = hexA(accent, .9);
    ctx.fillRect(-3.2, headY + 3.2, 6.4, 1.2);
    ctx.fillStyle = hexA('#ffffff', .7);
    ctx.fillRect(-2.8, headY + 3.4, 1.5, .5);
    // 面颊护甲、下颌与侧向天线
    ctx.fillStyle = darken(main, .18);
    roundRect(ctx, -6.2, headY + 1.4, 1.8, 4.6, .8); ctx.fill();
    roundRect(ctx, 4.4, headY + 1.4, 1.8, 4.6, .8); ctx.fill();
    ctx.fillStyle = hexA(accent, .62);
    ctx.fillRect(-2.2, headY + 6.2, 4.4, 1.1);
    ctx.strokeStyle = hexA(accent, .55);
    ctx.lineWidth = .8;
    for(const side of [-1,1]){
      ctx.beginPath();
      ctx.moveTo(side * 5.6, headY + 2.4);
      ctx.lineTo(side * 7.6, headY - .6);
      ctx.stroke();
    }
    // 统一 V 形头冠
    if(player){
      ctx.fillStyle = hexA(accent, .9);
      ctx.beginPath();
      ctx.moveTo(0, headY - 6.6);
      ctx.lineTo(6.2, headY - .8);
      ctx.lineTo(2.6, headY + 1.2);
      ctx.lineTo(0, headY - 1.6);
      ctx.lineTo(-2.6, headY + 1.2);
      ctx.lineTo(-6.2, headY - .8);
      ctx.closePath();
      ctx.fill();
    }
    // 头冠 / 天线
    if(cls === 'assault'){
      ctx.fillStyle = hexA(accent, .9);
      ctx.beginPath();
      ctx.moveTo(0, headY - 1); ctx.lineTo(1.8, headY + 3); ctx.lineTo(-1.8, headY + 3);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hexA(accent, .65);
      ctx.beginPath(); ctx.moveTo(-3, headY + .5); ctx.lineTo(-6, headY - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, headY + .5); ctx.lineTo(6, headY - 4); ctx.stroke();
    }else if(cls === 'engineer'){
      ctx.fillStyle = hexA(accent, .8);
      ctx.fillRect(-4.8, headY - 1.4, 9.6, 1.6);
      ctx.fillRect(-1, headY - 3, 2, 2);
    }else if(cls === 'amphibious'){
      ctx.fillStyle = hexA(accent, .75);
      ctx.beginPath();
      ctx.moveTo(0, headY - 4); ctx.lineTo(3.8, headY + 2); ctx.lineTo(-3.8, headY + 2);
      ctx.closePath(); ctx.fill();
    }else if(form === 'boss'){
      ctx.fillStyle = '#ffce6e';
      ctx.beginPath();
      ctx.moveTo(-4.8, headY); ctx.lineTo(-7, headY - 5); ctx.lineTo(-2.4, headY - 2);
      ctx.lineTo(0, headY - 7); ctx.lineTo(2.4, headY - 2); ctx.lineTo(7, headY - 5);
      ctx.lineTo(4.8, headY);
      ctx.closePath(); ctx.fill();
    }else if(form === 'scout'){
      ctx.strokeStyle = hexA(accent, .8);
      ctx.beginPath(); ctx.moveTo(-3, headY + 1); ctx.lineTo(-7, headY - 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, headY + 1); ctx.lineTo(7, headY - 3); ctx.stroke();
    }

    // 肩炮 / 专属武装
    if(cls === 'assault' && player){
      for(const side of [-1,1]){
        ctx.save();
        ctx.translate(side * 8.4, -14);
        plate(-2.2, -13, 4.4, 15, 1.2, dark, hexA(accent,.5));
        ctx.fillStyle = hexA(accent, .85);
        ctx.fillRect(-1.4, -13.5, 2.8, 2.2);
        ctx.fillStyle = hexA(light, .6);
        ctx.fillRect(-.5, -10, 1, 8);
        ctx.restore();
      }
    }else if(cls === 'engineer' && player){
      ctx.save();
      ctx.translate(8.2, -14);
      plate(-3, -11, 6, 14, 1.4, dark, hexA(accent,.55));
      ctx.fillStyle = hexA(accent, .75);
      ctx.fillRect(-2, -11.5, 4, 2.4);
      ctx.fillStyle = hexA(light, .5);
      ctx.fillRect(-1, -8, 2, 6);
      ctx.restore();
    }else if(cls === 'amphibious' && player){
      for(const side of [-1,1]){
        ctx.save();
        ctx.translate(side * 11, -6);
        plate(-2.8, -9, 5.6, 11, 1.8, dark, hexA(accent,.55));
        ctx.fillStyle = hexA(accent, .65);
        ctx.beginPath();
        ctx.ellipse(0, -4, 1.8, 3.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }else if(form === 'grunt' || form === 'heavy'){
      for(const side of [-1,1]){
        ctx.save();
        ctx.translate(side * 10.6, -4);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(0, -4); ctx.lineTo(side * 7, 2); ctx.lineTo(side * 4, 9);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = hexA(light, .55);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      if(form === 'heavy'){
        ctx.fillStyle = hexA(light, .18);
        plate(-7, -10, 14, 4, 1.4, hexA(light,.15), hexA(light,.5));
      }
    }else if(form === 'gunner' || form === 'boss'){
      const n = boss ? 4 : 2;
      for(let i=0;i<n;i++){
        const sx = (i - (n-1)/2) * 5;
        ctx.fillStyle = dark;
        plate(sx - 1.8, -26, 3.6, 14, 1, dark, hexA(light,.45));
        ctx.fillStyle = hexA(light, .8);
        ctx.fillRect(sx - 1, -26, 2, 2);
      }
    }

    // 受击白闪
    if(t.flash > 0){
      ctx.globalAlpha = clamp(t.flash * 1.5, 0, .7);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -12, -25, 24, 44, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // 阵营识别环
    ctx.save();
    ctx.strokeStyle = hexA(edge, .58);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.ellipse(0, -1, 22, 30, 0, clock * .8, clock * .8 + TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.restore();

    // 名称 / 护盾 / 冻结
    if(player){
      ctx.save();
      ctx.font = '800 7px ' + FONT_NUM;
      ctx.textAlign = 'center';
      ctx.fillStyle = cfg ? hexA(cfg.color, .95) : hexA(t.main, .9);
      ctx.shadowColor = 'rgba(0,0,0,.85)';
      ctx.shadowBlur = 3;
      const formName = cfg ? cfg.ult.name.replace('机甲', '') : '';
      ctx.fillText('P' + ((t.playerIndex || 0) + 1) + ' · ' + formName + '机甲 ' + (t.ultTime || 0).toFixed(1) + 's', t.x, t.y - (38 + (boss ? 6 : 0)));
      ctx.restore();
    }else{
      ctx.save();
      ctx.font = '800 7px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillStyle = hexA(t.light, .95);
      ctx.shadowColor = 'rgba(0,0,0,.85)';
      ctx.shadowBlur = 3;
      ctx.fillText(t.formName + ' ' + (t.formTime || 0).toFixed(1) + 's', t.x, t.y - 40);
      ctx.restore();
    }
    if(t.shield > 0) drawShieldRing(ctx, t, clock);
    if(t.frozen > 0){
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = 'rgba(120,210,255,.22)';
      roundRect(ctx, -18, -24, 36, 46, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(190,240,255,.65)';
      ctx.lineWidth = 1;
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.moveTo(-12 + i*9, -24);
        ctx.lineTo(-6 + i*9, 22);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawShieldRing(ctx,t,clock){
    const color = t.team === 'player' ? '#7bfff0' : '#ffd27a';
    const r = 18 + Math.sin(clock*4)*1.4;
    ctx.save();
    ctx.translate(t.x,t.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2;
    for(let i=0;i<3;i++){
      ctx.strokeStyle = hexA(color, 0.38 + Math.sin(clock*5 + i)*0.12);
      ctx.beginPath();
      ctx.arc(0,0,r, clock*2 + i*TAU/3, clock*2 + i*TAU/3 + 1.35);
      ctx.stroke();
    }
    ctx.strokeStyle = hexA(color, 0.12);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0,0,r+3,0,TAU); ctx.stroke();
    ctx.restore();
  }

  function drawTank(ctx,t,clock){
    if(t.spawnTimer > 0){
      drawPortal(ctx,t,clock);
      return;
    }
    if((t.team === 'player' && t.ultActive) || (t.team === 'enemy' && t.transformed)){
      drawMecha(ctx,t,clock);
      return;
    }
    const isBoss = t.type === 'boss';
    const isScout = t.type === 'scout';
    const isHeavy = t.type === 'heavy';
    const isGunner = t.type === 'gunner';
    const S = TANK_UNIT;
    const edge = t.team === 'player' ? (t.isAlly ? '#8ee85a' : '#5cf0ff') : '#ff4d5e';

    ctx.save();
    ctx.translate(t.x,t.y);
    if(t.team === 'player' && t.phaseTime > 0) ctx.globalAlpha = 0.72;
    if(t.team === 'enemy' && t.transformed) ctx.scale(t.formScale || 1.08, t.formScale || 1.08);
    else if(t.team === 'player' && t.ultActive) ctx.scale(1.1, 1.1);
    const sg = ctx.createRadialGradient(0,4,3,0,4,S*0.72);
    sg.addColorStop(0,'rgba(0,0,0,.48)');
    sg.addColorStop(0.7,'rgba(0,0,0,.28)');
    sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0,4,S*0.62,S*0.56,0,0,TAU);
    ctx.fill();
    if(t.team === 'player'){
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(0,0,2,0,0,32);
      pg.addColorStop(0, hexA(t.main, .16));
      pg.addColorStop(1, hexA(t.main, 0));
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0,0,32,0,TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexA(t.main, .28 + Math.sin(clock*3 + (t.playerIndex||0)*2)*.08);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0,0,S*0.58,0,TAU); ctx.stroke();
      ctx.setLineDash([3,5]);
      ctx.strokeStyle = hexA(t.main, .16);
      ctx.beginPath(); ctx.arc(0,0,S*0.7,clock*0.8,clock*0.8+TAU); ctx.stroke();
      ctx.setLineDash([]);
      if(t.classCfg){
        ctx.strokeStyle = hexA(t.classCfg.color, t.ultActive ? .5 : .2);
        ctx.lineWidth = t.ultActive ? 1.4 : 0.8;
        ctx.beginPath(); ctx.arc(0,0,S*0.54,clock*1.4,clock*1.4+TAU); ctx.stroke();
      }
      if(t.phaseTime > 0){
        ctx.strokeStyle = 'rgba(92,225,255,.54)';
        ctx.setLineDash([2,4]);
        ctx.beginPath(); ctx.arc(0,0,S*0.46,-clock*2.2,-clock*2.2+TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    if(t.team === 'enemy' && t.transformed){
      ctx.strokeStyle = hexA(t.light, .5);
      ctx.setLineDash([3,4]);
      ctx.beginPath(); ctx.arc(0,0,S*0.62,clock*1.2,clock*1.2+TAU); ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate(t.dir * Math.PI/2);
    const half = S/2;
    const treadW = S*0.22;
    const phase = t.track % 6;

    // 履带
    ctx.fillStyle = '#1a222c';
    roundRect(ctx,-half,-half,treadW,S,2.5); ctx.fill();
    roundRect(ctx,half-treadW,-half,treadW,S,2.5); ctx.fill();
    ctx.strokeStyle = hexA(t.light, .22);
    ctx.lineWidth = 1;
    roundRect(ctx,-half,-half,treadW,S,2.5); ctx.stroke();
    roundRect(ctx,half-treadW,-half,treadW,S,2.5); ctx.stroke();
    ctx.strokeStyle = '#46525f';
    ctx.lineWidth = 1;
    for(let i=-half+2; i<half; i+=5){
      ctx.beginPath();
      ctx.moveTo(-half+1, -half+2 + ((i + phase) % (S-4) + S) % (S-4));
      ctx.lineTo(-half+treadW-1, -half+2 + ((i + phase) % (S-4) + S) % (S-4));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(half-treadW+1, -half+2 + ((i + phase) % (S-4) + S) % (S-4));
      ctx.lineTo(half-1, -half+2 + ((i + phase) % (S-4) + S) % (S-4));
      ctx.stroke();
    }
    // 负重轮与履带边缘高光
    for(const sx of [-half+treadW*0.5, half-treadW*0.5]){
      ctx.fillStyle = '#0b1016';
      ctx.fillRect(sx-2.2, -half+3, 4.4, S-6);
      for(let i=0;i<4;i++){
        const wy = -half + 6 + i*(S-12)/3;
        ctx.fillStyle = '#39434d';
        ctx.beginPath(); ctx.arc(sx, wy, 2, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(190,220,235,.32)';
        ctx.beginPath(); ctx.arc(sx-0.5, wy-0.6, 0.7, 0, TAU); ctx.fill();
      }
    }
    ctx.fillStyle = hexA(t.light,.18);
    ctx.fillRect(-half, -half+1, 1.2, S-2);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(half-1.2, -half+1, 1.2, S-2);

    // 车体
    const bodyW = S*0.66;
    const bg = ctx.createLinearGradient(-bodyW/2,-half*0.9,bodyW/2,half*0.85);
    bg.addColorStop(0, t.team==='player'?'#c2cdd4':'#b1aaa0');
    bg.addColorStop(0.42, t.team==='player'?'#8096a3':'#897c70');
    bg.addColorStop(1, '#44525a');
    // Armor stays matte; team color is carried by markings and active shields.
    ctx.fillStyle = bg;
    roundRect(ctx,-bodyW/2,-half*0.86,bodyW,S*0.86,2.5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if(t.team === 'player'){
      ctx.strokeStyle = hexA(t.light, .4);
      ctx.lineWidth = 1;
      roundRect(ctx,-bodyW/2,-half*0.86,bodyW,S*0.86,2.5); ctx.stroke();
    }

    // 前装甲
    ctx.fillStyle = t.dark;
    roundRect(ctx,-bodyW/2+1,-half*0.86,bodyW-2,4.5,2); ctx.fill();
    ctx.fillStyle = hexA('#ffffff',0.15);
    ctx.fillRect(-bodyW/2+2,-half*0.86+0.8,bodyW-4,1);

    // 侧装甲
    if(isHeavy || isBoss){
      ctx.fillStyle = isBoss ? '#7a5a2d' : '#4c425f';
      roundRect(ctx,-bodyW/2-2.5,-half*0.45,4,half*0.85,1.5); ctx.fill();
      roundRect(ctx,bodyW/2-1.5,-half*0.45,4,half*0.85,1.5); ctx.fill();
      ctx.fillStyle = hexA('#ffffff',0.25);
      for(let i=0;i<3;i++){
        ctx.fillRect(-bodyW/2-1.4, -half*0.35 + i*6, 1.4, 1.4);
        ctx.fillRect(bodyW/2-0.2, -half*0.35 + i*6, 1.4, 1.4);
      }
    }

    // 车体细节：面板线、铆钉、发动机格栅
    ctx.strokeStyle = 'rgba(0,0,0,.28)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-bodyW/2+2.2, -half*0.2);
    ctx.lineTo(bodyW/2-2.2, -half*0.2);
    ctx.moveTo(-bodyW/2+2.2, half*0.28);
    ctx.lineTo(bodyW/2-2.2, half*0.28);
    ctx.stroke();
    ctx.fillStyle = hexA('#ffffff', .22);
    for(const [rx,ry] of [[-bodyW/2+3,-half*0.72],[bodyW/2-3,-half*0.72],[-bodyW/2+3,half*0.44],[bodyW/2-3,half*0.44]]){
      ctx.beginPath(); ctx.arc(rx,ry,0.8,0,TAU); ctx.fill();
    }
    if(t.team !== 'player' || t.playerIndex === 0){
      ctx.strokeStyle = 'rgba(0,0,0,.3)';
      ctx.lineWidth = 0.8;
      for(let i=0;i<3;i++){
        const gy = half*0.56 + i*1.8;
        ctx.beginPath(); ctx.moveTo(-bodyW*0.22,gy); ctx.lineTo(bodyW*0.22,gy); ctx.stroke();
      }
    }
    ctx.fillStyle = hexA(t.light, .5);
    ctx.fillRect(-bodyW/2+2, -half*0.5, 1, 4);
    ctx.fillRect(bodyW/2-3, -half*0.5, 1, 4);

    if(isBoss){
      ctx.strokeStyle = 'rgba(255,206,110,.7)';
      ctx.lineWidth = 1.4;
      roundRect(ctx,-bodyW/2,-half*0.86,bodyW,S*0.86,3); ctx.stroke();
      ctx.fillStyle = '#ffce6e';
      ctx.beginPath();
      ctx.moveTo(-bodyW/2, -half*0.8);
      ctx.lineTo(-bodyW/2-5, -half*0.62);
      ctx.lineTo(-bodyW/2+1, -half*0.5);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bodyW/2, -half*0.8);
      ctx.lineTo(bodyW/2+5, -half*0.62);
      ctx.lineTo(bodyW/2-1, -half*0.5);
      ctx.closePath(); ctx.fill();
    }

    // 尾部装饰
    if(t.team === 'player'){
      ctx.strokeStyle = t.light;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4, half*0.55);
      ctx.lineTo(8, half*0.9);
      ctx.stroke();
      ctx.fillStyle = t.main;
      ctx.beginPath();
      ctx.moveTo(8, half*0.9);
      ctx.lineTo(13, half*0.82);
      ctx.lineTo(9, half*1.05);
      ctx.closePath(); ctx.fill();
    }
    if(isScout){
      ctx.fillStyle = '#1a2028';
      ctx.beginPath(); ctx.arc(-4, half*0.62, 2.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(4, half*0.62, 2.2, 0, TAU); ctx.fill();
    }

    // 炮塔
    const turretR = isBoss ? 7.6 : (isHeavy ? 7 : 6.2);
    const tg = ctx.createRadialGradient(-2,-2,1,0,0,turretR+3);
    tg.addColorStop(0,'#d5dce0');
    tg.addColorStop(0.55,t.team==='player'?'#8cabb9':'#a18c7a');
    tg.addColorStop(1,'#4e606b');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-turretR*.75,-turretR);ctx.lineTo(turretR*.75,-turretR);
    ctx.lineTo(turretR,turretR*.45);ctx.lineTo(turretR*.55,turretR);
    ctx.lineTo(-turretR*.55,turretR);ctx.lineTo(-turretR,turretR*.45);ctx.closePath();ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 炮塔细节：舱盖、观察窗、铆钉、天线
    ctx.strokeStyle = hexA('#ffffff', .22);
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(0,0,turretR*0.56,0,TAU); ctx.stroke();
    ctx.fillStyle = t.dark;
    ctx.beginPath(); ctx.arc(-turretR*0.32, -turretR*0.3, turretR*0.26, 0, TAU); ctx.fill();
    ctx.fillStyle = hexA(t.light, .75);
    ctx.fillRect(-turretR*0.42, -turretR*0.48, turretR*0.2, 1.1);
    for(let i=0;i<5;i++){
      const ang = i * TAU/5 + 0.4;
      ctx.fillStyle = hexA(t.light, .5);
      ctx.beginPath();
      ctx.arc(Math.cos(ang)*turretR*0.76, Math.sin(ang)*turretR*0.76, 0.65, 0, TAU);
      ctx.fill();
    }
    if(t.team === 'player' || isBoss){
      ctx.strokeStyle = hexA(t.light, .65);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(turretR*0.55, -turretR*0.35);
      ctx.lineTo(turretR*0.78, -turretR*0.95);
      ctx.stroke();
      ctx.fillStyle = isBoss ? '#ffce6e' : t.light;
      ctx.beginPath(); ctx.arc(turretR*0.78, -turretR*0.95, 0.8, 0, TAU); ctx.fill();
    }

    if(isGunner){
      ctx.fillStyle = t.dark;
      roundRect(ctx,-5,-half*0.98,3.4,half*0.8,1.2); ctx.fill();
      roundRect(ctx,1.6,-half*0.98,3.4,half*0.8,1.2); ctx.fill();
      ctx.fillStyle = hexA(t.light,.5);
      ctx.fillRect(-4.6,-half*0.98+1,2.2,1);
      ctx.fillRect(2.1,-half*0.98+1,2.2,1);
    }else{
      const barrelW = isBoss ? 5.4 : 4.6;
      const barrelLen = isBoss ? S*0.72 : S*0.64;
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      roundRect(ctx,-barrelW/2-0.9,-barrelLen-1,barrelW+1.8,barrelLen-turretR*0.4+1,2); ctx.fill();
      ctx.fillStyle = isBoss ? '#8a3038' : t.dark;
      roundRect(ctx,-barrelW/2,-barrelLen,barrelW,barrelLen-turretR*0.4,1.5); ctx.fill();
      ctx.fillStyle = hexA(t.light,.65);
      ctx.fillRect(-barrelW/2+1,-barrelLen+1,1.4,barrelLen-turretR);
      ctx.fillStyle = t.light;
      roundRect(ctx,-barrelW/2-1.2,-barrelLen-2,barrelW+2.4,3.4,1); ctx.fill();
    }
    if(t.team === 'player' && t.ultActive){
      const cc = t.classCfg ? t.classCfg.color : t.light;
      if(t.classId === 'assault'){
        ctx.fillStyle = t.dark;
        roundRect(ctx,3.2,-S*0.66,3.4,S*0.36,1.2); ctx.fill();
        ctx.fillStyle = hexA(cc,.8);
        roundRect(ctx,2.8,-S*0.68,4.2,3,1); ctx.fill();
        ctx.strokeStyle = hexA(cc,.7);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-bodyW/2-3,-half*0.9); ctx.lineTo(-bodyW/2-7,-half*0.55); ctx.stroke();
      }else if(t.classId === 'engineer'){
        ctx.fillStyle = hexA(cc,.28);
        roundRect(ctx,-bodyW/2-3.5,-half*0.7,bodyW+7,S*0.64,3); ctx.fill();
        ctx.strokeStyle = hexA(cc,.75);
        ctx.lineWidth = 1;
        roundRect(ctx,-bodyW/2-3.5,-half*0.7,bodyW+7,S*0.64,3); ctx.stroke();
        for(let i=0;i<3;i++){
          ctx.fillStyle = hexA(cc,.7);
          ctx.fillRect(-bodyW/2+2+i*7, half*0.35, 2.2, 2.2);
        }
      }else{
        ctx.strokeStyle = hexA(cc,.75);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-bodyW/2-2,half*0.3); ctx.lineTo(-bodyW/2-6,half*0.72); ctx.lineTo(-bodyW/2-2,half*0.78);
        ctx.moveTo(bodyW/2+2,half*0.3); ctx.lineTo(bodyW/2+6,half*0.72); ctx.lineTo(bodyW/2+2,half*0.78);
        ctx.stroke();
        ctx.fillStyle = hexA(cc,.55);
        roundRect(ctx,-(isBoss?5.4:4.6)/2-4,-S*0.5,2.4,7,1); ctx.fill();
        roundRect(ctx,(isBoss?5.4:4.6)/2+1.6,-S*0.5,2.4,7,1); ctx.fill();
      }
      ctx.strokeStyle = hexA(cc,.45 + Math.sin(clock*5)*.12);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0,0,turretR+2.4,0,TAU); ctx.stroke();
    }
    if(t.team === 'enemy' && t.transformed){
      ctx.strokeStyle = hexA(t.light,.5);
      ctx.lineWidth = 1;
      roundRect(ctx,-bodyW/2-1.6,-half*0.9,bodyW+3.2,S*0.9,3); ctx.stroke();
      ctx.fillStyle = hexA(t.light,.55);
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.moveTo(-6+i*6, half*0.72);
        ctx.lineTo(-3+i*6, half*0.92);
        ctx.lineTo(0+i*6, half*0.72);
        ctx.fill();
      }
    }
    if(t.team === 'player'){
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = hexA(t.light,.9);
      ctx.fillRect(-bodyW/2+2.4, -half*0.83, 2, 2);
      ctx.fillRect(bodyW/2-4.4, -half*0.83, 2, 2);
    }

    if(isBoss){
      ctx.fillStyle = '#ffce6e';
      ctx.beginPath(); ctx.arc(0,0,2.2,0,TAU); ctx.fill();
    }

    // 阵营标记
    if(t.team === 'player'){
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3.5,-3.4);
      ctx.lineTo(0,0.6);
      ctx.lineTo(3.5,-3.4);
      ctx.stroke();
    }else{
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.arc(-3.6,3.4,1.2,0,TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(3.6,3.4,1.2,0,TAU); ctx.fill();
    }

    // 受击白闪
    if(t.flash > 0){
      ctx.globalAlpha = clamp(t.flash * 1.6, 0, 0.75);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx,-half*0.8,-half*0.9,half*1.6,S*0.9,4); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // 阵营描边：蓝青=我方玩家，绿=僚机，红=敌军
    ctx.save();
    ctx.strokeStyle = hexA(edge, .92);
    ctx.lineWidth = 1.7;
    ctx.shadowColor = hexA(edge, .7);
    ctx.shadowBlur = 5;
    roundRect(ctx, -half - 1, -half - 1, S + 2, S + 2, 3.6);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    if(t.team === 'player'){
      ctx.save();
      ctx.font = '800 7px ' + FONT_NUM;
      ctx.textAlign = 'center';
      ctx.fillStyle = t.ultActive && t.classCfg ? hexA(t.classCfg.color, .95) : hexA(t.main, .9);
      ctx.shadowColor = 'rgba(0,0,0,.8)';
      ctx.shadowBlur = 3;
      const formName = t.ultActive && t.classCfg ? t.classCfg.ult.name.replace('形态','') : '';
      ctx.fillText('P' + ((t.playerIndex || 0) + 1) + (formName ? ' · ' + formName : ''), t.x, t.y - 20);
      ctx.restore();
    }
    if(t.team === 'enemy' && t.transformed){
      ctx.save();
      ctx.font = '800 7px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillStyle = hexA(t.light, .92);
      ctx.shadowColor = 'rgba(0,0,0,.85)';
      ctx.shadowBlur = 3;
      ctx.fillText(t.formName, t.x, t.y - 29);
      ctx.restore();
    }
    if(isBoss){
      const aura = 0.16 + Math.sin(clock*3)*0.06;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(t.x,t.y,4,t.x,t.y,32);
      ag.addColorStop(0,'rgba(255,90,80,' + aura + ')');
      ag.addColorStop(1,'rgba(255,90,80,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(t.x,t.y,32,0,TAU); ctx.fill();
      ctx.restore();
    }

    // 护盾
    if(t.shield > 0) drawShieldRing(ctx,t,clock);

    // 冻结
    if(t.frozen > 0){
      ctx.save();
      ctx.translate(t.x,t.y);
      ctx.fillStyle = 'rgba(120,210,255,.22)';
      roundRect(ctx,-15,-15,30,30,4); ctx.fill();
      ctx.strokeStyle = 'rgba(190,240,255,.65)';
      ctx.lineWidth = 1;
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.moveTo(-10+i*8,-12);
        ctx.lineTo(-14+i*8,0);
        ctx.lineTo(-10+i*8,12);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 血量条
    if((isHeavy || isBoss) && t.hp < t.maxHp && t.hp > 0){
      const w = isBoss ? 34 : 22;
      const yy = t.y - 22;
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(t.x - w/2, yy, w, 3.4);
      ctx.fillStyle = t.hp / t.maxHp > 0.5 ? '#7dff9e' : (t.hp / t.maxHp > 0.25 ? '#ffc247' : '#ff5d68');
      ctx.fillRect(t.x - w/2, yy, w * (t.hp / t.maxHp), 3.4);
    }
  }

  function drawBullet(ctx,b){
    ctx.save();
    ctx.translate(b.x,b.y);
    ctx.rotate(b.dir * Math.PI/2);
    if(b.team==='player'){
      ctx.strokeStyle=b.chill?'#85dcf4':b.pierce?'#c1a0f1':'#dfbd79';
      ctx.lineWidth=b.damage>1?3:1.4;
      ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,b.pierce?30:18);ctx.stroke();
      if(b.visualFreeze){drawModule(ctx,'freeze',0,12,8,'#d3f1ff',0);}
      if(b.visualChain){ctx.strokeStyle='#94dcf0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-7,7);ctx.lineTo(-3,10);ctx.lineTo(-6,18);ctx.stroke();}
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = hexA(b.color, 0.14);
    ctx.beginPath(); ctx.ellipse(0,0,7.5,13,0,0,TAU); ctx.fill();
    ctx.fillStyle = hexA(b.color, 0.32);
    ctx.beginPath(); ctx.ellipse(0,0,4,8.5,0,0,TAU); ctx.fill();
    const tg = ctx.createLinearGradient(0,4,0,16);
    tg.addColorStop(0, hexA(b.color, .38));
    tg.addColorStop(1, hexA(b.color, 0));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-2.4,2); ctx.lineTo(2.4,2); ctx.lineTo(0.8,17); ctx.lineTo(-0.8,17);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRect(ctx,-1.7,-4.6,3.4,9.2,1.7); ctx.fill();
    ctx.fillStyle = hexA('#ffffff', .8);
    roundRect(ctx,-0.8,-4.2,1.6,3.4,0.8); ctx.fill();
    ctx.restore();
  }

  function drawPowerIcon(ctx,type,cx,cy,s,color){
    ctx.save();
    ctx.translate(cx,cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, s*0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if(type === 'star'){
      drawStar(ctx,0,0,5,s*0.52,s*0.22,-Math.PI/2);
      ctx.fill();
    }else if(type === 'shield'){
      ctx.beginPath();
      ctx.moveTo(0,-s*0.5);
      ctx.lineTo(s*0.4,-s*0.32);
      ctx.lineTo(s*0.34,s*0.12);
      ctx.quadraticCurveTo(0,s*0.5,-s*0.34,s*0.12);
      ctx.lineTo(-s*0.4,-s*0.32);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0,-s*0.2); ctx.lineTo(0,s*0.2);
      ctx.moveTo(-s*0.18,0); ctx.lineTo(s*0.18,0);
      ctx.stroke();
    }else if(type === 'grenade'){
      ctx.beginPath();
      ctx.arc(-s*0.05,s*0.12,s*0.34,0,TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s*0.16,-s*0.18);
      ctx.quadraticCurveTo(s*0.3,-s*0.5,s*0.06,-s*0.52);
      ctx.stroke();
      ctx.fillStyle = '#fff2c8';
      ctx.beginPath(); ctx.arc(s*0.34,-s*0.16,s*0.09,0,TAU); ctx.fill();
    }else if(type === 'life'){
      ctx.beginPath();
      ctx.moveTo(0,s*0.42);
      ctx.bezierCurveTo(-s*0.62,s*0.02,-s*0.42,-s*0.48,0,-s*0.18);
      ctx.bezierCurveTo(s*0.42,-s*0.48,s*0.62,s*0.02,0,s*0.42);
      ctx.fill();
    }else if(type === 'revive'){
      ctx.beginPath();
      ctx.arc(0,0,s*0.38,0.55,TAU-0.55);
      ctx.stroke();
      const a = TAU - 0.55;
      const ax = Math.cos(a)*s*0.38;
      const ay = Math.sin(a)*s*0.38;
      ctx.beginPath();
      ctx.moveTo(ax - s*0.16, ay - s*0.18);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax + s*0.2, ay - s*0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0,-s*0.2); ctx.lineTo(0,s*0.2);
      ctx.moveTo(-s*0.2,0); ctx.lineTo(s*0.2,0);
      ctx.stroke();
    }else if(type === 'freeze'){
      ctx.beginPath(); ctx.arc(0,0,s*0.38,0,TAU); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(0,-s*0.22);
      ctx.moveTo(0,0); ctx.lineTo(s*0.17,s*0.08);
      ctx.stroke();
      for(let i=0;i<4;i++){
        ctx.beginPath();
        ctx.arc(0,0,s*0.5,i*TAU/4+0.1,i*TAU/4+0.5);
        ctx.stroke();
      }
    }else if(type === 'wrench'){
      ctx.beginPath();
      ctx.moveTo(-s*0.3,s*0.34);
      ctx.lineTo(s*0.1,s*0.02);
      ctx.lineWidth = Math.max(2, s*0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s*0.22,s*0.06,s*0.26,0.6,TAU-1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s*0.34,s*0.24);
      ctx.lineTo(-s*0.16,s*0.44);
      ctx.stroke();
    }
    ctx.restore();
  }

  const MODULE_VISUALS = {
    damage:['ammo','加粗金色弹芯'],firerate:['vent','炮塔冷却灯'],multishot:['twin','实体双联炮管'],
    speed:['engine','尾部推进焰'],shield:['shield','分片护罩'],armor:['armor','侧面反应装甲'],
    pierce:['rail','贯穿长尾'],magnet:['magnet','物资牵引弧'],crit:['target','目标准星与暴击斩线'],
    drop:['radar','雷达扇形扫描'],freeze:['ice','冰蓝弹迹与结晶'],life:['chassis','备用车体重构投影'],
    repair:['core','核心装甲拼片'],coreCharge:['core','备用核心晶体'],weapon:['ammo','主炮口火力刻度'],
    drone:['drone','旋翼僚机与攻击弹迹'],thorns:['spike','抵挡时尖刺爆裂'],execute:['target','低血量处决标记'],
    recycle:['wrench','回收碎片维修光束'],slowAura:['ice','六角低温场'],berserk:['engine','危急红色引擎脉冲'],
    chain:['bolt','分叉电弧弹迹'],skillCd:['clock','旋转冷却刻度'],transformPlus:['battery','车体电容电荷'],
    supply:['wrench','核心维修工具与光束'],
    star:['ammo','弹药舱'],grenade:['bomb','引信手雷'],wrench:['wrench','机械维修工具'],
    revive:['chip','重构芯片'],buff_siphon:['siphon','回流能量'],buff_rage:['engine','引擎火焰'],
    buff_fortress:['armor','装甲片闭合'],buff_repair:['wrench','自愈工具'],buff_arc:['bolt','连锁闪电'],
    storm:['twin','多束齐射'],cryoCrit:['ice','冰晶碎裂'],reactive:['spike','装甲刺阵'],
    railgun:['rail','高能贯穿束'],phoenix:['core','核心重构护罩'],greed:['magnet','物资牵引'],
    swarm:['drone','无人机齐射'],
    blaze:['engine','灼烧冲刺尾迹'],twin:['twin','双塔展开'],abyss:['shield','潮汐冲击'],
    frost:['ice','哨戒冰晶'],ram:['spike','冲锋刺阵'],swarmSub:['drone','潜航无人机齐射'],
    tigerMissile:['ammo','肩部导弹齐射'],magnetFortress:['magnet','电击磁场'],
    abyssAirstrike:['ice','冰霜空袭'],railMissile:['rail','磁轨加速弹迹'],
    gravityStrike:['magnet','引力收束'],saturation:['bomb','覆盖轰炸'],
    skill_assault:['engine','冲刺尾焰'],skill_engineer:['twin','哨戒塔展开'],skill_amphibious:['shield','相位潮汐'],
    ult_assault:['chassis','猛虎机甲展开'],ult_engineer:['armor','堡垒机甲展开'],ult_amphibious:['chassis','深渊机甲展开'],
    tac_missile:['ammo','追踪导弹'],tac_magnet:['magnet','磁场牵引'],tac_air:['bomb','空袭标记'],
    enemy_grunt:['spike','臂刃展开'],enemy_scout:['engine','机翼展开'],enemy_gunner:['twin','肩炮展开'],
    enemy_heavy:['armor','盾臂展开'],enemy_boss:['chassis','巨像展开']
  };
  // Physical silhouettes shared by loot, installation animations and the compact loadout ribbon.
  function drawModule(ctx,id,x,y,size,color,time=0){
    const kind=(MODULE_VISUALS[id]||[id])[0];
    ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
    ctx.strokeStyle=color;ctx.fillStyle='#d9e3ea';ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.lineCap='round';
    const line=(pts,fill)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));if(fill)ctx.closePath();if(fill)ctx.fill();ctx.stroke();};
    const box=(a,b,w,h)=>{roundRect(ctx,a,b,w,h,2);ctx.fill();ctx.stroke();};
    if(['ammo','rail','twin'].includes(kind)){
      for(const a of kind==='twin'?[-5,5]:[0]){
        ctx.fillStyle='#a78a51';box(a-3,-5,6,15);ctx.fillStyle='#f6d788';
        line([[a-3,-5],[a,-12],[a+3,-5]],true);
        ctx.fillStyle='#ece4c6';ctx.fillRect(a-1,-3,2,9);
      }
      if(kind==='rail'){line([[-7,10],[-7,-8]]);line([[7,10],[7,-8]]);}
    }else if(['armor','shield','core'].includes(kind)){
      ctx.fillStyle=kind==='core'?'#c6d6df':'#8d9ca9';
      line([[-10,-8],[0,-12],[10,-8],[8,5],[0,12],[-8,5]],true);
      ctx.fillStyle=color;line([[0,-8],[5,-4],[4,4],[0,8],[-4,4],[-5,-4]],true);
      if(kind==='core'){ctx.strokeStyle='#fff';line([[0,-6],[0,6]]);line([[-4,0],[4,0]]);}
    }else if(kind==='engine'||kind==='vent'||kind==='battery'){
      box(-8,-9,16,17);ctx.fillStyle='#334652';ctx.fillRect(-5,-6,10,11);
      ctx.strokeStyle=color;for(let i=0;i<3;i++)line([[-4,-4+i*3],[4,-4+i*3]]);
      if(kind==='engine'){ctx.fillStyle=color;line([[-5,9],[0,16+Math.sin(time*16)*3],[5,9]],true);}
      if(kind==='battery'){ctx.fillStyle=color;ctx.fillRect(-3,-13,6,3);}
    }else if(kind==='magnet'){
      ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI);ctx.stroke();
      line([[-8,0],[-8,-9]]);line([[8,0],[8,-9]]);
      ctx.strokeStyle='#e4eff5';ctx.lineWidth=3;line([[-8,-6],[-8,-9]]);line([[8,-6],[8,-9]]);
    }else if(kind==='target'||kind==='radar'||kind==='clock'){
      ctx.fillStyle='#314853';ctx.beginPath();ctx.arc(0,0,10,0,TAU);ctx.fill();ctx.stroke();
      if(kind==='radar'){ctx.rotate(time);ctx.fillStyle=hexA(color,.5);line([[0,0],[0,-9],[8,-4]],true);}
      else if(kind==='clock'){line([[0,-7],[0,0],[5,3]]);ctx.fillStyle=color;box(-3,-14,6,3);}
      else for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line([[0,-14],[0,-6]]);}
    }else if(kind==='ice'||kind==='spike'){
      for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);line([[0,0],[0,-12]]);line([[-4,-8],[0,-4],[4,-8]]);}
    }else if(kind==='bolt'){
      ctx.fillStyle=color;line([[2,-13],[-8,2],[-1,2],[-3,13],[9,-3],[2,-3]],true);
    }else if(kind==='siphon'){
      ctx.fillStyle=color;line([[0,-13],[-8,0],[-6,8],[0,11],[6,8],[8,0]],true);
      ctx.strokeStyle='#fff';line([[-3,1],[-3,5],[0,7]]);
    }else if(kind==='wrench'){
      ctx.rotate(-.6+Math.sin(time*3)*.12);ctx.lineWidth=6;line([[0,10],[0,-4]]);
      ctx.lineWidth=3;line([[-6,-11],[-6,-5],[0,-2],[6,-5],[6,-11]]);
      ctx.fillStyle='#314853';ctx.beginPath();ctx.arc(0,9,2,0,TAU);ctx.fill();
    }else if(kind==='bomb'){
      ctx.fillStyle='#596f5a';box(-7,-7,14,17);ctx.fillStyle='#bfc7b9';box(-3,-12,6,5);
      line([[3,-12],[9,-10],[9,-3]]);ctx.fillStyle=color;ctx.fillRect(-5,-1,10,3);
    }else if(kind==='chassis'||kind==='drone'){
      if(kind==='chassis'){ctx.fillStyle='#34434e';box(-12,-10,5,21);box(7,-10,5,21);}
      else for(const a of [-1,1])for(const b of [-1,1]){
        line([[0,0],[a*10,b*8]]);ctx.save();ctx.translate(a*10,b*8);ctx.rotate(time*10);
        ctx.lineWidth=2;line([[-5,0],[5,0]]);ctx.restore();
      }
      ctx.fillStyle='#b8c8d2';box(-6,-8,12,17);ctx.fillStyle=color;box(-3,-4,6,7);line([[0,-3],[0,-15]]);
    }else{
      box(-8,-8,16,16);for(let i=-6;i<=6;i+=4){line([[i,-12],[i,-8]]);line([[i,8],[i,12]]);}
      ctx.fillStyle=color;ctx.fillRect(-4,-4,8,8);
    }
    ctx.restore();
  }

  function drawPowerup(ctx,p,clock){
    const def=POWERUPS[p.type],bob=Math.sin(clock*3+p.phase)*3;
    ctx.save();ctx.globalAlpha=p.life<4?(Math.sin(clock*16)>-.2?1:.3):1;
    ctx.fillStyle='rgba(15,25,32,.3)';ctx.beginPath();ctx.ellipse(p.x,p.y+15,12-bob*.4,4,0,0,TAU);ctx.fill();
    ctx.translate(p.x,p.y+bob);ctx.rotate(Math.sin(clock*1.5+p.phase)*.12);
    ctx.fillStyle='#243541';roundRect(ctx,-15,-15,30,32,5);ctx.fill();
    ctx.fillStyle='#e2e9ec';roundRect(ctx,-15,-17,30,29,5);ctx.fill();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.stroke();
    for(const a of [-11,11]){ctx.fillStyle=def.color;ctx.fillRect(a-1,-11,2,5);ctx.fillRect(a-1,5,2,3);}
    drawModule(ctx,p.type==='freeze'?'clock':p.type,0,-2,20,def.color,clock);
    ctx.restore();
  }
