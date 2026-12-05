// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
class Game {
    constructor(canvas){
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.state = 'menu';
      this.clock = 0;
      this.time = 0;

      const initTheme = THEMES[0];
      const init = generateMap(20261128, initTheme);
      this.map = init.map;
      this.mask = init.mask;
      this.brickHp = makeBrickHp(this.map);
      this.brickSide = makeBrickSide(this.map);
      this.theme = initTheme;
      this.themeChoice = Store.get('sf.theme', 'auto');
      this.buffLoadouts = [cleanBuffs(),cleanBuffs()];
      this.themeCache = null;
      this.themeCacheId = null;
      this.treeCanvas = null;
      this.baseMax = 2;
      this.baseHp = 2;

      this.mode = Store.get('sf.mode','solo') === 'coop' ? 'coop' : 'solo';
      this.p1ClassId = PLAYER_CLASSES[Store.get('sf.p1class','assault')] ? Store.get('sf.p1class','assault') : 'assault';
      this.p2ClassId = PLAYER_CLASSES[Store.get('sf.p2class','engineer')] ? Store.get('sf.p2class','engineer') : 'engineer';
      this.players = [];
      this.allies = [];
      this.feed = [];
      this.allyObjFlow = null;
      this.enemies = [];
      this.bullets = [];
      this.powerups = [];
      this.turrets = [];
      this.particles = [];
      this.texts = [];
      this.missiles = [];
      this.bombs = [];
      this.strikes = [];
      this.mapVersion = 1;
      this.flowCache = {};
      this.flowTimer = 0;
      this.flowDists = null;
      this.flowDirty = true;
      this.flowCooldown = 0;
      this.aiFocus = null;
      this.aiFocusTimer = 0;

      this.spawnQueue = [];
      this.spawnTimer = 0;
      this.spawnIndex = 0;

      this.wave = 0;
      this.score = 0;

      const legacyHigh = parseInt(Store.get('sf.high','0'),10) || 0;
      const legacyWave = parseInt(Store.get('sf.highWave','0'),10) || 0;
      this.highScores = {};
      this.highWaves = {};
      for(const id of DIFF_ORDER){
        let h = parseInt(Store.get('sf.high.' + id,'0'),10) || 0;
        let w = parseInt(Store.get('sf.highWave.' + id,'0'),10) || 0;
        if(id === 'normal'){
          h = Math.max(h, legacyHigh);
          w = Math.max(w, legacyWave);
        }
        this.highScores[id] = h;
        this.highWaves[id] = w;
      }
      const savedDiff = Store.get('sf.difficulty','normal');
      this.difficultyId = DIFFICULTIES[savedDiff] ? savedDiff : 'normal';
      this.difficulty = DIFFICULTIES[this.difficultyId];
      this.high = this.highScores[this.difficultyId] || 0;
      this.highWave = this.highWaves[this.difficultyId] || 0;

      this.lives = this.difficulty.lives;
      this.baseMax = this.difficulty.baseHp;
      this.baseHp = this.baseMax;
      this.weaponLevel = 1;
      this.mods = defaultMods();
      this.upgradeLevels = {};
      this.rewardChoices = [];
      this.comboFlags = {};
      this.comboAnnounced = {};
      this.recycleCounter = 0;
      this.autosaveAcc = 0;
      this.dronePulse = 0;
      this.gameMode = 'campaign';
      this.modeCfg = GAME_MODES.campaign;
      this.match = null;
      this.defenseTowers = [];
      this.rankResult = null;
      this.matchSpawnTimer = 0;
      this.objFlow = null;
      this.ball = null;
      this.zone = { x:0, y:0, r:ZONE_RADIUS, holdP:0, holdE:0, controller:null };
      this.coreDestroyed = 0;
      this.enemyCoreDestroyed = 0;

      const savedName = Store.get('sf.name','');
      this.defaultName = !savedName || savedName === '指挥官' || savedName === tr('指挥官');
      this.commander = savedName || tr('指挥官');
      const paintId = Store.get('sf.paint','cyan');
      this.paint = PAINTS.find(p => p.id === paintId) || PAINTS[0];

      this.kills = 0;
      this.shots = 0;
      this.hits = 0;
      this.powerCount = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;

      this.shake = 0;
      this.flash = 0;
      this.flashColor = '#ff5d68';
      this.banner = null;
      this.pendingComboBanner = null;
      this.boss = null;

      this.respawnTimer = 0;
      this.reviveCharges = 0;
      this.revivePity = 0;
      this.reviveLockWaves = 0;
      this.reviveDroppedThisWave = false;
      this.reviveSpawnShield = 0;
      this.coreCharges = this.difficulty.coreCharges || 1;
      this.coreRebuildFx = 0;
      this.enemyBaseMax = 18;
      this.enemyBaseHp = 18;
      this.enemyCoreMaxCharges = 2;
      this.enemyCoreCharges = 2;
      this.enemyCoreFx = 0;
      this.enemyCoreInvuln = 0;
      this.waveCleared = false;
      this.waveTimer = 0;

      this.overTimer = 0;
      this.overShown = false;
      this.overReason = '';
      this.overSubEn = '';
      this.victory = false;
      this.isNewHigh = false;

      this.freezeTimer = 0;
      this.hoverBtn = null;
      this.lastBoom = 0;
      this.layoutEditing = false;
      this.layoutCustom = null;
      this.layoutDrag = null;

      this.hudBtns = [
        { id:'repairTower', x:HUD.x+26, y:HUD.y+556, w:102, h:26 },
        { id:'boostTower', x:HUD.x+134, y:HUD.y+556, w:102, h:26 },
        { id:'mute', x:HUD.x+16, y:HUD.y+614, w:53, h:44 },
        { id:'pause', x:HUD.x+75, y:HUD.y+614, w:53, h:44 },
        { id:'full', x:HUD.x+134, y:HUD.y+614, w:53, h:44 },
        { id:'info', x:HUD.x+193, y:HUD.y+614, w:53, h:44 }
      ];

      this.ambient = Array.from({length:52}, () => ({
        x: Math.random()*VIEW_W, y: Math.random()*VIEW_H,
        vx: rnd(-6,10), vy: rnd(-18,-4),
        r: rnd(0.4,2.0), a: rnd(0.05,0.3), p: Math.random()*TAU
      }));
      this.weather = Array.from({length:46}, () => ({
        x: FIELD.x + Math.random()*FIELD.w,
        y: FIELD.y + Math.random()*FIELD.h,
        vx: rnd(-14,14), vy: rnd(14,46),
        r: rnd(0.6,2.1), a: rnd(0.12,0.42), p: Math.random()*TAU
      }));
    }

    /* ---------- 状态流转 ---------- */
    setDifficulty(id){
      if(!DIFFICULTIES[id]) return;
      this.difficultyId = id;
      this.difficulty = DIFFICULTIES[id];
      Store.set('sf.difficulty', id);
      this.high = this.highScores[id] || 0;
      this.highWave = this.highWaves[id] || 0;
    }

    saveRecords(){
      if(this.gameMode !== 'campaign') return;
      const id = this.difficultyId;
      if(this.score > (this.highScores[id] || 0)){
        this.highScores[id] = this.score;
        Store.set('sf.high.' + id, this.score);
      }
      if(this.wave > (this.highWaves[id] || 0)){
        this.highWaves[id] = this.wave;
        Store.set('sf.highWave.' + id, this.wave);
      }
      this.high = this.highScores[id] || 0;
      this.highWave = this.highWaves[id] || 0;
    }

    start(name, paintId, diffId, mode, p1Class, p2Class, gameMode){
      this.runSeed=(this.nextRunSeed??crypto.getRandomValues(new Uint32Array(1))[0])>>>0;
      this.nextRunSeed=null;
      BattleRandom.state=this.runSeed;
      this.salvage=3;
      this.battleReport=this.freshReport();
      this.commandEnergy=35;
      this.commandId=COMMAND_SUPPORTS[Store.get('sf.command','strike')]?Store.get('sf.command','strike'):'strike';
      this.themeRemaining=45;this.themeNotice=0;this.moduleFx=[];this.visualCooldowns={};this.groundMarks=[];this.lastModule=null;
      Sound.init(); Sound.resume();
      if(diffId) this.setDifficulty(diffId);
      this.mode = mode === 'coop' ? 'coop' : 'solo';
      this.gameMode = GAME_MODES[gameMode] ? gameMode : 'campaign';
      this.modeCfg = GAME_MODES[this.gameMode];
      Store.set('sf.mode', this.mode);
      Store.set('sf.gamemode', this.gameMode);
      if(PLAYER_CLASSES[p1Class]) this.p1ClassId = p1Class;
      if(PLAYER_CLASSES[p2Class]) this.p2ClassId = p2Class;
      Store.set('sf.p1class', this.p1ClassId);
      Store.set('sf.p2class', this.p2ClassId);
      this.paint = PAINTS.find(p => p.id === paintId) || PAINTS[0];
      const cleanName = (name || '').trim().slice(0,12);
      this.defaultName = !cleanName || cleanName === tr('指挥官');
      this.commander = cleanName || tr('指挥官');
      Store.set('sf.name', this.commander);
      Store.set('sf.paint', this.paint.id);

      this.score = 0; this.wave = 0; this.weaponLevel = 1;
      this.buffLoadouts = [cleanBuffs(),cleanBuffs()];
      this.hudDetails = false;
      this.lives = this.difficulty.lives;
      this.baseMax = this.difficulty.baseHp;
      this.baseHp = this.baseMax;
      this.mods = defaultMods();
      this.upgradeLevels = {};
      this.rewardChoices = [];
      this.comboFlags = {};
      this.comboAnnounced = {};
      this.recycleCounter = 0;
      this.autosaveAcc = 0;
      this.dronePulse = 0;
      this.kills = 0; this.shots = 0; this.hits = 0; this.powerCount = 0;
      this.combo = 0; this.comboTimer = 0; this.maxCombo = 0;
      this.isNewHigh = false; this.overShown = false; this.overTimer = 0;
      this.victory = false;
      this.time = 0;
      this.scoreSubmitted = false;
      this.players = [];
      this.allies = [];
      this.feed = [];
      this.enemies = []; this.bullets = []; this.powerups = []; this.turrets = [];
      this.particles = []; this.texts = [];
      this.respawnTimer = 0;
      this.reviveCharges = 0;
      this.revivePity = 0;
      this.reviveLockWaves = 0;
      this.reviveDroppedThisWave = false;
      this.reviveSpawnShield = 0;
      this.coreCharges = (this.difficulty.coreCharges || 1) + (this.mode === 'coop' ? 1 : 0);
      this.coreDestroyLimit = this.coreCharges + 1;
      this.coreDestroyed = 0;
      this.coreRebuildFx = 0;
      this.enemyBaseMax = ENEMY_CORE_HP[this.difficultyId] || 18;
      this.enemyBaseHp = this.enemyBaseMax;
      this.enemyCoreMaxCharges = this.coreCharges;
      this.enemyCoreCharges = this.enemyCoreMaxCharges;
      this.enemyCoreDestroyLimit = this.enemyCoreMaxCharges + 1;
      this.enemyCoreDestroyed = 0;
      this.enemyCoreFx = 0;
      this.enemyCoreInvuln = 0;
      this.match = null;
      this.defenseTowers = [];
      this.ball = null;
      this.rankResult = null;
      this.pendingComboBanner = null;
      this.banner = null;
      this.state = 'playing';
      Sound.setMusicActive(true);
      if(this.gameMode === 'campaign') this.startWave(1);
      else this.startMatch();
      this.saveGame();
    }

    startWave(n){
      this.wave = n;
      if(this.reviveLockWaves > 0) this.reviveLockWaves--;
      this.reviveDroppedThisWave = false;
      this.coreRebuildFx = 0;
      if(n===1||this.themeChoice!=='auto') this.theme = themeForWave(n, this.themeChoice);
      this.groundMarks=[];
      const gen = generateMap((BattleRandom.next() * 1e9) | 0, this.theme);
      this.map = gen.map; this.mask = gen.mask;
      this.sectorId=gen.sectorId;
      this.initFrontline();
      this.mapVersion++;
      this.flowCache = {};
      this.flowDists = null;
      this.flowDirty = true;
      this.allyObjFlow = null;
      this.missiles = []; this.bombs = []; this.strikes = [];
      this.towerBeams = [];
      this.brickHp = makeBrickHp(this.map);
      this.brickSide = makeBrickSide(this.map);
      this.baseHp = this.baseMax;
      this.enemies = []; this.bullets = []; this.powerups = []; this.turrets = [];
      this.enemyCoreFx = 0;
      this.enemyCoreInvuln = 0;
      this.spawnQueue = this.makeQueue(n);
      this.spawnTimer = 0.4;
      this.spawnIndex = 0;
      this.waveCleared = false;
      this.waveTimer = 0;
      this.freezeTimer = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.boss = null;
      this.rewardChoices = [];
      this.match = null;
      this.ball = null;
      this.allies = [];
      this.feed = [];
      if(this.mode === 'coop' && this.lives <= 0) this.lives = 1;
      this.resetPlayers();
      this.buildDefenseTowers();
      this.banner = n % 5 === 0
        ? { main:'警告 · 指挥机甲', sub:this.theme.name + ' · 首领单位正在推进敌方核心', t:0, dur:2.8, danger:true }
        : { main:'第 ' + n + ' 波', sub:this.theme.name + ' · 核心攻防 · 优先摧毁敌方核心', t:0, dur:2.1, danger:false };
      this.shake = 0;
      if(n % 5 === 0) Sound.bossWarn(); else Sound.waveStart();
      this.saveGame();
    }

    isMatchMode(){
      return this.gameMode !== 'campaign';
    }

    startMatch(){
      this.wave = 1;
      this.reviveLockWaves = 0;
      this.reviveDroppedThisWave = false;
      this.theme = themeForWave(1 + (this.modeCfg.modeIndex || 0) * 2, this.themeChoice);
      const gen = generateMap((BattleRandom.next() * 1e9) | 0, this.theme);
      this.map = gen.map; this.mask = gen.mask;
      this.sectorId=gen.sectorId;
      this.relays=[];this.commandPending=null;
      this.stripMatchArena();
      this.mapVersion++;
      this.flowCache = {};
      this.flowDists = null;
      this.flowDirty = true;
      this.allyObjFlow = null;
      this.objFlow = null;
      this.brickHp = makeBrickHp(this.map);
      this.brickSide = makeBrickSide(this.map);
      this.baseHp = this.baseMax;
      this.enemyBaseHp = this.enemyBaseMax;
      this.enemyCoreInvuln = 0;
      this.enemies = []; this.bullets = []; this.powerups = []; this.turrets = [];
      this.missiles = []; this.bombs = []; this.strikes = [];
      this.particles = []; this.texts = [];
      this.towerBeams = [];
      this.boss = null;
      this.spawnQueue = [];
      this.spawnTimer = 0;
      this.spawnIndex = 0;
      this.waveCleared = false;
      this.waveTimer = 0;
      this.freezeTimer = 0;
      this.combo = 0; this.comboTimer = 0;
      this.lives = 99;
      this.rewardChoices = [];
      const target = (MATCH_ENEMY_COUNT[this.difficultyId] || 3) + (this.gameMode === 'ranked' ? 1 : 0);
      this.match = {
        duration:this.modeCfg.duration, timeLeft:this.modeCfg.duration,
        playerScore:0, enemyScore:0, goals:[0,0], goalReset:0,
        spawnTimer:.7, enemyTarget:target, ended:false, result:null
      };
      const cx = FIELD.x + FIELD.w/2, cy = FIELD.y + FIELD.h/2;
      this.zone = { x:cx, y:cy, r:ZONE_RADIUS, holdP:0, holdE:0, controller:null };
      this.ball = this.gameMode === 'football'
        ? { x:cx, y:cy, vx:0, vy:0, r:8, spin:0, lastTouch:null }
        : null;
      this.feed = [];
      this.resetPlayers();
      this.spawnSquad();
      this.buildDefenseTowers();
      this.matchSpawnTimer = .65;
      this.fillMatchEnemies();
      this.banner = {
        main:this.modeCfg.name,
        sub:'3V3 SQUAD · ' + this.modeCfg.desc + (this.mode === 'coop' ? ' · 本地双人' : ''),
        label:this.modeCfg.en + ' / ' + this.modeCfg.name,
        t:0, dur:2.6, danger:false
      };
      this.shake = 0;
      Sound.waveStart();
      this.saveGame();
    }

    stripMatchArena(){
      const clear = (x,y) => {
        if(x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
        this.map[y][x] = EMPTY;
        this.mask[y][x] = 0;
        if(this.brickHp?.[y])this.brickHp[y][x]=0;
        if(this.brickSide?.[y])this.brickSide[y][x]=-1;
      };
      for(const [x,y] of BASE_RING) clear(x,y);
      for(const [x,y] of ENEMY_RING) clear(x,y);
      for(const [x,y] of BASE_TILES) clear(x,y);
      for(const [x,y] of ENEMY_BASE_TILES) clear(x,y);
      if(this.gameMode === 'zone'){
        for(let y=9;y<=15;y++) for(let x=9;x<=15;x++) clear(x,y);
      }else if(this.gameMode === 'football'){
        for(let y=8;y<=16;y++) for(let x=8;x<=16;x++) clear(x,y);
        for(let y=0;y<=2;y++) for(let x=9;x<=15;x++) clear(x,y);
        for(let y=21;y<=23;y++) for(let x=9;x<=15;x++) clear(x,y);
        for(let y=18;y<=20;y++) for(let x=7;x<=17;x++) clear(x,y);
      }
    }

    defenseTowerXs(count){
      if(count <= 1) return [12];
      if(count === 2) return [9.4, 14.6];
      if(count === 3) return [8.5, 12, 15.5];
      return [8, 10.7, 13.3, 16];
    }

    buildDefenseTowers(){
      this.defenseTowers = [];
      this.towerBeams = this.towerBeams || [];
      const count = DEFENSE_TOWER_COUNT[this.difficultyId] || 1;
      const xs = this.defenseTowerXs(count);
      const rows = [
        { team:'enemy', y:FIELD.y + 4.8*TILE },
        { team:'player', y:FIELD.y + 19.2*TILE }
      ];
      for(const row of rows){
        for(let i=0;i<xs.length;i++){
          const cfg = TOWER_TYPES[TOWER_TYPE_ORDER[i % TOWER_TYPE_ORDER.length]] || TOWER_TYPES.gatling;
          const x = FIELD.x + xs[i]*TILE;
          const y = row.y;
          const ix = clamp(Math.floor((x-FIELD.x)/TILE),0,COLS-1);
          const iy = clamp(Math.floor((y-FIELD.y)/TILE),0,ROWS-1);
          this.map[iy][ix] = EMPTY;
          this.mask[iy][ix] = 0;
          this.defenseTowers.push({
            team:row.team, x, y, typeId:cfg.id, cfg,
            hp:cfg.hp, maxHp:cfg.hp,
            cd:simRnd(.2,.9), respawnTimer:0, color:cfg.color, phase:rnd(0,TAU)
          });
        }
      }
      this.mapVersion++;
      this.flowDirty = true;
    }

    repairDefenseTowers(team){
      for(const t of this.defenseTowers){
        if(team && t.team !== team) continue;
        t.hp = t.maxHp;
        t.respawnTimer = 0;
        t.cd = .4;
      }
    }

    repairTowerPulse(t){
      const cfg = t.cfg || TOWER_TYPES.repair;
      let best = null, bd = cfg.range;
      for(const o of this.defenseTowers){
        if(o === t || o.team !== t.team || o.hp <= 0 || o.hp >= o.maxHp) continue;
        const d = dist(t.x, t.y, o.x, o.y);
        if(d < bd){ bd = d; best = o; }
      }
      const beam = (o) => this.towerBeams.push({
        x1:t.x, y1:t.y, x2:o.x, y2:o.y, life:.26, maxLife:.26, color:cfg.color
      });
      if(best){
        best.hp = Math.min(best.maxHp, best.hp + cfg.heal);
        beam(best);
        this.spark(best.x, best.y, cfg.color, 8, 100);
        this.addText(best.x, best.y - 18, '+' + cfg.heal + ' HP', cfg.color, 8);
        return true;
      }
      const units = t.team === 'player' ? this.players.concat(this.allies || []) : this.enemies;
      let healed = 0;
      for(const u of units){
        if(!u || u.alive === false || u.spawnTimer > 0) continue;
        if(dist(t.x, t.y, u.x, u.y) > cfg.range) continue;
        if(u.team === 'enemy'){
          if((u.shield || 0) >= 2) continue;
          u.shield = Math.max(u.shield || 0, 2);
          u.shieldHits = Math.max(u.shieldHits || 0, 2);
        }else{
          if((u.shield || 0) >= 2) continue;
          u.shield = Math.max(u.shield || 0, 2);
        }
        beam(u);
        this.spark(u.x, u.y, cfg.color, 5, 80);
        if(++healed >= 2) break;
      }
      if(healed) this.addText(t.x, t.y - 16, '维修立场', cfg.color, 8);
      return healed > 0;
    }

    towerSplash(t, target, radius, dmg){
      const px = target.x, py = target.y;
      this.explode(px, py, 1.15, t.color);
      for(let i=0;i<2;i++){
        this.addParticle({
          type:'ring', x:px, y:py, vx:0, vy:0, life:.28 + i*.1,
          r:8, maxR:radius + i*10, color:t.color, size:0
        });
      }
      if(t.team === 'player'){
        this.towerKillCredit = true;
        for(const e of this.enemies){
          if(!e.alive) continue;
          if(dist(px, py, e.x, e.y) <= radius){
            e.lastHitBy = null;
            this.damageEnemy(e, dmg);
          }
        }
        this.towerKillCredit = false;
      }else{
        for(const p of this.players.concat(this.allies || [])){
          if(!p || !p.alive || p.spawnTimer > 0) continue;
          if(dist(px, py, p.x, p.y) > radius) continue;
          if(p.isAlly) this.damageAlly(p, dmg, true);
          else this.damagePlayer(p, dmg, true);
        }
      }
    }

    towerFrost(t, target, slow){
      if(t.team === 'player'){
        if(!target || !target.alive) return;
        target.frozen = Math.max(target.frozen || 0, slow);
        this.addText(target.x, target.y - 18, '冻结', '#9fd0ff', 8);
      }else if(target.isAlly){
        target.frozen = Math.max(target.frozen || 0, slow);
        this.addText(target.x, target.y - 18, '冻结', '#9fd0ff', 8);
      }else{
        target.slowTime = Math.max(target.slowTime || 0, slow);
        this.addText(target.x, target.y - 18, '减速', '#9fd0ff', 8);
      }
      this.spark(target.x, target.y, '#9fd0ff', 8, 90);
    }

    updateDefenseTowers(dt){
      if(!this.towerBeams) this.towerBeams = [];
      for(const t of this.defenseTowers){
        if(t.hp <= 0){
          t.overdrive=0;
          t.respawnTimer = Math.max(0, t.respawnTimer - dt);
          if(t.respawnTimer <= 0){
            t.hp = t.maxHp;
            t.cd = .6;
            this.spark(t.x, t.y, t.color, 14, 120);
            this.addText(t.x, t.y - 18, '防御塔重构', t.color, 8);
          }
          continue;
        }
        t.overdrive=Math.max(0,(t.overdrive||0)-dt);
        t.cd = Math.max(0, t.cd - dt*(t.overdrive>0?1.6:1));
        const cfg = t.cfg || TOWER_TYPES.gatling;
        if(cfg.id === 'repair'){
          if(t.cd > 0) continue;
          if(this.repairTowerPulse(t)) t.cd = cfg.cd;
          else t.cd = .7;
          continue;
        }
        if(t.cd > 0) continue;
        let target = null, bd = cfg.range;
        const list = t.team === 'player' ? this.enemies : this.players.concat(this.allies || []);
        for(const o of list){
          if(!o || o.alive === false || o.spawnTimer > 0) continue;
          const d = dist(t.x, t.y, o.x, o.y);
          if(d < bd && this.towerLineClear(t.x, t.y, o.x, o.y)){
            bd = d; target = o;
          }
        }
        if(!target) continue;
        t.cd = cfg.cd;
        this.towerBeams.push({
          x1:t.x, y1:t.y, x2:target.x, y2:target.y,
          life:.18, maxLife:.18, color:t.color
        });
        this.spark(target.x, target.y, t.color, 5, 80);
        if(cfg.id === 'cannon'){
          this.towerSplash(t, target, cfg.splash, cfg.dmg);
        }else if(cfg.id === 'frost'){
          this.towerFrost(t, target, cfg.slow);
        }else if(t.team === 'player'){
          this.towerKillCredit = true;
          target.lastHitBy = null;
          this.damageEnemy(target, 1);
          this.towerKillCredit = false;
        }else if(target.isAlly){
          this.damageAlly(target, 1, true);
        }else{
          this.damagePlayer(target, 1, true);
        }
      }
      for(const b of this.towerBeams){
        b.life -= dt;
      }
      if(this.towerBeams.some(b => b.life <= 0)){
        this.towerBeams = this.towerBeams.filter(b => b.life > 0);
      }
    }

    towerLineClear(x1,y1,x2,y2){
      const d = Math.hypot(x2-x1, y2-y1);
      const steps = Math.max(1, Math.ceil(d / 7));
      for(let i=1;i<steps;i++){
        const t = i / steps;
        const tx = Math.floor((lerp(x1,x2,t) - FIELD.x) / TILE);
        const ty = Math.floor((lerp(y1,y2,t) - FIELD.y) / TILE);
        if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
        const tile = this.map[ty][tx];
        if(tile === BRICK || tile === STEEL || tile === BASE || tile === ENEMY_BASE) return false;
      }
      return true;
    }

    hitPlayerFromTower(p){
      if(!p || !p.alive) return;
      this.damagePlayer(p, 1, true);
    }

    defenseTowerHit(b){
      for(const t of this.defenseTowers){
        if(t.hp <= 0 || t.team === b.team) continue;
        if(Math.abs(b.x - t.x) < 12 && Math.abs(b.y - t.y) < 12){
          t.hp -= Math.max(1, b.damage || 1);
          this.spark(b.x, b.y, t.color, 7, 100);
          this.killBullet(b);
          if(t.hp <= 0){
            t.hp = 0;
            t.respawnTimer = DEFENSE_TOWER_RESPAWN;
            this.explode(t.x, t.y, 1.4, t.color);
            this.addText(t.x, t.y - 20, '防御塔被摧毁', t.team === 'player' ? '#ff8a8f' : '#ffd166', 9);
            this.shake = Math.max(this.shake, 4);
            Sound.explode(false);
          }
          return true;
        }
      }
      return false;
    }

    fillMatchEnemies(instant){
      if(!this.match) return;
      let guard = 0;
      while(this.enemies.filter(e => e.alive).length < this.match.enemyTarget && guard++ < 8){
        const point = this.findSpawnPoint();
        if(!point) break;
        const type = this.pickMatchEnemyType();
        this.spawnEnemy(type, point);
        const e = this.enemies[this.enemies.length - 1];
        if(e && instant) e.spawnTimer = .45;
      }
    }

    pickMatchEnemyType(){
      const pool = ['grunt','grunt','scout','scout','gunner','heavy'];
      if(this.difficultyId === 'hard') pool.push('gunner','heavy');
      if(this.difficultyId === 'hell') pool.push('gunner','heavy','scout');
      if(!this.boss && this.match && (
        this.match.playerScore >= 8 ||
        (this.match.goals && this.match.goals[0] >= 1) ||
        (this.gameMode === 'zone' && this.zone && this.zone.holdP >= 18)
      ) && BattleRandom.next() < .6){
        return 'boss';
      }
      return pool[simInt(0,pool.length-1)];
    }

    updateMatch(dt){
      const m = this.match;
      if(!m || m.ended || this.state !== 'playing') return;
      if(m.goalReset > 0){
        m.goalReset = Math.max(0, m.goalReset - dt);
        if(m.goalReset <= 0) this.resetMatchPositions();
      }else if(this.gameMode === 'football'){
        this.updateBall(dt);
        this.checkFootballGoal();
      }
      if(this.gameMode === 'zone') this.updateZone(dt);
      this.updateMatchSpawns(dt);
      if(this.gameMode === 'team' || this.gameMode === 'ranked'){
        if(m.playerScore >= this.modeCfg.killTarget){
          this.endMatch('win', '团队战胜利', 'TEAM VICTORY');
          return;
        }
        if(m.enemyScore >= this.modeCfg.killTarget){
          this.endMatch('lose', '团队战失利', 'TEAM DEFEAT');
          return;
        }
      }else if(this.gameMode === 'football'){
        if(m.goals[0] >= this.modeCfg.goals){
          this.endMatch('win', '绿茵胜利', 'MATCH WON');
          return;
        }
        if(m.goals[1] >= this.modeCfg.goals){
          this.endMatch('lose', '绿茵失利', 'MATCH LOST');
          return;
        }
      }else if(this.gameMode === 'zone'){
        if(this.zone.holdP >= this.modeCfg.hold){
          this.endMatch('win', '区域控制完成', 'ZONE SECURED');
          return;
        }
        if(this.zone.holdE >= this.modeCfg.hold){
          this.endMatch('lose', '区域失守', 'ZONE LOST');
          return;
        }
      }
      if(m.timeLeft > 0){
        m.timeLeft = Math.max(0, m.timeLeft - dt);
        if(m.timeLeft <= 0){
          this.decideMatchByTime();
        }
      }
    }

    updateMatchSpawns(dt){
      const m = this.match;
      if(!m || m.ended) return;
      m.spawnTimer = Math.max(0, m.spawnTimer - dt);
      const alive = this.enemies.filter(e => e.alive).length;
      if(alive < m.enemyTarget && m.spawnTimer <= 0){
        const point = this.findSpawnPoint();
        if(point){
          this.spawnEnemy(this.pickMatchEnemyType(), point);
          const e = this.enemies[this.enemies.length - 1];
          if(e) e.spawnTimer = Math.max(e.spawnTimer, .65);
          m.spawnTimer = Math.max(1.1, this.difficulty.spawnBase * 1.35);
        }else{
          m.spawnTimer = .5;
        }
      }
    }

    decideMatchByTime(){
      const m = this.match;
      if(!m || m.ended) return;
      if(this.gameMode === 'team' || this.gameMode === 'ranked'){
        if(m.playerScore > m.enemyScore) this.endMatch('win', '时间到 · 团队战胜利', 'TIME UP · VICTORY');
        else if(m.playerScore < m.enemyScore) this.endMatch('lose', '时间到 · 团队战失利', 'TIME UP · DEFEAT');
        else this.endMatch('draw', '时间到 · 平局', 'TIME UP · DRAW');
      }else if(this.gameMode === 'football'){
        if(m.goals[0] > m.goals[1]) this.endMatch('win', '时间到 · 绿茵胜利', 'TIME UP · VICTORY');
        else if(m.goals[0] < m.goals[1]) this.endMatch('lose', '时间到 · 绿茵失利', 'TIME UP · DEFEAT');
        else this.endMatch('draw', '时间到 · 平局', 'TIME UP · DRAW');
      }else{
        if(this.zone.holdP > this.zone.holdE) this.endMatch('win', '时间到 · 区域控制胜利', 'TIME UP · VICTORY');
        else if(this.zone.holdP < this.zone.holdE) this.endMatch('lose', '时间到 · 区域失守', 'TIME UP · DEFEAT');
        else this.endMatch('draw', '时间到 · 平局', 'TIME UP · DRAW');
      }
    }

    endMatch(result, reason, subEn){
      const m = this.match;
      if(!m || m.ended) return;
      m.ended = true;
      m.result = result;
      this.state = 'gameover';
      this.overTimer = 1.5;
      this.overShown = false;
      this.victory = result === 'win';
      this.draw = result === 'draw';
      this.result = result;
      this.overReason = reason || (result === 'win' ? '胜利' : (result === 'draw' ? '平局' : '失利'));
      if(this.gameMode === 'ranked' && typeof this.overReason === 'string'){
        this.overReason = this.overReason.replace('团队战', '排位赛');
      }
      this.overSubEn = subEn || '';
      if(this.gameMode === 'ranked') this.overSubEn = this.overSubEn.replace('TEAM', 'RANKED');
      this.score = this.matchDisplayScore();
      this.isNewHigh = false;
      this.scoreSubmitted = false;
      if(this.gameMode === 'ranked'){
        if(result === 'draw'){
          const info = RankStore.info();
          this.rankResult = { delta:0, before:info, after:info };
        }else{
          this.rankResult = RankStore.apply(result);
        }
      }
      this.clearSave();
      Sound.setMusicActive(false);
      if(result === 'win') Sound.victory(); else if(result === 'lose') Sound.gameover();
      this.banner = null;
    }

    matchDisplayScore(){
      const m = this.match;
      if(!m) return this.score;
      if(this.gameMode === 'team' || this.gameMode === 'ranked') return m.playerScore * 250 + this.kills * 20;
      if(this.gameMode === 'football') return m.goals[0] * 1000 + this.kills * 20;
      return Math.round(Math.max(0, this.zone.holdP) * 20) + this.kills * 20;
    }

    updateBall(dt){
      if(!this.ball) return;
      const b = this.ball;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= Math.pow(.12, dt);
      b.vy *= Math.pow(.12, dt);
      b.spin += (b.vx + b.vy) * dt * .02;
      const minX = FIELD.x + b.r, maxX = FIELD.x + FIELD.w - b.r;
      const minY = FIELD.y + b.r, maxY = FIELD.y + FIELD.h - b.r;
      if(b.x < minX){ b.x = minX; b.vx = Math.abs(b.vx) * .62; }
      if(b.x > maxX){ b.x = maxX; b.vx = -Math.abs(b.vx) * .62; }
      if(b.y < minY){ b.y = minY; b.vy = Math.abs(b.vy) * .62; }
      if(b.y > maxY){ b.y = maxY; b.vy = -Math.abs(b.vy) * .62; }
      const tx = Math.floor((b.x - FIELD.x) / TILE);
      const ty = Math.floor((b.y - FIELD.y) / TILE);
      if(tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS){
        const tile = this.map[ty][tx];
        if(tile === BRICK || tile === STEEL || tile === BASE || tile === ENEMY_BASE || tile === WATER){
          const cx = FIELD.x + tx*TILE + TILE/2;
          const cy = FIELD.y + ty*TILE + TILE/2;
          if(Math.abs(b.x - cx) > Math.abs(b.y - cy)){
            b.vx = -b.vx * .62; b.x += b.vx * dt * 2;
          }else{
            b.vy = -b.vy * .62; b.y += b.vy * dt * 2;
          }
          this.spark(b.x, b.y, this.theme.accent, 4, 50);
        }
      }
      for(const p of this.players.concat(this.allies || [])){
        if(!p || !p.alive || p.spawnTimer > 0) continue;
        this.kickBallFromTank(p);
      }
      for(const e of this.enemies){
        if(!e.alive || e.spawnTimer > 0) continue;
        this.kickBallFromTank(e);
      }
    }

    kickBallFromTank(t){
      const b = this.ball;
      if(!b) return;
      const dx = b.x - t.x, dy = b.y - t.y;
      const d = Math.hypot(dx, dy);
      if(d > 16 + b.r || d < .1) return;
      const push = 105;
      b.vx += dx / d * push;
      b.vy += dy / d * push;
      b.lastTouch = t.team;
      this.spark(b.x, b.y, t.team === 'player' ? '#7bfff0' : '#ff8a5c', 5, 80);
    }

    checkFootballGoal(){
      if(!this.ball || !this.match || this.match.goalReset > 0) return;
      const cx = FIELD.x + FIELD.w/2;
      const b = this.ball;
      if(Math.abs(b.x - cx) < 3.8*TILE && b.y < FIELD.y + 2.1*TILE){
        this.match.goals[0]++;
        this.footballGoal('player');
      }else if(Math.abs(b.x - cx) < 3.8*TILE && b.y > FIELD.y + FIELD.h - 2.1*TILE){
        this.match.goals[1]++;
        this.footballGoal('enemy');
      }
    }

    footballGoal(team){
      const m = this.match;
      if(!m) return;
      m.goalReset = 1.8;
      m.spawnTimer = 1.2;
      const label = team === 'player' ? '我方进球' : '敌方进球';
      this.banner = {
        main:label,
        sub:'比分 ' + m.goals[0] + ' : ' + m.goals[1] + (m.goals[0] >= this.modeCfg.goals || m.goals[1] >= this.modeCfg.goals ? ' · 比赛结束' : ' · 重新开球'),
        label:'GOAL / 进球', t:0, dur:1.8, danger:team === 'enemy'
      };
      this.flash = .4; this.flashColor = team === 'player' ? '#8ee85a' : '#ff8a8c';
      this.shake = 12;
      this.ball = { x:FIELD.x+FIELD.w/2, y:FIELD.y+FIELD.h/2, vx:0, vy:0, r:8, spin:0, lastTouch:null };
      this.bullets = [];
      Sound.banner();
    }

    resetMatchPositions(){
      if(this.gameMode !== 'football') return;
      this.bullets = [];
      this.enemies = [];
      const squadStats = (this.allies || []).map(a => a ? { kills:a.kills || 0, deaths:a.deaths || 0, dmg:a.dmgDealt || 0 } : null);
      this.allies = [];
      this.resetPlayers();
      this.spawnSquad();
      for(let i=0;i<this.allies.length;i++){
        const s = squadStats[i];
        if(s){ this.allies[i].kills = s.kills; this.allies[i].deaths = s.deaths; this.allies[i].dmgDealt = s.dmg; }
      }
      this.fillMatchEnemies(true);
      this.match.spawnTimer = 1.1;
    }

    updateZone(dt){
      if(!this.zone) return;
      let np = 0, ne = 0;
      for(const p of this.players.concat(this.allies || [])){
        if(p && p.alive && p.spawnTimer <= 0 && dist(p.x,p.y,this.zone.x,this.zone.y) <= this.zone.r) np++;
      }
      for(const e of this.enemies){
        if(e && e.alive && e.spawnTimer <= 0 && dist(e.x,e.y,this.zone.x,this.zone.y) <= this.zone.r) ne++;
      }
      if(np > 0 && ne === 0){
        this.zone.holdP += dt;
        this.zone.controller = 'player';
      }else if(ne > 0 && np === 0){
        this.zone.holdE += dt;
        this.zone.controller = 'enemy';
      }else if(np > 0 && ne > 0){
        this.zone.controller = 'contested';
      }else{
        this.zone.controller = null;
      }
    }

    makeQueue(n){
      const d = this.difficulty;
      const total = Math.min(30, Math.round(d.enemyBase + (n - 1) * d.enemyStep));
      const pool = ['grunt','grunt','grunt','grunt','grunt','grunt'];
      if(n >= 2) pool.push('scout','scout','scout','scout');
      if(n >= 3) pool.push('gunner','gunner','gunner','gunner');
      if(n >= 4) pool.push('heavy','heavy','heavy');
      if(n >= 7) pool.push('heavy');
      if(d.id === 'hard') pool.push('gunner','heavy');
      if(d.id === 'hell') pool.push('gunner','heavy','scout');
      const q = [];
      for(let i=0;i<total;i++) q.push(pool[simInt(0,pool.length-1)]);
      if(n % 5 === 0){
        q.unshift('boss');
        if(q.length > total) q.pop();
      }
      return q;
    }

    playerCount(){
      return this.mode === 'coop' ? 2 : 1;
    }

    playerSpawnPoint(index){
      index = index || 0;
      if(this.gameMode === 'football'){
        const cx = FIELD.x + FIELD.w/2;
        return { x:cx + (index === 0 ? -1.2 : 1.2)*TILE, y:FIELD.y + 19.8*TILE };
      }
      return PLAYER_SPAWNS[index] || PLAYER_SPAWNS[0];
    }

    resetPlayers(){
      this.players = [];
      for(let i=0;i<this.playerCount();i++) this.players.push(this.spawnPlayer(i));
    }

    spawnPlayer(index){
      index = index || 0;
      const blocked = (x,y) =>
        this.enemies.some(e => e.alive && dist(x,y,e.x,e.y) < 32) ||
        this.players.some(pl => pl && pl.alive && pl.playerIndex !== index && dist(x,y,pl.x,pl.y) < 32) ||
        (this.allies || []).some(a => a && a.alive && dist(x,y,a.x,a.y) < 32);
      let spot = this.playerSpawnPoint(index);
      if(blocked(spot.x, spot.y)){
        const alt = this.playerSpawnPoint((index + 1) % PLAYER_SPAWNS.length);
        if(alt && !blocked(alt.x, alt.y)) spot = alt;
      }
      const p = new Tank(this, spot.x, spot.y, 'player', 'player');
      p.playerIndex = index;
      if(index === 1){
        const paint2 = PAINTS[2];
        p.main = paint2.main;
        p.light = paint2.glow;
        p.dark = darken(p.main, 0.58);
      }
      p.classId = index === 0 ? this.p1ClassId : this.p2ClassId;
      p.classCfg = PLAYER_CLASSES[p.classId] || PLAYER_CLASSES.assault;
      p.buffs = this.buffLoadouts[index] || (this.buffLoadouts[index] = cleanBuffs());
      p.buffMeters = {siphon:0,rage:0,arc:0};
      p.protocolCd = 0;
      p.fortressCd = 0;
      p.rageTime = 0;
      p.repairDelay = 6;
      p.repairTick = 6-(p.buffs.repair || 1);
      const matchHp = PLAYER_MATCH_HP;
      p.maxHp = matchHp;
      p.hp = matchHp;
      p.slowTime = 0;
      p.weapon = this.weaponLevel;
      const classSpeed = p.classId === 'assault' ? 1.06 : (p.classId === 'amphibious' ? 1.03 : 0.98);
      p.speed = 118 * this.mods.speed * classSpeed;
      p.spawnTimer = p.spawnMax;
      p.shield = Math.max(1.5, 3 + this.difficulty.shieldBonus + this.mods.shield, this.reviveSpawnShield || 0);
      p.droneCd = 0.5 + index * 0.35;
      p.skillCd = 0;
      p.ultCd = 0;
      p.ultTime = 0;
      p.ultActive = false;
      p.tacCd = 0;
      p.tacTime = 0;
      p.tacActive = false;
      p.tacFlash = 0;
      p.tacId = p.classCfg.tactical.id;
      p.missileCd = 0;
      p.magnetTick = 0;
      p.lastTacCombo = '';
      p.transformT = 0;
      p.dashTime = 0;
      p.dashDir = p.dir;
      p.dashHits = new Set();
      p.phaseTime = 0;
      p.invuln = 0;
      p.autoCd = 0;
      p.skillFlash = 0;
      p.ultFlash = 0;
      return p;
    }

    /* ---------- 3V3 战术小队 / squad allies ---------- */
    squadSize(){
      if(!this.isMatchMode()) return 0;
      return this.mode === 'coop' ? 1 : 2;
    }

    allyClassList(){
      const humans = new Set([this.p1ClassId]);
      if(this.mode === 'coop') humans.add(this.p2ClassId);
      return ['assault','engineer','amphibious'].filter(id => !humans.has(id));
    }

    allySpawnPoint(index){
      index = index || 0;
      if(this.gameMode === 'football'){
        const cx = FIELD.x + FIELD.w/2;
        return { x:cx + (index === 0 ? -3.2 : 3.2)*TILE, y:FIELD.y + 19.8*TILE };
      }
      return index === 0
        ? { x:FIELD.x + 8.5*TILE, y:FIELD.y + 22.5*TILE }
        : { x:FIELD.x + 15.5*TILE, y:FIELD.y + 22.5*TILE };
    }

    spawnSquad(){
      this.allies = [];
      if(!this.isMatchMode()) return;
      const n = this.squadSize();
      for(let i=0;i<n;i++) this.allies.push(this.spawnAlly(i));
    }

    spawnAlly(index){
      index = index || 0;
      const classes = this.allyClassList();
      const classId = classes[index % Math.max(1, classes.length)] || 'engineer';
      const spot = this.allySpawnPoint(index);
      const a = new Tank(this, spot.x, spot.y, 'player', 'ally');
      a.isAlly = true;
      a.allyIndex = index;
      a.playerIndex = 2 + index;
      a.classId = classId;
      a.classCfg = PLAYER_CLASSES[classId] || PLAYER_CLASSES.engineer;
      a.name = 'S-0' + (index + 1);
      const hpBonus = this.difficultyId === 'easy' ? 1 : (this.difficultyId === 'hell' ? -1 : 0);
      a.maxHp = a.hp = clamp((classId === 'engineer' ? 5 : 4) + hpBonus, 2, 6);
      a.speed = 112 * (classId === 'assault' ? 1.1 : (classId === 'engineer' ? 0.96 : 1.04));
      a.weapon = 1;
      a.cd = simRnd(.35, .8);
      a.spawnMax = .9;
      a.spawnTimer = a.spawnMax;
      a.shield = SQUAD_SHIELD;
      a.invuln = .5;
      a.respawnTimer = 0;
      a.aiTimer = 0;
      a.stuck = 0;
      a.bulletCount = 0;
      a.dashHits = new Set();
      a.phaseTime = 0;
      a.tacActive = false;
      a.ultActive = false;
      a.turretCd = 6 + index * 2;
      a.kills = 0;
      a.deaths = 0;
      a.dmgDealt = 0;
      const paint = PAINTS[(1 + index * 2) % PAINTS.length];
      a.main = paint.main;
      a.light = paint.glow;
      a.dark = darken(a.main, 0.58);
      return a;
    }

    updateAllies(dt){
      if(!this.allies || !this.allies.length) return;
      for(let i=0;i<this.allies.length;i++){
        const a = this.allies[i];
        if(!a) continue;
        if(!a.alive){
          if(this.match && !this.match.ended){
            a.respawnTimer = Math.max(0, (a.respawnTimer || 0) - dt);
            if(a.respawnTimer <= 0){
              const fresh = this.spawnAlly(a.allyIndex == null ? i : a.allyIndex);
              fresh.kills = a.kills || 0;
              fresh.deaths = a.deaths || 0;
              fresh.dmgDealt = a.dmgDealt || 0;
              this.allies[i] = fresh;
              this.pushFeed(fresh.name + ' ONLINE', '#8fd8ff');
            }
          }
          continue;
        }
        a.flash = Math.max(0, a.flash - dt*5);
        if(a.spawnTimer > 0){
          a.spawnTimer = Math.max(0, a.spawnTimer - dt);
          continue;
        }
        a.shield = Math.max(0, (a.shield || 0) - dt);
        a.invuln = Math.max(0, (a.invuln || 0) - dt);
        a.frozen = Math.max(0, (a.frozen || 0) - dt);
        if(this.freezeTimer > 0 || a.frozen > 0) continue;
        a.cd = Math.max(0, a.cd - dt);
        a.aiTimer = Math.max(0, a.aiTimer - dt);
        a.turretCd = Math.max(0, (a.turretCd || 0) - dt);
        if(a.classId === 'engineer' && a.turretCd <= 0){
          if(this.deployTurret(a, 10 + (a.allyIndex || 0))) a.turretCd = 18;
          else a.turretCd = 3;
        }
        const target = this.allyPickTarget(a);
        if(a.aiTimer <= 0) this.chooseAllyDir(a, target);
        const moved = this.moveTank(a, a.dir, dt, 1);
        if(!moved){
          a.stuck = (a.stuck || 0) + dt;
          if(a.cd <= 0 && this.brickAhead(a)) this.allyFire(a, target);
          if(a.stuck > .35){ a.stuck = 0; a.aiTimer = 0; }
        }else{
          a.stuck = 0;
        }
        if(a.cd <= 0 && this.allyWantsFire(a, target)) this.allyFire(a, target);
      }
    }

    allyPickTarget(a){
      const e = this.nearestEnemyTo(a.x, a.y, 360);
      if(e) return e;
      if(this.gameMode === 'football' && this.ball) return this.ball;
      if(this.gameMode === 'zone' && this.zone) return this.zone;
      return { x:FIELD.x + FIELD.w/2, y:FIELD.y + FIELD.h*0.4 };
    }

    allyFlowTo(x, y){
      const tx = clamp(Math.floor((x - FIELD.x) / TILE), 0, COLS-1);
      const ty = clamp(Math.floor((y - FIELD.y) / TILE), 0, ROWS-1);
      const key = tx + ',' + ty;
      if(!this.allyObjFlow || this.allyObjFlow.key !== key || this.allyObjFlow.version !== this.mapVersion){
        this.allyObjFlow = { key, version:this.mapVersion, dist:this.buildFlow(tx, ty) };
      }
      return this.allyObjFlow.dist;
    }

    chooseAllyDir(a, target){
      const td = target ? dist(a.x, a.y, target.x, target.y) : Infinity;
      const flow = td > 240 ? this.allyFlowTo(target.x, target.y) : null;
      const reverse = (a.dir + 2) % 4;
      const list = this.players.concat(this.allies || [], this.enemies);
      let bestDir = a.dir, bestScore = Infinity;
      for(let d=0; d<4; d++){
        const dv = DIRS[d];
        const nx = a.x + dv.x*20, ny = a.y + dv.y*20;
        const tx = Math.floor((nx - FIELD.x) / TILE);
        const ty = Math.floor((ny - FIELD.y) / TILE);
        if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
        const tile = this.map[ty][tx];
        if(tile === STEEL || tile === BASE) continue;
        if(tile === WATER && a.classId !== 'amphibious') continue;
        let score;
        if(flow && Number.isFinite(flow[ty][tx])) score = flow[ty][tx];
        else score = target ? dist(nx, ny, target.x, target.y)/34 : 20;
        if(d === reverse) score += 1.1;
        if(tile === BRICK) score += .45;
        for(const o of list){
          if(!o || o === a || !o.alive) continue;
          if(dist(nx, ny, o.x, o.y) < 27) score += 2.4;
        }
        score += BattleRandom.next()*.4;
        if(score < bestScore){ bestScore = score; bestDir = d; }
      }
      a.dir = bestDir;
      a.aiTimer = .18 + BattleRandom.next()*.16;
    }

    allyWantsFire(a, target){
      if(!target) return false;
      const d = DIRS[a.dir];
      const dx = target.x - a.x, dy = target.y - a.y;
      if(d.x*dx + d.y*dy <= 0) return false;
      const aligned = Math.abs(dx) < 22 || Math.abs(dy) < 22;
      if(!aligned && !(a.stuck > .1 && this.brickAhead(a))) return false;
      return this.allyLineClear(a.x, a.y, target.x, target.y);
    }

    allyLineClear(x1, y1, x2, y2){
      const d = Math.hypot(x2-x1, y2-y1);
      const steps = Math.max(1, Math.ceil(d / 7));
      for(let i=1;i<steps;i++){
        const t = i / steps;
        const tx = Math.floor((lerp(x1,x2,t) - FIELD.x) / TILE);
        const ty = Math.floor((lerp(y1,y2,t) - FIELD.y) / TILE);
        if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
        const tile = this.map[ty][tx];
        if(tile === STEEL || tile === BASE) return false;
      }
      return true;
    }

    allyFire(a, target){
      const d = DIRS[a.dir];
      this.bullets.push(new Bullet(a.x + d.x*16, a.y + d.y*16, a.dir, 'player', {
        speed: 370, power: 1, owner: a, color: a.light,
        damage: 1, crit: .04, pierce: 0
      }));
      this.muzzle(a.x + d.x*16, a.y + d.y*16, a.dir, a.light);
      a.cd = a.classId === 'assault' ? .62 : (a.classId === 'engineer' ? .92 : .78);
      a.shots = (a.shots || 0) + 1;
      if(this.clock - (this.lastAllyBoom || 0) > .1){
        this.lastAllyBoom = this.clock;
        Sound.tone(260, .04, { type:'square', vol:.02, slide:-100 });
      }
    }

    damageAlly(a, dmg, byTower, impact){
      if(!a || !a.alive) return;
      if(a.spawnTimer > 0 || a.shield > 0 || a.invuln > 0){
        this.spark(a.x, a.y, '#7bfff0', 6, 110);
        Sound.shieldHit();
        return;
      }
      a.hp -= Math.max(1, dmg || 1);
      a.flash = 1;
      this.armorImpact(a,impact,true);
      if(a.hp <= 0) this.killAlly(a, byTower);
    }

    killAlly(a, byTower){
      if(!a || !a.alive) return;
      a.alive = false;
      a.hp = 0;
      a.deaths = (a.deaths || 0) + 1;
      a.respawnTimer = SQUAD_RESPAWN;
      a.dashTime = 0;
      a.phaseTime = 0;
      this.explode(a.x, a.y, 1.3, '#7bfff0');
      this.addText(a.x, a.y - 18, 'ALLY DOWN', '#ff8a8f', 10);
      this.spark(a.x, a.y, a.light, 12, 140);
      this.shake = Math.max(this.shake, 6);
      Sound.explode(false);
      this.pushFeed(a.name + ' DOWN', '#ff8a8f');
      if(this.match && !this.match.ended && (this.gameMode === 'team' || this.gameMode === 'ranked') && !byTower){
        this.match.enemyScore++;
        if(this.match.enemyScore >= this.modeCfg.killTarget){
          this.endMatch('lose', '团队战失利', 'TEAM DEFEAT');
        }
      }
    }

    hitAllyFromTower(a){
      if(!a || !a.alive) return;
      this.damageAlly(a, 1, true);
    }

    pushFeed(text, color){
      if(!this.feed) this.feed = [];
      this.feed.unshift({ text, color: color || '#dffcff', life:4.2, maxLife:4.2 });
      if(this.feed.length > 5) this.feed.length = 5;
    }

    updateFeed(dt){
      if(!this.feed || !this.feed.length) return;
      for(const f of this.feed) f.life -= dt;
      this.feed = this.feed.filter(f => f.life > 0);
    }

    togglePause(){
      if(this.state === 'playing') this.pause();
      else if(this.state === 'paused') this.resume();
    }
    pause(){
      if(this.state !== 'playing') return;
      this.state = 'paused';
      this.saveGame();
      Sound.setMusicActive(false);
      UI.showPause();
    }
    resume(){
      if(this.state !== 'paused') return;
      this.state = 'playing';
      UI.hidePause();
      Sound.setMusicActive(true);
      Sound.resume();
    }
    beginLayoutDrag(p, pointerId){
      if(this.layoutDrag) return;
      this.layoutEditing = true;
      this.layoutDragId = pointerId;
      if(!this.layoutCustom){
        this.layoutCustom = {};
        for(const id of ['move','fire','skill','ult','tac']){
          const q = Controls.pos(id);
          this.layoutCustom[id] = { x:q.x / VIEW_W, y:q.y / VIEW_H, size:Controls.size(id) };
        }
      }
      let best = null, bd = Infinity;
      for(const id of ['fire','skill','ult','tac','move']){
        const q = Controls.pos(id, this.layoutCustom);
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        const r = Controls.radius(id, this.layoutCustom) * (id === 'move' && Controls.scheme() === 'dpad' ? 1.9 : 1.55);
        if(d <= r && d < bd){ bd = d; best = id; }
      }
      if(!best) return;
      this.layoutSelected = best;
      UI.syncLayoutEditor();
      const q = Controls.pos(best, this.layoutCustom);
      this.layoutDrag = { id:best, ox:q.x - p.x, oy:q.y - p.y };
    }

    moveLayoutDrag(p){
      if(!this.layoutDrag) return;
      const id = this.layoutDrag.id;
      this.layoutCustom[id] = {
        size:Controls.size(id, this.layoutCustom),
        x:clamp((p.x + this.layoutDrag.ox) / VIEW_W, .05, .95),
        y:clamp((p.y + this.layoutDrag.oy) / VIEW_H, .06, .94)
      };
    }

    endLayoutDrag(){
      this.layoutDrag = null;
      this.layoutDragId = null;
    }

    saveLayoutEditor(){
      Controls.data.custom = this.layoutCustom || null;
      if(Controls.data.custom) Controls.data.layout = 'custom';
      Controls.save();
      this.layoutEditing = false;
      this.layoutDrag = null;
    }

    cancelLayoutEditor(){
      this.layoutEditing = false;
      this.layoutDrag = null;
      this.layoutCustom = null;
    }

    toMenu(){
      this.saveRecords();
      this.state = 'menu';
      this.players = [];
      this.allies = [];
      this.feed = [];
      this.bullets = []; this.enemies = []; this.powerups = [];
      this.particles = []; this.texts = [];
      this.banner = null;
      Sound.setMusicActive(false);
      UI.showMenu();
    }

    lose(reason, subEn){
      if(this.state !== 'playing') return;
      this.state = 'gameover';
      this.overTimer = 1.5;
      this.overShown = false;
      this.victory = false;
      this.overReason = reason;
      this.overSubEn = subEn || '';
      this.isNewHigh = this.score > this.high;
      this.scoreSubmitted = false;
      this.saveRecords();
      this.clearSave();
      Sound.setMusicActive(false);
      Sound.gameover();
      this.banner = null;
    }

    toggleMute(){
      const m = Sound.toggleMute();
      return m;
    }
    toggleFullscreen(){
      try{
        if(!document.fullscreenElement){
          const el = document.getElementById('stage');
          if(el.requestFullscreen) el.requestFullscreen();
        }else{
          document.exitFullscreen();
        }
      }catch(e){}
    }

    hudHit(x,y){
      if(this.gameMode==='campaign'&&x>=HUD.x+16&&x<=HUD.x+HUD.w-16&&y>=HUD.y+480&&y<=HUD.y+526)return 'command';
      for(const b of this.hudBtns){
        if(x >= b.x && x <= b.x+b.w && y >= b.y && y <= b.y+b.h) return b.id;
      }
      return null;
    }
    onHudClick(id){
      Sound.ui();
      if(id === 'mute') this.toggleMute();
      else if(id === 'pause') this.togglePause();
      else if(id === 'full') this.toggleFullscreen();
      else if(id === 'repairTower') this.towerAction('repair');
      else if(id === 'boostTower') this.towerAction('boost');
      else if(id === 'command') this.useCommand();
      else if(id === 'info'){
        if(this.state==='playing') this.togglePause();
      }
    }
    setHover(x,y){
      const was = this.hoverBtn;
      this.hoverBtn = (this.state === 'playing' || this.state === 'paused') ? this.hudHit(x,y) : null;
      this.canvas.style.cursor = this.hoverBtn ? 'pointer' : 'default';
      if(was !== this.hoverBtn && this.hoverBtn) Sound.ui();
    }

    /* ---------- 主循环 ---------- */
    frame(dt){
      this.clock += dt;
      Sound.musicTick();
      if(this.state === 'playing'){
        this.update(dt);
      }else if(this.state === 'gameover'){
        this.overTimer -= dt;
        this.updateParticles(dt);
        this.updateTexts(dt);
        this.shake = Math.max(0, this.shake - 26*dt);
        this.flash = Math.max(0, this.flash - 2.4*dt);
        if(this.overTimer <= 0 && !this.overShown){
          this.overShown = true;
          UI.showGameOver(this);
        }
      }else if(this.state === 'reward'){
        this.updateParticles(dt);
        this.updateTexts(dt);
        this.shake = Math.max(0, this.shake - 26*dt);
      }else if(this.state === 'menu'){
        this.updateAmbient(dt);
        this.updateParticles(dt);
        this.updateTexts(dt);
      }
    }

    update(dt){
      this.time += dt;
      this.updateVisuals(dt);
      if(this.banner){
        this.banner.t += dt;
        if(this.banner.t > this.banner.dur) this.banner = null;
      }
      if(!this.banner && this.pendingComboBanner){
        this.banner = this.pendingComboBanner;
        this.pendingComboBanner = null;
        Sound.banner();
      }
      this.shake = Math.max(0, this.shake - 30*dt);
      this.flash = Math.max(0, this.flash - 2.2*dt);
      if(this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if(this.combo > 0){
        this.comboTimer -= dt;
        if(this.comboTimer <= 0) this.combo = 0;
      }

      this.updatePlayer(dt);
      this.updateAllies(dt);
      this.updateAiFocus(dt);
      this.flowCooldown = Math.max(0, this.flowCooldown - dt);
      if(this.flowDirty && this.flowCooldown <= 0){
        this.rebuildFlows();
        this.flowDirty = false;
        this.flowCooldown = .35;
      }
      this.updateTactical(dt);
      this.updateEnemies(dt);
      this.updateBullets(dt);
      if(this.state !== 'playing'){
        this.updateParticles(dt);
        this.updateTexts(dt);
        return;
      }
      this.updatePowerups(dt);
      this.updateDrones(dt);
      this.updateTurrets(dt);
      this.updateDefenseTowers(dt);
      this.updateFrontline(dt);
      this.updateWeather(dt);
      if(this.reviveSpawnShield > 0) this.reviveSpawnShield = Math.max(0, this.reviveSpawnShield - dt);
      if(this.coreRebuildFx > 0) this.coreRebuildFx = Math.max(0, this.coreRebuildFx - dt);
      if(this.enemyCoreFx > 0) this.enemyCoreFx = Math.max(0, this.enemyCoreFx - dt);
      if(this.enemyCoreInvuln > 0) this.enemyCoreInvuln = Math.max(0, this.enemyCoreInvuln - dt);
      if(this.gameMode === 'campaign'){
        this.updateSpawner(dt);
        this.updateWave(dt);
      }else{
        this.updateMatch(dt);
      }
      this.updateParticles(dt);
      this.updateTexts(dt);
      this.updateFeed(dt);
      this.autosaveAcc += dt;
      if(this.autosaveAcc >= 10){
        this.autosaveAcc = 0;
        this.saveGame(true);
      }
    }

    updatePlayer(dt){
      for(let i=0;i<this.players.length;i++){
        const p = this.players[i];
        if(!p) continue;
        if(!p.alive){
          if(p.respawnTimer > 0){
            p.respawnTimer -= dt;
            if(p.respawnTimer <= 0 && (this.lives > 0 || this.isMatchMode())){
              p.respawnTimer = 0;
              this.players[i] = this.spawnPlayer(i);
            }
          }
          continue;
        }
        p.cd = Math.max(0, p.cd - dt);
        p.flash = Math.max(0, p.flash - dt*4);
        if(p.shield > 0) p.shield = Math.max(0, p.shield - dt);
        if(p.spawnTimer > 0){
          p.spawnTimer = Math.max(0, p.spawnTimer - dt);
          continue;
        }
        this.updatePlayerSkills(p, dt, i);
        const wasDashing = p.dashTime > 0;
        if(!wasDashing){
          const dir = Input.playerDir(i);
          if(dir !== null) this.moveTank(p, dir, dt, this.playerSpeedScale(p));
        }
        if(Input.firingFor(i)) this.playerFire(i);
      }
    }

    playerInSteel(p){
      const h = p.half;
      const x0 = Math.floor((p.x - h + 0.01 - FIELD.x) / TILE);
      const x1 = Math.floor((p.x + h - 0.01 - FIELD.x) / TILE);
      const y0 = Math.floor((p.y - h + 0.01 - FIELD.y) / TILE);
      const y1 = Math.floor((p.y + h - 0.01 - FIELD.y) / TILE);
      for(let ty=y0; ty<=y1; ty++){
        for(let tx=x0; tx<=x1; tx++){
          if(tx>=0 && ty>=0 && tx<COLS && ty<ROWS && this.map[ty][tx] === STEEL) return true;
        }
      }
      return false;
    }

    playerSpeedScale(p){
      let s = 1;
      if(p.slowTime > 0) s *= 0.55;
      if(p.phaseTime > 0) s *= 1.12;
      if(p.ultActive){
        if(p.classId === 'assault') s *= 1.2;
        else if(p.classId === 'engineer') s *= 0.58;
        else if(p.classId === 'amphibious') s *= 1.1;
      }
      return s;
    }

    updatePlayerSkills(p, dt, index){
      this.updateProtocol(p, dt);
      p.skillCd = Math.max(0, p.skillCd - dt);
      p.ultCd = Math.max(0, p.ultCd - dt);
      p.tacCd = Math.max(0, (p.tacCd || 0) - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      p.slowTime = Math.max(0, (p.slowTime || 0) - dt);
      p.phaseTime = Math.max(0, p.phaseTime - dt);
      if(p.phaseTime <= 0 && this.playerInSteel(p)) p.phaseTime = 0.22;
      p.skillFlash = Math.max(0, p.skillFlash - dt);
      p.ultFlash = Math.max(0, p.ultFlash - dt);
      p.tacFlash = Math.max(0, (p.tacFlash || 0) - dt);
      p.transformT = Math.max(0, (p.transformT || 0) - dt);
      if(p.ultActive){
        p.ultTime = Math.max(0, p.ultTime - dt);
        if(p.classId === 'engineer'){
          p.autoCd = (p.autoCd == null ? 0.8 : p.autoCd) - dt;
          if(p.autoCd <= 0){
            p.autoCd = 0.72;
            this.engineerAutoFire(p);
          }
        }
        if(p.ultTime <= 0) this.endTransform(p, true);
      }
      if(p.dashTime > 0) this.updateDash(p, dt, index);
    }

    updateDash(p, dt, index){
      p.dashTime = Math.max(0, p.dashTime - dt);
      const d = DIRS[p.dashDir];
      const amount = p.speed * 3.4 * dt;
      const nx = p.x + d.x * amount, ny = p.y + d.y * amount;
      const leadX = nx + d.x * p.half, leadY = ny + d.y * p.half;
      const tx = Math.floor((leadX - FIELD.x) / TILE);
      const ty = Math.floor((leadY - FIELD.y) / TILE);
      let stop = false;
      if(leadX < FIELD.x || leadX > FIELD.x + FIELD.w || leadY < FIELD.y || leadY > FIELD.y + FIELD.h){
        stop = true;
      }else if(tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS){
        const tile = this.map[ty][tx];
        if(tile === STEEL || tile === BASE || tile === ENEMY_BASE){
          if(tile === ENEMY_BASE && p.ultActive) this.damageEnemyBase(2, leadX, leadY);
          stop = true;
        }else if(tile === WATER && p.classId !== 'amphibious'){
          stop = true;
        }else if(tile === BRICK){
          if(p.team === 'player' && BASE_RING_SET.has(tx + ',' + ty)){
            this.spark(leadX, leadY, '#d8bd93', 5, 80);
            stop = true;
          }else{
            this.brickHp[ty][tx] = 0;
            this.destroyBrick(tx, ty);
            this.spark(leadX, leadY, '#ffcf8e', 7, 110);
            this.shake = Math.max(this.shake, 2);
          }
        }
      }
      if(stop){
        p.dashTime = 0;
        this.dashEnd(p);
        return;
      }
      p.x = nx; p.y = ny;
      p.track += amount;
      p.moving = true;
      this.addParticle({
        type:'spark', x:p.x - d.x*8, y:p.y - d.y*8,
        vx:rnd(-30,30), vy:rnd(-30,30), life:rnd(0.12,0.3),
        size:rnd(1.2,2.8), color:p.classCfg.color, drag:0.88
      });
      for(const e of this.enemies){
        if(!e.alive || e.spawnTimer > 0 || p.dashHits.has(e)) continue;
        if(dist(p.x,p.y,e.x,e.y) < e.half + 17){
          p.dashHits.add(e);
          const base = p.ultActive ? 4 : 2;
          this.damageEnemy(e, base + (p.ultActive ? 1 : 0));
          this.spark(e.x, e.y, p.classCfg.color, 8, 130);
          if(p.ultActive){
            this.addParticle({
              type:'spark', x:e.x, y:e.y, vx:rnd(-50,50), vy:rnd(-50,50),
              life:0.35, size:2.2, color:'#ff7b54', drag:0.9
            });
          }
        }
      }
      if(p.dashTime <= 0) this.dashEnd(p);
    }

    dashEnd(p){
      if(p.dashTime > 0) p.dashTime = 0;
      const combo = this.skillComboFor(p);
      if(combo && combo.id === 'ram'){
        this.thornsBurst(p);
        this.showSkillCombo(combo, p);
      }else if(combo && combo.id === 'blaze'){
        this.showSkillCombo(combo, p);
      }
    }

    engineerAutoFire(p){
      const e = this.nearestEnemyTo(p.x, p.y, 300);
      if(!e) return;
      const dx = e.x - p.x, dy = e.y - p.y;
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
      const d = DIRS[dir];
      this.bullets.push(new Bullet(p.x + d.x*16, p.y + d.y*16, dir, 'player', {
        speed: 420, power: 1, owner: null, color:'#ffd166',
        damage: 1 + (this.comboFlags.railgun ? 1 : 0), crit: this.mods.crit, pierce: 0
      }));
      this.muzzle(p.x + d.x*16, p.y + d.y*16, dir, '#ffd166');
    }

    useSkill(index){
      if(this.state !== 'playing') return false;
      const p = this.players[index || 0];
      if(!p || !p.alive || p.spawnTimer > 0 || p.skillCd > 0 || p.dashTime > 0) return false;
      const cfg = p.classCfg;
      const cdMul = (1 - (this.mods.skillCd || 0)) * (p.classId === 'engineer' ? 0.9 : 1);
      p.skillCd = cfg.skill.cd * cdMul;
      p.skillFlash = 0.6;
      if(p.classId === 'assault'){
        p.dashDir = p.dir;
        p.dashTime = 0.3;
        p.dashHits = new Set();
        p.invuln = 0.4;
        this.addText(p.x, p.y - 28, '等离子冲刺', cfg.color, 11);
        Sound.tone(420, 0.12, { type:'sawtooth', vol:.12, slide:420 });
        this.spark(p.x, p.y, cfg.color, 12, 150);
      }else if(p.classId === 'engineer'){
        const placed = this.deployTurret(p, index || 0);
        if(!placed){
          p.skillCd = 0;
          this.addText(p.x, p.y - 26, '部署空间不足', '#ffd166', 9);
        }
      }else if(p.classId === 'amphibious'){
        const combo = this.skillComboFor(p);
        const extra = combo && combo.id === 'abyss' ? 2.2 : 0;
        p.phaseTime = Math.max(p.phaseTime, 5 + extra);
        p.invuln = Math.max(p.invuln, 0.18);
        this.addText(p.x, p.y - 28, '相位潜航', cfg.color, 11);
        if(extra > 0) this.tidalBurst(p, 2);
        for(let i=0;i<2;i++){
          this.addParticle({
            type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:0.45 + i*0.12,
            r:10, maxR:44 + i*14, color:cfg.color, size:0
          });
        }
        Sound.freeze();
      }
      const combo = this.skillComboFor(p);
      if(combo) this.showSkillCombo(combo, p);
      if(p.skillCd>0)this.moduleEvent('skill_'+p.classId,p);
      this.saveGame(true);
      return true;
    }

    useTactical(index){
      if(this.state !== 'playing') return false;
      const p = this.players[index || 0];
      if(!p || !p.alive || p.spawnTimer > 0 || (p.tacCd || 0) > 0 || p.tacActive) return false;
      const sk = p.classCfg.tactical;
      const cdMul = (1 - (this.mods.skillCd || 0)) * (p.classId === 'engineer' ? 0.9 : 1);
      p.tacId = sk.id;
      p.tacCd = sk.cd * cdMul;
      p.tacFlash = 0.7;
      p.lastTacCombo = '';
      const combo = this.tacticalComboFor(p);
      this.activateTactical(p, combo);
      if(combo) this.showTacticalCombo(combo, p);
      this.saveGame(true);
      return true;
    }

    tacticalComboFor(p){
      if(!p || !p.classCfg) return null;
      if(p.ultActive){
        if(p.classId === 'assault') return TACTICAL_COMBOS.find(c => c.id === 'tigerMissile');
        if(p.classId === 'engineer') return TACTICAL_COMBOS.find(c => c.id === 'magnetFortress');
        if(p.classId === 'amphibious') return TACTICAL_COMBOS.find(c => c.id === 'abyssAirstrike');
      }
      const hasMagnet = this.players.some(x => x && x.alive && x.tacActive && x.tacId === 'magnet');
      const hasMissile = this.players.some(x => x && x.alive && x.tacActive && x.tacId === 'missile');
      const hasAir = this.players.some(x => x && x.alive && (x.tacActive && x.tacId === 'air' || this.strikes.some(s => s.owner === x)));
      if(p.tacId === 'missile'){
        if(hasMagnet) return TACTICAL_COMBOS.find(c => c.id === 'railMissile');
        if(hasAir) return TACTICAL_COMBOS.find(c => c.id === 'saturation');
      }else if(p.tacId === 'magnet'){
        if(hasMissile) return TACTICAL_COMBOS.find(c => c.id === 'railMissile');
        if(hasAir) return TACTICAL_COMBOS.find(c => c.id === 'gravityStrike');
      }else if(p.tacId === 'air'){
        if(hasMagnet) return TACTICAL_COMBOS.find(c => c.id === 'gravityStrike');
        if(hasMissile) return TACTICAL_COMBOS.find(c => c.id === 'saturation');
      }
      if(hasMagnet && hasMissile) return TACTICAL_COMBOS.find(c => c.id === 'railMissile');
      return null;
    }

    activateTactical(p, combo){
      this.moduleEvent('tac_'+p.tacId,p);
      const sk = p.classCfg.tactical;
      p.tacActive = true;
      p.tacTime = sk.duration;
      if(sk.id === 'missile'){
        p.missileCd = 0;
        p.missileBoost = combo && combo.id === 'tigerMissile' ? 1 : 0;
        this.addText(p.x, p.y - 34, '导弹巢 · 锁定', '#ff9a5c', 11);
        this.spark(p.x, p.y, '#ff9a5c', 12, 130);
        Sound.tone(360, 0.16, { type:'sawtooth', vol:.09, slide:260 });
      }else if(sk.id === 'magnet'){
        p.magnetTick = 0;
        p.shield = Math.max(p.shield, 2.2);
        this.addText(p.x, p.y - 34, '磁场领域 · 展开', '#7ae8ff', 11);
        for(let i=0;i<3;i++){
          this.addParticle({ type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:.45 + i*.12, r:8, maxR:70 + i*20, color:'#7ae8ff', size:0 });
        }
        Sound.tone(220, 0.3, { type:'sine', vol:.08, slide:120 });
      }else if(sk.id === 'air'){
        const tgt = this.airStrikeTarget(p);
        const gravity = combo && combo.id === 'gravityStrike';
        const abyss = combo && combo.id === 'abyssAirstrike';
        const sat = combo && combo.id === 'saturation';
        this.strikes.push({
          x:tgt.x, y:tgt.y, t:0, duration:1.2 + (sat ? .25 : 0), interval:.15,
          spawned:0, count:sat ? 8 : 6, owner:p,
          radius:gravity ? 62 : (abyss ? 56 : 46),
          freeze:abyss, gravity, core:tgt.core
        });
        this.addText(p.x, p.y - 34, tgt.core ? '空中支援 · 敌方核心' : '空中支援 · 敌军集群', '#c8a2ff', 11);
        this.spark(tgt.x, tgt.y, '#c8a2ff', 18, 150);
        Sound.tone(540, 0.22, { type:'triangle', vol:.08, slide:-180 });
      }
      this.shake = Math.max(this.shake, 2);
    }

    showTacticalCombo(combo, p){
      if(combo)this.moduleEvent(combo.id,p);
      if(!combo || p.lastTacCombo === combo.id) return;
      p.lastTacCombo = combo.id;
      this.score += 500;
      this.addText(p.x, p.y - 44, combo.name + ' +500', combo.color, 12);
      this.spark(p.x, p.y, combo.color, 22, 170);
      this.banner = {
        main:combo.name,
        sub:combo.reqText + ' · ' + combo.desc,
        label:'TACTICAL SYNERGY / 战术联动',
        t:0, dur:2.4, danger:false
      };
      Sound.banner();
    }

    magnetAt(x, y, pad){
      for(const p of this.players){
        if(!p || !p.alive || !p.tacActive || p.tacId !== 'magnet') continue;
        const r = (p.ultActive ? 112 : 94) + (pad || 0);
        if(dist(x, y, p.x, p.y) <= r) return p;
      }
      return null;
    }

    missileTarget(p){
      let best = null, bd = Infinity;
      for(const e of this.enemies){
        if(!e.alive || e.spawnTimer > 0) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if(d < bd){ bd = d; best = e; }
      }
      if(best && bd < 420) return best;
      if(this.enemyBaseHp > 0 && (!best || p.y < FIELD.y + FIELD.h * 0.5)){
        return { x:ENEMY_BASE_CENTER.x, y:ENEMY_BASE_CENTER.y, core:true, alive:true };
      }
      return best;
    }

    airStrikeTarget(p){
      if(p.y < FIELD.y + FIELD.h * 0.42 && this.enemyBaseHp > 0){
        return { x:ENEMY_BASE_CENTER.x, y:ENEMY_BASE_CENTER.y, core:true };
      }
      let best = null, bestScore = 0;
      for(const e of this.enemies){
        if(!e.alive || e.spawnTimer > 0) continue;
        let n = 0;
        for(const o of this.enemies){
          if(o.alive && dist(e.x, e.y, o.x, o.y) < 64) n++;
        }
        const score = n + (e.boss ? 2 : 0) - dist(p.x, p.y, e.x, e.y) / 900;
        if(score > bestScore){ bestScore = score; best = e; }
      }
      if(best) return { x:best.x, y:best.y, core:false };
      if(this.enemyBaseHp > 0) return { x:ENEMY_BASE_CENTER.x, y:ENEMY_BASE_CENTER.y, core:true };
      return { x:p.x, y:p.y - 80, core:false };
    }

    spawnMissile(p, target, combo){
      const rail = !!(combo && combo.id === 'railMissile') || !!this.magnetAt(p.x, p.y, 30);
      const sat = !!(combo && combo.id === 'saturation');
      const dmg = 2 + (p.ultActive ? 1 : 0) + (rail ? 1 : 0) + (sat ? 1 : 0);
      this.missiles.push({
        x:p.x, y:p.y - 6, vx:0, vy:-160, speed:rail ? 380 : 300,
        target, dmg, splash:p.ultActive ? 28 : 20, owner:p,
        color:rail ? '#7ae8ff' : '#ffb648', dead:false, t:0,
        rail, sat
      });
      this.muzzle(p.x, p.y - 10, 0, rail ? '#7ae8ff' : '#ffb648');
      Sound.tone(rail ? 620 : 480, 0.08, { type:'square', vol:.05, slide:-120 });
    }

    updateTactical(dt){
      for(const p of this.players){
        if(!p || !p.alive) continue;
        if(!p.tacActive) continue;
        p.tacTime = Math.max(0, (p.tacTime || 0) - dt);
        if(p.tacId === 'missile'){
          p.missileCd = Math.max(0, (p.missileCd || 0) - dt);
          if(p.missileCd <= 0){
            const tgt = this.missileTarget(p);
            if(tgt){
              const combo = this.tacticalComboFor(p);
              this.spawnMissile(p, tgt, combo);
              const extra = p.missileBoost ? 1 : 0;
              for(let i=0;i<extra;i++){
                const t2 = this.missileTarget(p);
                if(t2) this.spawnMissile(p, t2, combo);
              }
              p.missileCd = p.ultActive ? .46 : .62;
            }else{
              p.missileCd = .2;
            }
          }
        }else if(p.tacId === 'magnet'){
          const radius = p.ultActive ? 112 : 94;
          for(const e of this.enemies){
            if(!e.alive || e.spawnTimer > 0) continue;
            const d = dist(p.x, p.y, e.x, e.y);
            if(d > radius || d < 4) continue;
            const pull = (p.ultActive ? 1.5 : 1.05) * dt * 34;
            const nx = e.x + (p.x - e.x) / d * pull;
            const ny = e.y + (p.y - e.y) / d * pull;
            if(this.tankFits(e, nx, ny)){ e.x = nx; e.y = ny; }
          }
          for(const b of this.bullets){
            if(b.dead || b.team !== 'enemy') continue;
            if(dist(b.x, b.y, p.x, p.y) <= radius){
              this.spark(b.x, b.y, '#7ae8ff', 7, 120);
              this.killBullet(b);
            }
          }
          if(p.ultActive){
            p.magnetTick = Math.max(0, (p.magnetTick || 0) - dt);
            if(p.magnetTick <= 0){
              p.magnetTick = .55;
              for(const e of this.enemies){
                if(e.alive && dist(p.x, p.y, e.x, e.y) <= radius) this.damageEnemy(e, 1);
              }
              for(const pl of this.players){
                if(pl && pl.alive) pl.shield = Math.max(pl.shield, 1.2);
              }
              this.addParticle({ type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:.35, r:10, maxR:radius, color:'#7ae8ff', size:0 });
            }
          }
        }
        if(p.tacTime <= 0){
          p.tacActive = false;
          p.missileBoost = 0;
        }
      }

      for(const m of this.missiles){
        if(m.dead) continue;
        m.t += dt;
        if(!m.target || !m.target.alive || (m.target.core && this.enemyBaseHp <= 0)){
          m.target = this.missileTarget(m.owner || {x:m.x,y:m.y}) || null;
          if(!m.target){ m.dead = true; continue; }
        }
        const dx = m.target.x - m.x, dy = m.target.y - m.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const desiredX = dx / d * m.speed, desiredY = dy / d * m.speed;
        m.vx += (desiredX - m.vx) * Math.min(1, dt * 5.5);
        m.vy += (desiredY - m.vy) * Math.min(1, dt * 5.5);
        m.x += m.vx * dt; m.y += m.vy * dt;
        if(m.t > .035){
          m.t = 0;
          this.addParticle({ type:'spark', x:m.x, y:m.y, vx:rnd(-12,12), vy:rnd(2,22), life:.24, size:1.7, color:m.color, drag:.92 });
        }
        if(d < (m.target.core ? 22 : 15)){
          m.dead = true;
          this.explode(m.target.x, m.target.y, 1, m.color);
          this.spark(m.target.x, m.target.y, m.color, 10, 130);
          if(m.target.core){
            this.damageEnemyBase(m.dmg, m.target.x, m.target.y);
          }else{
            this.damageEnemy(m.target, m.dmg);
            for(const e of this.enemies){
              if(e.alive && e !== m.target && dist(m.x, m.y, e.x, e.y) < m.splash){
                this.damageEnemy(e, 1);
              }
            }
          }
          if(m.splash) this.addParticle({ type:'ring', x:m.target.x, y:m.target.y, vx:0, vy:0, life:.3, r:6, maxR:m.splash, color:m.color, size:0 });
        }
        if(m.x < FIELD.x - 40 || m.x > FIELD.x + FIELD.w + 40 || m.y < FIELD.y - 60 || m.y > FIELD.y + FIELD.h + 40) m.dead = true;
      }
      if(this.missiles.some(m => m.dead)) this.missiles = this.missiles.filter(m => !m.dead);

      for(const s of this.strikes){
        s.t += dt;
        while(s.spawned < s.count && s.t >= s.spawned * s.interval){
          const bx = s.x + simRnd(-s.radius * .55, s.radius * .55);
          const by = s.y + simRnd(-s.radius * .55, s.radius * .55);
          this.bombs.push({
            x:bx, y:by, t:0, delay:.32 + s.spawned * .03, radius:s.radius,
            owner:s.owner, freeze:s.freeze, gravity:s.gravity, dead:false
          });
          s.spawned++;
        }
      }
      if(this.strikes.some(s => s.t > s.duration + .6)) this.strikes = this.strikes.filter(s => s.t <= s.duration + .6);

      for(const b of this.bombs){
        if(b.dead) continue;
        b.t += dt;
        if(b.t >= b.delay){
          b.dead = true;
          this.airBombImpact(b);
        }
      }
      if(this.bombs.some(b => b.dead)) this.bombs = this.bombs.filter(b => !b.dead);
    }

    airBombImpact(b){
      const radius = b.radius || 46;
      this.explode(b.x, b.y, 1.2, '#c8a2ff');
      for(let i=0;i<2;i++){
        this.addParticle({ type:'ring', x:b.x, y:b.y, vx:0, vy:0, life:.32 + i*.1, r:6, maxR:radius + i*14, color:'#c8a2ff', size:0 });
      }
      for(const e of this.enemies){
        if(!e.alive) continue;
        if(dist(b.x, b.y, e.x, e.y) <= radius){
          this.damageEnemy(e, e.boss ? 2 : 3);
          if(b.freeze) e.frozen = Math.max(e.frozen || 0, 1.2);
          if(b.gravity){
            const dx = b.x - e.x, dy = b.y - e.y, d = Math.max(1, Math.hypot(dx,dy));
            const nx = e.x + dx/d*18, ny = e.y + dy/d*18;
            if(this.tankFits(e, nx, ny)){ e.x = nx; e.y = ny; }
          }
        }
      }
      if(this.enemyBaseHp > 0 && dist(b.x, b.y, ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y) <= radius + 12){
        this.damageEnemyBase(1, b.x, b.y);
      }
      if(b.freeze) this.tidalBurst({ x:b.x, y:b.y }, 1);
      this.shake = Math.max(this.shake, 3);
    }

    drawTacticalFields(ctx, clock){
      for(const p of this.players){
        if(!p || !p.alive || !p.tacActive || p.tacId !== 'magnet') continue;
        const r = p.ultActive ? 112 : 94;
        ctx.save();
        ctx.translate(p.x, p.y);
        const g = ctx.createRadialGradient(0,0,10,0,0,r);
        g.addColorStop(0,'rgba(122,232,255,.05)');
        g.addColorStop(.55,'rgba(122,232,255,.10)');
        g.addColorStop(1,'rgba(122,232,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(122,232,255,.42)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5,7]);
        ctx.beginPath(); ctx.arc(0,0,r, clock*1.1, clock*1.1 + TAU); ctx.stroke();
        ctx.setLineDash([]);
        for(let i=0;i<3;i++){
          const a0 = clock*1.7 + i*TAU/3;
          ctx.strokeStyle = 'rgba(180,250,255,' + (.3 + .12*Math.sin(clock*4+i)) + ')';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(0,0,r*.62,a0,a0+1.1); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(122,232,255,.55)';
        ctx.font = '700 7px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillText('MAGNETIC FIELD', 0, -r - 6);
        ctx.textAlign = 'left';
        ctx.restore();
      }
      for(const s of this.strikes){
        const a = clamp(1 - s.t/(s.duration+.4), 0, 1);
        ctx.save();
        ctx.globalAlpha = .45 + a*.45;
        ctx.strokeStyle = s.core ? '#ff9a5c' : '#c8a2ff';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6,5]);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, -clock*2, -clock*2+TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(s.x - s.radius - 6, s.y); ctx.lineTo(s.x - s.radius + 6, s.y);
        ctx.moveTo(s.x + s.radius - 6, s.y); ctx.lineTo(s.x + s.radius + 6, s.y);
        ctx.moveTo(s.x, s.y - s.radius - 6); ctx.lineTo(s.x, s.y - s.radius + 6);
        ctx.moveTo(s.x, s.y + s.radius - 6); ctx.lineTo(s.x, s.y + s.radius + 6);
        ctx.stroke();
        ctx.fillStyle = s.core ? '#ff9a5c' : '#c8a2ff';
        ctx.font = '700 8px ' + FONT_NUM;
        ctx.textAlign = 'center';
        ctx.fillText(s.core ? 'AIRSTRIKE · ENEMY CORE' : 'AIRSTRIKE', s.x, s.y + s.radius + 14);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    }

    drawTacticalProjectiles(ctx, clock){
      for(const m of this.missiles){
        if(m.dead) continue;
        const ang = Math.atan2(m.vy, m.vx);
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(ang + Math.PI/2);
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.moveTo(0,-7); ctx.lineTo(3.2,4); ctx.lineTo(0,2); ctx.lineTo(-3.2,4);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff6da';
        ctx.fillRect(-1, -5, 2, 4);
        ctx.shadowBlur = 0;
        ctx.fillStyle = hexA(m.color, .35);
        ctx.beginPath(); ctx.ellipse(0, 8, 2.2, 6, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      for(const b of this.bombs){
        if(b.dead) continue;
        const fall = clamp(b.t / b.delay, 0, 1);
        const y = b.y - (1 - fall) * 80;
        const a = .35 + fall * .65;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(200,162,255,.35)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(b.x, y - 14); ctx.lineTo(b.x, y + 4); ctx.stroke();
        ctx.fillStyle = '#2a1638';
        ctx.beginPath(); ctx.ellipse(b.x, y, 3, 5.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#c8a2ff';
        ctx.fillRect(b.x - 1, y - 3, 2, 3);
        ctx.fillStyle = 'rgba(200,162,255,.18)';
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.radius*.35, b.radius*.22, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }

    useTransform(index){
      if(this.state !== 'playing') return false;
      const p = this.players[index || 0];
      if(!p || !p.alive || p.spawnTimer > 0 || p.ultCd > 0 || p.ultActive) return false;
      const cfg = p.classCfg;
      const cdMul = (1 - (this.mods.skillCd || 0)) * (p.classId === 'engineer' ? 0.9 : 1);
      p.ultActive = true;
      this.moduleEvent('ult_'+p.classId,p);
      if(this.mods.transformPlus)this.moduleEvent('transformPlus',p);
      p.ultTime = cfg.ult.duration + (this.mods.transformPlus || 0);
      p.ultCd = cfg.ult.cd * cdMul;
      p.ultFlash = 0.8;
      p.transformT = 0.55;
      p.spawnTimer = 0;
      p.shield = Math.max(p.shield, 0.6);
      if(p.classId === 'assault'){
        p.invuln = Math.max(p.invuln, 0.5);
        this.addText(p.x, p.y - 36, '机甲展开 · 猛虎', cfg.color, 13);
        this.spark(p.x,p.y,cfg.color,26,190);
      }else if(p.classId === 'engineer'){
        p.shield = Math.max(p.shield, 4);
        this.buildFortress(p);
        this.addText(p.x, p.y - 36, '机甲展开 · 堡垒', cfg.color, 13);
        this.shake = Math.max(this.shake, 6);
      }else if(p.classId === 'amphibious'){
        p.phaseTime = Math.max(p.phaseTime, p.ultTime);
        this.addText(p.x, p.y - 36, '机甲展开 · 深渊', cfg.color, 13);
        this.tidalBurst(p, 2);
        Sound.freeze();
      }
      for(let i=0;i<4;i++){
        this.addParticle({
          type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:0.38 + i*0.12,
          r:8, maxR:42 + i*18, color:cfg.color, size:0
        });
      }
      this.banner = {
        main:'机甲变形 · ' + cfg.ult.name,
        sub:cfg.name + ' · 人形机甲展开 · ' + cfg.ult.desc,
        label:'MECHA TRANSFORMATION / 机甲变形',
        t:0, dur:2.4, danger:false
      };
      Sound.banner();
      this.saveGame(true);
      return true;
    }

    endTransform(p, silent){
      p.ultActive = false;
      p.ultTime = 0;
      p.autoCd = 0;
      p.transformT = 0;
      if(!silent){
        this.addText(p.x, p.y - 30, '机甲分离', p.classCfg.color, 10);
      }else{
        this.addText(p.x, p.y - 30, '机甲分离', p.classCfg.color, 9);
      }
    }

    skillComboFor(p){
      if(!p || !p.classCfg) return null;
      if(p.ultActive){
        const c = SKILL_COMBOS.find(x => x.cls === p.classId && (x.id === 'blaze' || x.id === 'twin' || x.id === 'abyss'));
        if(c) return c;
      }
      if(p.classId === 'engineer' && (this.mods.freeze || 0) > 0){
        return SKILL_COMBOS.find(x => x.id === 'frost');
      }
      if(p.classId === 'assault' && (this.mods.thorns || 0) > 0){
        return SKILL_COMBOS.find(x => x.id === 'ram');
      }
      if(p.classId === 'amphibious' && (this.mods.drone || 0) > 0){
        return SKILL_COMBOS.find(x => x.id === 'swarmSub');
      }
      return null;
    }

    showSkillCombo(combo, p){
      if(!combo) return;
      this.moduleEvent(combo.id,p);
      if(p.lastSkillCombo === combo.id) return;
      p.lastSkillCombo = combo.id;
      this.score += 500;
      this.addText(p.x, p.y - 38, combo.name + ' +500', combo.color, 12);
      this.spark(p.x, p.y, combo.color, 20, 160);
      this.banner = {
        main: combo.name,
        sub: combo.reqText + ' · ' + combo.desc,
        label:'SKILL SYNERGY / 技能联动',
        t:0, dur:2.3, danger:false
      };
      Sound.banner();
    }

    deployTurret(p, index){
      const combo = p.ultActive ? SKILL_COMBOS.find(x => x.id === 'twin') : null;
      const count = combo ? 2 : 1;
      while(this.turrets.length + count > 6) this.turrets.shift();
      const baseLife = 12 + (p.classId === 'engineer' ? 3 : 0) + (combo ? 4 : 0);
      let placed = 0;
      for(let n=0;n<count;n++){
        const off = count === 1 ? 0 : (n === 0 ? -18 : 18);
        const d = DIRS[p.dir];
        const perp = { x:-d.y, y:d.x };
        const pos = this.freePointNear(p.x + perp.x*off + d.x*28, p.y + perp.y*off + d.y*28);
        if(!pos) continue;
        this.turrets.push({
          x: pos.x,
          y: pos.y,
          life: baseLife,
          maxLife: baseLife,
          cd: 0.25 + n*0.15,
          ownerIndex: index || 0,
          color: p.classCfg.color,
          frozen: (this.mods.freeze || 0) > 0,
          phase: Math.random()*TAU
        });
        placed++;
      }
      if(placed > 0){
        this.addText(p.x, p.y - 30, combo ? '双联哨戒' : '哨戒塔部署', p.classCfg.color, 11);
        for(let i=0;i<3;i++){
          this.addParticle({
            type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:0.3 + i*0.1,
            r:6, maxR:36 + i*12, color:p.classCfg.color, size:0
          });
        }
        Sound.powerup();
      }
      return placed;
    }

    buildFortress(p){
      const d = DIRS[p.dir];
      const perp = { x:-d.y, y:d.x };
      let changed = 0;
      for(let side=-1; side<=1 && changed<3; side++){
        const wx = p.x + d.x*40 + perp.x*side*28;
        const wy = p.y + d.y*40 + perp.y*side*28;
        const tx = Math.floor((wx - FIELD.x)/TILE);
        const ty = Math.floor((wy - FIELD.y)/TILE);
        if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
        if(this.map[ty][tx] === BRICK){
          this.map[ty][tx] = STEEL;
          this.mask[ty][tx] = 0;
          this.brickHp[ty][tx] = 0;
          this.brickSide[ty][tx] = -1;
          this.mapVersion++;
          this.flowDirty = true;
          changed++;
          this.spark(FIELD.x + tx*TILE + 14, FIELD.y + ty*TILE + 14, '#ffd166', 5, 80);
        }
      }
      this.addText(p.x, p.y - 46, '地形改造 · 钢墙', '#ffd166', 10);
    }

    tidalBurst(p, damage){
      const radius = 96;
      for(const e of this.enemies){
        if(!e.alive) continue;
        if(dist(p.x,p.y,e.x,e.y) <= radius) this.damageEnemy(e, damage);
      }
      for(let i=0;i<3;i++){
        this.addParticle({
          type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:0.4 + i*0.12,
          r:10, maxR:radius + i*20, color:'#5ce1ff', size:0
        });
      }
      this.spark(p.x, p.y, '#5ce1ff', 24, 200);
      this.shake = Math.max(this.shake, 5);
    }

    playerFire(index){
      if(this.state !== 'playing') return;
      index = index || 0;
      const p = this.players[index];
      if(!p || !p.alive || p.spawnTimer > 0) return;
      const w = WEAPON[clamp(p.weapon,1,4)-1];
      const mods = this.mods;
      const assaultForm = p.ultActive && p.classId === 'assault';
      const abyssForm = p.ultActive && p.classId === 'amphibious';
      const count = Math.min(6, w.count + mods.multishot + (this.comboFlags.storm ? 1 : 0) + (assaultForm ? 1 : 0));
      const cap = w.cap + mods.multishot * 2 + (assaultForm ? 1 : 0);
      if(p.cd > 0 || p.bulletCount >= cap) return;
      const d = DIRS[p.dir];
      const perp = { x:-d.y, y:d.x };
      let offsets;
      if(count <= 1){
        offsets = [0];
      }else{
        const gap = 8;
        const start = -(count - 1) * gap / 2;
        offsets = Array.from({length:count}, (_,i) => start + i*gap);
      }
      let fired = 0;
      const dmgBonus = (this.comboFlags.railgun ? 1 : 0) + (this.comboFlags.berserk ? 1 : 0) + (assaultForm ? 1 : 0);
      for(const off of offsets){
        if(p.bulletCount >= cap) break;
        const bx = p.x + d.x*17 + perp.x*off;
        const by = p.y + d.y*17 + perp.y*off;
        this.bullets.push(new Bullet(bx, by, p.dir, 'player', {
          speed:w.speed * mods.bulletSpeed * (this.comboFlags.storm ? 1.1 : 1),
          power:w.power,
          owner:p,
          color:p.light,
          damage:(mods.damage + dmgBonus) * (p.rageTime > 0 ? 1.2 + .15*buffLevel(p,'rage') : 1),
          crit:mods.crit,
          visualFreeze:mods.freeze>0,visualChain:mods.chain>0,
          pierce:mods.pierce + (this.comboFlags.railgun ? 1 : 0) + (assaultForm ? 1 : 0),
          torpedo: abyssForm
        }));
        p.bulletCount++;
        fired++;
      }
      if(abyssForm && fired > 0){
        const sideDirs = [(p.dir + 1) % 4, (p.dir + 3) % 4];
        for(const sd of sideDirs){
          const sv = DIRS[sd];
          this.bullets.push(new Bullet(p.x + sv.x*14, p.y + sv.y*14, sd, 'player', {
            speed: 300, power: 1, owner: null, color:'#5ce1ff',
            damage: Math.max(1, mods.damage - 1), crit: mods.crit * 0.5, pierce: 1, torpedo: true
          }));
        }
        this.addText(p.x, p.y - 22, '鱼雷齐射', '#5ce1ff', 8);
      }
      if(fired > 0){
        if(this.comboFlags.storm)this.moduleEvent('storm',p);
        if(this.comboFlags.railgun)this.moduleEvent('railgun',p);
        const classRate = assaultForm ? 0.85 : (p.ultActive && p.classId === 'engineer' ? 0.9 : 1);
        p.cd = w.cd * mods.fireRate * (this.comboFlags.storm ? 0.88 : 1) * classRate * (p.rageTime > 0 ? .9-.05*buffLevel(p,'rage') : 1);
        this.shots += fired;
        this.muzzle(p.x + d.x*18, p.y + d.y*18, p.dir, p.light);
        Sound.shoot(w.power >= 2);
      }
    }

    nearestEnemyTo(x, y, range){
      let best = null, bd = range == null ? Infinity : range;
      for(const e of this.enemies){
        if(!e.alive || e.spawnTimer > 0) continue;
        const d = dist(x,y,e.x,e.y);
        if(d < bd){ bd = d; best = e; }
      }
      return best;
    }

    updateDrones(dt){
      if((this.mods.drone || 0) <= 0) return;
      this.dronePulse += dt;
      for(const p of this.players){
        if(!p || !p.alive || p.spawnTimer > 0) continue;
        p.droneCd = (p.droneCd == null ? 0.6 : p.droneCd) - dt;
        if(p.droneCd > 0) continue;
        const subCombo = p.classId === 'amphibious' && p.phaseTime > 0 && (this.mods.drone || 0) > 0;
        const rate = subCombo ? 0.8 : (this.comboFlags.swarm ? 1.0 : 1.55);
        p.droneCd = rate / (1 + 0.3 * ((this.mods.drone || 1) - 1));
        const e = this.nearestEnemyTo(p.x, p.y, 300);
        if(!e) continue;
        if(this.comboFlags.swarm)this.moduleEvent('swarm',p);
        const dx = e.x - p.x, dy = e.y - p.y;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
        const d = DIRS[dir];
        const bx = p.x + d.x * 14, by = p.y + d.y * 14;
        this.bullets.push(new Bullet(bx, by, dir, 'player', {
          speed: 430,
          power: 1,
          owner: p,
          color: '#7ae8ff',
          damage: 1 + (this.comboFlags.swarm ? 1 : 0) + (subCombo ? 1 : 0),
          crit: this.mods.crit * 0.5,
          pierce: 0
        }));
        this.spark(bx, by, '#7ae8ff', 3, 60);
      }
    }

    updateTurrets(dt){
      for(const t of this.turrets){
        t.life -= dt;
        t.phase += dt;
        t.cd -= dt;
        if(t.cd > 0) continue;
        let tx = null, ty = null, dir = 0;
        const e = this.nearestEnemyTo(t.x, t.y, 280);
        if(e){
          tx = e.x; ty = e.y;
        }else if(this.enemyBaseHp > 0 && dist(t.x, t.y, ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y) < 340){
          tx = ENEMY_BASE_CENTER.x; ty = ENEMY_BASE_CENTER.y;
        }
        if(tx == null) continue;
        const dx = tx - t.x, dy = ty - t.y;
        dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
        const d = DIRS[dir];
        this.bullets.push(new Bullet(t.x + d.x*12, t.y + d.y*12, dir, 'player', {
          speed: 390, power: 1, owner: null, color: t.color,
          damage: 1 + Math.floor(Math.max(0, this.mods.damage - 1) / 2),
          crit: this.mods.crit * 0.6, pierce: 0,
          chill: t.frozen ? 1 : 0
        }));
        t.cd = 0.62;
        this.muzzle(t.x + d.x*12, t.y + d.y*12, dir, t.color);
      }
      if(this.turrets.some(t => t.life <= 0)){
        this.turrets = this.turrets.filter(t => t.life > 0);
      }
    }

    updateWeather(dt){
      for(const w of this.weather){
        w.x += w.vx*dt;
        w.y += w.vy*dt;
        if(w.y > FIELD.y + FIELD.h + 6){ w.y = FIELD.y - 6; w.x = FIELD.x + Math.random()*FIELD.w; }
        if(w.x < FIELD.x - 6) w.x = FIELD.x + FIELD.w + 6;
        if(w.x > FIELD.x + FIELD.w + 6) w.x = FIELD.x - 6;
      }
    }

    updateEnemies(dt){
      for(const e of this.enemies){
        if(!e.alive) continue;
        e.flash = Math.max(0, e.flash - dt*5);
        e.transformT = Math.max(0, (e.transformT || 0) - dt);
        if(e.frozen > 0) e.frozen = Math.max(0, e.frozen - dt);
        if(e.spawnTimer > 0){
          e.spawnTimer = Math.max(0, e.spawnTimer - dt);
          continue;
        }
        const form = ENEMY_FORMS[e.type];
        if(!e.transformed && !e.transformedOnce && form && e.hp > 0 && e.hp <= e.maxHp * form.threshold){
          this.transformEnemy(e);
        }
        if(e.transformed){
          e.formTime = Math.max(0, (e.formTime || 0) - dt);
          if(e.formTime <= 0) this.revertEnemyForm(e);
        }
        e.skillCd = Math.max(0, (e.skillCd == null ? 4 : e.skillCd) - dt);
        e.hasteTime = Math.max(0, (e.hasteTime || 0) - dt);
        e.chargeTime = Math.max(0, (e.chargeTime || 0) - dt);
        e.dodgeTime = Math.max(0, (e.dodgeTime || 0) - dt);
        if(e.shield > 0) e.shield = Math.max(0, e.shield - dt);
        if(this.freezeTimer > 0 || e.frozen > 0){
          continue;
        }
        if(e.skillPending){
          e.skillWindup=Math.max(0,e.skillWindup-dt);
          e.dir=e.skillDir;
          if(e.skillWindup<=0){e.skillPending=false;this.useEnemySkill(e);}
          continue;
        }
        this.tryEnemyDodge(e, dt);
        if(e.skillCd <= 0 && !e.chargeTime && this.shouldUseEnemySkill(e)){
          e.skillPending=true;e.skillWindup=.65;e.skillDir=e.dir;
          continue;
        }
        e.cd = Math.max(0, e.cd - dt);
        e.aiTimer -= dt;
        if(e.aiTimer <= 0) this.chooseEnemyDir(e);

        let speedScale = 1 - this.enemySlow(e);
        if(e.transformed && form) speedScale *= form.speedMul;
        if(e.hasteTime > 0) speedScale *= 1.45;
        if(e.chargeTime > 0) speedScale *= 2.15;
        const moveDir = e.dodgeTime > 0 ? e.dodgeDir : e.dir;
        const moved = this.moveTank(e, moveDir, dt, speedScale);
        if(!moved){
          e.stuck += dt;
          if(e.cd <= 0 && this.brickAhead(e)) this.enemyFire(e);
          if(e.stuck > 0.32){
            e.stuck = 0;
            this.chooseEnemyDir(e, true);
          }
        }else{
          e.stuck = 0;
        }
        if(e.cd <= 0 && this.enemyWantsFire(e)) this.enemyFire(e);
      }
      if(this.enemies.some(e => !e.alive)){
        this.enemies = this.enemies.filter(e => e.alive);
      }
    }

    aiTuning(){
      return AI_TUNING[this.difficultyId] || AI_TUNING.normal;
    }

    rebuildFlows(){
      const goals = [[10,20],[12,20],[13,20]];
      this.flowDists = goals.map(([x,y]) => this.buildFlow(x,y));
    }

    buildFlow(gx, gy){
      const distGrid = Array.from({length:ROWS}, () => new Array(COLS).fill(Infinity));
      if(gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return distGrid;
      distGrid[gy][gx] = 0;
      const heap = [[0,gx,gy]];
      const push = (c,x,y) => {
        heap.push([c,x,y]);
        let i = heap.length - 1;
        while(i > 0){
          const p = (i - 1) >> 1;
          if(heap[p][0] <= heap[i][0]) break;
          const t = heap[p]; heap[p] = heap[i]; heap[i] = t;
          i = p;
        }
      };
      const pop = () => {
        const top = heap[0];
        const last = heap.pop();
        if(heap.length){
          heap[0] = last;
          let i = 0;
          for(;;){
            const l = i*2 + 1, r = l + 1;
            let s = i;
            if(l < heap.length && heap[l][0] < heap[s][0]) s = l;
            if(r < heap.length && heap[r][0] < heap[s][0]) s = r;
            if(s === i) break;
            const t = heap[s]; heap[s] = heap[i]; heap[i] = t;
            i = s;
          }
        }
        return top;
      };
      while(heap.length){
        const [c,x,y] = pop();
        if(c > distGrid[y][x]) continue;
        for(const d of DIRS){
          const nx = x + d.x, ny = y + d.y;
          if(nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
          const tile = this.map[ny][nx];
          if(tile === STEEL || tile === WATER || tile === ENEMY_BASE) continue;
          const cost = tile === BRICK ? 4 : 1;
          const nc = c + cost;
          if(nc < distGrid[ny][nx]){
            distGrid[ny][nx] = nc;
            push(nc, nx, ny);
          }
        }
      }
      return distGrid;
    }

    flowFor(lane){
      if(!this.flowDists && !this.flowDirty) this.rebuildFlows();
      if(!this.flowDists) this.rebuildFlows();
      const i = clamp(lane || 0, 0, 2);
      return this.flowDists[i];
    }

    flowTo(x, y){
      const tx = clamp(Math.floor((x - FIELD.x) / TILE), 0, COLS-1);
      const ty = clamp(Math.floor((y - FIELD.y) / TILE), 0, ROWS-1);
      const key = tx + ',' + ty;
      if(this.objectiveFlowVersion!==this.mapVersion){
        this.flowCache={};this.objectiveFlowVersion=this.mapVersion;
      }
      if(!this.flowCache[key]){
        if(Object.keys(this.flowCache).length>=16)this.flowCache={};
        this.flowCache[key]=this.buildFlow(tx,ty);
      }
      return this.flowCache[key];
    }

    enemyObjectivePoint(e){
      if(this.gameMode === 'football' && this.ball){
        const b = this.ball;
        if(e && e.y < b.y - 12) return { x:b.x, y:b.y };
        return { x:b.x, y:b.y - 42 };
      }
      if(this.gameMode === 'zone'){
        return { x:this.zone.x, y:this.zone.y };
      }
      const focus = this.aiFocus && this.aiFocus.alive ? this.aiFocus : this.targetPlayer(e);
      if(focus) return { x:focus.x, y:focus.y };
      return { x:FIELD.x + FIELD.w/2, y:FIELD.y + FIELD.h/2 };
    }

    updateAiFocus(dt){
      this.aiFocusTimer -= dt;
      if(this.aiFocusTimer > 0) return;
      this.aiFocusTimer = .85;
      let focusPoint = ENEMY_BASE_CENTER;
      if(this.gameMode === 'football' && this.ball) focusPoint = this.ball;
      else if(this.gameMode === 'zone') focusPoint = this.zone;
      else if(this.gameMode === 'team' || this.gameMode === 'ranked') focusPoint = { x:FIELD.x+FIELD.w/2, y:FIELD.y+FIELD.h/2 };
      let best = null, bestScore = Infinity;
      for(const p of this.players.concat(this.allies || [])){
        if(!p || !p.alive) continue;
        let score = dist(p.x, p.y, focusPoint.x, focusPoint.y) - (p.shield || 0) * 3;
        if(p.isAlly) score += 36;
        if(this.gameMode === 'zone' && dist(p.x,p.y,this.zone.x,this.zone.y) <= this.zone.r) score -= 500;
        if(this.gameMode === 'football' && this.ball && dist(p.x,p.y,this.ball.x,this.ball.y) < 70) score -= 220;
        if(score < bestScore){ bestScore = score; best = p; }
      }
      this.aiFocus = best;
    }

    enemyCoreUnderAttack(){
      if(!this.modeCfg.core) return false;
      for(const p of this.players){
        if(p && p.alive && dist(p.x, p.y, ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y) < 210) return true;
      }
      return false;
    }

    targetPlayer(e){
      let best = this.aiFocus && this.aiFocus.alive ? this.aiFocus : null;
      let bd = best ? dist(e.x, e.y, best.x, best.y) + (best.isAlly ? 28 : 0) : Infinity;
      for(const p of this.players.concat(this.allies || [])){
        if(!p || !p.alive) continue;
        const d = dist(e.x, e.y, p.x, p.y) + (p.isAlly ? 28 : 0);
        if(d < bd){ bd = d; best = p; }
      }
      return best;
    }

    enemySlow(e){
      let slow = 0;
      if((this.mods.slowAura || 0) > 0){
        for(const p of this.players){
          if(!p || !p.alive) continue;
          if(dist(e.x, e.y, p.x, p.y) < 96){
            slow = Math.max(slow, Math.min(0.4, 0.18 * this.mods.slowAura));
          }
        }
      }
      if(this.magnetAt(e.x, e.y, 0)) slow = Math.max(slow, 0.55);
      return slow;
    }

    enemyAimPoint(e){
      if(!this.modeCfg.core){
        if(this.gameMode === 'football' && this.ball) return this.ball;
        const focus = this.aiFocus && this.aiFocus.alive ? this.aiFocus : this.targetPlayer(e);
        if(focus) return focus;
        return this.gameMode === 'zone' ? this.zone : { x:FIELD.x+FIELD.w/2, y:FIELD.y+FIELD.h/2 };
      }
      const focus = this.aiFocus;
      const coreHot = this.enemyCoreUnderAttack();
      if(focus && focus.alive){
        if(coreHot && dist(e.x, e.y, ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y) < 340) return focus;
        if(e.huntBias && dist(e.x, e.y, focus.x, focus.y) < 155) return focus;
      }
      return { x:BASE_CENTER.x, y:BASE_CENTER.y };
    }

    tileAhead(e, d){
      const dv = DIRS[d];
      const tx = Math.floor((e.x + dv.x*22 - FIELD.x) / TILE);
      const ty = Math.floor((e.y + dv.y*22 - FIELD.y) / TILE);
      if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return -1;
      return this.map[ty][tx];
    }

    chooseEnemyDir(e, force){
      if(e.dodgeTime > 0){
        e.dir = e.dodgeDir;
        return;
      }
      const ai = this.aiTuning();
      const focus = this.aiFocus && this.aiFocus.alive ? this.aiFocus : null;
      const coreHot = this.enemyCoreUnderAttack();
      let chase = null;
      if(this.modeCfg.core && focus && (coreHot || (e.huntBias && ai.coord > .35))){
        if(dist(e.x, e.y, focus.x, focus.y) < (coreHot ? 280 : 190)) chase = focus;
      }
      const matchPoint = this.isMatchMode() ? this.enemyObjectivePoint(e) : this.relayObjective(e);
      const flow = matchPoint ? this.flowTo(matchPoint.x, matchPoint.y) : this.flowFor(e.lane);
      const reverse = (e.dir + 2) % 4;
      let bestDir = e.dir, bestScore = Infinity;
      for(let d=0; d<4; d++){
        const dv = DIRS[d];
        const nx = e.x + dv.x*22, ny = e.y + dv.y*22;
        const tx = Math.floor((nx - FIELD.x) / TILE);
        const ty = Math.floor((ny - FIELD.y) / TILE);
        if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
        const tile = this.map[ty][tx];
        if(tile === STEEL || tile === WATER || tile === ENEMY_BASE) continue;
        let score;
        if(chase){
          score = dist(nx, ny, chase.x, chase.y) / 40;
        }else{
          const f = flow ? flow[ty][tx] : Infinity;
          score = Number.isFinite(f) ? f : 60;
          if(this.modeCfg.core&&!matchPoint){
            score += Math.abs(nx - BASE_CENTER.x) * .012 + Math.abs(ny - BASE_CENTER.y) * .004;
          }else if(this.gameMode === 'football' && this.ball){
            score += Math.abs(nx - this.ball.x) * .002;
          }else if(this.gameMode === 'zone'){
            score += Math.abs(nx - this.zone.x) * .001;
          }
        }
        if(d === reverse) score += 1.8 + ai.coord * 1.2;
        if(e.type === 'gunner' && focus && !chase){
          const fd = dist(nx, ny, focus.x, focus.y);
          if(fd < 120) score += (120 - fd) * .035;
        }
        if(tile === BRICK) score += .85;
        for(const o of this.enemies){
          if(o === e || !o.alive || o.spawnTimer > 0) continue;
          if(dist(nx, ny, o.x, o.y) < 29) score += 2.2;
        }
        for(const pl of this.players.concat(this.allies || [])){
          if(!pl || !pl.alive) continue;
          if(dist(nx, ny, pl.x, pl.y) < 27) score += 1.4;
        }
        score += BattleRandom.next() * .45;
        if(force) score += d === e.dir ? .3 : 0;
        if(score < bestScore){ bestScore = score; bestDir = d; }
      }
      e.dir = bestDir;
      e.aiTimer = Math.max(.08, ai.reaction[0] + BattleRandom.next() * (ai.reaction[1] - ai.reaction[0]) + e.aiJitter);
    }

    canMoveDir(t, dir, amount){
      const d = DIRS[dir];
      return this.tankFits(t, t.x + d.x*amount, t.y + d.y*amount);
    }

    threatDir(e){
      for(const b of this.bullets){
        if(b.dead || b.team !== 'player') continue;
        const dv = DIRS[b.dir];
        const dx = e.x - b.x, dy = e.y - b.y;
        const ahead = dx*dv.x + dy*dv.y;
        if(ahead < -8 || ahead > 96) continue;
        const perp = Math.abs(dx*dv.y - dy*dv.x);
        if(perp < 15) return b.dir;
      }
      return null;
    }

    tryEnemyDodge(e, dt){
      e.dodgeCd = Math.max(0, (e.dodgeCd || 0) - (dt || 0.016));
      if(e.dodgeTime > 0) return false;
      const ai = this.aiTuning();
      const threat = this.threatDir(e);
      if(threat === null){
        e.dodgeCd = Math.min(e.dodgeCd, .18);
        return false;
      }
      if(e.dodgeCd > 0) return false;
      e.dodgeCd = .55 - ai.dodge * .22;
      if(BattleRandom.next() > ai.dodge) return false;
      const options = [(threat + 1) % 4, (threat + 3) % 4];
      const flow = this.flowFor(e.lane);
      let best = null, bestScore = Infinity;
      for(const d of options){
        const dv = DIRS[d];
        const nx = e.x + dv.x*18, ny = e.y + dv.y*18;
        if(!this.tankFits(e, nx, ny)) continue;
        const tx = Math.floor((nx - FIELD.x) / TILE), ty = Math.floor((ny - FIELD.y) / TILE);
        let sc = flow && Number.isFinite(flow[ty][tx]) ? flow[ty][tx] : 30;
        sc += BattleRandom.next() * .8;
        if(sc < bestScore){ bestScore = sc; best = d; }
      }
      if(best === null) return false;
      e.dodgeTime = .22 + BattleRandom.next() * .1;
      e.dodgeDir = best;
      return true;
    }

    shouldUseEnemySkill(e){
      const focus = this.aiFocus;
      const d = focus && focus.alive ? dist(e.x, e.y, focus.x, focus.y) : Infinity;
      const obj = this.isMatchMode() ? this.enemyObjectivePoint(e) : BASE_CENTER;
      const dObj = dist(e.x, e.y, obj.x, obj.y);
      if(e.type === 'grunt') return d < 190 || this.brickAhead(e) || dObj < 150;
      if(e.type === 'scout') return dObj > 120 || (focus && d < 240);
      if(e.type === 'gunner'){
        const aim = this.enemyAimPoint(e);
        return Math.abs(e.x - aim.x) < 26 || Math.abs(e.y - aim.y) < 26;
      }
      if(e.type === 'heavy') return e.transformed || e.hp < e.maxHp * .78 || dObj < 210 || this.enemyCoreUnderAttack();
      if(e.type === 'boss') return this.enemies.length < 8 || this.enemyCoreUnderAttack() || d < 260;
      return false;
    }

    enemyWantsFire(e){
      const aim = this.enemyAimPoint(e);
      if(!aim) return false;
      const d = DIRS[e.dir];
      const facing = d.x*(aim.x - e.x) + d.y*(aim.y - e.y) > 0;
      if(!facing) return false;
      const aligned = Math.abs(e.x - aim.x) < 22 || Math.abs(e.y - aim.y) < 22;
      if(aligned) return true;
      if(this.brickAhead(e)) return true;
      if(e.boss) return true;
      const ai = this.aiTuning();
      return BattleRandom.next() < .035 + ai.aim * .055;
    }

    brickAhead(e){
      const d = DIRS[e.dir];
      const tx = Math.floor((e.x + d.x*20 - FIELD.x) / TILE);
      const ty = Math.floor((e.y + d.y*20 - FIELD.y) / TILE);
      if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
      return this.map[ty][tx] === BRICK;
    }

    transformEnemy(e){
      const form = ENEMY_FORMS[e.type];
      if(!form || e.transformed) return;
      e.transformed = true;
      e.transformedOnce = true;
      e.formTime = form.duration || 8;
      e.formName = form.name;
      this.moduleEvent('enemy_'+e.type,e);
      e.formScale = e.boss ? 1.2 : 1.1;
      e.transformT = 0.5;
      e.main = form.color;
      e.light = lighten(form.color, 0.35);
      e.dark = darken(form.color, 0.55);
      e.hp = Math.min(e.maxHp, e.hp + Math.ceil(e.maxHp * (e.type === 'heavy' ? 0.35 : 0.22)));
      e.skillCd = Math.min(e.skillCd, 1.1);
      e.cd = Math.min(e.cd, 0.45);
      e.flash = 1;
      this.addText(e.x, e.y - 30, '变形 · ' + form.name, form.color, e.boss ? 13 : 10);
      for(let i=0;i<3;i++){
        this.addParticle({
          type:'ring', x:e.x, y:e.y, vx:0, vy:0, life:0.35 + i*0.1,
          r:8, maxR:30 + i*14, color:form.color, size:0
        });
      }
      this.spark(e.x, e.y, form.color, e.boss ? 30 : 14, e.boss ? 210 : 130);
      if(e.boss){
        this.banner = {
          main:'敌军变形 · ' + form.name,
          sub:'指挥坦克进入最终形态 · ' + form.note,
          label:'ENEMY TRANSFORMATION / 敌方变形',
          t:0, dur:2.4, danger:true
        };
        this.shake = Math.max(this.shake, 10);
        Sound.bossWarn();
      }
    }

    revertEnemyForm(e){
      if(!e.transformed) return;
      e.transformed = false;
      e.formTime = 0;
      e.formName = '';
      e.formScale = 1;
      const cfg = ENEMY_TYPES[e.type] || ENEMY_TYPES.grunt;
      e.main = cfg.color;
      e.light = lighten(cfg.color, 0.32);
      e.dark = darken(cfg.color, 0.55);
      e.skillCd = Math.max(1.2, e.skillMax * .7);
      this.addText(e.x, e.y - 30, '机甲解体', '#9fb8c8', 9);
      this.spark(e.x, e.y, e.light, 10, 110);
      for(let i=0;i<2;i++){
        this.addParticle({ type:'ring', x:e.x, y:e.y, vx:0, vy:0, life:.3 + i*.1, r:8, maxR:30 + i*12, color:e.light, size:0 });
      }
    }

    useEnemySkill(e){
      if(!e.alive) return;
      const form = ENEMY_FORMS[e.type];
      const boosted = !!e.transformed;
      const target = this.targetPlayer(e);
      if(e.type === 'grunt'){
        e.hasteTime = boosted ? 1.5 : 1.0;
        this.addText(e.x, e.y - 22, '冲锋', '#ff9a5c', 9);
      }else if(e.type === 'scout'){
        e.hasteTime = boosted ? 4.2 : 3;
        this.addText(e.x, e.y - 22, '超载疾驰', '#ffd166', 9);
      }else if(e.type === 'gunner'){
        const d = DIRS[e.dir];
        const perp = { x:-d.y, y:d.x };
        const n = boosted ? 5 : 3;
        for(let i=0;i<n;i++){
          const off = (i - (n-1)/2) * 8;
          this.bullets.push(new Bullet(
            e.x + d.x*16 + perp.x*off, e.y + d.y*16 + perp.y*off, e.dir, 'enemy',
            { speed: e.bulletSpeed * 0.9, owner:e, color:'#ff9ac8' }
          ));
        }
        this.addText(e.x, e.y - 22, '锁定齐射', '#ff9ac8', 9);
        this.muzzle(e.x + d.x*16, e.y + d.y*16, e.dir, '#ff9ac8');
      }else if(e.type === 'heavy'){
        e.shield = Math.max(e.shield, boosted ? 2.8 : 2.2);
        e.shieldHits = Math.max(e.shieldHits || 0, boosted ? 4 : 3);
        for(const o of this.enemies){
          if(o === e || !o.alive) continue;
          if(dist(e.x,e.y,o.x,o.y) < 92){
            o.shield = Math.max(o.shield || 0, 1.3);
            o.shieldHits = Math.max(o.shieldHits || 0, 1);
          }
        }
        this.addText(e.x, e.y - 22, '力场护盾 · 协同', '#c8a2ff', 9);
        this.spark(e.x, e.y, '#c8a2ff', 12, 110);
        this.addParticle({ type:'ring', x:e.x, y:e.y, vx:0, vy:0, life:.35, r:8, maxR:92, color:'#c8a2ff', size:0 });
      }else if(e.type === 'boss'){
        const n = boosted ? 3 : 2;
        const room = Math.max(0, 12 - this.enemies.length);
        for(let i=0;i<Math.min(n, room);i++){
          const pos = this.freePointNear(e.x + simRnd(-40,40), e.y + simRnd(28,64));
          if(pos) this.spawnEnemy('grunt', pos);
        }
        for(const o of this.enemies){
          if(o === e || !o.alive) continue;
          if(dist(e.x,e.y,o.x,o.y) < 220){
            o.hasteTime = Math.max(o.hasteTime || 0, 2.4);
            o.shield = Math.max(o.shield || 0, .9);
            o.shieldHits = Math.max(o.shieldHits || 0, 1);
          }
        }
        this.addText(e.x, e.y - 30, boosted ? '巨像召唤 · 全军加速' : '召唤援军 · 指挥增益', '#ff4d6d', 11);
        this.spark(e.x, e.y, '#ff4d6d', 20, 160);
      }
      const ai = this.aiTuning();
      e.skillCd = e.skillMax * (boosted ? 0.62 : 1) * ai.skill * simRnd(0.9, 1.15);
    }

    enemyFire(e){
      const d = DIRS[e.dir];
      const perp = { x:-d.y, y:d.x };
      const color = e.boss ? '#ffcf5e' : '#ff8a5c';
      const makeBullet = (dir, ox, oy, speed) => {
        const v = DIRS[dir];
        this.bullets.push(new Bullet(
          e.x + v.x*16 + ox, e.y + v.y*16 + oy, dir, 'enemy',
          { speed: speed || e.bulletSpeed, owner:e, color }
        ));
      };
      if(e.boss){
        e.volley++;
        if(e.volley % 4 === 0){
          makeBullet(e.dir, 0, 0, e.bulletSpeed*0.92);
          makeBullet((e.dir+1)%4, 0, 0, e.bulletSpeed*0.8);
          makeBullet((e.dir+3)%4, 0, 0, e.bulletSpeed*0.8);
          if(e.transformed){
            makeBullet((e.dir+2)%4, 0, 0, e.bulletSpeed*0.7);
            makeBullet(e.dir, perp.x*18, perp.y*18, e.bulletSpeed*0.9);
            makeBullet(e.dir, -perp.x*18, -perp.y*18, e.bulletSpeed*0.9);
          }
        }else if(e.transformed){
          for(const off of [-14,-7,0,7,14]) makeBullet(e.dir, perp.x*off, perp.y*off);
        }else{
          for(const off of [-9,0,9]) makeBullet(e.dir, perp.x*off, perp.y*off);
        }
        this.shake = Math.max(this.shake, 3);
      }else if(e.type === 'gunner' && e.transformed){
        for(const off of [-8,0,8]) makeBullet(e.dir, perp.x*off, perp.y*off);
      }else{
        makeBullet(e.dir, 0, 0);
      }
      this.muzzle(e.x + d.x*16, e.y + d.y*16, e.dir, color);
      e.cd = e.cdBase * simRnd(0.85,1.2);
      if(this.clock - this.lastBoom > 0.08){
        Sound.tone(300, 0.05, { type:'square', vol:.035, slide:-140 });
        this.lastBoom = this.clock;
      }
    }

    updateBullets(dt){
      for(const b of this.bullets){
        if(b.dead) continue;
        b.px = b.x; b.py = b.y;
        let remain = b.speed * dt;
        let guard = 0;
        while(remain > 0 && !b.dead && guard++ < 8){
          const step = Math.min(6, remain);
          remain -= step;
          b.x += DIRS[b.dir].x * step;
          b.y += DIRS[b.dir].y * step;
          this.bulletCollide(b);
        }
        if(!b.dead){
          b.trail -= dt;
          if(b.trail <= 0){
            b.trail = 0.045;
            this.addParticle({
              type:'spark', x:b.x - DIRS[b.dir].x*3, y:b.y - DIRS[b.dir].y*3,
              vx:rnd(-8,8), vy:rnd(-8,8), life:0.16, size:1.6, color:b.color, drag:0.9
            });
          }
        }
      }
      const grid=this.bulletGrid||(this.bulletGrid=new BulletGrid());
      grid.rebuild(this.bullets);
      for(let i=0;i<this.bullets.length;i++){
        const a = this.bullets[i];
        if(!a || a.dead) continue;
        for(const j of grid.candidates(i)){
          const b = this.bullets[j];
          if(!b || b.dead || b.team === a.team) continue;
          const d = segDist(
            a.px, a.py, a.x - a.px, a.y - a.py,
            b.px, b.py, b.x - b.px, b.y - b.py
          );
          if(d < 10){
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            this.spark(mx, my, '#ffffff', 9, 140);
            this.addParticle({
              type:'ring', x:mx, y:my, vx:0, vy:0, life:0.25,
              r:4, maxR:20, color:'#fff2c8', size:0
            });
            this.killBullet(a);
            this.killBullet(b);
            Sound.cancel();
            break;
          }
        }
      }
      if(this.bullets.some(b => b.dead)){
        this.bullets = this.bullets.filter(b => !b.dead);
      }
    }

    killBullet(b){
      if(b.dead) return;
      b.dead = true;
      if(b.owner && b.owner.bulletCount > 0) b.owner.bulletCount--;
    }

    bulletCollide(b){
      if(b.x < FIELD.x - 6 || b.x > FIELD.x + FIELD.w + 6 ||
         b.y < FIELD.y - 6 || b.y > FIELD.y + FIELD.h + 6){
        this.killBullet(b);
        return;
      }
      if(this.gameMode === 'football' && this.ball){
        const bc = this.ball;
        if(dist(b.x, b.y, bc.x, bc.y) < bc.r + 5){
          const d = DIRS[b.dir];
          bc.vx += d.x * 145;
          bc.vy += d.y * 145;
          bc.lastTouch = b.team;
          this.spark(bc.x, bc.y, b.team === 'player' ? '#8ee85a' : '#ff8a5c', 5, 80);
          this.killBullet(b);
          return;
        }
      }
      if(this.defenseTowerHit(b)) return;
      const tx = Math.floor((b.x - FIELD.x) / TILE);
      const ty = Math.floor((b.y - FIELD.y) / TILE);
      if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS){ this.killBullet(b); return; }
      const tile = this.map[ty][tx];

      if(tile === BASE){
        if(b.team === 'enemy'){
          this.damageBase(b.x, b.y);
          this.killBullet(b);
        }else{
          this.spark(b.x,b.y,'#ffcf5c',4,70);
          this.killBullet(b);
        }
        return;
      }

      if(tile === ENEMY_BASE){
        if(b.team === 'player'){
          this.damageEnemyBase(Math.max(1, b.damage || 1), b.x, b.y);
          this.killBullet(b);
        }else{
          this.spark(b.x,b.y,'#ff8a8f',4,70);
          this.killBullet(b);
        }
        return;
      }

      if(tile === BRICK){
        if(b.team === 'enemy' && ENEMY_RING_SET.has(tx + ',' + ty)){
          this.spark(b.x,b.y,'#ff8a8f',4,60);
          this.killBullet(b);
          return;
        }
        if(b.team === 'player' && BASE_RING_SET.has(tx + ',' + ty)){
          this.spark(b.x,b.y,'#ffcf5c',4,60);
          this.killBullet(b);
          return;
        }
        const hp = this.brickHp[ty][tx] || 2;
        if(hp > 1){
          this.brickHp[ty][tx] = 1;
          this.brickSide[ty][tx] = b.dir;
          this.mask[ty][tx] = 1;
          this.spark(b.x,b.y,'#ffcf8e',5,90);
          this.debris(tx,ty);
          Sound.hitBrick();
          this.shake = Math.max(this.shake, 1.4);
        }else{
          this.destroyBrick(tx,ty);
          this.spark(b.x,b.y,'#ffcf8e',8,120);
          Sound.hitBrick();
          this.shake = Math.max(this.shake, 1.6);
        }
        this.killBullet(b);
        return;
      }

      if(tile === STEEL){
        if(b.power >= 2){
          this.map[ty][tx] = EMPTY;
          this.mask[ty][tx] = 0;
          this.debris(tx,ty);
          this.spark(b.x,b.y,'#cfe6ff',10,140);
          this.shake = Math.max(this.shake, 2);
          Sound.hitSteel();
        }else{
          this.spark(b.x,b.y,'#cfe6ff',6,90);
          Sound.hitSteel();
        }
        this.killBullet(b);
        return;
      }

      if(tile === WATER) return;
      // 树林只遮挡视野，不阻挡炮弹：继续执行坦克命中判定

      if(b.team === 'player'){
        for(const e of this.enemies){
          if(!e.alive) continue;
          if(Math.abs(b.x - e.x) < e.half + 2 && Math.abs(b.y - e.y) < e.half + 2){
            if(e.spawnTimer > 0){
              this.spark(b.x,b.y,'#ff8a5c',4,80);
              this.killBullet(b);
              return;
            }
            if(e.shield > 0){
              this.spark(b.x,b.y,'#ffd27a',7,100);
              e.shieldHits = Math.max(0, (e.shieldHits || 0) - 1);
              if(e.shieldHits <= 0){
                e.shield = 0;
                this.addText(e.x, e.y - 24, '护盾破裂', '#ffd27a', 9);
              }else{
                this.addText(e.x, e.y - 24, '力场护盾', '#ffd27a', 9);
              }
              this.killBullet(b);
              return;
            }
            if(b.hitSet && b.hitSet.has(e)) continue;
            if(!b.hitSet) b.hitSet = new Set();
            b.hitSet.add(e);
            this.hits++;
            let dmg = b.damage || 1;
            if(b.crit && BattleRandom.next() < b.crit){
              this.moduleEvent('crit',e);
              dmg *= 2;
              this.addText(e.x, e.y - 22, '暴击', '#ffcf5c', 10);
            }
            if((this.mods.execute || 0) > 0 && e.hp < e.maxHp * 0.35){dmg *= 1 + 0.35 * this.mods.execute;this.moduleEvent('execute',e);}
            if((this.mods.berserk || 0) > 0 && this.baseHp <= 1){dmg *= 1.4;this.moduleEvent('berserk',b.owner);}
            if(this.comboFlags.cryoCrit && e.frozen > 0){dmg *= 1.5;this.moduleEvent('cryoCrit',e);}
            e.lastHitBy = b.owner || null;
            if(b.owner && b.owner.isAlly) b.owner.dmgDealt = (b.owner.dmgDealt || 0) + dmg;
            this.spark(b.x,b.y,'#fff0b8',5,90);
            const effectiveDamage = Math.min(e.hp, dmg);
            this.damageEnemy(e, dmg, b);
            this.protocolHit(b.owner, e, effectiveDamage);
            if((this.mods.chain || 0) > 0 && BattleRandom.next() < this.mods.chain){
              const other = this.nearestEnemyTo(e.x, e.y, 120);
              if(other && other !== e){
                this.moduleEvent('chain',other,null,e);
                this.arcChain(e.x, e.y, other.x, other.y, '#9fe8ff');
                this.damageEnemy(other, 1 + this.mods.chain * 2);
                this.addText(other.x, other.y - 26, '电弧', '#9fe8ff', 9);
              }
            }
            if(this.mods.freeze > 0 && e.alive && BattleRandom.next() < this.mods.freeze){
              e.frozen = Math.max(e.frozen, 1.5);
              this.moduleEvent('freeze',e);
              this.addText(e.x, e.y - 32, '冻结', '#9fd0ff', 9);
            }
            if(b.chill && e.alive){
              e.frozen = Math.max(e.frozen, 1.2);
              this.addText(e.x, e.y - 36, '寒霜', '#9fd0ff', 8);
            }
            if(b.pierce > 0){
              b.pierce--;
              continue;
            }
            this.killBullet(b);
            return;
          }
        }
      }else{
        for(const p of this.players.concat(this.allies || [])){
          if(!p || !p.alive) continue;
          if(Math.abs(b.x - p.x) < 14 && Math.abs(b.y - p.y) < 14){
            if(p.isAlly) this.damageAlly(p, b.damage || 1, false, b);
            else this.damagePlayer(p, b.damage || 1, false, b);
            this.killBullet(b);
            return;
          }
        }
      }
    }

    arcChain(x1,y1,x2,y2,color){
      for(let i=0;i<7;i++){
        const t = i / 6;
        const x = lerp(x1,x2,t) + rnd(-5,5);
        const y = lerp(y1,y2,t) + rnd(-5,5);
        this.addParticle({
          type:'spark', x, y, vx:rnd(-20,20), vy:rnd(-20,20),
          life:rnd(0.08,0.22), size:rnd(1,2.4), color, drag:0.9
        });
      }
    }

    thornsBurst(p){
      if(this.mods.thorns)this.moduleEvent(this.comboFlags.reactive?'reactive':'thorns',p);
      if((this.mods.thorns || 0) <= 0) return;
      const combo = !!this.comboFlags.reactive;
      const radius = combo ? 78 : 58;
      const dmg = (2 + this.mods.thorns) * (combo ? 2 : 1);
      for(const e of this.enemies){
        if(!e.alive) continue;
        if(dist(p.x,p.y,e.x,e.y) <= radius) this.damageEnemy(e, dmg);
      }
      for(let i=0;i<3;i++){
        this.addParticle({
          type:'ring', x:p.x, y:p.y, vx:0, vy:0, life:0.32 + i*0.09,
          r:8, maxR:radius - i*10, color:'#c8a2ff', size:0
        });
      }
      this.spark(p.x, p.y, '#c8a2ff', 18, 180);
      this.addText(p.x, p.y - 26, '尖刺反击', '#c8a2ff', 10);
      this.shake = Math.max(this.shake, 5);
    }

    destroyBrick(tx,ty){
      this.map[ty][tx] = EMPTY;
      this.mask[ty][tx] = 0;
      this.brickHp[ty][tx] = 0;
      this.brickSide[ty][tx] = -1;
      this.mapVersion++;
      this.flowDirty = true;
      this.debris(tx,ty);
      this.debris(tx,ty);
    }

    rotateVisualTheme(){
      // Appearance only. Never call map generation, wave setup or tower construction here.
      const index=THEMES.findIndex(t=>t.id===this.theme.id);
      this.theme=THEMES[(index+1)%THEMES.length];
      this.themeCache=null;this.themeCacheId=null;
      this.themeNotice=3;
    }

    updateVisuals(dt){
      if(this.state!=='playing') return;
      if(this.themeChoice==='auto'){
        this.themeRemaining=(this.themeRemaining??45)-dt;
        if(this.themeRemaining<=0){this.rotateVisualTheme();this.themeRemaining+=45;}
      }
      this.themeNotice=Math.max(0,(this.themeNotice||0)-dt);
      this.moduleFx=(this.moduleFx||[]).filter(f=>(f.life-=dt)>0);
      this.visualCooldowns=this.visualCooldowns||{};
      for(const id in this.visualCooldowns)this.visualCooldowns[id]=Math.max(0,this.visualCooldowns[id]-dt);
      this.groundMarks=(this.groundMarks||[]).filter(m=>(m.life-=dt)>0);
      for(const p of [...this.players,...this.enemies,...(this.allies||[])]){
        if(!p.alive)continue;
        if(!p.trackPoint||dist(p.x,p.y,p.trackPoint.x,p.trackPoint.y)>9){
          if(p.trackPoint)this.groundMarks.push({x:p.x,y:p.y,dir:p.dir,life:18,type:'track'});
          p.trackPoint={x:p.x,y:p.y};
        }
      }
      const markLimit=Controls.data.quality==='low'?80:240;
      if(this.groundMarks.length>markLimit)this.groundMarks.splice(0,this.groundMarks.length-markLimit);
    }

    moduleEvent(id,unit,level,source){
      const [group,key]=id.split('_'),cls=PLAYER_CLASSES[key];
      const extra=group==='skill'?cls?.skill:group==='ult'?cls?.ult:group==='tac'?TACTICAL_SKILLS[key]:group==='enemy'?ENEMY_FORMS[key]:null;
      const def=UPGRADE_MAP[id]||POWERUPS[id]||COMBOS.find(c=>c.id===id)||SKILL_COMBOS.find(c=>c.id===id)||TACTICAL_COMBOS.find(c=>c.id===id)||extra;
      const color=def?.color||'#78bded',name=def?.name||id;
      unit=unit||this.players[0];if(!unit)return;
      this.visualCooldowns=this.visualCooldowns||{};
      if(!level&&this.visualCooldowns[id]>0)return;
      this.visualCooldowns[id]=1.2;
      this.moduleFx=this.moduleFx||[];
      this.moduleFx.push({id,x:unit.x,y:unit.y,source:source?{x:source.x,y:source.y}:null,life:1.6,color});
      if(this.moduleFx.length>24)this.moduleFx.shift();
      this.lastModule={name:(unit.team==='player'&&!unit.isAlly?'P'+((unit.playerIndex||0)+1)+' · ':'')+name+(level?' Lv.'+level:''),color,until:this.time+3};
      this.addText(unit.x,unit.y-36,name+(level?' Lv.'+level:''),color,9);
    }

    drawGroundMarks(ctx){
      ctx.save();
      for(const m of this.groundMarks||[]){
        ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.dir*Math.PI/2);
        ctx.globalAlpha=Math.min(1,m.life/5)*.24;ctx.fillStyle='#222a27';
        if(m.type==='scorch'){
          for(let i=0;i<7;i++){ctx.rotate(.9);ctx.beginPath();ctx.ellipse(5,0,m.size,3,0,0,TAU);ctx.fill();}
        }else{ctx.fillRect(-12,-3,5,5);ctx.fillRect(7,-3,5,5);}
        ctx.restore();
      }
      ctx.restore();
    }

    drawModuleEffects(ctx,clock){
      ctx.save();
      // Live equipment has functional geometry; transient effects show actual activation.
      for(const p of this.players){
        if(!p.alive)continue;
        const m=this.mods;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.dir*Math.PI/2);
        if(m.multishot){ctx.fillStyle='#687986';ctx.fillRect(-8,-24,4,17);ctx.fillRect(4,-24,4,17);ctx.fillStyle='#e6edf2';ctx.fillRect(-7,-24,1,15);ctx.fillRect(5,-24,1,15);}
        if(m.armor||buffLevel(p,'fortress')){
          ctx.fillStyle=buffLevel(p,'fortress')&&!p.fortressCd?'#80baf0':'#82929e';
          for(const x of [-18,14])for(let y=-9;y<12;y+=7){ctx.fillRect(x,y,4,5);ctx.strokeStyle='#d8e3e9';ctx.strokeRect(x,y,4,5);}
        }
        if(m.speed>1||p.rageTime>0||(m.berserk&&this.baseHp<=1)){
          for(const x of [-7,7]){
            ctx.fillStyle=p.rageTime>0||this.baseHp<=1?'#ec914b':'#86cbea';
            ctx.beginPath();ctx.moveTo(x-3,14);ctx.lineTo(x,23+Math.sin(clock*24)*4);ctx.lineTo(x+3,14);ctx.fill();
          }
        }
        if(m.fireRate<1){ctx.fillStyle=p.cd>0?'#efa562':'#98d6f2';for(let x=-5;x<=5;x+=5)ctx.fillRect(x,8,2,3);}
        if(m.skillCd||m.transformPlus){drawModule(ctx,m.transformPlus?'transformPlus':'skillCd',16,12,10,'#91d6ec',clock);}
        ctx.restore();
        if(m.shield&&p.shield>0){
          ctx.strokeStyle='#bde9f4';ctx.lineWidth=2;for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(p.x,p.y,25,i*TAU/6+.06,(i+1)*TAU/6-.06);ctx.stroke();}
        }
        if(m.slowAura){
          ctx.strokeStyle='rgba(178,221,240,.65)';ctx.lineWidth=1;ctx.beginPath();
          for(let i=0;i<=6;i++){const a=i*TAU/6+clock*.1,x=p.x+Math.cos(a)*72,y=p.y+Math.sin(a)*72;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
        }
        if(m.drop){
          ctx.save();ctx.translate(p.x,p.y);ctx.rotate(clock*.9);ctx.fillStyle='rgba(163,215,124,.12)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,70,0,.7);ctx.closePath();ctx.fill();ctx.restore();
        }
        if(m.magnet)for(const pu of this.powerups){
          if(dist(p.x,p.y,pu.x,pu.y)>80)continue;
          ctx.strokeStyle=hexA(POWERUPS[pu.type].color,.65);ctx.setLineDash([3,5]);ctx.lineDashOffset=-clock*20;
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo((p.x+pu.x)/2+12,(p.y+pu.y)/2-12,pu.x,pu.y);ctx.stroke();ctx.setLineDash([]);
        }
        if(m.crit||m.execute){
          const target=this.nearestEnemyTo(p.x,p.y,160);
          if(target){const low=m.execute&&target.hp<target.maxHp*.35;ctx.strokeStyle=low?'#e65861':'#dec180';ctx.lineWidth=1;
            for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(target.x+a*10,target.y+b*17);ctx.lineTo(target.x+a*17,target.y+b*17);ctx.lineTo(target.x+a*17,target.y+b*10);ctx.stroke();}
          }
        }
      }
      if(this.modeCfg.core){
        const n=Math.min(4,(this.upgradeLevels.repair||0)+(this.upgradeLevels.coreCharge||0));
        for(let i=0;i<n;i++)drawModule(ctx,i<2?'repair':'coreCharge',BASE_CENTER.x+(i-1.5)*15,BASE_CENTER.y+22,12,'#edc96e',clock);
      }
      for(const f of this.moduleFx||[]){
        const t=1-f.life/1.6,scale=18+Math.sin(t*Math.PI)*12;
        ctx.globalAlpha=Math.min(1,f.life*3);
        const x=f.source?lerp(f.source.x,f.x,Math.min(1,t*2)):f.x;
        const y=f.source?lerp(f.source.y,f.y,Math.min(1,t*2)):f.y-28-t*20;
        if(f.source){ctx.strokeStyle=hexA(f.color,.5);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(f.source.x,f.source.y);ctx.lineTo(x,y);ctx.stroke();}
        drawModule(ctx,f.id,x,y,scale,f.color,clock);
        const kind=MODULE_VISUALS[f.id]?.[0];
        if(['ice','spike','armor','core'].includes(kind)){
          for(let i=0;i<6;i++){const a=i*TAU/6;drawModule(ctx,f.id,f.x+Math.cos(a)*(20+t*25),f.y+Math.sin(a)*(20+t*25),8,f.color,clock);}
        }
        if(kind==='target'||kind==='rail'){ctx.strokeStyle=f.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x-22*t,f.y+22*t);ctx.lineTo(f.x+22*t,f.y-22*t);ctx.stroke();}
      }
      ctx.restore();
    }

    drawLoadoutRibbon(ctx){
      const active=UPGRADES.filter(u=>this.upgradeLevels[u.id]);
      ctx.save();
      // Dedicated band below the field; no overlap with either player's HUD.
      if(active.length){
        const page=Math.floor(this.time/5)%Math.ceil(active.length/8);
        active.slice(page*8,page*8+8).forEach((u,i)=>{
          drawModule(ctx,u.id,32+i*28,721,15,u.color,this.clock);
          ctx.fillStyle='#adbcab';ctx.font='7px '+FONT_NUM;ctx.textAlign='center';ctx.fillText(this.upgradeLevels[u.id],41+i*28,734);
        });
      }
      ctx.textAlign='left';ctx.font='9px '+FONT_UI;
      if(this.lastModule&&this.lastModule.until>this.time){ctx.fillStyle='#c6d4bd';ctx.fillText(tr(this.lastModule.name),280,726,390);}
      if(this.themeNotice>0){ctx.fillStyle='rgba(242,247,251,.92)';roundRect(ctx,FIELD.x+12,FIELD.y+12,210,28,8);ctx.fill();ctx.fillStyle='#36546e';ctx.fillText(tr(this.theme.name),FIELD.x+24,FIELD.y+30,182);}
      ctx.restore();
    }

    damageEnemy(e, dmg, impact){
      if(!e.alive) return;
      e.hp -= dmg;
      e.flash = 1;
      this.armorImpact(e,impact,e.type==='heavy'||e.boss);
      if(e.hp <= 0){
        this.killEnemy(e);
      }
    }

    killEnemy(e){
      if(!e.alive) return;
      e.alive = false;
      e.hp = 0;
      this.kills++;
      const recovered=Math.min(e.boss?3:1,12-(this.salvage||0));
      this.salvage=(this.salvage||0)+recovered;
      this.battleReport=this.battleReport||this.freshReport();
      this.battleReport.salvageEarned+=recovered;
      this.combo++;
      this.comboTimer = 2.8;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const mult = Math.min(4, 1 + 0.25*(this.combo - 1));
      const pts = Math.round(e.score * mult);
      this.score += pts;
      this.addText(e.x, e.y - 10, '+' + pts + (mult > 1 ? '  x' + (Math.round(mult*10)/10) : ''),
        mult > 1 ? '#ffcf5c' : '#dffcff', mult > 1 ? 13 : 10);

      const isBoss = e.boss;
      if(BattleRandom.next() < (isBoss ? 1 : e.type === 'heavy' ? .4 : .22)){
        const ids = Object.keys(BUFFS);
        this.spawnPowerup(e.x,e.y,'buff_'+ids[simInt(0,ids.length-1)]);
      }
      const killer = e.lastHitBy;
      if(killer && killer.isAlly) killer.kills = (killer.kills || 0) + 1;
      if(this.isMatchMode()){
        const tag = killer ? (killer.isAlly ? killer.name : ('P' + ((killer.playerIndex || 0) + 1))) : '';
        if(isBoss) this.pushFeed('BOSS DOWN', '#ffd166');
        else if(tag) this.pushFeed(tag + ' ELIMINATED', '#8ee85a');
      }
      this.explode(e.x, e.y, isBoss ? 2.2 : 1, isBoss ? '#ff8a5c' : '#ffb36b');
      this.groundMarks=this.groundMarks||[];
      this.groundMarks.push({x:e.x,y:e.y,dir:0,life:25,type:'scorch',size:isBoss?24:14});
      if(isBoss){
        this.boss = null;
        this.shake = 22;
        this.flash = 0.55;
        this.flashColor = '#ffb36b';
        this.banner = { main:'指挥坦克已摧毁', sub:'敌军指挥链断裂 · 继续推进', label:'BOSS DOWN / 指挥链断裂', t:0, dur:2.4, danger:false };
        this.spawnPowerup(e.x - 16, e.y, null);
        this.spawnPowerup(e.x + 16, e.y, null);
      }else if(e.cfg && e.cfg.drop){
        this.spawnPowerup(e.x, e.y, null);
      }else if(BattleRandom.next() < (this.difficulty.drop + this.mods.drop)){
        this.spawnPowerup(e.x, e.y, null);
      }

      if(this.clock - this.lastBoom > 0.05){
        Sound.explode(isBoss);
        this.lastBoom = this.clock;
      }

      if(this.isMatchMode() && this.match && !this.match.ended){
        if(this.gameMode === 'team' || this.gameMode === 'ranked'){
          if(!this.towerKillCredit) this.match.playerScore++;
          this.score += 100;
        }
      }

      if((this.mods.recycle || 0) > 0){
        this.recycleCounter = (this.recycleCounter || 0) + 1;
        const need = Math.max(6, 14 - (this.mods.recycle - 1) * 3);
        if(this.recycleCounter >= need){
          this.recycleCounter = 0;
          if(this.baseHp < this.baseMax){
            this.baseHp++;
            this.moduleEvent('recycle',BASE_CENTER,null,e);
            this.repairBaseRing();
            this.addText(BASE_CENTER.x, BASE_CENTER.y - 40, '战场回收 · 核心 +1', '#8ee85a', 11);
            this.spark(BASE_CENTER.x, BASE_CENTER.y, '#8ee85a', 12, 90);
          }
        }
      }
    }

    updateProtocol(p, dt){
      if(!p.alive) return;
      const wasRaging = p.rageTime > 0;
      p.rageTime = Math.max(0, (p.rageTime || 0) - dt);
      p.protocolCd = Math.max(0, (p.protocolCd || 0) - dt);
      p.fortressCd = Math.max(0, (p.fortressCd || 0) - dt);
      if(wasRaging && p.rageTime === 0) p.protocolCd = 16-2*buffLevel(p,'rage');
      if(buffLevel(p,'repair')){
        if(p.repairDelay > 0) p.repairDelay = Math.max(0, p.repairDelay - dt);
        else if(p.hp < p.maxHp){
          p.repairTick -= dt;
          if(p.repairTick <= 0){ p.repairTick = 6-buffLevel(p,'repair'); this.healProtocol(p); }
        }else p.repairTick = 6-buffLevel(p,'repair');
      }
    }

    healProtocol(p, visualId='buff_repair', source){
      if(!p || !p.alive || p.hp >= p.maxHp) return;
      p.hp = Math.min(p.maxHp, p.hp + 1);
      this.moduleEvent(visualId,p,null,source);
      this.addText(p.x, p.y - 26, '+1 HP', '#81f3bd', 11);
      this.spark(p.x, p.y, '#81f3bd', 10, 75);
    }

    protocolHit(p, target, damage){
      if(!p || p.isAlly || !p.alive || !(damage > 0)) return;
      if(buffLevel(p,'siphon')){
        const need=10-2*buffLevel(p,'siphon');
        p.buffMeters.siphon += damage;
        while(p.buffMeters.siphon >= need && p.hp < p.maxHp){ p.buffMeters.siphon -= need; this.healProtocol(p,'buff_siphon',target); }
        if(p.hp >= p.maxHp) p.buffMeters.siphon = 0;
      }
      if(buffLevel(p,'rage') && !p.rageTime && !p.protocolCd){
        if(++p.buffMeters.rage >= 4){
          p.buffMeters.rage = 0; p.rageTime = 3+buffLevel(p,'rage');
          this.moduleEvent('buff_rage',p);
          this.addText(p.x, p.y - 26, BUFFS.rage.name, '#ffb96d', 11);
        }
      }
      if(buffLevel(p,'arc')){
        if(++p.buffMeters.arc >= 6-buffLevel(p,'arc')){
          p.buffMeters.arc = 0;
          const next = this.enemies.filter(e => e.alive && e !== target && dist(target.x,target.y,e.x,e.y) <= 140)
            .sort((a,b) => dist(target.x,target.y,a.x,a.y) - dist(target.x,target.y,b.x,b.y))[0];
          if(next){
            this.moduleEvent('buff_arc',next,null,target);
            next.lastHitBy = p;
            this.arcChain(target.x,target.y,next.x,next.y,'#aebdff');
            this.damageEnemy(next, buffLevel(p,'arc'));
          }
        }
      }
    }

    buffStatus(p,id){
      if(!p || !p.alive) return '—';
      if(id==='rage' && p.rageTime > 0) return p.rageTime.toFixed(1) + 's ↑';
      if(id==='rage' && p.protocolCd > 0) return Math.ceil(p.protocolCd) + 's';
      if(id==='fortress' && p.fortressCd > 0) return Math.ceil(p.fortressCd) + 's';
      if(id==='siphon') return Math.floor(p.buffMeters.siphon) + '/' +(10-2*buffLevel(p,id));
      if(id==='rage') return p.buffMeters.rage + '/4';
      if(id==='arc') return p.buffMeters.arc + '/' +(6-buffLevel(p,id));
      if(id==='repair' && p.hp < p.maxHp) return Math.ceil(p.repairDelay + p.repairTick) + 's';
      return 'READY';
    }

    damagePlayer(p, dmg, byTower, impact){
      if(!p || !p.alive || this.state !== 'playing') return;
      if(p.shield > 0 || p.spawnTimer > 0 || p.invuln > 0){
        this.spark(p.x, p.y, '#7bfff0', 6, 110);
        Sound.shieldHit();
        return;
      }
      if(buffLevel(p,'fortress') && !p.fortressCd){
        this.moduleEvent('buff_fortress',p);
        p.fortressCd = 20-4*buffLevel(p,'fortress');
        p.invuln = .4;
        this.spark(p.x, p.y, '#8fc9ff', 14, 130);
        this.addText(p.x, p.y - 26, BUFFS.fortress.name, '#8fc9ff', 10);
        Sound.shieldHit();
        return;
      }
      if(this.mods.armor > 0){
        this.moduleEvent('armor',p);
        this.mods.armor--;
        this.spark(p.x, p.y, '#9d8cff', 12, 140);
        this.addText(p.x, p.y - 20, '反应装甲', '#9d8cff', 10);
        this.thornsBurst(p);
        this.shake = Math.max(this.shake, 6);
        Sound.shieldHit();
        return;
      }
      p.repairDelay = 6;
      p.repairTick = 6-buffLevel(p,'repair');
      this.battleReport=this.battleReport||this.freshReport();
      this.battleReport.damageTaken+=Math.min(p.hp||1,Math.max(1,dmg||1));
      p.hp = Math.max(0, (p.hp == null ? 1 : p.hp) - Math.max(1, dmg || 1));
      p.flash = 1;
      this.armorImpact(p,impact,true);
      if(p.hp <= 0){ this.killPlayer(p, byTower); return; }
      p.invuln = .65;
      this.addText(p.x, p.y - 22, '装甲 ' + p.hp + '/' + p.maxHp, '#ffcf5c', 9);
      this.shake = Math.max(this.shake, 4);
    }

    killPlayer(p, byTower){
      p = p || this.players[0];
      if(!p || !p.alive || this.state !== 'playing') return;
      p.alive = false;
      p.hp = 0;
      p.respawnTimer = 0;
      p.dashTime = 0;
      p.phaseTime = 0;
      p.tacActive = false;
      p.tacTime = 0;
      p.missileBoost = 0;
      if(p.ultActive) this.endTransform(p, true);
      this.lives--;
      this.combo = 0;
      this.comboTimer = 0;
      this.weaponLevel = Math.max(1, this.weaponLevel - 1);
      this.explode(p.x, p.y, 1.6, '#ffbd73');
      this.debris(Math.floor((p.x-FIELD.x)/TILE), Math.floor((p.y-FIELD.y)/TILE));
      this.shake = 18;
      this.flash = 0.6;
      this.flashColor = '#ff7a6a';
      this.addText(p.x, p.y - 16, '战车损毁', '#ff8a8f', 12);
      Sound.explode(true);
      if(this.isMatchMode()) this.pushFeed('P' + ((p.playerIndex || 0) + 1) + ' DOWN', '#ff8a8f');
      if(this.isMatchMode() && this.match && !this.match.ended){
        p.respawnTimer = 2.2;
        if((this.gameMode === 'team' || this.gameMode === 'ranked') && !byTower){
          this.match.enemyScore++;
          this.addText(p.x, p.y - 32, '敌方击杀 +1', '#ff8a8f', 9);
          if(this.match.enemyScore >= this.modeCfg.killTarget){
            this.endMatch('lose', '团队战失利', 'TEAM DEFEAT');
          }
        }
        return;
      }
      const teammateAlive = this.players.some(pl => pl && pl.alive);
      if(this.lives <= 0 && teammateAlive){
        this.lives = 0;
        this.addText(p.x, p.y - 30, '等待队友 · 下波重整', '#8fd8ff', 10);
        return;
      }
      if(this.lives <= 0){
        if(this.reviveCharges > 0){
          this.reviveCharges--;
          this.lives = 1;
          this.revivePity = 0;
          this.reviveLockWaves = REVIVE_COOLDOWN_WAVES;
          this.reviveSpawnShield = 3.5;
          for(const pl of this.players){
            if(pl){ pl.alive = false; pl.respawnTimer = 2.2; }
          }
          this.flash = 0.5;
          this.flashColor = '#a8ffd6';
          this.shake = 12;
          this.spark(p.x, p.y, '#a8ffd6', 30, 210);
          this.banner = {
            main:'复活协议启动',
            sub:'PHOENIX PROTOCOL · 战车重构',
            label:'PHOENIX / 复活协议',
            t:0, dur:2.2, danger:false
          };
        }else{
          this.lives = 0;
          this.lose('战车全部损毁', 'ALL ARMOR LOST');
        }
      }else{
        p.respawnTimer = 1.5;
      }
    }

    damageBase(bx,by){
      if(!this.modeCfg.core) return;
      if(this.state !== 'playing' || this.baseHp <= 0) return;
      this.baseHp--;
      this.battleReport=this.battleReport||this.freshReport();
      this.battleReport.coreHits++;
      this.shake = 14;
      this.flash = 0.5;
      this.flashColor = '#ff5d68';
      this.explode(BASE_CENTER.x + rnd(-12,12), BASE_CENTER.y + rnd(-12,12), 1.4, '#ffb04d');
      this.addText(BASE_CENTER.x, BASE_CENTER.y - 30, this.baseHp > 0 ? '核心受损' : '核心损毁', '#ff8a8f', 12);
      if(this.baseHp <= 0){
        this.coreDestroyed++;
        if(this.coreCharges > 0){
          this.coreCharges--;
          this.baseHp = 1;
          this.coreRebuildFx = 1.6;
          this.repairBaseRing();
          this.repairDefenseTowers('player');
          this.bullets = this.bullets.filter(b => b.team === 'player');
          this.freezeTimer = Math.max(this.freezeTimer, 1.4);
          for(const e of this.enemies) e.frozen = Math.max(e.frozen || 0, 1.4);
          this.flash = 0.7;
          this.flashColor = '#ffd166';
          this.shake = 24;
          this.explode(BASE_CENTER.x, BASE_CENTER.y, 2.6, '#ffd166');
          for(let i=0;i<3;i++){
            this.addParticle({
              type:'ring', x:BASE_CENTER.x, y:BASE_CENTER.y,
              vx:0, vy:0, life:0.5 + i*0.16, r:10, maxR:90 + i*26,
              color:'#ffd166', size:0
            });
          }
          this.spark(BASE_CENTER.x, BASE_CENTER.y, '#fff2c8', 36, 220);
          if(this.comboFlags.phoenix){
            this.moduleEvent('phoenix',BASE_CENTER);
            for(const pl of this.players){
              if(pl && pl.alive) pl.shield = Math.max(pl.shield, 4);
            }
            this.addText(BASE_CENTER.x, BASE_CENTER.y - 68, '凤凰核心 · 全员护盾', '#a8ffd6', 10);
          }
          this.addText(BASE_CENTER.x, BASE_CENTER.y - 52, '核心重建 · 剩余 ' + this.coreCharges, '#ffd166', 12);
          this.banner = {
            main:'核心重建',
            sub:'CORE RESTORED · 备用协议已启动',
            label:'REBUILD PROTOCOL / 核心重建',
            t:0, dur:2.4, danger:false
          };
          Sound.explode(true);
        }else{
          this.explode(BASE_CENTER.x, BASE_CENTER.y, 2.6, '#ff8a5c');
          this.lose('指挥核心被摧毁', 'COMMAND CORE DESTROYED');
        }
      }else{
        Sound.hitSteel();
      }
    }

    repairBaseRing(){
      for(const [x,y] of BASE_RING){
        this.map[y][x] = BRICK;
        this.mask[y][x] = 15;
        this.brickHp[y][x] = 2;
        this.brickSide[y][x] = -1;
        this.spark(FIELD.x + x*TILE + 14, FIELD.y + y*TILE + 14, '#ffd166', 4, 60);
      }
      this.mapVersion++;
      this.flowDirty = true;
    }

    damageEnemyBase(dmg, bx, by){
      if(!this.modeCfg.core) return;
      if(this.state !== 'playing' || this.enemyBaseHp <= 0 || this.enemyCoreInvuln > 0) return;
      this.enemyBaseHp -= Math.max(1, dmg);
      this.shake = Math.max(this.shake, 2.4);
      this.spark(bx || ENEMY_BASE_CENTER.x, by || ENEMY_BASE_CENTER.y, '#ff8a6a', 5, 90);
      if(this.enemyBaseHp > 0){
        Sound.hitSteel();
        return;
      }
      this.enemyBaseHp = 0;
      this.enemyCoreDestroyed++;
      if(this.enemyCoreCharges > 0){
        this.enemyCoreCharges--;
        this.enemyBaseHp = Math.max(1, Math.ceil(this.enemyBaseMax * 0.6));
        this.enemyCoreFx = 1.6;
        this.enemyCoreInvuln = 1.7;
        this.repairEnemyRing();
        this.repairDefenseTowers('enemy');
        this.score += 1500;
        this.explode(ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y, 2.4, '#ff8a5c');
        for(let i=0;i<3;i++){
          this.addParticle({
            type:'ring', x:ENEMY_BASE_CENTER.x, y:ENEMY_BASE_CENTER.y,
            vx:0, vy:0, life:0.5 + i*0.15, r:10, maxR:80 + i*24,
            color:'#ff7b54', size:0
          });
        }
        this.spark(ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y, '#ffd0a0', 34, 210);
        this.addText(ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y + 54, '敌方核心重构 · 剩余 ' + this.enemyCoreCharges, '#ff9a8a', 12);
        this.banner = {
          main:'敌方核心重构',
          sub:'敌核剩余 ' + this.enemyCoreCharges + ' 次 · 继续进攻',
          label:'ENEMY CORE REBUILD / 敌方重建',
          t:0, dur:2.4, danger:true
        };
        this.flash = 0.5;
        this.flashColor = '#ff8a5c';
        this.shake = 20;
        Sound.explode(true);
      }else{
        this.explode(ENEMY_BASE_CENTER.x, ENEMY_BASE_CENTER.y, 3.2, '#ffb648');
        this.win();
      }
    }

    repairEnemyRing(){
      for(const [x,y] of ENEMY_RING){
        this.map[y][x] = BRICK;
        this.mask[y][x] = 15;
        this.brickHp[y][x] = 2;
        this.brickSide[y][x] = -1;
        this.spark(FIELD.x + x*TILE + 14, FIELD.y + y*TILE + 14, '#ff8a6a', 4, 60);
      }
      this.mapVersion++;
      this.flowDirty = true;
    }

    win(){
      if(this.state !== 'playing') return;
      this.score += 5000;
      this.state = 'gameover';
      this.overTimer = 1.5;
      this.overShown = false;
      this.victory = true;
      this.overReason = '敌方核心已摧毁';
      this.overSubEn = 'ENEMY CORE DESTROYED';
      this.isNewHigh = this.score > this.high;
      this.saveRecords();
      this.clearSave();
      Sound.setMusicActive(false);
      Sound.victory();
      this.banner = null;
    }

    updateSpawner(dt){
      if(this.waveCleared || this.spawnQueue.length === 0) return;
      if(this.banner && this.banner.t < 1.05) return;
      this.spawnTimer -= dt;
      if(this.spawnTimer > 0) return;
      const d = this.difficulty;
      const maxAlive = Math.min(9, d.maxAlive + Math.floor(this.wave/3));
      if(this.enemies.length >= maxAlive) return;
      const point = this.findSpawnPoint();
      if(!point) return;
      const type = this.spawnQueue.shift();
      this.spawnEnemy(type, point);
      this.spawnTimer = Math.max(0.55, d.spawnBase - this.wave * d.spawnStep);
    }

    freePointNear(x, y){
      const baseX = clamp(Math.floor((x - FIELD.x)/TILE), 0, COLS-1);
      const baseY = clamp(Math.floor((y - FIELD.y)/TILE), 0, ROWS-1);
      for(let r=0;r<=5;r++){
        for(let oy=-r;oy<=r;oy++){
          for(let ox=-r;ox<=r;ox++){
            if(Math.max(Math.abs(ox),Math.abs(oy)) !== r) continue;
            const tx = baseX+ox, ty = baseY+oy;
            if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
            const t = this.map[ty][tx];
            if(t === EMPTY || t === TREE) return { x: FIELD.x + tx*TILE + TILE/2, y: FIELD.y + ty*TILE + TILE/2 };
          }
        }
      }
      return null;
    }

    findSpawnPoint(){
      for(let i=0;i<3;i++){
        const idx = (this.spawnIndex + i) % 3;
        const p = SPAWN_POINTS[idx];
        if(!this.tankNear(p.x, p.y, 34)){
          this.spawnIndex = (idx + 1) % 3;
          return p;
        }
      }
      return null;
    }

    tankNear(x,y,r){
      for(const p of this.players.concat(this.allies || [])){
        if(p && p.alive && dist(x,y,p.x,p.y) < r) return true;
      }
      for(const e of this.enemies){
        if(e.alive && dist(x,y,e.x,e.y) < r) return true;
      }
      return false;
    }

    spawnEnemy(type, point){
      const e = new Tank(this, point.x, point.y, 'enemy', type);
      if(this.freezeTimer > 0) e.frozen = this.freezeTimer;
      this.enemies.push(e);
      if(type === 'boss'){
        this.boss = e;
        this.banner = { main:'指挥坦克', sub:'首领单位进入战场', t:0, dur:2.2, danger:true };
        this.shake = 8;
      }
      for(let i=0;i<10;i++){
        this.addParticle({
          type:'spark', x:point.x, y:point.y,
          vx:rnd(-80,80), vy:rnd(-90,40), life:rnd(0.2,0.5),
          size:rnd(1,2.2), color:'#ff8a5c', drag:0.9
        });
      }
    }

    updateWave(dt){
      if(this.waveCleared){
        this.waveTimer -= dt;
        if(this.waveTimer <= 0 && this.state === 'playing') this.openReward();
        return;
      }
      if(this.spawnQueue.length === 0 && this.enemies.length === 0){
        this.waveCleared = true;
        this.waveTimer = 2.5;
        const bonus = Math.round((500 + this.wave*100) * this.difficulty.scoreMul);
        this.score += bonus;
        this.addText(FIELD.x + FIELD.w/2, FIELD.y + FIELD.h/2 - 30, '+' + bonus, '#ffcf5c', 16);
        this.banner = { main:'区域肃清', sub:'波次奖励 +' + bonus + ' · 战场改装待命', label:'SECTOR CLEAR / 区域肃清', t:0, dur:2.2, danger:false };
        Sound.waveStart();
      }
    }

    pickUpgrades(){
      const avail = UPGRADES.filter(u => {
        if((this.upgradeLevels[u.id] || 0) >= u.max) return false;
        if(u.id === 'weapon' && this.weaponLevel >= 4) return false;
        if(u.id === 'repair' && this.baseMax >= 4) return false;
        if(u.id === 'coreCharge' && this.coreCharges >= CORE_CHARGE_CAP) return false;
        if(u.id === 'life' && this.lives >= 9) return false;
        return true;
      });
      const picks = [];
      // One candidate from each route, retaining weighted rarity within the route.
      for(const route of UPGRADE_ROUTES){
        const pool=avail.filter(u=>route.ids.includes(u.id));
        if(!pool.length)continue;
        const weight=u=>u.weight*(this.upgradeSynergies(u).length?1.7:1);
        let roll=BattleRandom.next()*pool.reduce((sum,u)=>sum+weight(u),0);
        const chosen=pool.find(u=>(roll-=weight(u))<=0)||pool[pool.length-1];
        picks.push(chosen);avail.splice(avail.indexOf(chosen),1);
      }
      while(picks.length < 3 && avail.length > 0){
        let total = 0;
        for(const u of avail) total += u.weight;
        let r = BattleRandom.next() * total;
        let idx = 0;
        for(; idx < avail.length; idx++){
          r -= avail[idx].weight;
          if(r <= 0) break;
        }
        if(idx >= avail.length) idx = avail.length - 1;
        picks.push(avail.splice(idx,1)[0]);
      }
      if(picks.length < 3){
        const supply = UPGRADE_MAP.supply;
        while(picks.length < 3) picks.push(supply);
      }
      return picks;
    }

    openReward(){
      if(this.state !== 'playing' || !this.waveCleared) return;
      this.rewardChoices = this.pickUpgrades();
      this.state = 'reward';
      this.banner = null;
      this.bullets = [];
      this.saveGame(true);
      Sound.ui();
      UI.showReward(this.rewardChoices, this.upgradeLevels, this.wave, this.theme);
    }

    chooseReward(index){
      if(this.state !== 'reward') return;
      const up = this.rewardChoices[index];
      if(!up) return;
      this.upgradeLevels[up.id] = (this.upgradeLevels[up.id] || 0) + 1;
      up.apply(this);
      this.state = 'playing';
      UI.hideReward();
      Sound.powerup();
      this.startWave(this.wave + 1);
      this.moduleEvent(up.id,['repair','coreCharge','supply'].includes(up.id)?BASE_CENTER:this.players[0],this.upgradeLevels[up.id]);
      this.refreshCombos(false);
      this.saveGame();
    }

    refreshCombos(silent){
      const flags = {};
      const newly = [];
      for(const c of COMBOS){
        let on = false;
        try{ on = !!c.check(this); }catch(e){ on = false; }
        flags[c.id] = on;
        if(on && !this.comboFlags[c.id] && !this.comboAnnounced[c.id]) newly.push(c);
      }
      this.comboFlags = flags;
      if(silent) return;
      for(const c of newly){
        this.moduleEvent(c.id,this.players[0],1);
        this.comboAnnounced[c.id] = true;
        this.score += 1000;
        this.addText(FIELD.x + FIELD.w/2, FIELD.y + FIELD.h*0.5, '组合技 +1000', c.color, 15);
        this.spark(FIELD.x + FIELD.w/2, FIELD.y + FIELD.h*0.5, c.color, 30, 200);
      }
      if(newly.length){
        const names = newly.map(c => c.name).join(' + ');
        const comboBanner = {
          main: newly.length === 1 ? newly[0].name : '组合技联动',
          sub: names + ' · 构筑效果已激活',
          label: 'SYNERGY ONLINE / 组合技',
          t:0, dur:2.6, danger:false
        };
        if(this.banner && this.banner.t < this.banner.dur){
          this.pendingComboBanner = comboBanner;
        }else{
          this.banner = comboBanner;
          Sound.banner();
        }
      }
    }

    modSummary(){
      const parts = [];
      for(const u of UPGRADES){
        const lv = this.upgradeLevels[u.id] || 0;
        if(lv > 0) parts.push(u.name + (u.max > 10 ? '' : ' ×' + lv));
      }
      return parts.length ? parts.join(' · ') : '暂无改装';
    }

    updatePowerups(dt){
      const range = 21 * (1 + 0.5*this.mods.magnet + (this.comboFlags.greed ? 0.3 : 0));
      for(const pu of this.powerups.slice()){
        pu.life -= dt;
        pu.phase += dt;
        let picker = null, bd = range;
        for(const p of this.players){
          if(!p || !p.alive) continue;
          const d = dist(p.x,p.y,pu.x,pu.y);
          if(d < bd){ bd = d; picker = p; }
        }
        if(picker){
          this.applyPowerup(pu.type, pu, picker);
          pu.life = 0;
        }
      }
      if(this.powerups.some(pu => pu.life <= 0)){
        this.powerups = this.powerups.filter(pu => pu.life > 0);
      }
    }

    rollPowerupType(){
      const canRevive = this.wave >= REVIVE_MIN_WAVE &&
        this.reviveCharges < REVIVE_MAX_CHARGES &&
        !this.reviveDroppedThisWave &&
        this.reviveLockWaves <= 0;
      if(canRevive){
        const chance = Math.min(
          REVIVE_CHANCE_CAP,
          this.difficulty.reviveDrop + this.revivePity * REVIVE_PITY_STEP
        );
        this.revivePity++;
        if(this.revivePity >= REVIVE_PITY_LIMIT || BattleRandom.next() < chance){
          this.revivePity = 0;
          return 'revive';
        }
      }
      return NORMAL_POWER_KEYS[simInt(0, NORMAL_POWER_KEYS.length-1)];
    }

    spawnPowerup(x,y,type){
      let tx = clamp(Math.floor((x - FIELD.x)/TILE), 0, COLS-1);
      let ty = clamp(Math.floor((y - FIELD.y)/TILE), 0, ROWS-1);
      const chosenType = type || this.rollPowerupType();
      const isFree = (cx,cy) => {
        const t = this.map[cy][cx];
        return t === EMPTY && !this.powerups.some(pu => pu.life>0 && Math.floor((pu.x-FIELD.x)/TILE)===cx && Math.floor((pu.y-FIELD.y)/TILE)===cy);
      };
      if(!isFree(tx,ty)){
        let found = false;
        for(let r=1;r<=6 && !found;r++){
          for(let oy=-r;oy<=r && !found;oy++){
            for(let ox=-r;ox<=r && !found;ox++){
              const cx = tx+ox, cy = ty+oy;
              if(cx>=0 && cy>=0 && cx<COLS && cy<ROWS && isFree(cx,cy)){
                tx = cx; ty = cy; found = true;
              }
            }
          }
        }
        if(!found) return false;
      }
      this.powerups.push({
        x: FIELD.x + tx*TILE + TILE/2,
        y: FIELD.y + ty*TILE + TILE/2,
        type: chosenType,
        life: (chosenType === 'revive' ? 20 : 15) * (this.comboFlags.greed ? 1.5 : 1),
        phase: Math.random()*TAU
      });
      if(chosenType === 'revive') this.reviveDroppedThisWave = true;
      return true;
    }

    applyPowerup(type, pu, picker){
      picker = picker || this.players[0];
      this.moduleEvent(type,picker,POWERUPS[type].buff?Math.min(3,buffLevel(picker,POWERUPS[type].buff)+1):1,pu);
      if(this.comboFlags.greed)this.moduleEvent('greed',picker,null,pu);
      this.powerCount++;
      Sound.powerup();
      this.spark(pu.x, pu.y, POWERUPS[type].color, 14, 130);
      this.addText(pu.x, pu.y - 14, POWERUPS[type].name, POWERUPS[type].color, 11);

      if(POWERUPS[type].buff){
        const id=POWERUPS[type].buff,old=buffLevel(picker,id);
        if(old<3){
          picker.buffs[id]=old+1;
          if(id==='repair') picker.repairTick=6-picker.buffs[id];
          if(id==='fortress') picker.fortressCd=Math.min(picker.fortressCd,20-4*picker.buffs[id]);
          this.addText(pu.x,pu.y-32,'Lv.'+picker.buffs[id],POWERUPS[type].color,14);
        }else{
          this.healProtocol(picker);this.score+=150;
          this.addText(pu.x,pu.y-32,'MAX · +150',POWERUPS[type].color,11);
        }
        pu.life=0;
        this.saveGame(true);
      }else if(type === 'star'){
        if(this.weaponLevel < 4){
          this.weaponLevel++;
          for(const pl of this.players) pl.weapon = this.weaponLevel;
          this.addText(pu.x, pu.y - 30, '火力 Lv.' + this.weaponLevel, '#ffcf5c', 12);
        }else{
          this.score += 300;
          this.addText(pu.x, pu.y - 30, '+300', '#ffcf5c', 12);
        }
      }else if(type === 'shield'){
        if(picker){
          picker.shield = Math.max(picker.shield, 10);
          this.addText(pu.x, pu.y - 30, '护盾 10s', '#7bfff0', 11);
        }
      }else if(type === 'grenade'){
        this.flash = 0.65;
        this.flashColor = '#ffb36b';
        this.shake = 18;
        const copy = this.enemies.slice();
        for(const e of copy){
          if(e.alive) this.damageEnemy(e, e.boss ? 8 : 999);
        }
        for(let i=0;i<8;i++){
          this.explode(FIELD.x + rnd(40, FIELD.w-40), FIELD.y + rnd(40, FIELD.h-40), rnd(0.7,1.3), '#ffb36b');
        }
      }else if(type === 'life'){
        this.lives = Math.min(9, this.lives + 1);
        this.addText(pu.x, pu.y - 30, '装甲 +1', '#7dff9e', 11);
      }else if(type === 'revive'){
        if(this.reviveCharges < REVIVE_MAX_CHARGES){
          this.reviveCharges = REVIVE_MAX_CHARGES;
          this.revivePity = 0;
          this.flash = 0.32;
          this.flashColor = '#a8ffd6';
          this.shake = 8;
          this.spark(pu.x, pu.y, '#a8ffd6', 26, 190);
          this.addText(pu.x, pu.y - 30, '复活协议 · 已就绪', '#a8ffd6', 12);
        }else{
          this.score += 500;
          this.addText(pu.x, pu.y - 30, '复活协议已满 +500', '#a8ffd6', 11);
        }
      }else if(type === 'freeze'){
        this.freezeTimer = 6;
        for(const e of this.enemies){ e.frozen = 6; }
        this.flash = 0.35;
        this.flashColor = '#9fd0ff';
        this.addText(pu.x, pu.y - 30, '敌军冻结 6s', '#bfe4ff', 11);
        Sound.freeze();
      }else if(type === 'wrench'){
        this.repairBaseRing();
        this.baseHp = Math.min(this.baseMax, this.baseHp + 1);
        this.score += 100;
        this.addText(pu.x, pu.y - 30, '核心修复', '#ffcf5c', 11);
      }
    }

    updateParticles(dt){
      for(const p of this.particles){
        p.life -= dt;
        if(p.type === 'spark' || p.type === 'debris' || p.type === 'ember'){
          p.x += p.vx*dt;
          p.y += p.vy*dt;
          p.vx *= (1 - 2.6*dt);
          p.vy *= (1 - 2.6*dt);
          if(p.type === 'debris'){
            p.vy += 210*dt;
            p.rot += p.vr*dt;
          }
        }else if(p.type === 'smoke' || p.type === 'fireball'){
          p.x += p.vx*dt;
          p.y += p.vy*dt;
          p.size += (p.type==='fireball'?24:13)*dt;
          p.vx *= (1 - 1.2*dt);
        }else if(p.type === 'ring'){
          const k = 1 - p.life / p.maxLife;
          p.r = lerp(6, p.maxR, k);
        }
      }
      if(this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
      if(this.particles.some(p => p.life <= 0)){
        this.particles = this.particles.filter(p => p.life > 0);
      }
    }

    updateTexts(dt){
      for(const t of this.texts){
        t.life -= dt;
        t.y += t.vy * dt;
        t.vy *= (1 - 1.5*dt);
      }
      if(this.texts.some(t => t.life <= 0)){
        this.texts = this.texts.filter(t => t.life > 0);
      }
    }

    addParticle(p){
      p.maxLife = p.life;
      // Bound bursts immediately, including chained kills before the next update.
      const limit=Controls.data.quality==='low'?180:500;
      if(this.particles.length >= limit) this.particles.splice(0,this.particles.length-limit+1);
      this.particles.push(p);
    }
    addText(x,y,text,color,size){
      let yy = y;
      for(const t of this.texts){
        if(Math.abs(t.x - x) < 34 && Math.abs(t.y - yy) < 13) yy -= 14;
      }
      this.texts.push({ x, y:yy, text, color, size: size || 11, life: 1.0, maxLife: 1.0, vy: -26 });
    }
    spark(x,y,color,count,speed){
      for(let i=0;i<count;i++){
        const a = Math.random()*TAU;
        const sp = rnd(0.3,1) * (speed || 90);
        this.addParticle({
          type:'spark', x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
          life:rnd(0.16,0.42), size:rnd(0.8,2.2), color, drag:0.88
        });
      }
    }
    muzzle(x,y,dir,color){
      const d = DIRS[dir];
      const perp = { x:-d.y, y:d.x };
      for(let i=0;i<5;i++){
        const off = rnd(-3,3);
        this.addParticle({
          type:'spark', x:x + perp.x*off, y:y + perp.y*off,
          vx:d.x*rnd(40,140) + rnd(-20,20),
          vy:d.y*rnd(40,140) + rnd(-20,20),
          life:rnd(0.08,0.18), size:rnd(1,2.4), color, drag:0.82
        });
      }
    }
    armorImpact(t,hit,heavy=false){
      const x=hit?.x ?? t.x,y=hit?.y ?? t.y;
      const d=hit&&DIRS[hit.dir],angle=d?Math.atan2(-d.y,-d.x):rnd(0,TAU);
      const n=heavy?15:11;
      for(let i=0;i<n;i++){
        const a=angle+rnd(-1.35,1.35),speed=rnd(90,260);
        this.addParticle({type:'ember',x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          life:rnd(.18,.42),size:rnd(1.1,2.5),color:i%3?'#ffbd60':'#fff5d9'});
      }
      this.addParticle({type:'impact',x,y,vx:0,vy:0,life:.12,size:heavy?22:17,color:'#fff4cf'});
      this.addParticle({type:'smoke',x,y,vx:rnd(-8,8),vy:-18,life:.28,size:4,color:'#4e565f'});
      this.shake=Math.max(this.shake,heavy?3.5:1.8);
      Sound.armorImpact(heavy);
    }
    explode(x,y,scale,color){
      scale = scale || 1;
      const n = Math.round(19*scale);
      for(let i=0;i<n;i++){
        const a = Math.random()*TAU;
        const sp = rnd(50, 240) * scale;
        this.addParticle({
          type:'ember', x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
          life:rnd(0.26,0.70), size:rnd(1.2,3.2), color: i % 3 === 0 ? '#fff2c8' : '#ffb257',
          drag:0.9
        });
      }
      this.addParticle({type:'impact',x,y,vx:0,vy:0,life:.13,size:38*scale,color:'#fff4d7'});
      for(let i=0;i<5;i++){
        const a=i*TAU/5;
        this.addParticle({type:'fireball',x:x+Math.cos(a)*5,y:y+Math.sin(a)*5,
          vx:Math.cos(a)*27,vy:Math.sin(a)*27-8,life:.24+i*.035,size:9*scale,color:'#ff9645'});
      }
      for(let i=0;i<Math.round(6*scale);i++){
        const a=rnd(0,TAU),speed=rnd(45,110)*scale;
        this.addParticle({type:'debris',x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-45,
          life:rnd(.4,.72),size:rnd(2.5,5)*scale,color:i%2?'#697b89':'#c1ccd4',rot:a,vr:rnd(-9,9)});
      }
      for(let i=0;i<Math.max(3,Math.round(5*scale));i++){
        this.addParticle({
          type:'smoke', x:x+rnd(-8,8), y:y+rnd(-8,8),
          vx:rnd(-26,26), vy:rnd(-34,10),
          life:rnd(0.45,0.95), size:rnd(5,10)*scale, color:'#444d56', drag:0.94
        });
      }
      this.addParticle({
        type:'ring', x, y, vx:0, vy:0, life:0.32, r:6, maxR:43*scale,
        color:'#ffe6ae', size:0
      });
      this.shake = Math.max(this.shake, 3.4*scale);
    }
    debris(tx,ty){
      const cx = FIELD.x + tx*TILE + TILE/2;
      const cy = FIELD.y + ty*TILE + TILE/2;
      for(let i=0;i<5;i++){
        this.addParticle({
          type:'debris', x:cx+rnd(-8,8), y:cy+rnd(-8,8),
          vx:rnd(-70,70), vy:rnd(-120,-10),
          life:rnd(0.4,0.85), size:rnd(2,3.8),
          color: i % 2 ? '#8c4630' : '#5a2a1c',
          rot:Math.random()*TAU, vr:rnd(-8,8)
        });
      }
    }

    tankFits(t, x, y){
      const h = t.half;
      if(x - h < FIELD.x || x + h > FIELD.x + FIELD.w) return false;
      if(y - h < FIELD.y || y + h > FIELD.y + FIELD.h) return false;
      const x0 = Math.floor((x - h + 0.01 - FIELD.x) / TILE);
      const x1 = Math.floor((x + h - 0.01 - FIELD.x) / TILE);
      const y0 = Math.floor((y - h + 0.01 - FIELD.y) / TILE);
      const y1 = Math.floor((y + h - 0.01 - FIELD.y) / TILE);
      for(let ty=y0; ty<=y1; ty++){
        for(let tx=x0; tx<=x1; tx++){
          if(tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
          const tile = this.map[ty][tx];
          if(tile === BASE || tile === ENEMY_BASE) return false;
          if(tile === STEEL && !(t.team === 'player' && t.phaseTime > 0)) return false;
          if(tile === WATER && !(t.team === 'player' && (t.classId === 'amphibious' || t.phaseTime > 0))) return false;
          if(tile === BRICK && this.mask[ty][tx] > 0) return false;
        }
      }
      const others = this.enemies;
      for(const o of this.players.concat(this.allies || [])){
        if(!o || o === t || !o.alive) continue;
        if(Math.abs(x - o.x) < h + o.half - 2 && Math.abs(y - o.y) < h + o.half - 2) return false;
      }
      for(const o of others){
        if(o === t || !o.alive) continue;
        if(Math.abs(x - o.x) < h + o.half - 2 && Math.abs(y - o.y) < h + o.half - 3) return false;
      }
      return true;
    }

    nearestCenter(v, origin){
      return origin + TILE/2 + Math.round((v - origin - TILE/2) / TILE) * TILE;
    }

    alignTank(t){
      if(t.dir === 0 || t.dir === 2){
        const c = this.nearestCenter(t.x, FIELD.x);
        if(Math.abs(c - t.x) <= TANK_UNIT && this.tankFits(t, c, t.y)) t.x = c;
      }else{
        const c = this.nearestCenter(t.y, FIELD.y);
        if(Math.abs(c - t.y) <= TANK_UNIT && this.tankFits(t, t.x, c)) t.y = c;
      }
    }

    moveTank(t, dir, dt, speedScale){
      if(dir !== t.dir){
        t.dir = dir;
        this.alignTank(t);
      }
      const d = DIRS[t.dir];
      const amount = t.speed * (speedScale == null ? 1 : speedScale) * dt;
      const nx = t.x + d.x*amount;
      const ny = t.y + d.y*amount;
      if(this.tankFits(t, nx, ny)){
        t.x = nx; t.y = ny;
        t.track += amount;
        t.moving = true;
        return true;
      }
      let snapped = false;
      if(d.x === 0){
        const c = this.nearestCenter(t.x, FIELD.x);
        if(Math.abs(c - t.x) > 0.01 && Math.abs(c - t.x) <= TANK_UNIT && this.tankFits(t, c, t.y)){
          t.x = c;
          snapped = true;
        }
      }else{
        const c = this.nearestCenter(t.y, FIELD.y);
        if(Math.abs(c - t.y) > 0.01 && Math.abs(c - t.y) <= TANK_UNIT && this.tankFits(t, t.x, c)){
          t.y = c;
          snapped = true;
        }
      }
      if(snapped){
        const fx = t.x + d.x*amount;
        const fy = t.y + d.y*amount;
        if(this.tankFits(t, fx, fy)){
          t.x = fx; t.y = fy;
          t.track += amount;
          t.moving = true;
          return true;
        }
      }
      t.moving = false;
      return false;
    }

    updateAmbient(dt){
      for(const a of this.ambient){
        a.x += a.vx*dt;
        a.y += a.vy*dt;
        if(a.y < -10){ a.y = VIEW_H + 10; a.x = Math.random()*VIEW_W; }
        if(a.x < -10) a.x = VIEW_W + 10;
        if(a.x > VIEW_W + 10) a.x = -10;
      }
    }

    accuracy(){
      return this.shots > 0 ? Math.round(this.hits / this.shots * 100) : 0;
    }

    /* ---------- 存档 ---------- */

  }

  /* ============================================================
     8. 渲染
  ============================================================ */
