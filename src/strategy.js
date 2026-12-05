// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const UPGRADE_ROUTES=[
  {name:'火力路线',ids:['damage','firerate','multishot','pierce','crit','weapon','execute','berserk']},
  {name:'控制路线',ids:['freeze','slowAura','chain','drone','skillCd','transformPlus','speed']},
  {name:'生存路线',ids:['shield','armor','thorns','magnet','drop','life','repair','coreCharge','recycle','supply']}
];
Object.assign(Game.prototype,{
  freshReport(){ return {damageTaken:0,coreHits:0,salvageEarned:0,towerRepairs:0,towerBoosts:0}; },
  upgradeRoute(id){ return UPGRADE_ROUTES.find(r=>r.ids.includes(id))||UPGRADE_ROUTES[2]; },
  upgradeSynergies(upgrade){
    const candidate=Object.create(this);
    candidate.upgradeLevels={...this.upgradeLevels,[upgrade.id]:(this.upgradeLevels[upgrade.id]||0)+1};
    return COMBOS.filter(c=>!c.check(this)&&c.check(candidate));
  },
  towerActionTarget(action){
    let best=null,bestDistance=112;
    for(const t of this.defenseTowers){
      if(t.team!=='player')continue;
      if(action==='repair'&&t.hp>=t.maxHp)continue;
      if(action==='boost'&&(t.hp<=0||t.overdrive>0))continue;
      for(const p of this.players){
        if(!p?.alive||p.spawnTimer>0)continue;
        const distance=dist(p.x,p.y,t.x,t.y);
        if(distance<bestDistance){best=t;bestDistance=distance;}
      }
    }
    return best;
  },
  towerAction(action){
    if(this.state!=='playing'||!['repair','boost'].includes(action))return false;
    const cost=action==='repair'?3:5,t=this.towerActionTarget(action);
    if(!t||this.salvage<cost)return false;
    this.salvage-=cost;
    this.battleReport=this.battleReport||this.freshReport();
    if(action==='repair'){
      t.hp=Math.min(t.maxHp,t.hp+Math.ceil(t.maxHp*.5));
      t.respawnTimer=0;
      this.battleReport.towerRepairs++;
    }else{
      t.overdrive=10;
      this.battleReport.towerBoosts++;
    }
    this.spark(t.x,t.y,'#83cced',16,90);
    this.addText(t.x,t.y-26,action==='repair'?'维修防御塔':'防御塔超载','#177cce',10);
    this.saveGame(true);
    return true;
  },
  drawEnemyWarnings(ctx){
    for(const e of this.enemies){
      if(!e.alive||!e.skillPending)continue;
      ctx.save();ctx.translate(e.x,e.y);
      ctx.strokeStyle='#cf6341';ctx.fillStyle='#ed915324';ctx.lineWidth=1.5;
      if(['heavy','boss'].includes(e.type)){
        ctx.beginPath();ctx.arc(0,0,e.type==='boss'?70:46,0,TAU);ctx.fill();ctx.stroke();
      }else{
        ctx.rotate(e.skillDir*Math.PI/2);
        ctx.beginPath();ctx.moveTo(-12,-14);ctx.lineTo(-24,-165);ctx.lineTo(24,-165);ctx.lineTo(12,-14);ctx.closePath();ctx.fill();
        ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(0,-165);ctx.stroke();ctx.setLineDash([]);
      }
      ctx.restore();
      ctx.save();ctx.fillStyle='#fff4dd';ctx.strokeStyle='#ac5037';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(e.x,e.y-40);ctx.lineTo(e.x+7,e.y-28);ctx.lineTo(e.x-7,e.y-28);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#ac5037';ctx.font='bold 9px '+FONT_NUM;ctx.textAlign='center';ctx.fillText('!',e.x,e.y-30);ctx.restore();
    }
  },
  drawTowerActions(ctx){
    const x=HUD.x,y=HUD.y;
    ctx.save();ctx.textAlign='left';ctx.font='500 9px '+FONT_UI;ctx.fillStyle='#9fb09f';
    ctx.fillText(tr('回收零件')+' '+(this.salvage||0)+'/12 · '+tr('靠近友方塔'),x+26,y+546,HUD.w-52);
    for(const [i,action,label,key,cost] of [[0,'repair','维修防御塔','T',3],[1,'boost','防御塔超载','Y',5]]){
      const enabled=this.salvage>=cost&&!!this.towerActionTarget(action);
      ctx.fillStyle=enabled?'#3b4d38':'#22312b';roundRect(ctx,x+26+i*108,y+556,102,26,3);ctx.fill();
      ctx.fillStyle=enabled?'#e7d4a1':'#9dad9b';ctx.font='500 8px '+FONT_UI;
      ctx.fillText(key+' '+tr(label)+' · '+cost,x+32+i*108,y+573,90);
    }
    ctx.restore();
  }
});
