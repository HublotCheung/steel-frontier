// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const WEAPON = [
    { cd:0.34, speed:340, cap:2, power:1, count:1, label:'I'   },
    { cd:0.26, speed:400, cap:2, power:1, count:1, label:'II'  },
    { cd:0.30, speed:400, cap:4, power:1, count:2, label:'III' },
    { cd:0.23, speed:450, cap:4, power:2, count:2, label:'IV'  }
  ];

  const ENEMY_TYPES = {
    grunt:  { name:'突击兵', speed:64,  hp:1, cd:1.75, score:100,  color:'#e8734f', bullet:265, half:TANK_HALF, skill:'冲锋', skillCd:8 },
    scout:  { name:'侦察车', speed:112, hp:1, cd:2.05, score:150,  color:'#ffb347', bullet:305, half:TANK_HALF, skill:'超载疾驰', skillCd:7 },
    gunner: { name:'火力手', speed:78,  hp:2, cd:1.05, score:250,  color:'#ef6fa8', bullet:415, half:TANK_HALF, skill:'锁定齐射', skillCd:6 },
    heavy:  { name:'重装车', speed:52,  hp:5, cd:1.45, score:400,  color:'#9d8cff', bullet:290, half:TANK_HALF, drop:true, skill:'力场护盾', skillCd:9 },
    boss:   { name:'指挥坦克', speed:58, hp:16, cd:1.3, score:1500, color:'#ff4d6d', bullet:335, half:TANK_HALF, boss:true, skill:'召唤援军', skillCd:12 }
  };

  const POWERUPS = {
    star:    { name:'火力强化', color:'#ffcf5c' },
    shield:  { name:'能量护盾', color:'#4fe3ff' },
    grenade: { name:'轨道轰炸', color:'#ff7b54' },
    life:    { name:'装甲储备', color:'#7dff9e' },
    freeze:  { name:'时间冻结', color:'#9fd0ff' },
    wrench:  { name:'核心维修', color:'#ffc95c' },
    revive:  { name:'复活协议', color:'#a8ffd6' }
  };
  const POWER_KEYS = Object.keys(POWERUPS);
  const NORMAL_POWER_KEYS = POWER_KEYS.filter(k => k !== 'revive');
  for(const [id,buff] of Object.entries(BUFFS)) POWERUPS['buff_'+id] = {...buff,buff:id};
  const REVIVE_MIN_WAVE = 3;
  const REVIVE_MAX_CHARGES = 1;
  const REVIVE_PITY_LIMIT = 12;
  const REVIVE_PITY_STEP = 0.015;
  const REVIVE_CHANCE_CAP = 0.22;
  const REVIVE_COOLDOWN_WAVES = 4;
  const CORE_CHARGE_CAP = 8;

  /* ============================================================
     4. 地图生成
  ============================================================ */
