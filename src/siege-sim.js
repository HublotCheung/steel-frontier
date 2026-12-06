// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
// Ironclash: deterministic, DOM-free authoritative simulation.
(function(root){
  'use strict';
  const W=960,H=576,STEP=1/60;
  const CARDS=[
    ['bore','钨芯弹','Tungsten shells','伤害 +25%','Damage +25%','fire'],
    ['loader','自动装填','Auto loader','射击间隔 −18%','Fire interval −18%','fire'],
    ['leech','战地回收','Combat recovery','命中回复伤害的 12%','Heal 12% of damage dealt','fire'],
    ['blast','破片弹头','Shrapnel','炮弹爆炸半径 +28','Shell blast radius +28','fire'],
    ['plate','复合装甲','Composite armor','最大耐久 +45，立即修复','Max HP +45 and repair','guard'],
    ['regen','自修纳米机','Field repair','每秒回复 2 点耐久','Regenerate 2 HP per second','guard'],
    ['engine','增压引擎','Turbo engine','移动速度 +18%','Movement speed +18%','guard'],
    ['dash','冷却回路','Cooling loop','冲刺冷却 −30%','Dash cooldown −30%','guard'],
    ['turret','火控网络','Fire control','全队攻击塔伤害 +20%','Team attack towers +20% damage','engineer'],
    ['discount','模块装配','Modular assembly','你的建造升级成本 −20%','Your build / upgrade cost −20%','engineer'],
    ['income','补给合同','Supply contract','立即获得 90 队伍零件','Gain 90 team parts now','engineer'],
    ['medic','维修阵列','Repair array','全队维修塔效率 +35%','Team repair towers +35% healing','engineer']
  ];
  const TOWERS=[
    {id:'gun',zh:'机枪塔',en:'Gun tower',cost:65,hp:180,range:224,damage:10,cd:.28},
    {id:'mortar',zh:'迫击炮',en:'Mortar',cost:95,hp:145,range:310,damage:34,cd:2.1},
    {id:'repair',zh:'维修塔',en:'Repair tower',cost:75,hp:160,range:150,damage:0,cd:1}
  ];
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  class SiegeSim{
    constructor({seed=1,theme='foundry',humans=[0]}={}){
      this.seed=seed>>>0||1;this.rng=this.seed;this.nextId=10;this.inputs={};
      this.s={version:4,seed:this.seed,theme,tick:0,time:0,round:1,phase:'build',remaining:18,winner:null,
        cores:[{id:'c0',team:0,x:64,y:288,hp:1600,maxHp:1600,r:27},{id:'c1',team:1,x:896,y:288,hp:1600,maxHp:1600,r:27}],
        parts:[180,180],tanks:[],towers:[],bullets:[],raiders:[],effects:[],kills:[0,0],damage:[0,0],
        pads:[],covers:[],waveClock:0,notice:''};
      for(let t=0;t<2;t++)for(let col=0;col<2;col++)for(let lane=0;lane<3;lane++)
        this.s.pads.push({id:this.s.pads.length,team:t,x:t?768-col*96:192+col*96,y:88+lane*160});
      for(const x of [352,544])for(const y of [192,352])this.s.covers.push({x,y,w:64,h:32});
      for(const x of [112,784])for(const y of [192,352])this.s.covers.push({x,y,w:64,h:32});
      for(let i=0;i<4;i++)this.s.tanks.push({id:i,team:i%2,human:humans.includes(i),x:i%2?816:144,y:i<2?288:448,
        dir:i%2?Math.PI:0,r:14,hp:140,maxHp:140,dead:0,cd:0,dashCd:0,dashTime:0,inv:1,
        mods:{},choices:[],chosen:true,buildType:0,actionCd:0,flash:0,kills:0});
    }
    random(){let x=this.rng;x^=x<<13;x^=x>>>17;x^=x<<5;this.rng=x>>>0;return this.rng/4294967296;}
    setInput(id,input){
      if(!Number.isInteger(id)||!this.s.tanks[id]||!input||typeof input!=='object')return false;
      this.inputs[id]={x:Number.isFinite(input.x)?clamp(input.x,-1,1):0,y:Number.isFinite(input.y)?clamp(input.y,-1,1):0,fire:input.fire===true};
      return true;
    }
    mod(p,k){return p.mods[k]||0;}
    teamMod(team,k){return this.s.tanks.filter(p=>p.team===team).reduce((n,p)=>n+this.mod(p,k),0);}
    effect(x,y,type='hit',team=-1){this.s.effects.push({id:this.nextId++,x,y,type,team,ttl:type==='boom'?.55:.2});}
    blocked(x,y,r=14){
      if(x<r+16||x>W-r-16||y<r+16||y>H-r-16)return true;
      return this.s.covers.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
    }
    move(p,x,y,dt,speed){
      const n=Math.hypot(x,y);if(n<.01)return;
      x/=Math.max(1,n);y/=Math.max(1,n);p.dir=Math.atan2(y,x);
      const d=speed*dt;
      const clear=(x,y)=>!this.blocked(x,y,p.r)&&![...this.s.tanks,...this.s.towers].some(o=>{
        if(o===p||o.hp<=0||o.inv>0)return false;
        const radius=p.r+(o.r||16),before=dist(p,o),after=Math.hypot(x-o.x,y-o.y);
        // A tank standing on a just-built pad can drive out, but cannot drive into a tower.
        return after<radius&&after<before-.001;
      });
      if(clear(p.x+x*d,p.y))p.x+=x*d;
      if(clear(p.x,p.y+y*d))p.y+=y*d;
    }
    line(a,b){
      const n=Math.ceil(dist(a,b)/10);
      for(let i=1;i<n;i++)if(this.blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,2))return false;
      return true;
    }
    targets(team){return [...this.s.tanks.filter(p=>p.hp>0&&p.team!==team),...this.s.towers.filter(p=>p.hp>0&&p.team!==team),
      ...this.s.raiders.filter(p=>p.hp>0),...this.s.cores.filter(p=>p.team!==team&&p.hp>0)];}
    nearest(p,arr,range=Infinity){let best=null,d=range;for(const o of arr){const v=dist(p,o);if(v<d){best=o;d=v;}}return best;}
    action(id,kind,value){
      const p=this.s.tanks[id];if(!p||this.s.phase==='over')return {ok:false,reason:'phase'};
      if(kind==='choose'){
        if(this.s.phase!=='build'||p.chosen||!Number.isInteger(value)||value<0||value>=p.choices.length)return {ok:false,reason:'choice'};
        const key=p.choices[value];p.mods[key]=(p.mods[key]||0)+1;p.chosen=true;
        if(key==='plate'){p.maxHp+=45;p.hp=p.maxHp;}
        if(key==='income')this.s.parts[p.team]+=90;
        return {ok:true};
      }
      if(p.hp<=0||p.actionCd>0)return {ok:false,reason:'cooldown'};
      if(kind==='cycle'){p.buildType=(p.buildType+1)%3;p.actionCd=.16;return {ok:true};}
      if(kind==='dash'&&p.dashCd<=0){p.dashCd=5*Math.pow(.7,this.mod(p,'dash'));p.dashTime=.22;p.actionCd=.12;return {ok:true};}
      if(kind==='build'){
        const pad=this.nearest(p,this.s.pads.filter(a=>a.team===p.team),77);
        if(!pad)return {ok:false,reason:'pad'};
        const tower=this.s.towers.find(t=>t.pad===pad.id&&t.hp>0);
        const def=TOWERS[tower?tower.type:p.buildType];
        const mode=tower?(tower.hp<tower.maxHp*.85?'repair':tower.level<3?'upgrade':'max'):'build';
        if(mode==='max')return {ok:false,reason:'max'};
        const cost=Math.ceil((mode==='repair'?30:mode==='upgrade'?def.cost*.8:def.cost)*Math.pow(.8,this.mod(p,'discount')));
        if(this.s.parts[p.team]<cost)return {ok:false,reason:'parts'};
        this.s.parts[p.team]-=cost;p.actionCd=.4;
        if(tower){if(mode==='upgrade'){tower.level++;tower.maxHp+=65;}tower.hp=tower.maxHp;}
        else this.s.towers.push({id:this.nextId++,pad:pad.id,team:p.team,x:pad.x,y:pad.y,r:16,type:p.buildType,
          hp:def.hp,maxHp:def.hp,level:1,cd:.2,dir:p.team?Math.PI:0,flash:0});
        this.effect(pad.x,pad.y,'build',p.team);return {ok:true,mode,cost};
      }
      return {ok:false,reason:'cooldown'};
    }
    shoot(p,target=null,tower=false){
      const def=tower?TOWERS[p.type]:null,angle=target?Math.atan2(target.y-p.y,target.x-p.x):p.dir;
      p.dir=angle;p.flash=.12;
      const damage=tower?def.damage*(1+(p.level-1)*.4)*(1+this.teamMod(p.team,'turret')*.2):24*Math.pow(1.25,this.mod(p,'bore'));
      p.cd=tower?def.cd:Math.max(.12,.48*Math.pow(.82,this.mod(p,'loader')));
      this.s.bullets.push({id:this.nextId++,x:p.x+Math.cos(angle)*23,y:p.y+Math.sin(angle)*23,
        vx:Math.cos(angle)*(tower&&p.type===1?240:430),vy:Math.sin(angle)*(tower&&p.type===1?240:430),
        team:p.team,owner:tower?-1:p.id,damage,ttl:tower?def.range/(p.type===1?240:430):1.65,
        blast:tower&&p.type===1?55:!tower?28*this.mod(p,'blast'):0,mortar:tower&&p.type===1,
        tx:target?.x,ty:target?.y});
    }
    hurt(target,damage,team,owner=-1){
      if(target.hp<=0||target.inv>0||target.team===team)return;
      const actual=Math.min(target.hp,damage);target.hp=Math.max(0,target.hp-damage);target.flash=.12;
      if(team>=0)this.s.damage[team]+=actual;
      const p=this.s.tanks[owner];
      if(p&&p.hp>0)p.hp=Math.min(p.maxHp,p.hp+actual*.12*this.mod(p,'leech'));
      if(target.hp===0){
        this.effect(target.x,target.y,'boom',target.team);
        if(typeof target.id==='number'&&target.id<4){target.dead=5;target.dashTime=0;}
        if(team>=0){this.s.parts[team]+=typeof target.id==='string'?0:target.raider?18:28;this.s.kills[team]++;if(p)p.kills++;}
      }
    }
    explode(b,hit){
      this.effect(b.x,b.y,b.blast?'boom':'hit',b.team);
      if(hit)this.hurt(hit,b.damage,b.team,b.owner);
      if(b.blast)for(const t of this.targets(b.team))if(t!==hit&&dist(b,t)<b.blast+(t.r||14))this.hurt(t,b.damage*.55,b.team,b.owner);
      b.ttl=0;
    }
    ai(p,dt){
      if(this.s.phase==='build'){
        if(!p.chosen)this.action(p.id,'choose',Math.floor(this.random()*p.choices.length));
        const pads=this.s.pads.filter(a=>a.team===p.team);
        const pad=pads[(this.s.round+p.id)%pads.length];
        if(dist(p,pad)>40)this.move(p,pad.x-p.x,pad.y-p.y,dt,115);
        else {p.buildType=(this.s.round+p.id)%3;this.action(p.id,'build');}
        return;
      }
      const target=this.nearest(p,this.targets(p.team).filter(t=>this.line(p,t)),320);
      if(target){
        p.dir=Math.atan2(target.y-p.y,target.x-p.x);
        if(p.cd<=0)this.shoot(p,target);
        if(dist(p,target)>180)this.move(p,target.x-p.x,target.y-p.y,dt,100);
      }else{
        const core=this.s.cores[1-p.team];
        const lane=[128,288,448].reduce((a,b)=>Math.abs(b-p.y)<Math.abs(a-p.y)?b:a,288);
        const dest=Math.abs(p.y-lane)>8?{x:p.x,y:lane}:{x:core.x,y:lane};
        if(Math.abs(p.x-core.x)<65)dest.y=core.y;
        this.move(p,dest.x-p.x,dest.y-p.y,dt,110);
      }
    }
    nextPhase(){
      const s=this.s;
      if(s.phase==='build'){
        for(const p of s.tanks)if(!p.chosen)this.action(p.id,'choose',0);
        s.phase='battle';s.remaining=45;s.waveClock=2;
      }else if(s.round>=6){
        this.finish();
      }else{
        s.round++;s.phase='build';s.remaining=15;s.bullets=[];s.raiders=[];
        for(let team=0;team<2;team++)s.parts[team]+=100;
        for(const p of s.tanks){
          p.hp=p.maxHp;p.dead=0;p.x=p.team?816:144;p.y=p.id<2?288:448;p.inv=1;
          const rngState=this.rng;this.rng=(this.seed^(s.round*2654435761)^(p.id*2246822519))>>>0||1;
          const pool=CARDS.map(c=>c[0]);p.choices=[];
          for(let j=0;j<3;j++)p.choices.push(pool.splice(Math.floor(this.random()*pool.length),1)[0]);
          this.rng=rngState;p.chosen=false;
        }
      }
    }
    finish(){const s=this.s;s.phase='over';s.winner=s.cores[0].hp===s.cores[1].hp?-1:s.cores[0].hp>s.cores[1].hp?0:1;s.bullets=[];}
    tick(dt=STEP){
      const s=this.s;if(s.phase==='over')return;dt=clamp(dt,0,.05);s.tick++;s.time+=dt;s.remaining-=dt;
      for(const e of s.effects)e.ttl-=dt;s.effects=s.effects.filter(e=>e.ttl>0).slice(-80);
      for(const p of s.tanks){
        p.cd=Math.max(0,p.cd-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.dashTime=Math.max(0,p.dashTime-dt);
        p.actionCd=Math.max(0,p.actionCd-dt);p.inv=Math.max(0,p.inv-dt);p.flash=Math.max(0,p.flash-dt);
        if(p.hp<=0){p.dead-=dt;if(p.dead<=0){p.hp=p.maxHp;p.x=p.team?816:144;p.y=p.id<2?288:448;p.inv=1.5;}continue;}
        p.hp=Math.min(p.maxHp,p.hp+this.mod(p,'regen')*2*dt);
        if(!p.human)this.ai(p,dt);
        else{
          const i=this.inputs[p.id]||{x:0,y:0,fire:false};
          this.move(p,i.x,i.y,dt,132*Math.pow(1.18,this.mod(p,'engine'))*(p.dashTime>0?2.7:1));
          if(i.fire&&p.cd<=0&&s.phase==='battle')this.shoot(p);
        }
      }
      if(s.phase==='battle'){
        s.waveClock-=dt;
        if(s.waveClock<=0){
          s.waveClock=8;
          for(let team=0;team<2;team++)for(const y of [40,H-40])s.raiders.push({id:this.nextId++,team:-1,targetTeam:team,
            raider:true,x:team?512:448,y,r:11,hp:45+s.round*8,maxHp:45+s.round*8,dir:0,cd:1,flash:0});
        }
        for(const t of s.towers){
          t.cd-=dt;t.flash=Math.max(0,t.flash-dt);if(t.hp<=0||t.cd>0)continue;
          const def=TOWERS[t.type];
          if(t.type===2){
            const allies=[...s.tanks,...s.towers,...s.cores].filter(p=>p.team===t.team&&p.hp>0&&p.hp<p.maxHp&&dist(p,t)<def.range);
            for(const p of allies)p.hp=Math.min(p.maxHp,p.hp+9*t.level*(1+.35*this.teamMod(t.team,'medic')));
            if(allies.length)this.effect(t.x,t.y,'repair',t.team);t.cd=1;
          }else{
            const target=this.nearest(t,this.targets(t.team).filter(p=>t.type===1||this.line(t,p)),def.range);
            if(target)this.shoot(t,target,true);
          }
        }
        for(const r of s.raiders){
          if(r.hp<=0)continue;r.cd-=dt;r.flash=Math.max(0,r.flash-dt);
          const core=s.cores[r.targetTeam];
          const target=this.nearest(r,[...s.tanks,...s.towers,core].filter(p=>p.team===r.targetTeam&&p.hp>0&&this.line(r,p)),155);
          if(target){r.dir=Math.atan2(target.y-r.y,target.x-r.x);if(r.cd<=0){
            r.cd=1.3;s.bullets.push({id:this.nextId++,x:r.x,y:r.y,vx:Math.cos(r.dir)*240,vy:Math.sin(r.dir)*240,team:-1,
              targetTeam:r.targetTeam,owner:-1,damage:10+s.round,ttl:.8,blast:0});}}
          else{
            const lane=r.y<288?128:448;
            const dest=Math.abs(r.y-lane)>5?{x:r.x,y:lane}:{x:core.x,y:lane};
            if(Math.abs(r.x-core.x)<60)dest.y=288;
            this.move(r,dest.x-r.x,dest.y-r.y,dt,48+s.round*3);
          }
        }
        for(const b of s.bullets){
          b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(b.mortar){if(b.ttl<=0||Math.hypot(b.x-b.tx,b.y-b.ty)<8)this.explode(b,null);continue;}
          if(this.blocked(b.x,b.y,2)){b.ttl=0;this.effect(b.x,b.y);continue;}
          const targets=b.team<0?[...s.tanks,...s.towers,...s.cores].filter(p=>p.team===b.targetTeam&&p.hp>0):this.targets(b.team);
          const hit=targets.find(p=>dist(b,p)<(p.r||14)+3);
          if(hit)this.explode(b,hit);
        }
        s.bullets=s.bullets.filter(b=>b.ttl>0).slice(-240);s.raiders=s.raiders.filter(r=>r.hp>0);
        s.towers=s.towers.filter(t=>t.hp>0);
      }
      if(s.cores.some(c=>c.hp<=0))this.finish();else if(s.remaining<=0)this.nextPhase();
    }
  }
  const api={SiegeSim,CARDS,TOWERS,W,H,STEP,dist};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.Ironclash=api;
})(typeof window==='undefined'?globalThis:window);
