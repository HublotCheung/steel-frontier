// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
/* ============================================================
     0. 常量与工具
  ============================================================ */
  const VERSION = '2.15.0';
  const VIEW_W = 1000, VIEW_H = 740;
  const COLS = 24, ROWS = 24, TILE = 28;
  const TANK_UNIT = TILE;          // 坦克车体大小 = 1 个砖块单元，所有行进/破坏最小单元
  const TANK_HALF = TANK_UNIT / 2;
  const FIELD = { x: 20, y: 34, w: COLS * TILE, h: ROWS * TILE };
  const HUD = { x: 716, y: 34, w: 264, h: 672 };
  const TAU = Math.PI * 2;
  const STEP = 1 / 60;

  const EMPTY = 0, BRICK = 1, STEEL = 2, WATER = 3, TREE = 4, BASE = 5, ENEMY_BASE = 6;
  const DIRS = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];
  const BASE_CENTER = { x: FIELD.x + 12 * TILE, y: FIELD.y + 23 * TILE };
  const BASE_RING = [[10,21],[11,21],[12,21],[13,21],[10,22],[13,22],[10,23],[13,23]];
  const BASE_TILES = [[11,22],[12,22],[11,23],[12,23]];
  const ENEMY_BASE_CENTER = { x: FIELD.x + 12 * TILE, y: FIELD.y + 2 * TILE };
  const ENEMY_RING = [[10,0],[11,0],[12,0],[13,0],[10,1],[13,1],[10,2],[13,2],[10,3],[11,3],[12,3],[13,3]];
  const ENEMY_BASE_TILES = [[11,1],[12,1],[11,2],[12,2]];
  const ENEMY_RING_SET = new Set(ENEMY_RING.map(([x,y]) => x + ',' + y));
  const BASE_RING_SET = new Set(BASE_RING.map(([x,y]) => x + ',' + y));
  const ENEMY_CORE_HP = { easy:14, normal:18, hard:22, hell:26 };
  const SPAWN_POINTS = [
    { x: FIELD.x + 1.5 * TILE, y: FIELD.y + 5.5 * TILE },
    { x: FIELD.x + 11.5 * TILE, y: FIELD.y + 5.5 * TILE },
    { x: FIELD.x + 22.5 * TILE, y: FIELD.y + 5.5 * TILE }
  ];
  const PLAYER_SPAWNS = [
    { x: FIELD.x + 9.5 * TILE, y: FIELD.y + 22.5 * TILE },
    { x: FIELD.x + 14.5 * TILE, y: FIELD.y + 22.5 * TILE }
  ];
  const TOUCH_SKILL_POS = { x: FIELD.x + FIELD.w - 56, y: FIELD.y + FIELD.h - 158 };
  const TOUCH_ULT_POS = { x: FIELD.x + FIELD.w - 56, y: FIELD.y + FIELD.h - 228 };
  const TOUCH_TAC_POS = { x: FIELD.x + FIELD.w - 56, y: FIELD.y + FIELD.h - 298 };

  const COLORS = {
    bg:'#05090f', field:'#08111c', line:'rgba(96,190,210,.16)',
    cyan:'#45e6d0', amber:'#ffb648', red:'#ff5d68',
    text:'#e9f6ff', muted:'#7f98ad'
  };
  const C = COLORS;

  const PAINTS = [
    { id:'cyan',   main:'#3fe6cf', glow:'#a5fff2', label:'极光青' },
    { id:'lime',   main:'#8ee85a', glow:'#d8ffb4', label:'荒野绿' },
    { id:'amber',  main:'#ffbe4d', glow:'#ffe4a8', label:'熔金'   },
    { id:'violet', main:'#c08bff', glow:'#ead4ff', label:'幻紫'   }
  ];

  const DIFF_ORDER = ['easy','normal','hard','hell'];
  const DIFFICULTIES = {
    easy: {
      id:'easy', name:'简单', en:'EASY', color:'#7dff9e',
      desc:'敌军规模较小，核心更耐久，适合熟悉战场',
      lives:5, baseHp:3, shieldBonus:1.5,
      enemyBase:6, enemyStep:1.4, maxAlive:3, spawnBase:1.95, spawnStep:0.035,
      hpBonus:0, speedMul:0.9, cdMul:1.15, drop:0.18, bossHpMul:0.8, scoreMul:0.8, reviveDrop:0.035, coreCharges:3
    },
    normal: {
      id:'normal', name:'正常', en:'NORMAL', color:'#ffcf5c',
      desc:'标准战场配置，敌军与补给节奏均衡',
      lives:3, baseHp:2, shieldBonus:0,
      enemyBase:8, enemyStep:2, maxAlive:4, spawnBase:1.65, spawnStep:0.05,
      hpBonus:0, speedMul:1, cdMul:1, drop:0.13, bossHpMul:1, scoreMul:1, reviveDrop:0.045, coreCharges:4
    },
    hard: {
      id:'hard', name:'困难', en:'HARD', color:'#ff9a5c',
      desc:'敌军更多、更硬、更快，护盾时间缩短',
      lives:2, baseHp:2, shieldBonus:-0.5,
      enemyBase:10, enemyStep:2.5, maxAlive:5, spawnBase:1.35, spawnStep:0.06,
      hpBonus:1, speedMul:1.08, cdMul:0.88, drop:0.10, bossHpMul:1.3, scoreMul:1.25, reviveDrop:0.055, coreCharges:5
    },
    hell: {
      id:'hell', name:'地狱', en:'HELL', color:'#ff5d68',
      desc:'钢铁洪流，仅有一条生命；每波都是硬仗',
      lives:1, baseHp:1, shieldBonus:-1,
      enemyBase:12, enemyStep:3, maxAlive:6, spawnBase:1.1, spawnStep:0.07,
      hpBonus:1, speedMul:1.18, cdMul:0.75, drop:0.08, bossHpMul:1.6, scoreMul:1.6, reviveDrop:0.065, coreCharges:6
    }
  };

  const THEMES = [
    {
      id:'industrial', name:'工业废墟', en:'INDUSTRIAL', accent:'#45e6d0',
      floor:'#08111c', floorGlow:'rgba(34,110,120,.10)',
      grid:'rgba(90,180,200,.045)', gridBold:'rgba(90,190,210,.07)', dot:'120,220,240',
      brick:{ mortar:'#2a120c', base:'#8c4630', alt:'#7d3d2a', hi:'rgba(196,106,69,.55)', edge:'rgba(255,160,110,.12)', chip:'rgba(255,190,140,.12)' },
      steel:{ shadow:'rgba(0,0,0,.28)', base:'#33475a', top:'#4a6278', light:'#8ea9c1', dark:'#1e2c3a', rivet:'#a8c1d6', shine:'rgba(190,225,255,.12)' },
      water:{ base:'#082335', tint:'rgba(20,80,110,.45)', wave:'rgba(70,180,230,.20)', hi:'rgba(100,220,255,.30)', spark:'rgba(180,240,255,.35)' },
      tree:{ ground:'#0c2418', colors:['#1c5a3d','#28754b','#2f8655'], light:'rgba(120,220,150,.16)' },
      gen:{ brick:0.62, steel:0.10, tree:0.13, water:0.07, empty:0.08, trees:3, waters:1, steels:2 }
    },
    {
      id:'desert', name:'赤沙油田', en:'DESERT', accent:'#ffb648',
      floor:'#171008', floorGlow:'rgba(180,110,50,.12)',
      grid:'rgba(240,180,110,.05)', gridBold:'rgba(240,180,110,.09)', dot:'250,220,170',
      brick:{ mortar:'#2a1608', base:'#a8703f', alt:'#956036', hi:'rgba(255,200,130,.5)', edge:'rgba(255,200,130,.12)', chip:'rgba(255,220,160,.12)' },
      steel:{ shadow:'rgba(0,0,0,.32)', base:'#5b4a36', top:'#7b6649', light:'#b39a74', dark:'#33271a', rivet:'#d0b68c', shine:'rgba(255,220,160,.10)' },
      water:{ base:'#0a2a2a', tint:'rgba(20,90,80,.4)', wave:'rgba(80,210,180,.22)', hi:'rgba(140,255,220,.3)', spark:'rgba(220,255,240,.35)' },
      tree:{ ground:'#2a2410', colors:['#4d6b2a','#6b8a34','#87a440'], light:'rgba(230,220,120,.18)' },
      gen:{ brick:0.70, steel:0.07, tree:0.07, water:0.06, empty:0.10, trees:1, waters:1, steels:1 }
    },
    {
      id:'snow', name:'极寒雪原', en:'FROSTLINE', accent:'#8fd8ff',
      floor:'#0a141e', floorGlow:'rgba(90,160,200,.12)',
      grid:'rgba(160,220,255,.06)', gridBold:'rgba(160,220,255,.10)', dot:'200,240,255',
      brick:{ mortar:'#16222e', base:'#6b8494', alt:'#5a7182', hi:'rgba(220,245,255,.55)', edge:'rgba(200,245,255,.16)', chip:'rgba(230,250,255,.16)' },
      steel:{ shadow:'rgba(0,0,0,.3)', base:'#3c5568', top:'#57748a', light:'#a8c8dd', dark:'#223440', rivet:'#d6ecf7', shine:'rgba(220,245,255,.18)' },
      water:{ base:'#12384a', tint:'rgba(40,110,130,.35)', wave:'rgba(150,230,255,.25)', hi:'rgba(200,250,255,.35)', spark:'rgba(255,255,255,.5)' },
      tree:{ ground:'#0c2024', colors:['#2f5a4f','#3c6f5c','#dff4ff'], light:'rgba(220,250,255,.28)', snow:true },
      gen:{ brick:0.52, steel:0.10, tree:0.19, water:0.10, empty:0.09, trees:5, waters:2, steels:1 }
    },
    {
      id:'volcano', name:'熔岩工厂', en:'MAGMA', accent:'#ff7b54',
      floor:'#120a0a', floorGlow:'rgba(180,50,30,.14)',
      grid:'rgba(255,110,70,.05)', gridBold:'rgba(255,110,70,.09)', dot:'255,150,100',
      brick:{ mortar:'#1a0a07', base:'#5a2a22', alt:'#4a201a', hi:'rgba(255,130,90,.4)', edge:'rgba(255,100,60,.14)', chip:'rgba(255,150,100,.12)' },
      steel:{ shadow:'rgba(0,0,0,.4)', base:'#3a2c2a', top:'#57403a', light:'#c08a6a', dark:'#1c1210', rivet:'#ffb36b', shine:'rgba(255,150,80,.16)' },
      water:{ base:'#3a0c04', tint:'rgba(150,40,10,.5)', wave:'rgba(255,110,30,.5)', hi:'rgba(255,210,90,.55)', spark:'rgba(255,240,160,.6)' },
      tree:{ ground:'#1a0e08', colors:['#3a2418','#50301f','#6b3a24'], light:'rgba(255,120,60,.18)' },
      gen:{ brick:0.50, steel:0.16, tree:0.06, water:0.11, empty:0.17, trees:1, waters:2, steels:3 }
    },
    {
      id:'neon', name:'霓虹都市', en:'NEON CITY', accent:'#c084fc',
      floor:'#0a0a18', floorGlow:'rgba(120,60,180,.14)',
      grid:'rgba(180,120,255,.05)', gridBold:'rgba(120,230,255,.08)', dot:'200,170,255',
      brick:{ mortar:'#150c24', base:'#4a2a6a', alt:'#3b2158', hi:'rgba(210,150,255,.5)', edge:'rgba(220,150,255,.18)', chip:'rgba(240,200,255,.14)' },
      steel:{ shadow:'rgba(0,0,0,.35)', base:'#2a3a5a', top:'#3f5a7a', light:'#7ae8ff', dark:'#162030', rivet:'#a0f0ff', shine:'rgba(120,240,255,.2)' },
      water:{ base:'#150a26', tint:'rgba(80,30,120,.4)', wave:'rgba(190,80,255,.35)', hi:'rgba(60,240,255,.35)', spark:'rgba(240,200,255,.5)' },
      tree:{ ground:'#101426', colors:['#1f4f5a','#2a7a6a','#7dffe8'], light:'rgba(180,120,255,.22)' },
      gen:{ brick:0.55, steel:0.17, tree:0.09, water:0.06, empty:0.13, trees:2, waters:1, steels:3 }
    }
  ];
  // Theme variants share tile contracts, but have distinct palettes, props and weather.
  const EXPEDITIONS = [
    {id:'cyberpunk', base:'neon', name:'电子赛博', en:'CYBER DISTRICT', accent:'#36e5ff', floor:'#10162a', motif:'circuit', weather:'rain',
      desc:'霓虹电路、全息节点与都市雨幕。', brick:['#633264','#49254e'], steel:['#243d58','#386780']},
    {id:'wasteland', base:'desert', name:'末世废土', en:'AFTERFALL', accent:'#e3b679', floor:'#282019', motif:'wreck', weather:'dust',
      desc:'锈蚀残骸、辐射标记与漫天沙尘。', brick:['#815e47','#674a3d'], steel:['#61554b','#8d7760']},
    {id:'rainforest', base:'industrial', name:'热带雨林', en:'EMERALD CANOPY', accent:'#62dfad', floor:'#0b2925', motif:'fern', weather:'rain',
      desc:'巨型蕨叶、湿地河道与热带阵雨。', brick:['#427258','#325b4d'], steel:['#456661','#668f81'], trees:7, waters:3},
    {id:'blizzard', base:'snow', name:'极寒风暴', en:'WHITEOUT', accent:'#9cdcff', floor:'#344b5f', motif:'ice', weather:'snow',
      desc:'冰晶裂隙、积雪掩体与斜向暴风雪。', brick:['#93b6c9','#7895b1'], steel:['#577c99','#8ab4cf'], trees:3, waters:3},
    {id:'jurassic', base:'industrial', name:'侏罗纪遗境', en:'PRIMAL RESERVE', accent:'#c4dd79', floor:'#20291a', motif:'fossil', weather:'spores',
      desc:'恐龙足迹、远古骨骼与孢子森林。', brick:['#6f7550','#555c3e'], steel:['#57634d','#7a8d65'], trees:6, waters:2},
    {id:'mushroom', base:'desert', name:'蘑菇跃境', en:'MUSHROOM CIRCUIT', accent:'#ffd76c', floor:'#203a39', motif:'mushroom', weather:'spark',
      desc:'致敬平台冒险：蘑菇、水管、金币与问号砖。', brick:['#d39a58','#b27744'], steel:['#2c906d','#4cb286'], trees:3, waters:1},
    {id:'heroes', base:'neon', name:'英雄集结', en:'AEGIS INITIATIVE', accent:'#7cbbff', floor:'#16233b', motif:'reactor', weather:'spark',
      desc:'致敬超级英雄：反应堆、能量盾与都市防线。', brick:['#73515c','#533f50'], steel:['#39598b','#6289b0'], trees:1, waters:1}
  ];
  for(const variant of EXPEDITIONS){
    const base = THEMES.find(t => t.id === variant.base);
    THEMES.push({...base, ...variant,
      brick:{...base.brick, base:variant.brick[0], alt:variant.brick[1]},
      steel:{...base.steel, base:variant.steel[0], top:variant.steel[1]},
      gen:{...base.gen, trees:variant.trees ?? base.gen.trees, waters:variant.waters ?? base.gen.waters}
    });
  }
  function themeForWave(wave, selected){
    return THEMES.find(t => t.id === selected) || THEMES[(Math.max(1, wave) - 1) % THEMES.length];
  }
  // Hand-painted miniature palettes: terrain stays quiet; obstacles have lit tops and grounded edges.
  const WORLD_PALETTES = {
    industrial:['#798b8c','#a6927c','#766652','#48634f','factory'],
    desert:['#c5ac86','#b29470','#87704f','#73805a','dunes'],
    snow:['#dcecf2','#a6c9d9','#7da5ba','#598a81','ice'],
    volcano:['#716064','#b57862','#87564d','#816859','lava'],
    neon:['#454965','#9983bb','#776798','#669baf','circuit'],
    cyberpunk:['#37465d','#8075ad','#635b92','#4f98a6','circuit'],
    wasteland:['#c5ae89','#aa7e5e','#86644e','#839069','wreck'],
    rainforest:['#657e65','#929377','#717758','#385b46','fern'],
    blizzard:['#c3dbe9','#b4d9e9','#87b1cd','#608d9e','ice'],
    jurassic:['#a9b687','#b5ad84','#8d9068','#4b7951','fossil'],
    mushroom:['#b9d596','#e3ab68','#bd854e','#5fa15c','mushroom'],
    heroes:['#8b9dac','#b3a2a4','#8f858f','#538d88','reactor']
  };
  for(const t of THEMES){
    const [floor,brick,edge,leaf,motif]=WORLD_PALETTES[t.id];
    t.floor=floor;t.motif=motif;t.floorGlow='rgba(255,255,235,.16)';
    t.grid='rgba(255,255,255,.025)';t.gridBold='rgba(255,255,255,.035)';
    t.brick={...t.brick,base:brick,alt:edge,mortar:edge,hi:'rgba(255,255,240,.4)'};
    t.tree={...t.tree,ground:floor,colors:[leaf,leaf,'#a9c98b']};
    if(!['volcano','neon','cyberpunk'].includes(t.id))
      t.water={base:'#418fa6',tint:'rgba(75,175,182,.3)',wave:'rgba(219,255,251,.26)',hi:'rgba(236,255,252,.56)',spark:'#e0fff1'};
  }
  const BUFFS = {
    siphon:{name:'纳米吸血', icon:'♥', color:'#d65b85', desc:'主炮每造成 8 / 6 / 4 点有效伤害，回复 1 点耐久。'},
    rage:{name:'狂化引擎', icon:'↑', color:'#dc8a39', desc:'命中 4 次狂化：伤害 +35/50/65%，持续 4/5/6 秒；冷却 14/12/10 秒。'},
    fortress:{name:'铜墙铁壁', icon:'◇', color:'#488bd2', desc:'格挡一次伤害，每 16 / 12 / 8 秒恢复。'},
    repair:{name:'战地自愈', icon:'+', color:'#399d7a', desc:'6 秒未受伤后，每 5 / 4 / 3 秒修复 1 点耐久。'},
    arc:{name:'雷霆连锁', icon:'ϟ', color:'#8c6acd', desc:'每 5 / 4 / 3 次命中向附近敌军传导 1 / 2 / 3 点伤害。'}
  };
  const buffLevel = (p,id) => p && p.buffs ? (p.buffs[id] || 0) : 0;
  const cleanBuffs = data => Object.fromEntries(Object.keys(BUFFS).map(id => [id,clamp(Math.floor(Number(data && data[id]) || 0),0,3)]));
  function makeBrickHp(map){
    return map.map(row => row.map(t => t === BRICK ? 2 : 0));
  }
  function makeBrickSide(map){
    return map.map(row => row.map(() => -1));
  }

  function defaultMods(){
    return {
      damage:1, fireRate:1, multishot:0, speed:1,
      shield:0, armor:0, pierce:0, magnet:0,
      crit:0, bulletSpeed:1, drop:0, freeze:0,
      drone:0, thorns:0, execute:0, recycle:0, slowAura:0, berserk:0, chain:0,
      skillCd:0, transformPlus:0
    };
  }

  const UPGRADES = [
    { id:'damage', name:'穿甲弹头', icon:'弹', desc:'炮弹伤害 +1', max:3, weight:5, color:'#ffcf5c', rarity:'常规',
      apply(g){ g.mods.damage += 1; } },
    { id:'firerate', name:'速射装置', icon:'速', desc:'射击冷却降低 14%', max:3, weight:5, color:'#ff9a5c', rarity:'常规',
      apply(g){ g.mods.fireRate *= 0.86; } },
    { id:'multishot', name:'双联炮管', icon:'联', desc:'每次额外发射 1 枚炮弹', max:2, weight:2.2, color:'#ff7b54', rarity:'稀有',
      apply(g){ g.mods.multishot += 1; } },
    { id:'speed', name:'涡轮引擎', icon:'驰', desc:'移动速度 +10%', max:3, weight:4, color:'#7dffd0', rarity:'常规',
      apply(g){ g.mods.speed *= 1.1; for(const p of g.players) p.speed = 118 * g.mods.speed; } },
    { id:'shield', name:'护盾电容', icon:'盾', desc:'出生护盾 +2 秒', max:3, weight:4, color:'#4fe3ff', rarity:'常规',
      apply(g){ g.mods.shield += 2; for(const p of g.players){ if(p.spawnTimer <= 0) p.shield += 2; } } },
    { id:'armor', name:'反应装甲', icon:'甲', desc:'获得 1 层装甲，抵挡一次伤害', max:3, weight:3, color:'#9d8cff', rarity:'稀有',
      apply(g){ g.mods.armor += 1; } },
    { id:'pierce', name:'贯穿弹', icon:'穿', desc:'炮弹可贯穿 1 个敌军', max:2, weight:1.8, color:'#c084fc', rarity:'史诗',
      apply(g){ g.mods.pierce += 1; } },
    { id:'magnet', name:'补给磁铁', icon:'磁', desc:'补给拾取范围 +50%', max:2, weight:4, color:'#ffd166', rarity:'常规',
      apply(g){ g.mods.magnet += 1; } },
    { id:'crit', name:'弱点分析', icon:'暴', desc:'15% 概率造成双倍伤害', max:3, weight:3, color:'#ff6b74', rarity:'稀有',
      apply(g){ g.mods.crit += 0.15; } },
    { id:'drop', name:'战利品雷达', icon:'利', desc:'敌军掉落补给概率 +6%', max:3, weight:3, color:'#8ee85a', rarity:'常规',
      apply(g){ g.mods.drop += 0.06; } },
    { id:'freeze', name:'冷冻弹', icon:'冻', desc:'命中敌军 12% 概率冻结 1.5 秒', max:2, weight:2.4, color:'#9fd0ff', rarity:'稀有',
      apply(g){ g.mods.freeze += 0.12; } },
    { id:'life', name:'备用车体', icon:'命', desc:'立即获得 1 条生命', max:3, weight:3, color:'#7dff9e', rarity:'常规',
      apply(g){ g.lives = Math.min(9, g.lives + 1); } },
    { id:'repair', name:'核心加固', icon:'核', desc:'修复核心并提升 1 点上限', max:2, weight:2.4, color:'#ffc95c', rarity:'稀有',
      apply(g){ g.baseMax = Math.min(4, g.baseMax + 1); g.baseHp = g.baseMax; } },
    { id:'coreCharge', name:'备用核心协议', icon:'核', desc:'核心重建次数 +1（上限 8 次）', max:2, weight:2.6, color:'#ffd166', rarity:'稀有',
      apply(g){ g.coreCharges = Math.min(CORE_CHARGE_CAP, g.coreCharges + 1); g.coreDestroyLimit = g.coreCharges + 1; } },
    { id:'weapon', name:'火力改装', icon:'火', desc:'立即提升 1 级主炮', max:2, weight:2.4, color:'#ffb648', rarity:'稀有',
      apply(g){ g.weaponLevel = Math.min(4, g.weaponLevel + 1); for(const p of g.players) p.weapon = g.weaponLevel; } },
    { id:'drone', name:'僚机无人机', icon:'蜂', desc:'部署自动攻击最近敌军的无人机', max:2, weight:2.5, color:'#7ae8ff', rarity:'史诗',
      apply(g){ g.mods.drone += 1; } },
    { id:'thorns', name:'反应尖刺', icon:'刺', desc:'装甲抵挡伤害时释放爆裂反击', max:2, weight:2.2, color:'#c8a2ff', rarity:'稀有',
      apply(g){ g.mods.thorns += 1; } },
    { id:'execute', name:'处决协议', icon:'决', desc:'对生命低于 35% 的敌军伤害 +35%', max:2, weight:2.8, color:'#ff6b74', rarity:'史诗',
      apply(g){ g.mods.execute += 1; } },
    { id:'recycle', name:'战场回收', icon:'收', desc:'每击毁 14/11 架敌军修复 1 点核心', max:2, weight:2.4, color:'#8ee85a', rarity:'稀有',
      apply(g){ g.mods.recycle += 1; } },
    { id:'slowAura', name:'低温力场', icon:'霜', desc:'附近敌军移动速度降低 18%', max:2, weight:2.6, color:'#9fd0ff', rarity:'史诗',
      apply(g){ g.mods.slowAura += 1; } },
    { id:'berserk', name:'背水一战', icon:'怒', desc:'核心只剩 1 点时伤害 +40%', max:1, weight:2.2, color:'#ff8a5c', rarity:'史诗',
      apply(g){ g.mods.berserk += 1; } },
    { id:'chain', name:'电弧弹', icon:'弧', desc:'命中时 20% 概率电弧传导伤害', max:2, weight:2.2, color:'#9fe8ff', rarity:'史诗',
      apply(g){ g.mods.chain += 0.2; } },
    { id:'skillCd', name:'战术超频', icon:'频', desc:'技能与变形冷却缩短 12%', max:2, weight:2.7, color:'#7ae8ff', rarity:'稀有',
      apply(g){ g.mods.skillCd += 0.12; } },
    { id:'transformPlus', name:'终极电容', icon:'极', desc:'变形持续时间 +1.5 秒', max:2, weight:2.4, color:'#ffd166', rarity:'史诗',
      apply(g){ g.mods.transformPlus += 1.5; } },
    { id:'supply', name:'战地补给', icon:'补', desc:'恢复 1 点核心耐久，并获得 300 分', max:99, weight:1, color:'#8fd8ff', rarity:'补给',
      apply(g){ g.baseHp = Math.min(g.baseMax, g.baseHp + 1); g.score += 300; } }
  ];
  const UPGRADE_MAP = {};
  for(const u of UPGRADES) UPGRADE_MAP[u.id] = u;

  const COMBOS = [
    { id:'storm', name:'弹幕风暴', color:'#ff9a5c',
      reqText:'速射装置 Lv.2 + 双联炮管 Lv.1',
      desc:'射击冷却额外 -12%，炮弹速度 +10%。',
      check(g){ return (g.upgradeLevels.firerate || 0) >= 2 && (g.upgradeLevels.multishot || 0) >= 1; } },
    { id:'cryoCrit', name:'冰火裁决', color:'#9fd0ff',
      reqText:'冷冻弹 Lv.1 + 弱点分析 Lv.1',
      desc:'被冻结的敌军受到 +50% 伤害。',
      check(g){ return (g.upgradeLevels.freeze || 0) >= 1 && (g.upgradeLevels.crit || 0) >= 1; } },
    { id:'reactive', name:'装甲反击', color:'#c8a2ff',
      reqText:'反应装甲 Lv.1 + 反应尖刺 Lv.1',
      desc:'装甲触发时的爆裂反击伤害翻倍，并扩大范围。',
      check(g){ return (g.upgradeLevels.armor || 0) >= 1 && (g.upgradeLevels.thorns || 0) >= 1; } },
    { id:'railgun', name:'轨道贯穿', color:'#c084fc',
      reqText:'穿甲弹头 Lv.2 + 贯穿弹 Lv.1',
      desc:'炮弹伤害 +1，额外贯穿 1 个敌军。',
      check(g){ return (g.upgradeLevels.damage || 0) >= 2 && (g.upgradeLevels.pierce || 0) >= 1; } },
    { id:'phoenix', name:'凤凰核心', color:'#ffd166',
      reqText:'备用核心协议 Lv.1 + 核心加固 Lv.1',
      desc:'核心重建时，所有战车获得 4 秒护盾。',
      check(g){ return (g.upgradeLevels.coreCharge || 0) >= 1 && (g.upgradeLevels.repair || 0) >= 1; } },
    { id:'greed', name:'贪婪磁场', color:'#ffd166',
      reqText:'补给磁铁 Lv.1 + 战利品雷达 Lv.1',
      desc:'补给拾取范围再 +30%，补给存在时间 +50%。',
      check(g){ return (g.upgradeLevels.magnet || 0) >= 1 && (g.upgradeLevels.drop || 0) >= 1; } },
    { id:'swarm', name:'蜂群战术', color:'#7ae8ff',
      reqText:'僚机无人机 Lv.1 + 双联炮管 Lv.1',
      desc:'无人机伤害 +1，并提高射击频率。',
      check(g){ return (g.upgradeLevels.drone || 0) >= 1 && (g.upgradeLevels.multishot || 0) >= 1; } }
  ];

  const PLAYER_CLASS_ORDER = ['assault','engineer','amphibious'];
  const PLAYER_CLASSES = {
    assault: {
      id:'assault', name:'突击型', en:'ASSAULT', color:'#ff9a5c', icon:'突',
      passive:'移动速度 +6%，冲刺可撞毁砖墙',
      skill:{ name:'等离子冲刺', icon:'冲', cd:8, desc:'向车头方向高速冲刺，撞毁砖墙并伤害沿途敌军' },
      tactical:{ id:'missile', name:'导弹巢', icon:'导', color:'#ff9a5c', cd:20, duration:4.6, desc:'自动锁定敌军或敌方核心，连续发射追踪导弹' },
      ult:{ name:'猛虎机甲', icon:'虎', cd:38, duration:8, desc:'人形机甲展开双联重炮与臂刃，加速、贯穿并强化冲刺' },
      combo:{ name:'烈焰突进', desc:'机甲中冲刺伤害翻倍并留下灼烧尾迹' }
    },
    engineer: {
      id:'engineer', name:'工程型', en:'ENGINEER', color:'#ffd166', icon:'工',
      passive:'哨戒塔持续 +3 秒，技能冷却 -10%',
      skill:{ name:'部署哨戒塔', icon:'哨', cd:13, desc:'部署一座自动索敌的哨戒塔，持续 15 秒' },
      tactical:{ id:'magnet', name:'磁场领域', icon:'磁', color:'#7ae8ff', cd:22, duration:4.2, desc:'展开磁场，减速并牵引敌军，同时瓦解敌方炮弹' },
      ult:{ name:'堡垒机甲', icon:'堡', cd:40, duration:9, desc:'重装人形机甲获得护盾、自动副炮，并把前方地形改为钢墙' },
      combo:{ name:'双联哨戒', desc:'机甲中部署两座强化哨戒塔' }
    },
    amphibious: {
      id:'amphibious', name:'两栖型', en:'AMPHIBIOUS', color:'#5ce1ff', icon:'潜',
      passive:'可永久穿越水域，潜航可穿越钢墙',
      skill:{ name:'相位潜航', icon:'潜', cd:11, desc:'5 秒内穿越钢墙与水域，移动加速并留下潮汐轨迹' },
      tactical:{ id:'air', name:'空中支援', icon:'空', color:'#c8a2ff', cd:26, duration:1.6, desc:'标记敌军密集区或敌方核心，呼叫六枚航空炸弹' },
      ult:{ name:'深渊机甲', icon:'渊', cd:40, duration:8, desc:'流线型人形机甲发射鱼雷、释放潮汐冲击并持续潜航' },
      combo:{ name:'深渊潮汐', desc:'机甲中潜航延长并释放范围潮汐冲击' }
    }
  };

  const SKILL_COMBOS = [
    { id:'blaze', name:'烈焰突进', cls:'assault', color:'#ff7b54', reqText:'突击型 · 机甲中冲刺', desc:'冲刺伤害翻倍，沿途留下灼烧火焰。' },
    { id:'twin', name:'双联哨戒', cls:'engineer', color:'#ffd166', reqText:'工程型 · 机甲中部署', desc:'同时部署两座哨戒塔，持续时间延长。' },
    { id:'abyss', name:'深渊潮汐', cls:'amphibious', color:'#5ce1ff', reqText:'两栖型 · 机甲中潜航', desc:'潜航延长并释放范围潮汐冲击。' },
    { id:'frost', name:'寒霜哨戒', cls:'engineer', color:'#9fd0ff', reqText:'工程型 + 冷冻弹 Lv.1', desc:'哨戒塔炮弹必定冻结命中的敌军。' },
    { id:'ram', name:'震荡冲锋', cls:'assault', color:'#c8a2ff', reqText:'突击型 + 反应尖刺 Lv.1', desc:'冲刺结束时释放尖刺冲击波。' },
    { id:'swarmSub', name:'潜航蜂群', cls:'amphibious', color:'#7ae8ff', reqText:'两栖型 + 僚机无人机 Lv.1', desc:'潜航期间无人机伤害 +1 并提高射速。' }
  ];

  const TACTICAL_SKILLS = {
    missile: { id:'missile', name:'导弹巢', icon:'导', color:'#ff9a5c', cd:20, duration:4.6, desc:'机甲肩部导弹巢自动锁定敌军或敌方核心，持续发射追踪导弹。' },
    magnet:  { id:'magnet', name:'磁场领域', icon:'磁', color:'#7ae8ff', cd:22, duration:4.2, desc:'展开磁场，减速并牵引敌军，瓦解进入范围的敌方炮弹。' },
    air:     { id:'air', name:'空中支援', icon:'空', color:'#c8a2ff', cd:26, duration:1.6, desc:'标记敌军密集区或敌方核心，连续投下六枚航空炸弹。' }
  };

  const TACTICAL_COMBOS = [
    { id:'tigerMissile', name:'虎啸导弹', cls:'assault', color:'#ff7b54', reqText:'突击型 · 机甲中发射导弹巢', desc:'导弹伤害 +1、齐射数量提升，并附加爆炸。' },
    { id:'magnetFortress', name:'磁暴壁垒', cls:'engineer', color:'#ffd166', reqText:'工程型 · 机甲中展开磁场', desc:'磁场持续电击敌军，并为全队补充护盾。' },
    { id:'abyssAirstrike', name:'深渊空袭', cls:'amphibious', color:'#5ce1ff', reqText:'两栖型 · 机甲中呼叫空中支援', desc:'炸弹冻结敌军，并在落点引发潮汐冲击。' },
    { id:'railMissile', name:'磁轨导弹', color:'#7ae8ff', reqText:'导弹巢 + 任意磁场领域', desc:'导弹速度与伤害提升，磁场内的导弹获得磁轨加速。' },
    { id:'gravityStrike', name:'引力空袭', color:'#c8a2ff', reqText:'空中支援 + 任意磁场领域', desc:'炸弹半径扩大，并把敌军拽向爆心。' },
    { id:'saturation', name:'饱和打击', color:'#ffb648', reqText:'导弹巢 + 空中支援同时生效', desc:'额外发射导弹与炸弹，形成覆盖轰炸。' }
  ];

  const ENEMY_FORMS = {
    grunt:  { name:'赤刃机甲', color:'#ff9a5c', threshold:0.45, speedMul:1.25, duration:7,   note:'人形臂刃，冲锋更频繁' },
    scout:  { name:'疾影机甲', color:'#ffd166', threshold:0.45, speedMul:1.35, duration:6.5, note:'轻量机翼，超载疾驰更久' },
    gunner: { name:'炮击机甲', color:'#ff7bb0', threshold:0.45, speedMul:1.10, duration:8,   note:'双肩重炮，齐射变为五连发' },
    heavy:  { name:'攻城机甲', color:'#c8a2ff', threshold:0.45, speedMul:0.92, duration:8,   note:'重装盾臂，护盾更强并回复装甲' },
    boss:   { name:'指挥巨像', color:'#ff4d6d', threshold:0.50, speedMul:1.12, duration:10,  note:'巨像机甲，召唤援军与毁灭齐射' }
  };

  const AI_TUNING = {
    easy:   { reaction:[0.42,0.72], dodge:0.14, aim:0.38, skill:1.35, coord:0.25, lane:0.35, hunt:0.12 },
    normal: { reaction:[0.28,0.52], dodge:0.38, aim:0.62, skill:1.00, coord:0.58, lane:0.62, hunt:0.28 },
    hard:   { reaction:[0.18,0.36], dodge:0.64, aim:0.82, skill:0.84, coord:0.82, lane:0.84, hunt:0.48 },
    hell:   { reaction:[0.10,0.24], dodge:0.86, aim:0.96, skill:0.70, coord:0.96, lane:0.96, hunt:0.66 }
  };

  const GAME_MODE_ORDER = ['campaign','team','ranked','football','zone'];
  const GAME_MODES = {
    campaign: {
      id:'campaign', name:'核心战役', en:'CORE CAMPAIGN', color:'#45e6d0',
      desc:'三路推进 · 摧毁敌方核心 · 清波改装', core:true, upgrades:true, modeIndex:0,
      note:'三路推进 · 摧毁敌方核心 · 清波改装'
    },
    team: {
      id:'team', name:'团队战', en:'TEAM BATTLE', color:'#ffcf5c',
      desc:'无限复活 · 先达 20 击杀获胜', core:false, upgrades:false, killTarget:20, duration:240, modeIndex:1,
      note:'无限复活 · 先达 20 击杀 · 4 分钟'
    },
    ranked: {
      id:'ranked', name:'排位赛', en:'RANKED', color:'#c8a2ff',
      desc:'团队战规则 · 胜负改变段位积分', core:false, upgrades:false, killTarget:20, duration:240, ranked:true, modeIndex:2,
      note:'团队战规则 · 胜利 +22 RP / 失败 -14 RP · 段位存档'
    },
    football: {
      id:'football', name:'绿茵足球', en:'BRAWL BALL', color:'#8ee85a',
      desc:'把球撞进敌方球门 · 先进 2 球获胜', core:false, upgrades:false, goals:2, duration:180, modeIndex:3,
      note:'撞击足球攻门 · 先进 2 球 · 3 分钟'
    },
    zone: {
      id:'zone', name:'占点突围', en:'HOT ZONE', color:'#ff9a5c',
      desc:'占领中心区域并守卫 45 秒', core:false, upgrades:false, hold:45, duration:240, modeIndex:4,
      note:'占领中心区域并守卫 45 秒 · 4 分钟'
    }
  };
  const MATCH_ENEMY_COUNT = { easy:2, normal:3, hard:4, hell:5 };
  const SQUAD_RESPAWN = 4.5;
  const SQUAD_SHIELD = 2.4;
  const PLAYER_MATCH_HP = 3;
  const DEFENSE_TOWER_COUNT = { easy:1, normal:2, hard:3, hell:4 };
  const TOWER_TYPE_ORDER = ['gatling','frost','cannon','repair'];
  const TOWER_TYPES = {
    gatling: { id:'gatling', name:'哨戒炮', en:'GATLING', color:'#5ce1ff', hp:8, range:138, cd:1.55, dmg:1, splash:0, slow:0, heal:0, icon:'G' },
    frost:   { id:'frost', name:'冰霜塔', en:'FROST', color:'#9fd0ff', hp:7, range:128, cd:1.9, dmg:0, splash:0, slow:1.5, heal:0, icon:'F' },
    cannon:  { id:'cannon', name:'重炮塔', en:'CANNON', color:'#ffb648', hp:9, range:168, cd:2.9, dmg:2, splash:30, slow:0, heal:0, icon:'C' },
    repair:  { id:'repair', name:'维修塔', en:'REPAIR', color:'#8ee85a', hp:8, range:120, cd:3.4, dmg:0, splash:0, slow:0, heal:2, icon:'R' }
  };
  const DEFENSE_TOWER_HP = 8;
  const DEFENSE_TOWER_RANGE = 176;
  const DEFENSE_TOWER_CD = 1.35;
  const DEFENSE_TOWER_RESPAWN = 18;
  const ZONE_RADIUS = 88;

  const RANK_TIERS = [
    { name:'青铜', min:0,   color:'#c8895b' },
    { name:'白银', min:100, color:'#c7d3df' },
    { name:'黄金', min:200, color:'#ffd166' },
    { name:'铂金', min:300, color:'#7ae8ff' },
    { name:'钻石', min:400, color:'#c8a2ff' },
    { name:'大师', min:500, color:'#ff8a9a' }
  ];
  const RANK_KEY = 'sf.rank.v1';
  const RANK_WIN = 22;
  const RANK_LOSS = -14;
  function rankInfo(rp, wins, losses){
    rp = Math.max(0, Math.round(rp || 0));
    let tier = RANK_TIERS[0];
    for(const t of RANK_TIERS){ if(rp >= t.min) tier = t; }
    let div = '';
    if(tier.name !== '大师'){
      const off = rp - tier.min;
      div = off < 34 ? 'III' : (off < 68 ? 'II' : 'I');
    }
    return {
      rp, wins:wins || 0, losses:losses || 0, tier:tier.name, div,
      name:tier.name + (div ? ' ' + div : ''), color:tier.color,
      progress: tier.name === '大师' ? 1 : (rp - tier.min) / 100
    };
  }
