// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
class Tank {
    constructor(game, x, y, team, type){
      this.game = game;
      this.x = x; this.y = y;
      this.team = team; this.type = type;
      this.alive = true;
      this.moving = false;
      this.track = 0;
      this.dir = team === 'player' ? 0 : 2;
      this.cd = 0;
      this.flash = 0;
      this.shield = 0;
      this.spawnTimer = 0;
      this.spawnMax = 1;
      this.frozen = 0;
      this.bulletCount = 0;
      this.stuck = 0;
      this.aiTimer = 0;
      this.weapon = 1;
      this.volley = 0;
      this.boss = false;
      this.playerIndex = -1;
      this.respawnTimer = 0;
      this.droneCd = 0;

      if(team === 'player'){
        this.half = TANK_HALF;
        this.speed = 118;
        this.hp = 1; this.maxHp = 1;
        this.score = 0;
        this.main = game.paint.main;
        this.light = game.paint.glow;
        this.dark = darken(this.main, 0.58);
        this.shield = 2.5;
        this.spawnMax = 0.8;
      }else{
        const cfg = ENEMY_TYPES[type] || ENEMY_TYPES.grunt;
        this.cfg = cfg;
        this.half = cfg.half || TANK_HALF;
        const d = game.difficulty || DIFFICULTIES.normal;
        const diffSpeed = 1 + Math.min(0.26, (game.wave - 1) * 0.018);
        this.speed = cfg.speed * diffSpeed * d.speedMul;
        if(type === 'boss'){
          this.hp = Math.max(1, Math.round((cfg.hp + game.wave * 2) * d.bossHpMul));
        }else{
          this.hp = cfg.hp + d.hpBonus + (type === 'heavy' && game.wave >= 8 ? 1 : 0);
        }
        this.maxHp = this.hp;
        this.cdBase = cfg.cd / (1 + Math.min(0.4, (game.wave - 1) * 0.03)) * d.cdMul;
        this.bulletSpeed = cfg.bullet;
        this.score = Math.round(cfg.score * d.scoreMul);
        this.boss = !!cfg.boss;
        this.main = cfg.color;
        this.light = lighten(cfg.color, 0.32);
        this.dark = darken(cfg.color, 0.55);
        this.spawnMax = this.boss ? 1.35 : 0.85;
        this.targetMode = 'base';
        this.offsetX = simRnd(-52,52);
        this.offsetY = simRnd(-36,36);
        this.cd = simRnd(0.5,1.3);
        this.skillName = cfg.skill || '';
        this.skillCd = simRnd(2.5, 5);
        this.skillMax = cfg.skillCd || 8;
        this.transformed = false;
        this.transformedOnce = false;
        this.formTime = 0;
        this.formName = '';
        this.shieldHits = 0;
        this.hasteTime = 0;
        this.chargeTime = 0;
        this.chargeX = 0;
        this.chargeY = 0;
        this.formScale = 1;
        this.role = type === 'scout' ? 'hunter' : (type === 'gunner' ? 'support' : (type === 'heavy' ? 'vanguard' : 'press'));
        const laneCount = [0,0,0];
        for(const o of game.enemies){
          if(o && o.alive && !o.boss) laneCount[clamp(o.lane || 0,0,2)]++;
        }
        if(type === 'heavy' || type === 'boss') this.lane = 1;
        else if(type === 'scout') this.lane = laneCount[0] <= laneCount[2] ? 0 : 2;
        else if(type === 'gunner') this.lane = 1;
        else this.lane = laneCount.indexOf(Math.min(laneCount[0], laneCount[1], laneCount[2]));
        this.dodgeCd = simRnd(.2,.8);
        this.dodgeTime = 0;
        this.dodgeDir = this.dir;
        this.transformT = 0;
        const ai = AI_TUNING[game.difficultyId] || AI_TUNING.normal;
        this.huntBias = type === 'scout'
          ? BattleRandom.next() < Math.min(.88, ai.hunt + .35)
          : BattleRandom.next() < ai.hunt;
        this.aiJitter = simRnd(-.16,.16);
      }
      this.spawnTimer = this.spawnMax;
    }
  }

  class Bullet {
    constructor(x,y,dir,team,opt){
      opt = opt || {};
      this.x = x; this.y = y;
      this.dir = dir; this.team = team;
      this.speed = opt.speed || 320;
      this.power = opt.power || 1;
      this.owner = opt.owner || null;
      this.color = opt.color || (team === 'player' ? '#7bfff0' : '#ff8a5c');
      this.damage = opt.damage || 1;
      this.crit = opt.crit || 0;
      this.visualFreeze=!!opt.visualFreeze;this.visualChain=!!opt.visualChain;
      this.pierce = opt.pierce || 0;
      this.chill = opt.chill || 0;
      this.torpedo = !!opt.torpedo;
      this.hitSet = new Set();
      this.dead = false;
      this.trail = 0;
      this.r = opt.r || 3.5;
    }
  }

  /* ============================================================
     7. 游戏主体
  ============================================================ */
