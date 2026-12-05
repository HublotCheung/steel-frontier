// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
Object.assign(Game.prototype, {
    readSave(){
      try{
        const raw = Store.get(SAVE_KEY, null);
        if(!raw) return null;
        const d = JSON.parse(raw);
        if(!d || d.v !== 2 || !Array.isArray(d.map) || d.map.length !== ROWS) return null;
        if(!DIFFICULTIES[d.difficultyId] || !(d.wave >= 1)) return null;
        return d;
      }catch(e){ return null; }
    },

    hasSave(){
      return !!this.readSave();
    },

    saveGame(silent){
      if(!['playing','paused','reward'].includes(this.state)) return false;
      if(!this.players || !this.players.length) return false;
      try{
        const data = {
          v:2, version:VERSION, savedAt:Date.now(),
          runSeed:this.runSeed, randomState:BattleRandom.state,
          salvage:this.salvage,battleReport:this.battleReport,
          frontline:{sectorId:this.sectorId,relays:this.relays,energy:this.commandEnergy,commandId:this.commandId,pending:this.commandPending},
          mode:this.mode, gameMode:this.gameMode,
          difficultyId:this.difficultyId, paintId:this.paint.id, commander:this.commander, defaultName:!!this.defaultName,
          p1ClassId:this.p1ClassId, p2ClassId:this.p2ClassId,
          wave:this.wave, score:this.score, lives:this.lives, time:this.time,
          baseMax:this.baseMax, baseHp:this.baseHp, weaponLevel:this.weaponLevel,
          mods:this.mods, upgradeLevels:this.upgradeLevels, comboAnnounced:this.comboAnnounced,
          coreCharges:this.coreCharges, coreDestroyLimit:this.coreDestroyLimit, coreDestroyed:this.coreDestroyed,
          enemyBaseMax:this.enemyBaseMax, enemyBaseHp:this.enemyBaseHp,
          enemyCoreMaxCharges:this.enemyCoreMaxCharges, enemyCoreCharges:this.enemyCoreCharges,
          enemyCoreDestroyLimit:this.enemyCoreDestroyLimit, enemyCoreDestroyed:this.enemyCoreDestroyed,
          match:this.match, zone:this.zone, ball:this.ball,
          defenseTowers:this.defenseTowers.map(t => ({
            team:t.team, typeId:t.typeId, x:t.x, y:t.y, hp:t.hp, maxHp:t.maxHp, cd:t.cd, respawnTimer:t.respawnTimer, color:t.color, phase:t.phase,overdrive:t.overdrive||0
          })),
          reviveCharges:this.reviveCharges, revivePity:this.revivePity,
          reviveLockWaves:this.reviveLockWaves, reviveDroppedThisWave:this.reviveDroppedThisWave,
          kills:this.kills, shots:this.shots, hits:this.hits, powerCount:this.powerCount,
          maxCombo:this.maxCombo, recycleCounter:this.recycleCounter,
          themeId:(this.theme || THEMES[0]).id,
          themeRemaining:this.themeRemaining??45,
          themeChoice:this.themeChoice, buffLoadouts:this.buffLoadouts,
          map:this.map, brickHp:this.brickHp, brickSide:this.brickSide,
          players:this.players.map(p => p ? {
            index:p.playerIndex, x:p.x, y:p.y, dir:p.dir, alive:!!p.alive,
            weapon:p.weapon, shield:p.shield, respawnTimer:p.respawnTimer, droneCd:p.droneCd,
            hp:p.hp, maxHp:p.maxHp, slowTime:p.slowTime || 0,
            buffs:p.buffs, buffMeters:p.buffMeters, protocolCd:p.protocolCd, fortressCd:p.fortressCd,
            rageTime:p.rageTime, repairDelay:p.repairDelay, repairTick:p.repairTick,
            classId:p.classId, skillCd:p.skillCd, ultCd:p.ultCd, ultTime:p.ultTime,
            ultActive:!!p.ultActive, phaseTime:p.phaseTime, invuln:p.invuln, autoCd:p.autoCd,
            tacCd:p.tacCd || 0, tacTime:p.tacTime || 0, tacActive:!!p.tacActive,
            tacId:p.tacId || '', lastTacCombo:p.lastTacCombo || '',
            dashTime:p.dashTime, lastSkillCombo:p.lastSkillCombo || ''
          } : null),
          allies:(this.allies || []).map(a => a ? {
            index:a.allyIndex, x:a.x, y:a.y, dir:a.dir, alive:!!a.alive,
            hp:a.hp, maxHp:a.maxHp, classId:a.classId, shield:a.shield,
            respawnTimer:a.respawnTimer, spawnTimer:a.spawnTimer, invuln:a.invuln,
            cd:a.cd, turretCd:a.turretCd, kills:a.kills || 0, deaths:a.deaths || 0,
            dmgDealt:a.dmgDealt || 0
          } : null),
          enemies:this.enemies.filter(e => e.alive).map(e => ({
            type:e.type, x:e.x, y:e.y, dir:e.dir, hp:e.hp, maxHp:e.maxHp,
            cd:e.cd, aiTimer:e.aiTimer, targetMode:e.targetMode,
            offsetX:e.offsetX, offsetY:e.offsetY, volley:e.volley, spawnTimer:e.spawnTimer,
            skillCd:e.skillCd, transformed:!!e.transformed, transformedOnce:!!e.transformedOnce,
            formTime:e.formTime || 0, hasteTime:e.hasteTime,
            chargeTime:e.chargeTime, shield:e.shield, shieldHits:e.shieldHits,frozen:e.frozen||0,
            lane:e.lane, role:e.role, huntBias:!!e.huntBias
            ,skillPending:!!e.skillPending,skillWindup:e.skillWindup||0,skillDir:e.skillDir??e.dir
          })),
          spawnQueue:this.spawnQueue, spawnTimer:this.spawnTimer, spawnIndex:this.spawnIndex,
          waveCleared:this.waveCleared, waveTimer:this.waveTimer,
          powerups:this.powerups.map(pu => ({x:pu.x,y:pu.y,type:pu.type,life:pu.life,phase:pu.phase})),
          turrets:this.turrets.map(t => ({
            x:t.x,y:t.y,life:t.life,maxLife:t.maxLife,cd:t.cd,
            ownerIndex:t.ownerIndex,color:t.color,frozen:t.frozen,phase:t.phase
          })),
          rewardIds:this.state === 'reward' ? this.rewardChoices.map(u => u.id) : null,
          phase:this.state
        };
        Store.set(SAVE_KEY, JSON.stringify(data));
        this.lastSaveAt = Date.now();
        if(!silent) this.savePulse = 1.1;
        return true;
      }catch(e){ return false; }
    },

    clearSave(){
      Store.remove(SAVE_KEY);
    },

    restoreSave(data){
      if(!data) return false;
      this.salvage=clamp(Number.isFinite(data.salvage)?data.salvage:3,0,12);
      this.battleReport={...this.freshReport(),...data.battleReport};
      Sound.init(); Sound.resume();
      this.mode = data.mode === 'coop' ? 'coop' : 'solo';
      this.gameMode = GAME_MODES[data.gameMode] ? data.gameMode : 'campaign';
      this.modeCfg = GAME_MODES[this.gameMode];
      this.difficultyId = data.difficultyId;
      this.difficulty = DIFFICULTIES[data.difficultyId];
      this.high = this.highScores[this.difficultyId] || 0;
      this.highWave = this.highWaves[this.difficultyId] || 0;
      this.paint = PAINTS.find(p => p.id === data.paintId) || PAINTS[0];
      this.commander = data.commander || tr('指挥官');
      this.defaultName = data.defaultName == null
        ? (!data.commander || data.commander === '指挥官' || data.commander === tr('指挥官'))
        : !!data.defaultName;
      this.p1ClassId = PLAYER_CLASSES[data.p1ClassId] ? data.p1ClassId : (PLAYER_CLASSES[this.p1ClassId] ? this.p1ClassId : 'assault');
      this.p2ClassId = PLAYER_CLASSES[data.p2ClassId] ? data.p2ClassId : (PLAYER_CLASSES[this.p2ClassId] ? this.p2ClassId : 'engineer');
      this.wave = data.wave;
      this.themeChoice = data.themeChoice || 'auto';
      this.buffLoadouts = [0,1].map(i => {
        const sp=(data.players||[])[i]||{},legacy=BUFFS[sp.protocolId] ? {[sp.protocolId]:1} : {};
        return cleanBuffs((data.buffLoadouts||[])[i] || sp.buffs || legacy);
      });
      this.theme = THEMES.find(t => t.id === data.themeId) || themeForWave(this.wave);
      this.themeRemaining=clamp(Number.isFinite(data.themeRemaining)?data.themeRemaining:45,.01,45);
      this.moduleFx=[];this.visualCooldowns={};this.groundMarks=[];this.lastModule=null;this.themeNotice=0;
      this.map = data.map.map(row => row.slice());
      this.mapVersion++;
      this.flowCache = {};
      this.flowDists = null;
      this.flowDirty = true;
      this.missiles = []; this.bombs = []; this.strikes = [];
      this.towerBeams = [];
      const matchSave = this.gameMode !== 'campaign';
      const hasEnemyCore = this.map.some(row => row.includes(ENEMY_BASE));
      const stampedEnemy = !matchSave && (!hasEnemyCore || data.enemyBaseMax == null);
      if(stampedEnemy) stampEnemyBase(this.map);
      this.brickHp = (data.brickHp || []).map(row => row.slice());
      while(this.brickHp.length < ROWS) this.brickHp.push(new Array(COLS).fill(0));
      this.brickSide = (data.brickSide || []).map(row => row.slice());
      while(this.brickSide.length < ROWS) this.brickSide.push(new Array(COLS).fill(-1));
      if(stampedEnemy){
        for(const [x,y] of ENEMY_RING){ this.brickHp[y][x] = 2; this.brickSide[y][x] = -1; }
      }
      this.mask = this.map.map((row,y) => row.map((t,x) => {
        if(t !== BRICK) return 0;
        return (this.brickHp[y] && this.brickHp[y][x] > 1) ? 15 : 1;
      }));
      if(!this.modeCfg.core)this.stripMatchArena();
      this.score = data.score || 0;
      this.time = data.time || 0;
      this.scoreSubmitted = false;
      this.lives = data.lives || this.difficulty.lives;
      this.baseMax = data.baseMax || this.difficulty.baseHp;
      this.baseHp = clamp(data.baseHp == null ? this.baseMax : data.baseHp, 1, this.baseMax);
      this.weaponLevel = clamp(data.weaponLevel || 1, 1, 4);
      this.mods = Object.assign(defaultMods(), data.mods || {});
      this.upgradeLevels = data.upgradeLevels || {};
      this.comboAnnounced = data.comboAnnounced || {};
      this.comboFlags = {};
      this.refreshCombos(true);
      for(const c of COMBOS){ if(this.comboFlags[c.id]) this.comboAnnounced[c.id] = true; }
      this.coreCharges = data.coreCharges == null ? ((this.difficulty.coreCharges || 1) + (this.mode === 'coop' ? 1 : 0)) : data.coreCharges;
      this.coreDestroyLimit = data.coreDestroyLimit || (this.coreCharges + 1);
      this.coreDestroyed = data.coreDestroyed || 0;
      this.enemyBaseMax = data.enemyBaseMax || ENEMY_CORE_HP[this.difficultyId] || 18;
      this.enemyBaseHp = clamp(data.enemyBaseHp == null ? this.enemyBaseMax : data.enemyBaseHp, 0, this.enemyBaseMax);
      this.enemyCoreMaxCharges = data.enemyCoreMaxCharges == null ? this.coreCharges : data.enemyCoreMaxCharges;
      this.enemyCoreCharges = data.enemyCoreCharges == null ? this.enemyCoreMaxCharges : data.enemyCoreCharges;
      this.enemyCoreDestroyLimit = data.enemyCoreDestroyLimit || (this.enemyCoreMaxCharges + 1);
      this.enemyCoreDestroyed = data.enemyCoreDestroyed || 0;
      this.enemyCoreFx = 0;
      this.enemyCoreInvuln = 0;
      this.match = matchSave ? (data.match || {
        duration:this.modeCfg.duration, timeLeft:this.modeCfg.duration,
        playerScore:0, enemyScore:0, goals:[0,0], goalReset:0,
        spawnTimer:1, enemyTarget:MATCH_ENEMY_COUNT[this.difficultyId] || 3,
        ended:false, result:null
      }) : null;
      this.zone = data.zone || { x:FIELD.x+FIELD.w/2, y:FIELD.y+FIELD.h/2, r:ZONE_RADIUS, holdP:0, holdE:0, controller:null };
      this.ball = data.ball || (this.gameMode === 'football' ? { x:FIELD.x+FIELD.w/2, y:FIELD.y+FIELD.h/2, vx:0, vy:0, r:8, spin:0, lastTouch:null } : null);
      this.defenseTowers = (data.defenseTowers || []).map((t, i) => {
        const typeId = TOWER_TYPES[t.typeId] ? t.typeId : TOWER_TYPE_ORDER[i % TOWER_TYPE_ORDER.length];
        const cfg = TOWER_TYPES[typeId] || TOWER_TYPES.gatling;
        return {
          team:t.team === 'enemy' ? 'enemy' : 'player', x:t.x, y:t.y,
          typeId, cfg,
          hp:clamp(t.hp == null ? cfg.hp : t.hp, 0, Math.max(cfg.hp, t.maxHp || cfg.hp)),
          maxHp:Math.max(cfg.hp, t.maxHp || cfg.hp), cd:t.cd || 0,
          respawnTimer:t.respawnTimer || 0,
          overdrive:clamp(t.overdrive||0,0,10),
          color:cfg.color,
          phase:t.phase || 0
        };
      }).filter(t => Number.isFinite(t.x) && Number.isFinite(t.y));
      if(!this.defenseTowers.length) this.buildDefenseTowers();
      this.reviveCharges = data.reviveCharges || 0;
      this.revivePity = data.revivePity || 0;
      this.reviveLockWaves = data.reviveLockWaves || 0;
      this.reviveDroppedThisWave = !!data.reviveDroppedThisWave;
      this.reviveSpawnShield = 0;
      this.kills = data.kills || 0;
      this.shots = data.shots || 0;
      this.hits = data.hits || 0;
      this.powerCount = data.powerCount || 0;
      this.maxCombo = data.maxCombo || 0;
      this.recycleCounter = data.recycleCounter || 0;
      this.combo = 0; this.comboTimer = 0;
      this.players = [];
      this.enemies = [];
      this.boss = null;
      this.allies = [];
      this.allyObjFlow = null;
      const savedPlayers = data.players || [];
      for(let i=0;i<this.playerCount();i++){
        const sp = savedPlayers[i];
        const p = this.spawnPlayer(i);
        if(sp){
          p.x = sp.x; p.y = sp.y; p.dir = sp.dir == null ? 0 : sp.dir;
          p.weapon = clamp(sp.weapon || this.weaponLevel, 1, 4);
          p.shield = sp.shield || 0;
          p.droneCd = sp.droneCd == null ? 0.8 : sp.droneCd;
          if(PLAYER_CLASSES[sp.classId]) p.classId = sp.classId;
          p.classCfg = PLAYER_CLASSES[p.classId] || PLAYER_CLASSES.assault;
          const defMaxHp = this.isMatchMode() ? PLAYER_MATCH_HP : 1;
          p.maxHp = clamp(sp.maxHp || defMaxHp, 1, 6);
          p.hp = clamp(sp.hp == null ? p.maxHp : sp.hp, 0, p.maxHp);
          p.slowTime = 0;
          p.skillCd = Math.max(0, sp.skillCd || 0);
          p.ultCd = Math.max(0, sp.ultCd || 0);
          p.ultTime = Math.max(0, sp.ultTime || 0);
          p.ultActive = !!sp.ultActive && p.ultTime > 0;
          p.phaseTime = Math.max(0, sp.phaseTime || 0);
          p.invuln = Math.max(0, sp.invuln || 0);
          p.buffs = this.buffLoadouts[p.playerIndex];
          p.buffMeters = Object.fromEntries(['siphon','rage','arc'].map(id => [id,clamp(Number((sp.buffMeters||{})[id])||0,0,8)]));
          p.fortressCd = clamp(Number(sp.fortressCd ?? (sp.protocolId==='fortress'?sp.protocolCd:0)) || 0,0,16);
          p.protocolCd = clamp(Number(sp.protocolCd) || 0, 0, 14);
          p.rageTime = clamp(Number(sp.rageTime) || 0, 0, 6);
          p.repairDelay = sp.repairDelay == null ? 6 : clamp(Number(sp.repairDelay) || 0, 0, 6);
          p.repairTick = sp.repairTick == null ? 5 : clamp(Number(sp.repairTick) || 0, 0, 6);
          p.autoCd = sp.autoCd == null ? 0.8 : sp.autoCd;
          p.lastSkillCombo = sp.lastSkillCombo || '';
          p.tacCd = Math.max(0, sp.tacCd || 0);
          p.tacTime = Math.max(0, sp.tacTime || 0);
          p.tacId = TACTICAL_SKILLS[sp.tacId] ? sp.tacId : p.classCfg.tactical.id;
          p.tacActive = false;
          p.tacTime = 0;
          p.lastTacCombo = sp.lastTacCombo || '';
          p.missileCd = 0;
          p.magnetTick = 0;
          p.missileBoost = 0;
          p.transformT = 0;
          p.dashTime = 0;
          p.dashHits = new Set();
          p.spawnTimer = 0;
          p.alive = sp.alive !== false;
          if(p.alive && p.hp <= 0) p.hp = p.maxHp;
          if(!p.alive) p.respawnTimer = sp.respawnTimer || 1.5;
        }
        this.players.push(p);
      }
      if(this.isMatchMode()){
        const savedAllies = data.allies || [];
        const squadN = this.squadSize();
        for(let i=0;i<squadN;i++){
          const sa = savedAllies[i];
          const a = this.spawnAlly(i);
          if(sa){
            if(Number.isFinite(sa.x)) a.x = sa.x;
            if(Number.isFinite(sa.y)) a.y = sa.y;
            a.dir = sa.dir == null ? a.dir : sa.dir;
            if(PLAYER_CLASSES[sa.classId]){
              a.classId = sa.classId;
              a.classCfg = PLAYER_CLASSES[sa.classId];
            }
            a.maxHp = clamp(sa.maxHp || a.maxHp, 1, 8);
            a.hp = clamp(sa.hp == null ? a.maxHp : sa.hp, 0, a.maxHp);
            a.alive = sa.alive !== false && a.hp > 0;
            a.respawnTimer = Math.max(0, sa.respawnTimer || 0);
            a.spawnTimer = Math.max(0, sa.spawnTimer || 0);
            a.shield = Math.max(0, sa.shield || 0);
            a.invuln = Math.max(0, sa.invuln || 0);
            a.cd = Math.max(0, sa.cd || 0);
            a.aiTimer = 0;
            a.turretCd = Math.max(0, sa.turretCd || 0);
            a.kills = Math.max(0, sa.kills || 0);
            a.deaths = Math.max(0, sa.deaths || 0);
            a.dmgDealt = Math.max(0, sa.dmgDealt || 0);
            a.bulletCount = 0;
            if(!a.alive) a.respawnTimer = a.respawnTimer || SQUAD_RESPAWN;
          }
          this.allies.push(a);
        }
      }
      this.enemies = [];
      for(const se of (data.enemies || [])){
        if(!ENEMY_TYPES[se.type]) continue;
        const e = new Tank(this, se.x, se.y, 'enemy', se.type);
        e.dir = se.dir == null ? 2 : se.dir;
        e.hp = Math.max(1, se.hp || 1);
        e.maxHp = Math.max(e.hp, se.maxHp || e.hp);
        e.cd = se.cd || 0;
        e.aiTimer = se.aiTimer || 0;
        e.targetMode = se.targetMode || 'base';
        e.offsetX = se.offsetX || 0;
        e.offsetY = se.offsetY || 0;
        e.volley = se.volley || 0;
        e.spawnTimer = Math.max(0, se.spawnTimer || 0);
        e.skillCd = Math.max(0, se.skillCd == null ? 4 : se.skillCd);
        e.hasteTime = Math.max(0, se.hasteTime || 0);
        e.chargeTime = Math.max(0, se.chargeTime || 0);
        e.frozen = clamp(Number.isFinite(se.frozen)?se.frozen:0,0,60);
        e.skillPending=!!se.skillPending;
        e.skillWindup=clamp(se.skillWindup||0,0,.65);
        e.skillDir=Number.isInteger(se.skillDir)?clamp(se.skillDir,0,3):e.dir;
        e.shield = Math.max(0, se.shield || 0);
        e.shieldHits = Math.max(0, se.shieldHits || 0);
        e.lane = clamp(se.lane == null ? e.lane : se.lane, 0, 2);
        e.role = se.role || e.role;
        e.huntBias = se.huntBias == null ? e.huntBias : !!se.huntBias;
        e.dodgeCd = .3;
        e.dodgeTime = 0;
        e.dodgeDir = e.dir;
        e.transformT = 0;
        e.transformed = !!se.transformed;
        e.transformedOnce = se.transformedOnce == null ? e.transformed : !!se.transformedOnce;
        e.formTime = Math.max(0, se.formTime == null ? (e.transformed ? (ENEMY_FORMS[e.type] ? ENEMY_FORMS[e.type].duration : 8) : 0) : se.formTime);
        if(e.transformed){
          const form = ENEMY_FORMS[e.type];
          if(form){
            e.formName = form.name;
            e.formScale = e.boss ? 1.2 : 1.1;
            e.main = form.color;
            e.light = lighten(form.color, 0.35);
            e.dark = darken(form.color, 0.55);
          }
        }
        e.alive = true;
        this.enemies.push(e);
        if(e.boss) this.boss = e;
      }
      if(!this.boss) this.boss = null;
      this.bullets = [];
      this.particles = [];
      this.texts = [];
      this.powerups = (data.powerups || []).map(pu => ({
        x:pu.x, y:pu.y, type:pu.type, life:pu.life, phase:pu.phase || 0
      })).filter(pu => POWERUPS[pu.type] && pu.life > 0);
      this.turrets = (data.turrets || []).map(t => ({
        x:t.x, y:t.y, life:t.life, maxLife:t.maxLife || t.life, cd:t.cd || 0,
        ownerIndex:t.ownerIndex || 0, color:t.color || '#ffd166',
        frozen:!!t.frozen, phase:t.phase || 0
      })).filter(t => t.life > 0);
      this.spawnQueue = (data.spawnQueue || []).filter(t => ENEMY_TYPES[t]);
      this.spawnTimer = data.spawnTimer || 0.5;
      this.spawnIndex = data.spawnIndex || 0;
      this.waveCleared = !!data.waveCleared;
      this.waveTimer = data.waveTimer || 0;
      this.coreRebuildFx = 0;
      this.freezeTimer = 0;
      this.combo = 0; this.comboTimer = 0;
      this.victory = false;
      this.scoreSubmitted = false;
      this.overTimer = 0; this.overShown = false;
      this.pendingSubmit = false;
      this.submitDone = false;
      this.autosaveAcc = 0;
      this.rewardChoices = [];
      this.state = 'playing';
      this.matchSpawnTimer = 1;
      this.objFlow = null;
      this.towerBeams = [];
      this.banner = matchSave
        ? { main:this.modeCfg.name + '恢复', sub:this.modeCfg.desc + ' · ' + this.difficulty.name + '难度', t:0, dur:2.2, danger:false }
        : { main:'战役恢复', sub:'第 ' + this.wave + ' 波 · ' + this.theme.name + ' · ' + this.difficulty.name + '难度', t:0, dur:2.2, danger:false };
      UI.hideAll();
      if(data.phase === 'reward' && Array.isArray(data.rewardIds) && data.rewardIds.length && !matchSave){
        this.waveCleared = true;
        this.state = 'reward';
        this.rewardChoices = data.rewardIds.map(id => UPGRADE_MAP[id]).filter(Boolean);
        if(this.rewardChoices.length) UI.showReward(this.rewardChoices, this.upgradeLevels, this.wave, this.theme);
        else { this.state = 'playing'; }
      }
      Sound.setMusicActive(true);
      // Constructors used during restoration may consume randomness. Restore last.
      this.runSeed=Number.isFinite(data.runSeed)?data.runSeed>>>0:215;
      BattleRandom.state=Number.isFinite(data.randomState)?data.randomState>>>0:this.runSeed;
      this.restoreFrontline(data.frontline);
      this.saveGame(true);
      return true;
    },
});
