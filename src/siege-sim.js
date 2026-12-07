// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
// Ironclash: deterministic, DOM-free authoritative simulation.
(function(root){
  'use strict';
  const World=typeof module!=='undefined'&&module.exports?require('./siege-world.js'):root.SiegeWorld;
  const {W,H,TILE,COLS,ROWS}=World, CX=W/2,CY=H/2,STEP=1/60,VERSION=10;
  const LOOT_LEVELS={rare:1,epic:2,legendary:3};
  const chassisIds=['assault','engineer','scout','bulwark','warden','raptor'];
  const CARDS=[
    ['bore','钨芯弹','Tungsten shells','伤害 +25%','Damage +25%','fire'],
    ['loader','自动装填','Auto loader','每级射击间隔 −12%','Fire interval −12% per level','fire'],
    ['leech','战地回收','Combat recovery','命中回复伤害的 12%','Heal 12% of damage dealt','fire'],
    ['blast','破片弹头','Shrapnel','炮弹爆炸半径 +28','Shell blast radius +28','fire'],
    ['plate','复合装甲','Composite armor','最大耐久 +45，立即修复','Max HP +45 and repair','guard'],
    ['regen','自修纳米机','Field repair','每秒回复 2 点耐久','Regenerate 2 HP per second','guard'],
    ['engine','增压引擎','Turbo engine','每级移动速度 +12%','Movement speed +12% per level','guard'],
    ['dash','冷却回路','Cooling loop','地形技能冷却 −20%','Traversal cooldown −20% per level','guard'],
    ['turret','火控网络','Fire control','全队攻击塔伤害 +20%','Team attack towers +20% damage','engineer'],
    ['discount','模块装配','Modular assembly','你的建造升级成本 −20%','Your build / upgrade cost −20%','engineer'],
    ['income','补给合同','Supply contract','立即获得 90 队伍零件','Gain 90 team parts now','engineer'],
    ['medic','维修阵列','Repair array','全队维修塔效率 +35%','Team repair towers +35% healing','engineer']
  ];
  const BIOME_GEAR={
    foundry:[['熔铸穿甲芯','Forge penetrator','bore',.55],['散热涡轮','Heat turbine','loader',.6],['泰坦熔炉','Titan furnace','ultimate',.8]],
    desert:[['砂暴推进器','Dune thruster','engine',.7],['沙蚀弹','Erosion shell','blast',.55],['绿洲循环','Oasis circuit','regen',.8]],
    frost:[['冰晶弹仓','Cryo magazine','loader',.6],['极地装甲','Polar armor','plate',.7],['永冻核心','Permafrost core','slow',1]],
    jurassic:[['猛禽驱动','Raptor drive','engine',.7],['孢子修复','Spore repair','regen',.7],['暴龙之牙','Rex fang','leech',.7]],
    arcade:[['弹跳弹簧','Spring drive','dash',.65],['星辉弹头','Starlight shell','bore',.55],['超频星核','Overdrive star','ultimate',1]],
    cyber:[['量子扳机','Quantum trigger','loader',.6],['电弧模块','Arc module','chain',1],['幽灵协议','Ghost protocol','ultimate',1]],
    dwarf:[['符文重锤','Rune hammer','bore',.6],['工匠契约','Smith pact','discount',.6],['山王之心','Mountain heart','plate',1]]
  };
  const effectText=(key,w,english=false)=>{
    const pct=v=>Math.round(v*1000)/10+'%';
    if(english)return ({bore:`+${pct(.25*w)} damage per level`,loader:`−${pct(1-Math.pow(.88,w))} reload interval per level`,ultimate:`+${(.25*w).toFixed(2)} mech charge/s per level`,engine:`+${pct(.12*w)} move speed per level`,blast:`+${(28*w).toFixed(1)} blast radius per level (cap 100)`,regen:`+${(2*w).toFixed(1)} HP/s per level`,plate:`+${(45*w).toFixed(1)} maximum HP per level; heals on pickup`,slow:'Slow duration: 1.5 + 0.3 × level seconds',leech:`+${pct(.12*w)} life steal per level (cap 50%)`,dash:`−${pct(1-Math.pow(.8,w))} traversal cooldown per level`,chain:'Chain damage: 35% + 10% × level',discount:`−${pct(1-Math.pow(.8,w))} build cost per level`})[key];
    return ({bore:`每级伤害 +${pct(.25*w)}`,loader:`每级射击间隔 −${pct(1-Math.pow(.88,w))}`,ultimate:`每级大招充能 +${(.25*w).toFixed(2)}/秒`,engine:`每级移速 +${pct(.12*w)}`,blast:`每级爆炸范围 +${(28*w).toFixed(1)}（总上限 100）`,regen:`每级每秒修复 +${(2*w).toFixed(1)}`,plate:`每级耐久 +${(45*w).toFixed(1)}`,slow:'减速时间：1.5 + 0.3×等级 秒',leech:`每级吸血 +${pct(.12*w)}（总上限 50%）`,dash:`每级地形技能冷却 −${pct(1-Math.pow(.8,w))}`,chain:'连锁伤害：35% + 10%×等级',discount:`每级建造成本 −${pct(1-Math.pow(.8,w))}`})[key];
  };
  const GEAR={};
  CARDS.forEach(c=>GEAR[c[0]]={id:c[0],fx:c[0],branch:c[5],effects:{[c[0]]:1}});
  for(const [theme,items] of Object.entries(BIOME_GEAR))items.forEach(([zh,en,key,weight],i)=>{
    const id=theme+i,branch=['plate','regen','engine','dash'].includes(key)?'guard':['discount','ultimate','chain'].includes(key)?'engineer':'fire';
    CARDS.push([id,zh,en,effectText(key,weight),effectText(key,weight,true),branch]);
    GEAR[id]={id,fx:id,theme,branch,effects:{[key]:weight}};
  });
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
    siege:{zh:'核心攻城',en:'Core siege',target:5000,unit:'HP',hint:'击破任一护盾塔，摧毁敌方核心才获胜。击杀、Boss 与占点提供升级和支援。',hintEn:'Break a shield generator, then destroy the enemy core. Kills, bosses and relay control provide upgrades and support.'},
    ranked:{zh:'攻城排位',en:'Ranked siege',target:5000,unit:'HP',hint:'同样以摧毁核心获胜；本机积分胜 +22 / 负 −14，非服务器认证排位。',hintEn:'Core destruction wins. Local rating +22 / −14; not server-certified.'},
    deathmatch:{zh:'团队歼灭',en:'Team elimination',target:20,unit:'KO',hint:'先击毁 20 辆敌方玩家或 AI 主战车。',hintEn:'First team to eliminate 20 enemy player or AI main tanks wins.'},
    football:{zh:'装甲足球',en:'Armored football',target:2,unit:'GOAL',hint:'用车体或炮弹推球，先攻入对方球门两次。',hintEn:'Push or shoot the ball into the enemy goal twice to win.'},
    zone:{zh:'占点突围',en:'Relay control',target:45,unit:'SEC',hint:'独占中继累计 45 秒；双方争夺时停止计分。',hintEn:'Hold the relay for 45 seconds. Contested time does not count.'}
  };
  const CHASSIS={
    assault:{zh:'破城者',en:'Breaker',hp:190,speed:122,cost:1,skill:'爆破冲锋：摧毁前方岩障并铺设熔渣通道',skillEn:'Breach obstacles and create a slag crossing',ult:'泰坦机甲 · 破碎强化掩体 / 重炮 / 减伤',ultEn:'Titan · shatter reinforced cover / heavy cannon / armor'},
    engineer:{zh:'筑垒师',en:'Architect',hp:150,speed:128,cost:.8,skill:'架桥阵列：跨河与熔岩建造永久桥梁',skillEn:'Deploy a permanent river or lava bridge',ult:'工匠机甲 · 穿越强化掩体 / 电弧 / 修复',ultEn:'Artificer · phase through reinforced cover / arc / repair'},
    scout:{zh:'游隼',en:'Peregrine',hp:125,speed:155,cost:1,skill:'矢量飞跃：越过地形，自动寻找安全落点',skillEn:'Leap over terrain to a safe landing',ult:'天隼机甲 · 起跳越障 / 双射 / 高速',ultEn:'Falcon · vault obstacles / twin shots / speed'},
    bulwark:{zh:'堡垒重坦',en:'Bulwark',hp:230,speed:103,cost:1,rig:'assault',damage:1.16,reload:1.22,skill:'履带破障与熔渣通道',skillEn:'Tracked breach and slag crossing',ult:'泰坦重装 · 慢速重炮 / 装甲',ultEn:'Titan heavy armor / slow, hard-hitting cannon'},
    warden:{zh:'工蜂战车',en:'Warden',hp:135,speed:140,cost:.7,rig:'engineer',damage:.89,reload:.86,skill:'架桥与低成本工事',skillEn:'Bridge construction and cheaper towers',ult:'工匠轻型 · 电弧 / 修复',ultEn:'Light Artificer / arc and repair'},
    raptor:{zh:'迅猎轻坦',en:'Raptor',hp:108,speed:172,cost:1,rig:'scout',damage:.83,reload:.78,skill:'高速矢量飞跃',skillEn:'High-speed vector leap',ult:'天隼突击 · 快速双射',ultEn:'Falcon striker / rapid twin fire'}
  };
  const rig=p=>CHASSIS[p.chassis]?.rig||p.chassis;
  const COMBAT={autoRange:280,botRange:240,botReaction:.65,botSpread:.14,botDamage:18,botReload:.9,
    botMove:.72,botSupportDelay:18};
  class SiegeSim{
    constructor({seed=1,theme='foundry',humans=[0],rule='siege',chassis='assault',support='strike',autoFire=true,loadouts={}}={}){
      this.seed=seed>>>0||1;this.rng=this.seed;this.nextId=10;this.inputs={};
      rule=RULES[rule]?rule:'siege';const world=World.generate(this.seed,theme);theme=world.theme;
      this.s={version:VERSION,seed:this.seed,theme,rule,tick:0,time:0,round:1,phase:'build',remaining:10,winner:null,
        cores:[{id:'c0',team:0,x:CX,y:H-64,hp:5000,maxHp:5000,r:27},{id:'c1',team:1,x:CX,y:64,hp:5000,maxHp:5000,r:27}],
        loot:[],wave:0,
        parts:[180,180],tanks:[],towers:[],bullets:[],raiders:[],effects:[],kills:[0,0],damage:[0,0],
        energy:[35,35],orders:[],score:[0,0],relay:{x:CX,y:CY,r:64,owner:-1,contested:false},
        ball:{x:CX,y:CY,vx:0,vy:0,r:12,lock:0},covers:[],waveClock:0,notice:''};
      Object.assign(this.s,world);
      for(let team=0;team<2;team++)for(const fort of World.forts(team))
        this.s.towers.push({id:this.nextId++,team,...fort,fixed:true,r:18,hp:300,maxHp:300,level:1,cd:2,dir:team?Math.PI/2:-Math.PI/2,flash:0,stun:0});
      for(let i=0;i<4;i++){
        const selected=loadouts[i]||{chassis:humans.includes(i)?chassis:chassisIds[(this.seed%6+i*2+(i===3))%6],support,autoFire},c=Object.hasOwn(CHASSIS,selected.chassis)?selected.chassis:'assault',def=CHASSIS[c];
        const p={id:i,team:i%2,human:humans.includes(i),chassis:c,support:['strike','repair','emp'].includes(selected.support)?selected.support:'strike',
          r:14,hp:def.hp,maxHp:def.hp,dead:0,cd:0,dashCd:0,dashTime:0,inv:1,stun:0,
          autoFire:selected.autoFire!==false,botSupportCd:12,
          mods:{},choices:[],chosen:true,buildType:0,actionCd:0,flash:0,kills:0,ult:30,mech:0,leap:null};
        this.spawn(p);this.s.tanks.push(p);
      }
    }
    spawn(p){p.x=CX+(p.id<2?0:p.team?36:-36);const y=p.id<2?178:208;p.y=p.team?y:H-y;p.dir=p.team?Math.PI/2:-Math.PI/2;p.aimDir=p.dir;
      p.autoTarget=null;p.botTarget=null;p.botReaction=COMBAT.botReaction;p.path=null;p.navCd=0;p.slow=0;p.burn=0;p.mech=0;p.leap=null;
      p.stride=0;p.motion=0;p.shotAt=null;p.hitAt=null;p.landedAt=null;}
    save(){return JSON.parse(JSON.stringify({version:VERSION,s:this.s,rng:this.rng,nextId:this.nextId}));}
    static restore(data){
      if(data?.version!==VERSION||data.s?.version!==VERSION||!RULES[data.s.rule]||data.s.tanks?.length!==4||!Number.isInteger(data.rng)||!Number.isInteger(data.nextId))throw Error('Invalid save');
      const sim=new SiegeSim({seed:data.s.seed});sim.s=JSON.parse(JSON.stringify(data.s));sim.rng=data.rng;sim.nextId=data.nextId;
      return sim;
    }
    scores(){return scores(this.s);}
    random(){let x=this.rng;x^=x<<13;x^=x>>>17;x^=x<<5;this.rng=x>>>0;return this.rng/4294967296;}
    setInput(id,input){
      if(!Number.isInteger(id)||!this.s.tanks[id]||!input||typeof input!=='object')return false;
      this.inputs[id]={x:Number.isFinite(input.x)?clamp(input.x,-1,1):0,y:Number.isFinite(input.y)?clamp(input.y,-1,1):0,fire:input.fire===true};
      return true;
    }
    branch(p,key){return Object.entries(p.mods||{}).reduce((sum,[id,lv])=>sum+(GEAR[id]?.branch===key?Math.min(5,lv):0),0);}
    mod(p,k){
      const bonus={bore:['fire',6,.4],loader:['fire',12,.5],regen:['guard',6,1],engine:['guard',12,.5],discount:['engineer',6,1],ultimate:['engineer',12,1]}[k];
      return Object.entries(p.mods||{}).reduce((sum,[id,lv])=>sum+Math.min(5,lv)*(GEAR[id]?.effects[k]||0),0)+(bonus&&this.branch(p,bonus[0])>=bonus[1]?bonus[2]:0);
    }
    pool(p){return Object.values(GEAR).filter(g=>(!g.theme||g.theme===this.s.theme)&&(!p||(p.mods[g.id]||0)<5));}
    upgrade(p,key,levels=1){
      if(!Object.hasOwn(GEAR,key)||(p.mods[key]||0)>=5)return false;
      if(!Number.isInteger(levels)||levels<1||levels>3)return false;
      const branch=GEAR[key].branch,level=this.branch(p,branch);
      const before=this.mod(p,'plate'),addedLevels=Math.min(levels,5-(p.mods[key]||0));p.mods[key]=(p.mods[key]||0)+addedLevels;
      const added=(this.mod(p,'plate')-before)*45;p.maxHp+=added;p.hp=Math.min(p.maxHp,p.hp+added);
      if(key==='income')this.s.parts[p.team]+=90*addedLevels;
      this.gearEffect(p,GEAR[key].fx,70,true);
      for(const [i,threshold] of [6,12].entries())if(level<threshold&&level+addedLevels>=threshold)
        this.gearEffect(p,({fire:['bore','loader'],guard:['regen','engine'],engineer:['discount','ultimate']})[branch][i],88);
      return true;
    }
    shielded(core){return this.s.towers.filter(t=>t.generator&&t.team===core.team&&t.hp>0).length===2;}
    drop(target,team){
      if(team<0)return;
      let rarities=[];
      if(target.rank==='boss')rarities=['epic','epic',this.random()<.4?'legendary':'epic'];
      else if(target.rank==='elite'&&this.random()<.65)rarities=Array.from({length:this.random()<.45?2:1},()=>this.random()<.2?'legendary':'epic');
      else if(!target.rank&&this.random()<.12)rarities=['rare'];
      for(const [i,rarity] of rarities.entries()){
        const pool=this.pool(null),gear=pool[Math.floor(this.random()*pool.length)];
        const level=LOOT_LEVELS[rarity],x=clamp(target.x+(i-(rarities.length-1)/2)*36,30,W-30),y=clamp(target.y,30,H-30);
        this.s.loot.push({id:this.nextId++,x,y,team,key:gear.id,rarity,level,ttl:90});
        Object.assign(this.effect(x,y,'equipment',team),{key:gear.id,level,rarity,ttl:.9,size:38});
      }
    }
    teamMod(team,k){return this.s.tanks.filter(p=>p.team===team).reduce((n,p)=>n+this.mod(p,k),0);}
    effect(x,y,type='hit',team=-1){const e={id:this.nextId++,x,y,type,team,ttl:type.startsWith('order-')?.65:type==='boom'?.55:.2};this.s.effects.push(e);return e;}
    gearVariant(p,key){return Object.keys(p?.mods||{}).find(id=>GEAR[id]?.theme&&GEAR[id].effects[key])||key;}
    gearEffect(p,key,size=36,exact=false){Object.assign(this.effect(p.x,p.y,'gear',p.team),{key:exact?key:this.gearVariant(p,key),size,ttl:.64,owner:p.id});}
    landingClear(p,x,y){return !this.blocked(x,y,p.r)&&![...this.s.towers,...this.s.tanks].some(t=>t!==p&&t.hp>0&&Math.hypot(t.x-x,t.y-y)<p.r+(t.r||16));}
    static buildSite(s,p,value){return SiegeSim.prototype.buildSite.call({s,blocked:SiegeSim.prototype.blocked,nearest:SiegeSim.prototype.nearest},p,value);}
    buildSite(p,value){
      if(!p?.human)return {ok:false,reason:'player'};
      const direct=Number.isFinite(value?.x)&&Number.isFinite(value?.y);
      const point=direct?{x:Math.round(value.x),y:Math.round(value.y)}:{x:Math.round(p.x+Math.cos(p.dir)*54),y:Math.round(p.y+Math.sin(p.dir)*54)};
      const near=this.nearest(direct?point:p,this.s.towers.filter(t=>t.team===p.team&&t.hp>0),direct?26:58);
      if(near&&dist(p,near)<=126)return {ok:true,point:near,tower:near};
      if(this.s.towers.filter(t=>!t.fixed&&t.team===p.team&&t.hp>0).length>=2)return {ok:false,reason:'limit'};
      const s=this.s;
      if(dist(p,point)>126||this.blocked(point.x,point.y,22)||[...s.cores,s.relay].some(t=>dist(t,point)<t.r+27)||
        [...s.towers,...s.tanks,...s.raiders].some(t=>t.hp>0&&dist(t,point)<(t.r||16)+24)||
        (s.rule==='football'&&dist(s.ball,point)<38))return {ok:false,reason:'site'};
      return {ok:true,point};
    }
    blocked(x,y,r=14,flight=false,projectile=false){
      if(x<r+16||x>W-r-16||y<r+16||y>H-r-16)return true;
      return (!flight&&World.solid(this.s,x,y,r))||(!flight&&!projectile&&World.hazard(this.s,x,y,r));
    }
    move(p,x,y,dt,speed){
      const n=Math.hypot(x,y);if(n<.01)return;
      x/=Math.max(1,n);y/=Math.max(1,n);p.dir=Math.atan2(y,x);
      const patch=World.surface(this.s,p),d=speed*dt*(patch?World.SURFACES[patch.type].speed:1)*(p.slow>0?.55:1);
      const clear=(x,y)=>!this.blocked(x,y,p.r,p.mech>0)&&![...this.s.tanks,...this.s.towers].some(o=>{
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
      for(let i=1;i<n;i++)if(this.blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,2,false,true))return false;
      return true;
    }
    targets(team){return [...this.s.tanks.filter(p=>p.hp>0&&p.team!==team),...this.s.towers.filter(p=>p.hp>0&&p.team!==team),
      ...this.s.raiders.filter(p=>p.hp>0&&p.team!==team),...this.s.cores.filter(p=>coreRule(this.s.rule)&&p.team!==team&&p.hp>0&&!this.shielded(p))];}
    nearest(p,arr,range=Infinity){let best=null,d=range;for(const o of arr){const v=dist(p,o);if(v<d){best=o;d=v;}}return best;}
    action(id,kind,value){
      const p=this.s.tanks[id];if(!p||this.s.phase==='over')return {ok:false,reason:'phase'};
      if(kind==='autofire'){
        if(!p.human)return {ok:false,reason:'player'};
        p.autoFire=!p.autoFire;p.autoTarget=null;return {ok:true,autoFire:p.autoFire};
      }
      if(kind==='choose'){
        if(this.s.phase!=='build'||p.chosen||!Number.isInteger(value)||value<0||value>=p.choices.length)return {ok:false,reason:'choice'};
        const key=p.choices[value];this.upgrade(p,key);p.chosen=true;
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
      if(kind==='ultimate'){
        if(this.s.phase!=='battle'||p.ult<100||p.mech>0)return {ok:false,reason:'energy'};
        p.ult=0;p.mech=12;p.mechHome={x:p.x,y:p.y};p.inv=.8;p.actionCd=.3;
        p.stride=0;p.motion=0;p.shotAt=null;p.hitAt=null;p.landedAt=null;
        if(rig(p)==='assault')for(const b of this.s.covers)if(Math.hypot(b.x+b.w/2-p.x,b.y+b.h/2-p.y)<105)this.damageCover(b,999,p.team,p.id,true);
        if(rig(p)==='scout')for(let d=190;d>=55;d-=10){const x=p.x+Math.cos(p.dir)*d,y=p.y+Math.sin(p.dir)*d;
          if(this.landingClear(p,x,y)){p.leap={sx:p.x,sy:p.y,x,y,t:0};break;}}
        this.effect(p.x,p.y,'transform',p.team).owner=id;return {ok:true};
      }
      if(kind==='dash'&&p.dashCd<=0&&!p.leap){
        const dx=Math.cos(p.dir),dy=Math.sin(p.dir);
        if(rig(p)==='scout'){
          let landing=null;
          for(let d=180;d>=60;d-=10){const x=p.x+dx*d,y=p.y+dy*d;if(this.landingClear(p,x,y)){landing={x,y};break;}}
          if(!landing)return {ok:false,reason:'landing'};
          p.leap={sx:p.x,sy:p.y,...landing,t:0};p.inv=.65;
        }else{
          const point={x:clamp(p.x+dx*66,50,W-50),y:clamp(p.y+dy*66,70,H-70)};
          if(!this.s.bridges.some(b=>Math.abs(b.x-point.x)<35&&Math.abs(b.y-point.y)<35))this.s.bridges.push({...point,w:160,h:160,permanent:true,team:p.team});
          if(rig(p)==='assault')for(const b of this.s.covers)if(Math.hypot(b.x+b.w/2-point.x,b.y+b.h/2-point.y)<100)this.damageCover(b,999,p.team,p.id);
          this.s.terrainRevision++;this.effect(point.x,point.y,rig(p)==='assault'?'boom':'build',p.team);p.dashTime=.35;
        }
        p.skillAt=this.s.time;if(this.mod(p,'dash'))this.gearEffect(p,'dash');
        p.dashCd=9*Math.pow(.8,this.mod(p,'dash'));p.actionCd=.2;return {ok:true};
      }
      if(kind==='build'){
        const site=this.buildSite(p,value);if(!site.ok)return site;
        const {point,tower}=site;
        const def=TOWERS[tower?tower.type:p.buildType];
        const mode=tower?(tower.hp<tower.maxHp*.85?'repair':tower.level<3?'upgrade':'max'):'build';
        if(mode==='max')return {ok:false,reason:'max'};
        const cost=Math.ceil((mode==='repair'?30:mode==='upgrade'?def.cost*.8:def.cost)*Math.pow(.8,this.mod(p,'discount'))*CHASSIS[p.chassis].cost);
        if(this.s.parts[p.team]<cost)return {ok:false,reason:'parts'};
        this.s.parts[p.team]-=cost;p.actionCd=.4;
        if(tower){if(mode==='upgrade'){tower.level++;tower.maxHp+=65;}tower.hp=tower.maxHp;}
        else this.s.towers.push({id:this.nextId++,team:p.team,x:point.x,y:point.y,r:16,type:p.buildType,
          hp:def.hp,maxHp:def.hp,level:1,cd:.2,dir:p.team?Math.PI/2:-Math.PI/2,flash:0,stun:0});
        this.effect(point.x,point.y,'build',p.team);if(this.mod(p,'discount'))this.gearEffect({x:point.x,y:point.y,team:p.team,id:p.id},'discount');return {ok:true,mode,cost};
      }
      return {ok:false,reason:'cooldown'};
    }
    shoot(p,target=null,tower=false,offset=0){
      const def=tower?TOWERS[p.type]:null,angle=(target?Math.atan2(target.y-p.y,target.x-p.x):p.dir)+offset;
      if(tower)p.dir=angle;else p.aimDir=angle;p.flash=.12;
      if(p.mech>0){p.shotAt=this.s.time;p.shotDir=angle;}
      const bot=!tower&&!p.human,frame=CHASSIS[p.chassis];
      const damage=tower?def.damage*(1+(p.level-1)*.4)*(1+this.teamMod(p.team,'turret')*.2):(bot?COMBAT.botDamage:24)*(frame?.damage||1)*(1+.25*this.mod(p,'bore'))*(p.mech>0?(rig(p)==='assault'?2.1:1.5):1);
      p.cd=tower?def.cd:Math.max(bot?.3:.12,(bot?COMBAT.botReload:.48)*(frame?.reload||1)*Math.pow(.88,this.mod(p,'loader'))*(p.mech>0&&rig(p)==='scout'?.5:1));
      if(tower&&this.teamMod(p.team,'turret'))this.gearEffect(p,'turret',25);
      if(!tower&&this.mod(p,'loader')&&this.s.time-(p.loaderFxAt??-1)>.35){p.loaderFxAt=this.s.time;this.gearEffect(p,'loader',22);}
      this.s.bullets.push({id:this.nextId++,x:p.x+Math.cos(angle)*23,y:p.y+Math.sin(angle)*23,
        vx:Math.cos(angle)*(tower&&p.type===1?240:430),vy:Math.sin(angle)*(tower&&p.type===1?240:430),
        team:p.team,owner:tower?-1:p.id,damage,ttl:tower?def.range/(p.type===1?240:430):1.65,
        blast:tower&&p.type===1?55:!tower?Math.min(100,28*this.mod(p,'blast')):0,mortar:tower&&p.type===1,
        heavy:!tower&&this.mod(p,'bore')>0,status:tower?def.id:p.mech>0&&rig(p)==='engineer'||this.mod(p,'chain')?'tesla':this.mod(p,'slow')?'cryo':null,
        statusLevel:this.mod(p,'chain')||this.mod(p,'slow')||1,tx:target?.x,ty:target?.y});
    }
    autoAttack(p,manual){
      p.autoTarget=null;p.aimDir=p.dir;
      if(this.s.phase!=='battle'||p.hp<=0||p.stun>0)return;
      // Manual shots keep the movement-facing direction, including passes and core attacks.
      if(manual){if(p.cd<=0)this.shoot(p);return;}
      if(!p.autoFire)return;
      const target=this.nearest(p,this.targets(p.team).filter(t=>!(t.inv>0)&&World.visible(this.s,p,t)&&this.line(p,t)),COMBAT.autoRange);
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
      if(target.hp<=0||target.inv>0||target.team===team||(typeof target.id==='string'&&(!coreRule(this.s.rule)||this.shielded(target))))return;
      if(target.mech>0&&rig(target)==='assault')damage*=.6;
      const actual=Math.min(target.hp,damage);target.hp=Math.max(0,target.hp-damage);target.flash=.12;
      if(target.mech>0&&actual>=1)target.hitAt=this.s.time;
      if(team>=0)this.s.damage[team]+=actual;
      const p=this.s.tanks[owner];
      if(actual>=1&&target.mods&&this.mod(target,'plate')&&this.s.time-(target.plateFxAt??-1)>.27){target.plateFxAt=this.s.time;this.gearEffect(target,'plate');}
      if(p?.hp>0&&p.hp<p.maxHp&&this.mod(p,'leech')&&this.s.time-(p.leechFxAt??-1)>.35){p.leechFxAt=this.s.time;this.gearEffect(p,'leech');}
      if(p&&p.hp>0){p.hp=Math.min(p.maxHp,p.hp+actual*Math.min(.5,.12*this.mod(p,'leech')));p.ult=Math.min(100,p.ult+actual*.035);}
      if(target.hp===0){
        this.effect(target.x,target.y,'boom',target.team);
        if(typeof target.id==='number'&&target.id<4){target.dead=5;target.dashTime=0;target.mech=0;target.leap=null;}
        if(target.raider||Number.isInteger(target.id)&&target.id<4)this.drop(target,team);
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
        if(b.status==='cryo'){hit.slow=1.5+Math.min(5,b.statusLevel||1)*.3;this.gearEffect(hit,'slow');}
        if(b.status==='flame'){hit.burn=2;hit.burnTeam=b.team;}
        if(b.status==='tesla'){
          const chained=this.nearest(hit,this.targets(b.team).filter(t=>t!==hit&&this.line(hit,t)),90);
          if(chained){this.hurt(chained,b.damage*Math.min(.9,.35+.1*(b.statusLevel||1)),b.team,b.owner);this.s.effects.push({id:this.nextId++,x:hit.x,y:hit.y,tx:chained.x,ty:chained.y,type:'arc',ttl:.2});this.gearEffect(chained,'chain');}
        }
      }
      if(b.blast)for(const t of this.targets(b.team))if(t!==hit&&dist(b,t)<b.blast+(t.r||14))this.hurt(t,b.damage*.55,b.team,b.owner);
      const owner=this.s.tanks[b.owner];
      if(b.heavy)this.gearEffect(b,this.gearVariant(owner,'bore'),26);
      if(b.blast){
        this.gearEffect(b,this.gearVariant(owner,'blast'),b.blast);
        for(const cover of this.s.covers)if(cover.id!==b.directCover&&cover.hp>0&&Math.hypot(cover.x+cover.w/2-b.x,cover.y+cover.h/2-b.y)<b.blast+cover.w/2)this.damageCover(cover,b.damage,b.team,b.owner,false,b);
      }
      b.ttl=0;
    }
    damageCover(b,damage,team,owner=-1,breach=false,shell=null){
      if(b.permanent||(b.armored&&!breach))return;
      if(b.hp<=0)return;
      const cx=b.x+b.w/2,cy=b.y+b.h/2;
      if(b.material==='brick'&&shell){
        const dx=shell.mortar?cx-shell.x:shell.vx,dy=shell.mortar?cy-shell.y:shell.vy;
        const angle=Math.atan2(dy||0,dx||0);
        b.hp--;if(b.hp===1)b.impact=angle;
        Object.assign(this.effect(cx,cy,'brick',team),{angle,broken:b.hp===0,ttl:.52,size:b.w});
      }else b.hp=Math.max(0,b.hp-damage);
      if(b.hp>0)return;
      this.s.terrainRevision++;if(b.material!=='brick'||!shell)this.effect(cx,cy,'boom',team);
      if(b.crossing)this.s.bridges.push({x:cx,y:CY,w:90,h:160,permanent:true});
      for(const p of this.s.tanks){p.path=null;p.navCd=0;}
      if(b.material==='barrel'){
        const point={x:b.x+b.w/2,y:b.y+b.h/2};
        for(const p of [...this.s.tanks,...this.s.towers,...this.s.raiders])if(dist(point,p)<82)this.hurt(p,48,-1);
        for(const other of this.s.covers)if(other!==b&&other.hp>0&&Math.hypot(other.x+other.w/2-point.x,other.y+other.h/2-point.y)<85)this.damageCover(other,70,team,owner);
      }
    }
    navigate(p,dest,dt,speed){
      // Deterministic V2-sized grid routing handles cover and constructed towers.
      p.navCd=(p.navCd||0)-dt;
      if(p.navCd<=0||!p.path?.length){
        p.navCd=.7;
        const cell=o=>clamp(Math.floor(o.y/TILE),1,ROWS-2)*COLS+clamp(Math.floor(o.x/TILE),1,COLS-2);
        const start=cell(p),goal=cell(dest),queue=[start],seen=new Map([[start,-1]]);let end=start,best=Infinity;
        for(let q=0;q<queue.length;q++){
          const n=queue[q],x=(n%COLS)*TILE+TILE/2,y=Math.floor(n/COLS)*TILE+TILE/2,d=Math.hypot(x-dest.x,y-dest.y);
          if(d<best){best=d;end=n;}if(n===goal)break;
          for(const v of [n-COLS,n+COLS,n-1,n+1]){
            const xx=(v%COLS)*TILE+TILE/2,yy=Math.floor(v/COLS)*TILE+TILE/2;
            if(seen.has(v)||this.blocked(xx,yy,p.r,p.mech>0)||this.s.towers.some(t=>t.hp>0&&Math.hypot(t.x-xx,t.y-yy)<30))continue;
            seen.set(v,n);queue.push(v);
          }
        }
        p.path=[];while(end!==start&&end!==-1){p.path.unshift({x:(end%COLS)*TILE+TILE/2,y:Math.floor(end/COLS)*TILE+TILE/2});end=seen.get(end);}
      }
      while(p.path?.length&&dist(p,p.path[0])<8)p.path.shift();
      const to=p.path?.[0]||dest;this.move(p,to.x-p.x,to.y-p.y,dt,speed);
    }
    ai(p,dt){
      if(this.s.phase==='build'){
        if(!p.chosen)this.action(p.id,'choose',Math.floor(this.random()*p.choices.length));
        const point={x:CX+(p.id<2?36:-36)*(p.team?-1:1),y:p.team?230:H-230};
        if(dist(p,point)>45)this.navigate(p,point,dt,CHASSIS[p.chassis].speed*.75);
        return;
      }
      const s=this.s,target=this.nearest(p,this.targets(p.team).filter(t=>!(t.inv>0)&&World.visible(s,p,t)&&this.line(p,t)),COMBAT.botRange);
      let dest,ballShot=null;
      if(s.rule==='football'){
        const ball=s.ball,goal=s.cores[1-p.team],dx=ball.x-goal.x,dy=ball.y-goal.y,n=Math.hypot(dx,dy)||1;
        dest={x:clamp(ball.x+dx/n*38,32,W-32),y:clamp(ball.y+dy/n*38,32,H-32)};
        if(dist(p,dest)<22){dest=ball;ballShot=ball;}
      }else if(s.rule==='zone'){dest={x:CX+(p.id<2?-22:22)*(p.team?-1:1),y:CY+(p.team?-18:18)};}
      else if(s.rule==='deathmatch')dest=this.nearest(p,s.tanks.filter(t=>t.team!==p.team&&t.hp>0&&World.visible(s,p,t)))||s.relay;
      else dest=this.shielded(s.cores[1-p.team])?this.nearest(p,s.towers.filter(t=>t.generator&&t.team!==p.team&&t.hp>0)):s.cores[1-p.team];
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
        s.phase='battle';s.remaining=75;s.waveClock=3;s.wave=0;
      }else{
        s.round++;s.phase='build';s.remaining=5;s.bullets=[];s.raiders=[];s.orders=[];s.ball={x:CX,y:CY,vx:0,vy:0,r:12,lock:0};
        for(let team=0;team<2;team++)s.parts[team]+=100;
        for(const p of s.tanks){
          p.hp=p.maxHp;p.dead=0;this.spawn(p);p.inv=1;p.stun=0;p.slow=0;p.burn=0;
          const rngState=this.rng;this.rng=(this.seed^(s.round*2654435761)^(p.id*2246822519))>>>0||1;
          const pool=this.pool(p).map(c=>c.id);p.choices=[];
          for(let j=0;j<3&&pool.length;j++)p.choices.push(pool.splice(Math.floor(this.random()*pool.length),1)[0]);
          this.rng=rngState;p.chosen=p.choices.length===0;
        }
      }
    }
    finish(){const s=this.s,score=this.scores();if(coreRule(s.rule)?s.cores.every(c=>c.hp>0):score.every(n=>n<RULES[s.rule].target))return;s.phase='over';s.winner=score[0]===score[1]?-1:score[0]>score[1]?0:1;s.bullets=[];s.orders=[];}
    objectives(dt){
      const s=this.s,r=s.relay,inside=[0,1].map(team=>s.tanks.some(p=>p.hp>0&&p.team===team&&dist(p,r)<r.r));
      r.contested=inside[0]&&inside[1];r.owner=r.contested||!inside.some(Boolean)?-1:inside[0]?0:1;
      for(let team=0;team<2;team++)s.energy[team]=Math.min(100,s.energy[team]+dt*(r.owner===team?3:1));
      if(s.rule==='zone'&&r.owner>=0)s.score[r.owner]+=dt;
      for(const o of s.orders){
        o.ttl-=dt;if(o.ttl>0)continue;
        if(o.type==='repair'){
          for(const p of [...s.tanks,...s.towers,...s.cores])if(p.team===o.team&&p.hp>0&&dist(p,o)<100)p.hp=Math.min(p.maxHp,p.hp+80);
          this.effect(o.x,o.y,'order-repair',o.team);
        }else{
          if(o.type==='strike')for(const b of s.covers)if(Math.hypot(b.x+b.w/2-o.x,b.y+b.h/2-o.y)<100)this.damageCover(b,100,o.team,o.owner);
          for(const p of this.targets(o.team))if(dist(p,o)<90){
            this.hurt(p,o.type==='strike'?85:15,o.team,o.owner);
            if(o.type==='emp')p.stun=2.5;
          }
          this.effect(o.x,o.y,'order-'+o.type,o.team);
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
      if(Math.abs(b.x-CX)<66&&(b.y<65||b.y>H-65)){
        const team=b.y<65?0:1;s.score[team]++;this.effect(b.x,b.y,'boom',team);
        Object.assign(b,{x:CX,y:CY,vx:0,vy:0,lock:1.5});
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
        }
      }
      for(const p of s.tanks){
        const wasMech=p.mech>0;p.mech=Math.max(0,(p.mech||0)-dt);
        if(wasMech&&!p.mech&&this.blocked(p.x,p.y,p.r)){
          if(p.mechHome&&!this.blocked(p.mechHome.x,p.mechHome.y,p.r))Object.assign(p,p.mechHome);else this.spawn(p);
        }
        if(s.phase==='battle'&&p.hp>0&&p.mech<=0){
          const before=p.ult||0,charge=this.mod(p,'ultimate');
          p.ult=Math.min(100,before+dt*(1.2+.25*charge));
          if(charge&&Math.floor(before/10)!==Math.floor(p.ult/10))this.gearEffect(p,'ultimate');
        }
        if(p.leap){
          p.leap.t+=dt;const f=Math.min(1,p.leap.t/.6);
          p.x=p.leap.sx+(p.leap.x-p.leap.sx)*f;p.y=p.leap.sy+(p.leap.y-p.leap.sy)*f;
          if(f>=1){p.leap=null;if(p.mech>0)p.landedAt=s.time;}
        }
        p.autoTarget=null;p.botSupportCd=Math.max(0,(p.botSupportCd||0)-dt);
        p.cd=Math.max(0,p.cd-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.dashTime=Math.max(0,p.dashTime-dt);
        p.actionCd=Math.max(0,p.actionCd-dt);p.inv=Math.max(0,p.inv-dt);p.flash=Math.max(0,p.flash-dt);p.stun=Math.max(0,p.stun-dt);
        if(p.mech>0)p.motion=Math.max(0,(p.motion||0)-dt*7);
        if(p.hp<=0){p.dead-=dt;if(p.dead<=0){p.hp=p.maxHp;this.spawn(p);p.inv=1.5;}continue;}
        if(p.stun>0)continue;
        const regen=this.mod(p,'regen');
        if(regen&&p.hp<p.maxHp&&s.time-(p.regenFxAt??-1)>.9){p.regenFxAt=s.time;this.gearEffect(p,'regen');}
        p.hp=Math.min(p.maxHp,p.hp+(regen*2+(p.mech>0&&rig(p)==='engineer'?7:0))*dt);
        if(p.leap)continue;
        const fromX=p.x,fromY=p.y;
        if(!p.human)this.ai(p,dt);
        else{
          const i=this.inputs[p.id]||{x:0,y:0,fire:false};
          this.move(p,i.x,i.y,dt,CHASSIS[p.chassis].speed*(1+.12*this.mod(p,'engine'))*(p.dashTime>0?2:1)*(p.mech>0?(rig(p)==='scout'?1.7:1.3):1));
          this.autoAttack(p,i.fire);
        }
        if(p.mech>0&&dt>0){
          const d=Math.hypot(p.x-fromX,p.y-fromY);
        if(d>1&&this.mod(p,'engine')&&s.time-(p.engineFxAt??-1)>.27){p.engineFxAt=s.time;this.gearEffect(p,'engine',22);}
          p.stride=((p.stride||0)+d)%720;
          p.motion=Math.max(p.motion,Math.min(1,d/(dt*95)));
        }
      }
      if(s.phase==='battle'){
        s.waveClock-=dt;
        if(s.waveClock<=0){
          s.waveClock=18;s.wave++;
          for(let team=0;team<2;team++){
            if(s.raiders.filter(r=>r.team===team&&r.hp>0).length>=8)continue;
            const rank=s.round%3===0&&s.wave===1?'boss':s.wave%2===0?'elite':null;
            const hp=(rank==='boss'?700:rank==='elite'?190:65)+Math.min(12,s.round)*10;
            s.raiders.push({id:this.nextId++,team,targetTeam:1-team,rank,
              raider:true,chassis:rank==='boss'?'bulwark':rank==='elite'?'warden':'raptor',x:CX+(team?-48:48),y:team?240:H-240,r:rank==='boss'?23:14,hp,maxHp:hp,dir:team?Math.PI/2:-Math.PI/2,cd:1,flash:0,stun:0});
          }
        }
        for(const t of s.towers){
          t.cd-=dt;t.flash=Math.max(0,t.flash-dt);t.stun=Math.max(0,(t.stun||0)-dt);if(t.hp<=0||t.cd>0||t.stun>0)continue;
          const def=TOWERS[t.type];
          if(t.type===2){
            const allies=[...s.tanks,...s.towers,...s.cores].filter(p=>p.team===t.team&&p.hp>0&&p.hp<p.maxHp&&dist(p,t)<def.range);
            for(const p of allies)p.hp=Math.min(p.maxHp,p.hp+9*t.level*(1+.35*this.teamMod(t.team,'medic')));
            if(allies.length){this.effect(t.x,t.y,'repair',t.team);if(this.teamMod(t.team,'medic'))for(const a of allies.slice(0,4))this.gearEffect(a,'medic');}t.cd=1;
          }else{
            const target=this.nearest(t,this.targets(t.team).filter(p=>World.visible(s,t,p)&&(t.type===1||this.line(t,p))),def.range);
            if(target)this.shoot(t,target,true);
          }
        }
        for(const r of s.raiders){
          if(r.hp<=0)continue;r.cd-=dt;r.flash=Math.max(0,r.flash-dt);r.stun=Math.max(0,r.stun-dt);if(r.stun>0)continue;
          const core=s.cores[r.targetTeam];
          const candidates=this.targets(r.team).filter(t=>World.visible(s,r,t));
          const target=this.nearest(r,candidates.filter(p=>this.line(r,p)),155);
          if(target){r.dir=Math.atan2(target.y-r.y,target.x-r.x);if(r.cd<=0){
            r.cd=r.rank==='boss'?1.2:1.8;s.bullets.push({id:this.nextId++,x:r.x,y:r.y,vx:Math.cos(r.dir)*240,vy:Math.sin(r.dir)*240,team:r.team,
              targetTeam:r.targetTeam,owner:-1,damage:r.rank==='boss'?22:9,ttl:.8,blast:0});}}
          else{
            this.navigate(r,this.nearest(r,candidates)||core,dt,46);
          }
        }
        // Relative swept segments catch fast crossing shells between simulation frames.
        for(let i=0;i<s.bullets.length;i++)for(let j=i+1;j<s.bullets.length;j++){
          const a=s.bullets[i],b=s.bullets[j];if(a.ttl<=0||b.ttl<=0||a.team===b.team)continue;
          const dx=a.x-b.x,dy=a.y-b.y,vx=(a.vx-b.vx)*dt,vy=(a.vy-b.vy)*dt;
          const t=clamp(-(dx*vx+dy*vy)/(vx*vx+vy*vy||1),0,1);
          if(Math.hypot(dx+vx*t,dy+vy*t)<7){a.ttl=0;b.ttl=0;this.effect(a.x+a.vx*dt*t,a.y+a.vy*dt*t,'cancel');}
        }
        for(const b of s.bullets){
          if(b.ttl<=0)continue;
          b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(s.rule==='football'&&s.ball.lock<=0&&dist(b,s.ball)<s.ball.r+5){
            s.ball.vx+=b.vx*.5;s.ball.vy+=b.vy*.5;b.ttl=0;this.effect(b.x,b.y);continue;
          }
          if(b.mortar){if(b.ttl<=0||Math.hypot(b.x-b.tx,b.y-b.ty)<8)this.explode(b,null);continue;}
          if(this.blocked(b.x,b.y,2,false,true)){
            const cover=s.covers.find(c=>c.hp>0&&World.intersects(c.points,b.x,b.y,2));
            if(cover){b.directCover=cover.id;this.damageCover(cover,b.damage,b.team,b.owner,false,b);}
            this.explode(b,null);continue;
          }
          const targets=b.team<0?[...s.tanks,...s.towers,...(s.rule==='siege'?s.cores:[])].filter(p=>p.team===b.targetTeam&&p.hp>0):this.targets(b.team);
          const hit=targets.find(p=>dist(b,p)<(p.r||14)+3);
          if(hit)this.explode(b,hit);
        }
        s.bullets=s.bullets.filter(b=>b.ttl>0).slice(-240);s.raiders=s.raiders.filter(r=>r.hp>0);
        s.towers=s.towers.filter(t=>t.hp>0);
        this.objectives(dt);
        for(const loot of s.loot){
          loot.ttl-=dt;
          const collector=this.nearest(loot,s.tanks.filter(p=>p.hp>0&&p.team===loot.team&&(p.human||!s.tanks.some(t=>t.team===p.team&&t.human))),38);
          if(collector){
            const levels=LOOT_LEVELS[loot.rarity]||1,before=collector.mods[loot.key]||0;
            this.upgrade(collector,loot.key,levels);
            const added=(collector.mods[loot.key]||0)-before,overflow=levels-added;
            s.parts[loot.team]+=30*overflow;
            Object.assign(this.effect(collector.x,collector.y,'equipment',loot.team),{key:loot.key,level:levels,rarity:loot.rarity,ttl:.9,size:58,pickup:true,owner:collector.id,added,overflow});
            loot.ttl=0;
          }
        }
        s.loot=s.loot.filter(l=>l.ttl>0);
      }
      if(coreRule(s.rule)?s.cores.some(c=>c.hp<=0):this.scores().some(v=>v>=RULES[s.rule].target))this.finish();else if(s.remaining<=0)this.nextPhase();
    }
  }
  function coreRule(rule){return rule==='siege'||rule==='ranked';}
  function scores(s){return coreRule(s.rule)?s.cores.map(c=>c.hp):s.rule==='deathmatch'?s.kills:s.score;}
  const api={SiegeSim,CARDS,GEAR,LOOT_LEVELS,TOWERS,RULES,CHASSIS,COMBAT,W,H,VERSION,STEP,dist,rig,coreRule,scores};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.Ironclash=api;
})(typeof window==='undefined'?globalThis:window);
