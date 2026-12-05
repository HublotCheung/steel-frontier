// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const COMMAND_SUPPORTS={
  strike:{name:'轨道打击',desc:'标记最近敌军，延时轰击并摧毁掩体',icon:'⌖',color:'#f0bb73'},
  repair:{name:'战地维护',desc:'修复装甲与友方塔，提供短时护盾',icon:'+',color:'#86dac5'},
  emp:{name:'电磁压制',desc:'冻结全场敌军，打断技能蓄力',icon:'ϟ',color:'#9ec9ed'}
};
const COMMAND_COST=60;
Object.assign(Game.prototype,{
  initFrontline(){
    this.relays=RELAY_CELLS.map(([x,y],i)=>({
      id:i?'B':'A',x:FIELD.x+(x+.5)*TILE,y:FIELD.y+(y+.5)*TILE,
      progress:0,owner:null,contested:false,income:0
    }));
    this.commandEnergy=clamp(this.commandEnergy||0,0,100);
    this.commandPending=null;
  },
  restoreFrontline(data){
    this.sectorId=SECTORS.some(s=>s.id===data?.sectorId)?data.sectorId:'legacy';
    this.commandId=COMMAND_SUPPORTS[data?.commandId]?data.commandId:'strike';
    this.commandEnergy=clamp(Number.isFinite(data?.energy)?data.energy:35,0,100);
    this.commandPending=null;this.relays=[];
    if(this.gameMode!=='campaign')return;
    // Older runs retain their original map. Find reachable, nonblocking relay sites.
    const flow=this.flowTo(PLAYER_SPAWNS[0].x,PLAYER_SPAWNS[0].y);
    for(let i=0;i<2;i++){
      const saved=Array.isArray(data?.relays)?data.relays[i]:null;
      const [col,row]=RELAY_CELLS[i];
      let spot=null,score=Infinity;
      for(let y=7;y<=18;y++)for(let x=2;x<=21;x++){
        if(![EMPTY,TREE].includes(this.map[y][x])||!Number.isFinite(flow?.[y]?.[x]))continue;
        const px=FIELD.x+(x+.5)*TILE,py=FIELD.y+(y+.5)*TILE;
        if(this.relays.some(r=>dist(r.x,r.y,px,py)<90))continue;
        const d=Math.hypot(x-col,y-row);
        if(d<score){score=d;spot={x:px,y:py};}
      }
      if(!spot)continue;
      const validSaved=saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&
        saved.x>=FIELD.x&&saved.x<=FIELD.x+FIELD.w&&saved.y>=FIELD.y&&saved.y<=FIELD.y+FIELD.h;
      this.relays.push({id:i?'B':'A',...(validSaved?{x:saved.x,y:saved.y}:spot),
        progress:clamp(Number.isFinite(saved?.progress)?saved.progress:0,-1,1),
        owner:['player','enemy'].includes(saved?.owner)?saved.owner:null,contested:false,
        income:clamp(Number.isFinite(saved?.income)?saved.income:0,0,8)});
    }
    const p=data?.pending;
    if(p&&COMMAND_SUPPORTS[p.id]&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.time)){
      this.commandPending={id:p.id,x:clamp(p.x,FIELD.x,FIELD.x+FIELD.w),
        y:clamp(p.y,FIELD.y,FIELD.y+FIELD.h),time:clamp(p.time,.01,1.1)};
    }
  },
  relayObjective(e){
    if(this.gameMode!=='campaign'||e.boss||e.lane===1||!this.relays?.length)return null;
    const r=this.relays[e.lane===2?1:0];
    return r&&r.owner!=='enemy'?r:null;
  },
  updateFrontline(dt){
    if(this.gameMode!=='campaign')return;
    this.commandEnergy=Math.min(100,(this.commandEnergy||0)+dt*.65);
    for(const r of this.relays||[]){
      const present=units=>units.some(u=>u?.alive&&u.spawnTimer<=0&&dist(u.x,u.y,r.x,r.y)<=49);
      const friendly=present(this.players),hostile=present(this.enemies);
      r.contested=friendly&&hostile;
      const before=r.owner;
      if(!r.contested&&(friendly||hostile)){
        r.progress=clamp(r.progress+(friendly?1:-1)*dt/4,-1,1);
        if(r.owner==='player'&&r.progress<=0)r.owner=null;
        if(r.owner==='enemy'&&r.progress>=0)r.owner=null;
        if(r.progress>=1)r.owner='player';
        if(r.progress<=-1)r.owner='enemy';
      }
      if(before!==r.owner){
        r.income=0;
        if(r.owner){
          const color=r.owner==='player'?'#86dac5':'#f18c77';
          this.spark(r.x,r.y,color,12,65);
          this.addText(r.x,r.y-40,r.id+' · '+tr(r.owner==='player'?'中继已占领':'中继已失守'),color,11);
          if(r.owner==='player'){
            this.commandEnergy=Math.min(100,this.commandEnergy+10);
            this.battleReport.relayCaptures=(this.battleReport.relayCaptures||0)+1;
          }
        }
      }
      if(r.owner==='player'&&!r.contested){
        this.commandEnergy=Math.min(100,this.commandEnergy+dt*1.8);
        r.income+=dt;
        if(r.income>=8){r.income-=8;this.salvage=Math.min(12,this.salvage+1);}
      }
    }
    if(this.commandPending){
      this.commandPending.time-=dt;
      if(this.commandPending.time<=0){const p=this.commandPending;this.commandPending=null;this.resolveCommand(p);}
    }
  },
  commandTarget(){
    const p=this.players.find(p=>p?.alive&&p.spawnTimer<=0);
    if(!p)return null;
    if(this.commandId!=='strike')return {x:p.x,y:p.y};
    let target=null,distance=Infinity;
    for(const e of this.enemies){
      if(!e.alive||e.spawnTimer>0)continue;
      const d=dist(p.x,p.y,e.x,e.y);
      if(d<distance){target=e;distance=d;}
    }
    return target?{x:target.x,y:target.y}:null;
  },
  useCommand(){
    if(this.state!=='playing'||this.gameMode!=='campaign'||this.commandPending||this.commandEnergy<COMMAND_COST)return false;
    const target=this.commandTarget();
    if(!target)return false;
    this.commandEnergy-=COMMAND_COST;
    this.commandPending={id:this.commandId,...target,time:1.1};
    this.battleReport.commandsUsed=(this.battleReport.commandsUsed||0)+1;
    Sound.banner();this.saveGame(true);
    return true;
  },
  resolveCommand(p){
    if(p.id==='strike'){
      for(const e of this.enemies)if(e.alive&&dist(e.x,e.y,p.x,p.y)<=88)this.damageEnemy(e,e.boss?7:5);
      for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
        if(this.map[y][x]!==BRICK||BASE_RING_SET.has(x+','+y)||ENEMY_RING_SET.has(x+','+y))continue;
        if(dist(FIELD.x+(x+.5)*TILE,FIELD.y+(y+.5)*TILE,p.x,p.y)<=70){
          this.map[y][x]=EMPTY;this.mask[y][x]=0;this.brickHp[y][x]=0;
        }
      }
      this.mapVersion++;this.flowDirty=true;
      this.explode(p.x,p.y,1.8,'#f0bb73');
    }else if(p.id==='repair'){
      for(const u of this.players)if(u?.alive){u.hp=Math.min(u.maxHp,u.hp+2);u.shield=Math.max(u.shield,4);}
      for(const t of this.defenseTowers)if(t.team==='player'){
        t.hp=Math.min(t.maxHp,t.hp+Math.ceil(t.maxHp*.4));t.respawnTimer=0;
      }
      this.spark(p.x,p.y,'#86dac5',24,110);
    }else{
      for(const e of this.enemies)if(e.alive){e.frozen=Math.max(e.frozen||0,4);e.skillPending=false;e.skillWindup=0;e.skillCd=Math.max(e.skillCd,2);}
      this.spark(p.x,p.y,'#9ec9ed',24,130);
    }
    this.addText(p.x,p.y-36,COMMAND_SUPPORTS[p.id].name,COMMAND_SUPPORTS[p.id].color,13);
  }
});
