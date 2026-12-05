// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
Object.assign(Game.prototype,{
  drawTacticalGround(c){
    c.save();
    // Roads are visible only on walkable tiles, so markings never imply a false route.
    for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
      if(this.map[row][col]!==EMPTY)continue;
      const vertical=[1,2,11,12,21,22].includes(col),horizontal=[6,7,11,12,17,18,20,21].includes(row);
      if(!vertical&&!horizontal)continue;
      const x=FIELD.x+col*TILE,y=FIELD.y+row*TILE;
      c.fillStyle='#13272638';c.fillRect(x,y,TILE,TILE);
      c.fillStyle='#e9e1b358';
      if(vertical&&col%2===1&&row%2===0)c.fillRect(x+TILE-1,y+6,2,12);
      if(horizontal&&[6,11,17,20].includes(row)&&col%2===0)c.fillRect(x+6,y+TILE-1,12,2);
    }
    for(const r of this.gameMode==='campaign'?this.relays||[]:[]){
      c.fillStyle='#102226';c.fillRect(r.x-16,r.y-17,32,34);
      c.strokeStyle='#d6c9a4';c.lineWidth=2;c.strokeRect(r.x-13,r.y-14,26,28);
      c.fillStyle='#e8dfbe';c.font='bold 18px '+FONT_NUM;c.textAlign='center';c.fillText(r.id,r.x,r.y+6);
    }
    c.restore();
  },
  drawFrontlineOverlay(c){
    c.save();
    for(const r of this.gameMode==='campaign'?this.relays||[]:[]){
      const color=r.contested?'#f2c679':r.owner==='player'?'#89e3c2':r.owner==='enemy'?'#ff9277':'#e8dfbe';
      c.fillStyle='#0d202333';c.beginPath();c.arc(r.x,r.y,49,0,TAU);c.fill();
      c.strokeStyle='#0d2023bb';c.lineWidth=4;c.beginPath();c.arc(r.x,r.y,49,0,TAU);c.stroke();
      c.strokeStyle=color;c.lineWidth=1.5;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
      c.lineWidth=4;c.beginPath();c.arc(r.x,r.y,43,-Math.PI/2,-Math.PI/2+Math.abs(r.progress)*TAU);c.stroke();
      // The pad is below units; this rim and label remain above foliage and cover.
      c.textAlign='center';
      c.font='7px '+FONT_UI;c.fillStyle='#0d1c20';c.fillRect(r.x-39,r.y+51,78,14);
      c.fillStyle=color;c.fillText(r.contested?'交战中':r.owner==='player'?'我方控制':r.owner==='enemy'?'敌方控制':'中立中继',r.x,r.y+61,72);
    }
    const p=this.commandPending;
    if(p){
      const color=COMMAND_SUPPORTS[p.id].color,rad=p.id==='strike'?88:60;
      c.fillStyle=hexA(color,.12+.08*Math.sin(this.clock*20));c.strokeStyle=color;c.lineWidth=2;
      c.beginPath();c.arc(p.x,p.y,rad,0,TAU);c.fill();c.stroke();
      c.beginPath();c.arc(p.x,p.y,rad*(1-p.time/1.1),0,TAU);c.stroke();
      c.beginPath();c.moveTo(p.x-rad-8,p.y);c.lineTo(p.x+rad+8,p.y);c.moveTo(p.x,p.y-rad-8);c.lineTo(p.x,p.y+rad+8);c.stroke();
      c.fillStyle='#142020';c.fillRect(p.x-46,p.y-rad-24,92,18);c.fillStyle=color;c.font='10px '+FONT_UI;c.textAlign='center';
      c.fillText(tr('支援抵达')+' '+p.time.toFixed(1),p.x,p.y-rad-11,86);
    }
    c.restore();
  },
  drawRadar(c,x,y,size){
    c.save();c.fillStyle='#0b1518';c.fillRect(x,y,size,size);
    const scale=size/FIELD.w;
    c.fillStyle='#304a46';
    for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
      const t=this.map[row][col];if(t!==BRICK&&t!==STEEL&&t!==WATER)continue;
      c.fillRect(x+col*TILE*scale,y+row*TILE*scale,TILE*scale-1,TILE*scale-1);
    }
    for(const [units,color] of [[this.enemies,'#e88670'],[this.allies||[],'#87b3bf'],[this.players,'#b9f4ce']]){
      c.fillStyle=color;
      for(const u of units)if(u?.alive&&u.spawnTimer<=0)c.fillRect(x+(u.x-FIELD.x)*scale-2,y+(u.y-FIELD.y)*scale-2,4,4);
    }
    c.textAlign='center';c.font='bold 9px '+FONT_NUM;
    for(const r of this.gameMode==='campaign'?this.relays||[]:[]){
      c.fillStyle=r.owner==='player'?'#b9f4ce':r.owner==='enemy'?'#ff987d':'#f0d5a2';
      c.fillText(r.id,x+(r.x-FIELD.x)*scale,y+(r.y-FIELD.y)*scale+3);
    }
    c.strokeStyle='#42554c';c.strokeRect(x+.5,y+.5,size-1,size-1);c.restore();
  },
  drawHUD(){
    const c=this.ctx,x=HUD.x,y=HUD.y,w=HUD.w,match=this.isMatchMode(),m=this.match||{},cfg=this.modeCfg;
    c.save();c.fillStyle='#172122';c.fillRect(x,y,w,HUD.h);c.strokeStyle='#35453e';c.strokeRect(x+.5,y+.5,w-1,HUD.h-1);
    const text=(s,dy,size=10,color='#d9e1d5',dx=18,max=w-36,align='left')=>{
      c.font='500 '+size+'px '+FONT_UI;c.fillStyle=color;c.textAlign=align;c.fillText(s,x+dx,y+dy,max);
    };
    const line=dy=>{c.fillStyle='#34433b';c.fillRect(x+18,y+dy,w-36,1);};
    const bar=(dx,dy,width,a,b,color)=>{c.fillStyle='#31413b';c.fillRect(x+dx,y+dy,width,4);c.fillStyle=color;c.fillRect(x+dx,y+dy,width*clamp(a/Math.max(1,b),0,1),4);};
    text('SF / COMMAND',24,8,'#bbab83');text('● LIVE',24,8,'#a8d0b2',w-18,60,'right');
    text(cfg.name,54,23);text((this.theme||THEMES[0]).name+(this.themeChoice==='auto'?' · '+Math.ceil(this.themeRemaining??45)+'s':''),74,9,'#95a99c');
    const time=Math.ceil(Math.max(0,m.timeLeft||0));
    const score=match?(this.gameMode==='football'?(m.goals||[0,0]).join(' : '):this.gameMode==='zone'?Math.floor(this.zone.holdP)+' : '+Math.floor(this.zone.holdE):(m.playerScore||0)+' : '+(m.enemyScore||0)):fmt(this.score);
    text(score,116,30,'#eee4cb',18,160);
    text(match?String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0'):'W'+String(this.wave).padStart(2,'0'),112,16,'#e8bc7d',w-18,72,'right');
    line(134);this.drawRadar(c,x+18,y+151,108);
    if(match){
      text('战术目标',163,9,'#a6b8aa',140,105);text(cfg.desc,184,9,'#d8dfce',140,105);
      const value=this.gameMode==='zone'?this.zone.holdP:this.gameMode==='football'?(m.goals||[0])[0]:(m.playerScore||0);
      const target=cfg.hold||cfg.goals||cfg.killTarget;
      text(Math.floor(value)+' / '+target,211,16,'#a9d5b7',140,106);bar(140,225,106,value,target,'#98cdb0');
      text('击毁 '+this.kills,251,9,'#97ac9d',140,106);
    }else{
      text('我方核心',162,9,'#9ed4b9',140,106);text(this.baseHp+'/'+this.baseMax,182,16,'#d9e1d5',140,106);bar(140,190,106,this.baseHp,this.baseMax,'#8bd7b7');
      text('敌方核心',216,9,'#e69c89',140,106);text(this.enemyBaseHp+'/'+this.enemyBaseMax,236,16,'#d9e1d5',140,106);bar(140,244,106,this.enemyBaseHp,this.enemyBaseMax,'#e3927c');
    }
    text(match?'我方  /  敌方':tr(SECTORS.find(s=>s.id===this.sectorId)?.name||'前线战区'),278,9,'#c0ad86');
    if(!match)(this.relays||[]).forEach((r,i)=>{
      const label=r.contested?'交战中':r.owner==='player'?'我方控制':r.owner==='enemy'?'敌方控制':'中立中继';
      text(r.id+' / '+tr(label),299,9,r.owner==='enemy'?'#eea38b':r.owner==='player'?'#a1d6b6':'#cebf9f',18+i*116,108);
    });
    line(309);
    this.players.forEach((p,i)=>{
      if(!p)return;const row=329+i*73,cf=p.classCfg;
      text('P'+(i+1)+' / '+tr(cf.name),row,10,'#d6decd',18,153);text((p.alive?p.hp:0)+'/'+p.maxHp+' HP',row,10,'#9bd2b2',w-18,66,'right');
      [[i?'/':'Q',cf.skill,p.skillCd,false],[i?'.':'R',cf.ult,p.ultActive?p.ultTime:p.ultCd,p.ultActive],[i?',':'E',cf.tactical,p.tacActive?p.tacTime:p.tacCd,p.tacActive]].forEach(([key,sk,cd,active],n)=>{
        const dx=18+n*77;
        this.drawAbilityIcon(c,x+dx,y+row+8,27,key,sk.icon,cf.color,cd,sk.cd,active,p.alive,0);
        text(sk.name,row+49,7,'#a4b7a7',dx,73);
      });
    });
    if(this.players.length===1){
      text('战斗增强',421,9,'#bca880');
      const p=this.players[0],active=Object.entries(BUFFS).filter(([id])=>buffLevel(p,id));
      if(!active.length)text('击毁敌军，拾取增强',443,10,'#95ac9a');
      active.forEach(([id,b],i)=>text(tr(b.name)+' '+buffLevel(p,id),442+Math.floor(i/3)*16,8,'#bdd0b8',18+i%3*77,74));
    }
    if(!match){
      const ready=this.commandEnergy>=COMMAND_COST&&!this.commandPending,s=COMMAND_SUPPORTS[this.commandId]||COMMAND_SUPPORTS.strike;
      c.fillStyle=ready?'#344333':'#101b1d';c.fillRect(x+16,y+480,w-32,46);
      c.strokeStyle=ready?'#cdb578':'#47564a';c.strokeRect(x+16.5,y+480.5,w-33,45);
      text('C / '+tr(s.name),498,11,ready?'#f1d5a1':'#b9c8b9',26,159);
      text(Math.floor(this.commandEnergy||0)+'/60',498,10,'#d5c093',w-26,64,'right');
      const status=this.commandPending?'支援抵达':ready?(this.commandId==='strike'&&!this.commandTarget()?'等待敌军':'支援就绪'):'占领中继以加速充能';
      text(status,516,8,'#a7bdab',26,w-52);
    }else text('3V3 / SQUAD',509,13,'#bca880');
    this.drawTowerActions(c);
    text(match?'复苏 2.2s':tr('装甲储备')+' '+this.lives+' · '+tr('重建')+' ×'+this.coreCharges,602,9,'#94aa9c');
    this.drawHudButtons(c);text('© 2026 HUBLOT CHEUNG',HUD.h-4,5,'#84998b',w/2,w-36,'center');c.restore();
  }
});
