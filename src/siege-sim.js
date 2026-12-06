// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
// Ironclash: deterministic, DOM-free authoritative simulation.
(function(root){
  'use strict';
  const W=960,H=576,STEP=1/60;
  const World=typeof module!=='undefined'&&module.exports?require('./siege-world.js'):root.SiegeWorld;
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
    {id:'repair',zh:'维修塔',en:'Repair tower',cost:75,hp:160,range:150,damage:0,cd:1},
    {id:'cryo',zh:'冰霜塔',en:'Cryo tower',cost:85,hp:150,range:200,damage:8,cd:.9},
    {id:'tesla',zh:'电弧塔',en:'Tesla tower',cost:115,hp:135,range:185,damage:19,cd:1.4},
    {id:'flame',zh:'喷火塔',en:'Flame tower',cost:90,hp:175,range:135,damage:9,cd:.6}
  ];
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const RULES={
    siege:{zh:'核心攻城',en:'Core siege',target:2800,unit:'HP',hint:'摧毁敌方核心；六轮后比较核心耐久。',hintEn:'Destroy the enemy core; after six rounds, higher core HP wins.'},
    deathmatch:{zh:'团队歼灭',en:'Team elimination',target:20,unit:'KO',hint:'先击毁 20 辆敌方坦克；建筑与中立机械不计人头。',hintEn:'First to 20 enemy tank eliminations. Structures and raiders do not count.'},
    ranked:{zh:'战术排位',en:'Tactical ranked',target:20,unit:'KO',hint:'团队歼灭规则；本机积分胜 +22 / 负 −14，非服务器认证排位。',hintEn:'Elimination rules. Local rating +22 / −14; not server-certified ranked play.'},
    football:{zh:'装甲足球',en:'Armored football',target:2,unit:'GOAL',hint:'用车体或炮弹推动装甲球，攻入敌方上下球门；先得 2 分获胜。',hintEn:'Push or shoot the ball into the opposing end goal. First to two goals wins.'},
    zone:{zh:'占点突围',en:'Relay control',target:45,unit:'SEC',hint:'独占中央中继累计 45 秒获胜；双方在圈内时停止计时。',hintEn:'Hold the central relay for 45 seconds total. Contested control freezes.'}
  };
  const CHASSIS={assault:{zh:'突击型',en:'Assault',hp:170,speed:122,cost:1},engineer:{zh:'工程型',en:'Engineer',hp:140,speed:128,cost:.8},scout:{zh:'侦察型',en:'Scout',hp:115,speed:155,cost:1}};
  const COMBAT={autoRange:280,botRange:240,botReaction:.65,botSpread:.14,botDamage:18,botReload:.9,
    botMove:.72,botBuildDelay:6,humanPartsReserve:90,botSupportDelay:18,raidInterval:12};
  class SiegeSim{
    constructor({seed=1,theme='foundry',humans=[0],rule='siege',chassis='assault',support='strike',autoFire=true,loadouts={}}={}){
      this.seed=seed>>>0||1;this.rng=this.seed;this.nextId=10;this.inputs={};
      rule=RULES[rule]?rule:'siege';const world=World.generate(this.seed,theme);theme=world.theme;
      this.s={version:5,seed:this.seed,theme,rule,tick:0,time:0,round:1,phase:'build',remaining:10,winner:null,
        cores:[{id:'c0',team:0,x:480,y:512,hp:2800,maxHp:2800,r:27},{id:'c1',team:1,x:480,y:64,hp:2800,maxHp:2800,r:27}],
        parts:[180,180],tanks:[],towers:[],bullets:[],raiders:[],effects:[],kills:[0,0],damage:[0,0],
        energy:[35,35],orders:[],score:[0,0],relay:{x:480,y:288,r:64,owner:-1,contested:false},
        ball:{x:480,y:288,vx:0,vy:0,r:12,lock:0},pads:[],covers:[],waveClock:0,notice:''};
      for(let t=0;t<2;t++)for(let col=0;col<2;col++)for(let lane=0;lane<3;lane++)
        this.s.pads.push({id:this.s.pads.length,team:t,x:t?720-lane*288:240+lane*288,y:t?112+col*64:464-col*64});
      Object.assign(this.s,world);
      for(let i=0;i<4;i++){
        const selected=loadouts[i]||{chassis,support,autoFire},c=CHASSIS[selected.chassis]?selected.chassis:'assault',def=CHASSIS[c];
        const p={id:i,team:i%2,human:humans.includes(i),chassis:c,support:['strike','repair','emp'].includes(selected.support)?selected.support:'strike',
          r:14,hp:def.hp,maxHp:def.hp,dead:0,cd:0,dashCd:0,dashTime:0,inv:1,stun:0,
          autoFire:selected.autoFire!==false,botBuildCd:0,botSupportCd:12,
          mods:{},choices:[],chosen:true,buildType:0,actionCd:0,flash:0,kills:0};
        this.spawn(p);this.s.tanks.push(p);
      }
    }
    spawn(p){p.x=p.id<2?480:p.team?768:192;p.y=p.team?136:440;p.dir=p.team?Math.PI/2:-Math.PI/2;p.aimDir=p.dir;
      p.autoTarget=null;p.botTarget=null;p.botReaction=COMBAT.botReaction;p.path=null;p.navCd=0;p.slow=0;p.burn=0;}
    save(){return JSON.parse(JSON.stringify({version:5,s:this.s,rng:this.rng,nextId:this.nextId}));}
    static restore(data){
      if(data?.version!==5||data.s?.version!==5||!RULES[data.s.rule]||data.s.tanks?.length!==4||!Number.isInteger(data.rng)||!Number.isInteger(data.nextId))throw Error('Invalid v5 save');
      const sim=new SiegeSim({seed:data.s.seed});sim.s=JSON.parse(JSON.stringify(data.s));sim.rng=data.rng;sim.nextId=data.nextId;
      sim.s.patches??=[];sim.s.props??=[];sim.s.terrainRevision??=0;
      sim.s.covers.forEach((b,i)=>{b.id??='cover'+i;b.hp??=120;b.maxHp??=120;b.material??='steel';});
      // v5.0 saves retain their match and upgrades; new fields get explicit defaults.
      for(const p of sim.s.tanks){
        p.autoFire=p.autoFire!==false;p.aimDir=Number.isFinite(p.aimDir)?p.aimDir:p.dir;p.autoTarget??=null;
        p.botTarget??=null;p.botReaction??=COMBAT.botReaction;p.botBuildCd??=0;p.botSupportCd??=12;
      }
      return sim;
    }
    scores(){return this.s.rule==='siege'?this.s.cores.map(c=>c.hp):['ranked','deathmatch'].includes(this.s.rule)?this.s.kills:this.s.score;}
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
      return this.s.covers.some(b=>b.hp>0&&x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
    }
    move(p,x,y,dt,speed){
      const n=Math.hypot(x,y);if(n<.01)return;
      x/=Math.max(1,n);y/=Math.max(1,n);p.dir=Math.atan2(y,x);
      const patch=World.surface(this.s,p),d=speed*dt*(patch?World.SURFACES[patch.type].speed:1)*(p.slow>0?.55:1);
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
      ...this.s.raiders.filter(p=>p.hp>0),...this.s.cores.filter(p=>this.s.rule==='siege'&&p.team!==team&&p.hp>0)];}
    nearest(p,arr,range=Infinity){let best=null,d=range;for(const o of arr){const v=dist(p,o);if(v<d){best=o;d=v;}}return best;}
    action(id,kind,value){
      const p=this.s.tanks[id];if(!p||this.s.phase==='over')return {ok:false,reason:'phase'};
      if(kind==='autofire'){
        if(!p.human)return {ok:false,reason:'player'};
        p.autoFire=!p.autoFire;p.autoTarget=null;return {ok:true,autoFire:p.autoFire};
      }
      if(kind==='choose'){
        if(this.s.phase!=='build'||p.chosen||!Number.isInteger(value)||value<0||value>=p.choices.length)return {ok:false,reason:'choice'};
        const key=p.choices[value];p.mods[key]=(p.mods[key]||0)+1;p.chosen=true;
        if(key==='plate'){p.maxHp+=45;p.hp=p.maxHp;}
        if(key==='income')this.s.parts[p.team]+=90;
        return {ok:true};
      }
      if(p.hp<=0||p.actionCd>0||p.stun>0)return {ok:false,reason:'cooldown'};
      if(kind==='support'){
        if(this.s.phase!=='battle')return {ok:false,reason:'phase'};
        if(this.s.energy[p.team]<60)return {ok:false,reason:'energy'};
        this.s.energy[p.team]-=60;p.actionCd=.5;
        this.s.orders.push({id:this.nextId++,team:p.team,owner:p.id,type:p.support,
          x:clamp(p.x+Math.cos(p.dir)*(p.support==='repair'?0:120),40,W-40),
          y:clamp(p.y+Math.sin(p.dir)*(p.support==='repair'?0:120),40,H-40),ttl:1.1});
        return {ok:true};
      }
      if(kind==='tower'&&Number.isInteger(value)&&value>=0&&value<TOWERS.length){p.buildType=value;return {ok:true};}
      if(kind==='cycle'){p.buildType=(p.buildType+1)%TOWERS.length;p.actionCd=.16;return {ok:true};}
      if(kind==='dash'&&p.dashCd<=0){p.dashCd=5*Math.pow(.7,this.mod(p,'dash'));p.dashTime=.22;p.actionCd=.12;return {ok:true};}
      if(kind==='build'){
        const pad=this.nearest(p,this.s.pads.filter(a=>a.team===p.team),77);
        if(!pad)return {ok:false,reason:'pad'};
        const tower=this.s.towers.find(t=>t.pad===pad.id&&t.hp>0);
        const def=TOWERS[tower?tower.type:p.buildType];
        const mode=tower?(tower.hp<tower.maxHp*.85?'repair':tower.level<3?'upgrade':'max'):'build';
        if(mode==='max')return {ok:false,reason:'max'};
        const cost=Math.ceil((mode==='repair'?30:mode==='upgrade'?def.cost*.8:def.cost)*Math.pow(.8,this.mod(p,'discount'))*CHASSIS[p.chassis].cost);
        if(!p.human&&this.s.tanks.some(t=>t.human&&t.team===p.team)&&this.s.parts[p.team]-cost<COMBAT.humanPartsReserve)return {ok:false,reason:'reserved'};
        if(this.s.parts[p.team]<cost)return {ok:false,reason:'parts'};
        this.s.parts[p.team]-=cost;p.actionCd=.4;
        if(tower){if(mode==='upgrade'){tower.level++;tower.maxHp+=65;}tower.hp=tower.maxHp;}
        else this.s.towers.push({id:this.nextId++,pad:pad.id,team:p.team,x:pad.x,y:pad.y,r:16,type:p.buildType,
          hp:def.hp,maxHp:def.hp,level:1,cd:.2,dir:p.team?Math.PI/2:-Math.PI/2,flash:0,stun:0});
        this.effect(pad.x,pad.y,'build',p.team);return {ok:true,mode,cost};
      }
      return {ok:false,reason:'cooldown'};
    }
    shoot(p,target=null,tower=false,offset=0){
      const def=tower?TOWERS[p.type]:null,angle=(target?Math.atan2(target.y-p.y,target.x-p.x):p.dir)+offset;
      if(tower)p.dir=angle;else p.aimDir=angle;p.flash=.12;
      const bot=!tower&&!p.human;
      const damage=tower?def.damage*(1+(p.level-1)*.4)*(1+this.teamMod(p.team,'turret')*.2):(bot?COMBAT.botDamage:24)*Math.pow(1.25,this.mod(p,'bore'));
      p.cd=tower?def.cd:Math.max(bot?.3:.12,(bot?COMBAT.botReload:.48)*Math.pow(.82,this.mod(p,'loader')));
      this.s.bullets.push({id:this.nextId++,x:p.x+Math.cos(angle)*23,y:p.y+Math.sin(angle)*23,
        vx:Math.cos(angle)*(tower&&p.type===1?240:430),vy:Math.sin(angle)*(tower&&p.type===1?240:430),
        team:p.team,owner:tower?-1:p.id,damage,ttl:tower?def.range/(p.type===1?240:430):1.65,
        blast:tower&&p.type===1?55:!tower?28*this.mod(p,'blast'):0,mortar:tower&&p.type===1,
        status:tower?def.id:null,tx:target?.x,ty:target?.y});
    }
    autoAttack(p,manual){
      p.autoTarget=null;p.aimDir=p.dir;
      if(this.s.phase!=='battle'||p.hp<=0||p.stun>0)return;
      // Manual shots keep the movement-facing direction, including passes and core attacks.
      if(manual){if(p.cd<=0)this.shoot(p);return;}
      if(!p.autoFire)return;
      const target=this.nearest(p,this.s.tanks.filter(t=>t.team!==p.team&&t.hp>0&&t.inv<=0&&this.line(p,t)),COMBAT.autoRange);
      if(!target)return;
      p.autoTarget=target.id;p.aimDir=Math.atan2(target.y-p.y,target.x-p.x);
      if(p.cd<=0)this.shoot(p,target);
    }
    botFire(p,target,dt,accurate=false){
      if(!target){p.botTarget=null;p.botReaction=COMBAT.botReaction;return;}
      const key=target.id??'ball';
      if(p.botTarget!==key){p.botTarget=key;p.botReaction=COMBAT.botReaction;}
      p.botReaction=Math.max(0,p.botReaction-dt);p.aimDir=Math.atan2(target.y-p.y,target.x-p.x);
      if(p.botReaction<=0&&p.cd<=0)this.shoot(p,target,false,accurate?0:(this.random()*2-1)*COMBAT.botSpread);
    }
    hurt(target,damage,team,owner=-1){
      if(target.hp<=0||target.inv>0||target.team===team||(typeof target.id==='string'&&this.s.rule!=='siege'))return;
      const actual=Math.min(target.hp,damage);target.hp=Math.max(0,target.hp-damage);target.flash=.12;
      if(team>=0)this.s.damage[team]+=actual;
      const p=this.s.tanks[owner];
      if(p&&p.hp>0)p.hp=Math.min(p.maxHp,p.hp+actual*.12*this.mod(p,'leech'));
      if(target.hp===0){
        this.effect(target.x,target.y,'boom',target.team);
        if(typeof target.id==='number'&&target.id<4){target.dead=5;target.dashTime=0;}
        if(team>=0){
          this.s.parts[team]+=typeof target.id==='string'?0:target.raider?18:28;
          if(Number.isInteger(target.id)&&target.id<4){this.s.kills[team]++;this.s.energy[team]=Math.min(100,this.s.energy[team]+8);if(p)p.kills++;}
        }
      }
    }
    explode(b,hit){
      this.effect(b.x,b.y,b.blast?'boom':'hit',b.team);
      if(hit)this.hurt(hit,b.damage,b.team,b.owner);
      if(hit&&hit.hp>0){
        if(b.status==='cryo')hit.slow=2;
        if(b.status==='flame'){hit.burn=2;hit.burnTeam=b.team;}
        if(b.status==='tesla'){
          const chained=this.nearest(hit,this.targets(b.team).filter(t=>t!==hit&&this.line(hit,t)),90);
          if(chained){this.hurt(chained,b.damage*.65,b.team,b.owner);this.s.effects.push({id:this.nextId++,x:hit.x,y:hit.y,tx:chained.x,ty:chained.y,type:'arc',ttl:.2});}
        }
      }
      if(b.blast)for(const t of this.targets(b.team))if(t!==hit&&dist(b,t)<b.blast+(t.r||14))this.hurt(t,b.damage*.55,b.team,b.owner);
      if(b.blast)for(const cover of this.s.covers)if(cover.hp>0&&Math.hypot(cover.x+cover.w/2-b.x,cover.y+cover.h/2-b.y)<b.blast+cover.w/2)this.damageCover(cover,b.damage,b.team,b.owner);
      b.ttl=0;
    }
    damageCover(b,damage,team,owner=-1){
      if(b.hp<=0)return;b.hp=Math.max(0,b.hp-damage);
      if(b.hp>0)return;
      this.s.terrainRevision++;this.effect(b.x+b.w/2,b.y+b.h/2,'boom',team);
      for(const p of this.s.tanks){p.path=null;p.navCd=0;}
      if(b.material==='barrel'){
        const point={x:b.x+b.w/2,y:b.y+b.h/2};
        for(const p of [...this.s.tanks,...this.s.towers,...this.s.raiders])if(dist(point,p)<82)this.hurt(p,48,-1);
        for(const other of this.s.covers)if(other!==b&&other.hp>0&&Math.hypot(other.x+other.w/2-point.x,other.y+other.h/2-point.y)<85)this.damageCover(other,70,team,owner);
      }
    }
    navigate(p,dest,dt,speed){
      // Deterministic 24px grid routing handles both raised cover and constructed towers.
      p.navCd=(p.navCd||0)-dt;
      if(p.navCd<=0||!p.path?.length){
        p.navCd=.7;
        const cell=o=>clamp(Math.floor(o.y/24),1,22)*40+clamp(Math.floor(o.x/24),1,38);
        const start=cell(p),goal=cell(dest),queue=[start],seen=new Map([[start,-1]]);let end=start,best=Infinity;
        for(let q=0;q<queue.length;q++){
          const n=queue[q],x=(n%40)*24+12,y=Math.floor(n/40)*24+12,d=Math.hypot(x-dest.x,y-dest.y);
          if(d<best){best=d;end=n;}if(n===goal)break;
          for(const v of [n-40,n+40,n-1,n+1]){
            const xx=(v%40)*24+12,yy=Math.floor(v/40)*24+12;
            if(seen.has(v)||this.blocked(xx,yy,p.r)||this.s.towers.some(t=>t.hp>0&&Math.hypot(t.x-xx,t.y-yy)<30))continue;
            seen.set(v,n);queue.push(v);
          }
        }
        p.path=[];while(end!==start&&end!==-1){p.path.unshift({x:(end%40)*24+12,y:Math.floor(end/40)*24+12});end=seen.get(end);}
      }
      while(p.path?.length&&dist(p,p.path[0])<8)p.path.shift();
      const to=p.path?.[0]||dest;this.move(p,to.x-p.x,to.y-p.y,dt,speed);
    }
    ai(p,dt){
      if(this.s.phase==='build'){
        if(!p.chosen)this.action(p.id,'choose',Math.floor(this.random()*p.choices.length));
        const pads=this.s.pads.filter(a=>a.team===p.team);
        const pair=Math.floor(p.id/2),pad=pads[(this.s.round+pair*2)%pads.length];
        if(dist(p,pad)>52)this.navigate(p,pad,dt,CHASSIS[p.chassis].speed*.85);
        else if(p.botBuildCd<=0){p.buildType=(this.s.round+pair)%TOWERS.length;this.action(p.id,'build');p.botBuildCd=COMBAT.botBuildDelay;}
        return;
      }
      const s=this.s,target=this.nearest(p,this.targets(p.team).filter(t=>!(t.inv>0)&&this.line(p,t)),COMBAT.botRange);
      let dest,ballShot=null;
      if(s.rule==='football'){
        const ball=s.ball,goal=s.cores[1-p.team],dx=ball.x-goal.x,dy=ball.y-goal.y,n=Math.hypot(dx,dy)||1;
        dest={x:clamp(ball.x+dx/n*38,32,928),y:clamp(ball.y+dy/n*38,32,544)};
        if(dist(p,dest)<22){dest=ball;ballShot=ball;}
      }else if(s.rule==='zone'){dest={x:480+(p.id<2?-22:22)*(p.team?-1:1),y:288+(p.team?-18:18)};}
      else if(['deathmatch','ranked'].includes(s.rule)){dest=this.nearest(p,s.tanks.filter(t=>t.team!==p.team&&t.hp>0))||{x:480,y:288};}
      else dest=s.cores[1-p.team];
      const stop=s.rule==='zone'?12:s.rule==='football'?8:target&&dist(p,target)<170?Infinity:65;
      if(dist(p,dest)>stop)this.navigate(p,dest,dt,CHASSIS[p.chassis].speed*COMBAT.botMove*Math.pow(1.18,this.mod(p,'engine')));
      this.botFire(p,s.rule==='football'?ballShot:target,dt,s.rule==='football');
      // Human teammates own the support budget. All-bot teams call support less frequently.
      if(target&&p.botSupportCd<=0&&s.energy[p.team]>=90&&!s.tanks.some(t=>t.human&&t.team===p.team)&&this.random()<dt*.08){
        if(this.action(p.id,'support').ok)p.botSupportCd=COMBAT.botSupportDelay;
      }
    }
    nextPhase(){
      const s=this.s;
      if(s.phase==='build'){
        for(const p of s.tanks)if(!p.chosen)this.action(p.id,'choose',0);
        s.phase='battle';s.remaining=45;s.waveClock=6;
      }else if(s.round>=6){
        this.finish();
      }else{
        s.round++;s.phase='build';s.remaining=5;s.bullets=[];s.raiders=[];s.orders=[];s.ball={x:480,y:288,vx:0,vy:0,r:12,lock:0};
        for(let team=0;team<2;team++)s.parts[team]+=100;
        for(const p of s.tanks){
          p.hp=p.maxHp;p.dead=0;this.spawn(p);p.inv=1;p.stun=0;p.slow=0;p.burn=0;
          const rngState=this.rng;this.rng=(this.seed^(s.round*2654435761)^(p.id*2246822519))>>>0||1;
          const pool=CARDS.map(c=>c[0]);p.choices=[];
          for(let j=0;j<3;j++)p.choices.push(pool.splice(Math.floor(this.random()*pool.length),1)[0]);
          this.rng=rngState;p.chosen=false;
        }
      }
    }
    finish(){const s=this.s,score=this.scores();s.phase='over';s.winner=Math.abs(score[0]-score[1])<.001?-1:score[0]>score[1]?0:1;s.bullets=[];s.orders=[];}
    objectives(dt){
      const s=this.s,r=s.relay,inside=[0,1].map(team=>s.tanks.some(p=>p.hp>0&&p.team===team&&dist(p,r)<r.r));
      r.contested=inside[0]&&inside[1];r.owner=r.contested||!inside.some(Boolean)?-1:inside[0]?0:1;
      for(let team=0;team<2;team++)s.energy[team]=Math.min(100,s.energy[team]+dt*(r.owner===team?3:1));
      if(s.rule==='zone'&&r.owner>=0)s.score[r.owner]+=dt;
      for(const o of s.orders){
        o.ttl-=dt;if(o.ttl>0)continue;
        if(o.type==='repair'){
          for(const p of [...s.tanks,...s.towers,...s.cores])if(p.team===o.team&&p.hp>0&&dist(p,o)<100)p.hp=Math.min(p.maxHp,p.hp+80);
          this.effect(o.x,o.y,'repair',o.team);
        }else{
          if(o.type==='strike')for(const b of s.covers)if(Math.hypot(b.x+b.w/2-o.x,b.y+b.h/2-o.y)<100)this.damageCover(b,100,o.team,o.owner);
          for(const p of this.targets(o.team))if(dist(p,o)<90){
            this.hurt(p,o.type==='strike'?85:15,o.team,o.owner);
            if(o.type==='emp')p.stun=2.5;
          }
          this.effect(o.x,o.y,'boom',o.team);
        }
      }
      s.orders=s.orders.filter(o=>o.ttl>0);
      if(s.rule!=='football')return;
      const b=s.ball;if(b.lock>0){b.lock-=dt;return;}
      for(const p of s.tanks)if(p.hp>0&&dist(p,b)<p.r+b.r+3){
        const dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy)||1;
        b.vx+=dx/n*24;b.vy+=dy/n*24;b.x=p.x+dx/n*30;b.y=p.y+dy/n*30;
      }
      b.vx=clamp(b.vx,-330,330);b.vy=clamp(b.vy,-330,330);
      const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
      if(this.blocked(nx,b.y,b.r)||s.towers.some(t=>t.hp>0&&Math.hypot(t.x-nx,t.y-b.y)<28))b.vx*=-.65;else b.x=nx;
      if(this.blocked(b.x,ny,b.r)||s.towers.some(t=>t.hp>0&&Math.hypot(t.x-b.x,t.y-ny)<28))b.vy*=-.65;else b.y=ny;
      b.vx*=Math.pow(.55,dt);b.vy*=Math.pow(.55,dt);
      if(Math.abs(b.x-480)<66&&(b.y<65||b.y>511)){
        const team=b.y<65?0:1;s.score[team]++;this.effect(b.x,b.y,'boom',team);
        Object.assign(b,{x:480,y:288,vx:0,vy:0,lock:1.5});
        for(const p of s.tanks){this.spawn(p);p.inv=1.5;}
      }
    }
    tick(dt=STEP){
      const s=this.s;if(s.phase==='over')return;dt=clamp(dt,0,.05);s.tick++;s.time+=dt;s.remaining-=dt;
      for(const core of s.cores)core.flash=Math.max(0,(core.flash||0)-dt);
      for(const e of s.effects)e.ttl-=dt;s.effects=s.effects.filter(e=>e.ttl>0).slice(-80);
      for(const p of [...s.tanks,...s.towers,...s.raiders]){
        p.slow=Math.max(0,(p.slow||0)-dt);p.burn=Math.max(0,(p.burn||0)-dt);
        if(s.phase==='battle'&&p.hp>0){
          if(p.burn>0)this.hurt(p,6*dt,p.burnTeam??-1);
          if(World.surface(s,p)?.type==='lava')this.hurt(p,9*dt,-1);
        }
      }
      for(const p of s.tanks){
        p.autoTarget=null;p.botBuildCd=Math.max(0,(p.botBuildCd||0)-dt);p.botSupportCd=Math.max(0,(p.botSupportCd||0)-dt);
        p.cd=Math.max(0,p.cd-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.dashTime=Math.max(0,p.dashTime-dt);
        p.actionCd=Math.max(0,p.actionCd-dt);p.inv=Math.max(0,p.inv-dt);p.flash=Math.max(0,p.flash-dt);p.stun=Math.max(0,p.stun-dt);
        if(p.hp<=0){p.dead-=dt;if(p.dead<=0){p.hp=p.maxHp;this.spawn(p);p.inv=1.5;}continue;}
        if(p.stun>0)continue;
        p.hp=Math.min(p.maxHp,p.hp+this.mod(p,'regen')*2*dt);
        if(!p.human)this.ai(p,dt);
        else{
          const i=this.inputs[p.id]||{x:0,y:0,fire:false};
          this.move(p,i.x,i.y,dt,CHASSIS[p.chassis].speed*Math.pow(1.18,this.mod(p,'engine'))*(p.dashTime>0?2.7:1));
          this.autoAttack(p,i.fire);
        }
      }
      if(s.phase==='battle'){
        s.waveClock-=dt;
        if(s.waveClock<=0){
          s.waveClock=COMBAT.raidInterval;
          for(let team=0;team<2;team++)for(const x of [40,W-40])s.raiders.push({id:this.nextId++,team:-1,targetTeam:team,
            raider:true,x,y:team?256:320,r:11,hp:45+s.round*8,maxHp:45+s.round*8,dir:0,cd:1,flash:0,stun:0});
        }
        for(const t of s.towers){
          t.cd-=dt;t.flash=Math.max(0,t.flash-dt);t.stun=Math.max(0,(t.stun||0)-dt);if(t.hp<=0||t.cd>0||t.stun>0)continue;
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
          if(r.hp<=0)continue;r.cd-=dt;r.flash=Math.max(0,r.flash-dt);r.stun=Math.max(0,r.stun-dt);if(r.stun>0)continue;
          const core=s.cores[r.targetTeam];
          const candidates=[...s.tanks,...s.towers,...(s.rule==='siege'?[core]:[])].filter(p=>p.team===r.targetTeam&&p.hp>0);
          const target=this.nearest(r,candidates.filter(p=>this.line(r,p)),155);
          if(target){r.dir=Math.atan2(target.y-r.y,target.x-r.x);if(r.cd<=0){
            r.cd=1.8;s.bullets.push({id:this.nextId++,x:r.x,y:r.y,vx:Math.cos(r.dir)*240,vy:Math.sin(r.dir)*240,team:-1,
              targetTeam:r.targetTeam,owner:-1,damage:7+s.round,ttl:.8,blast:0});}}
          else{
            this.navigate(r,this.nearest(r,candidates)||core,dt,40+s.round*2);
          }
        }
        for(const b of s.bullets){
          b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(s.rule==='football'&&s.ball.lock<=0&&dist(b,s.ball)<s.ball.r+5){
            s.ball.vx+=b.vx*.5;s.ball.vy+=b.vy*.5;b.ttl=0;this.effect(b.x,b.y);continue;
          }
          if(b.mortar){if(b.ttl<=0||Math.hypot(b.x-b.tx,b.y-b.ty)<8)this.explode(b,null);continue;}
          if(this.blocked(b.x,b.y,2)){
            const cover=s.covers.find(c=>c.hp>0&&b.x+2>c.x&&b.x-2<c.x+c.w&&b.y+2>c.y&&b.y-2<c.y+c.h);
            if(cover)this.damageCover(cover,b.damage,b.team,b.owner);
            this.explode(b,null);continue;
          }
          const targets=b.team<0?[...s.tanks,...s.towers,...(s.rule==='siege'?s.cores:[])].filter(p=>p.team===b.targetTeam&&p.hp>0):this.targets(b.team);
          const hit=targets.find(p=>dist(b,p)<(p.r||14)+3);
          if(hit)this.explode(b,hit);
        }
        s.bullets=s.bullets.filter(b=>b.ttl>0).slice(-240);s.raiders=s.raiders.filter(r=>r.hp>0);
        s.towers=s.towers.filter(t=>t.hp>0);
        this.objectives(dt);
      }
      if(s.rule==='siege'?s.cores.some(c=>c.hp<=0):this.scores().some(v=>v>=RULES[s.rule].target))this.finish();else if(s.remaining<=0)this.nextPhase();
    }
  }
  const api={SiegeSim,CARDS,TOWERS,RULES,CHASSIS,COMBAT,W,H,STEP,dist};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.Ironclash=api;
})(typeof window==='undefined'?globalThis:window);
