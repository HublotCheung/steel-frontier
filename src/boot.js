// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const canvas = document.getElementById('game');
  const game = new Game(canvas);
  game.isTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
  game.dpr = 1;

  function resizeCanvas(){
    const viewport=window.visualViewport;
    const width=viewport?.width || window.innerWidth,height=viewport?.height || window.innerHeight;
    const root=document.documentElement,body=document.body;
    root.style.setProperty('--viewport-width',width+'px');
    root.style.setProperty('--viewport-height',height+'px');
    const css=getComputedStyle(body);
    const availableWidth=Math.max(1,width-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight));
    const availableHeight=Math.max(1,height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom));
    const scale=Math.min(availableWidth/VIEW_W,availableHeight/VIEW_H);
    root.style.setProperty('--battle-width',(VIEW_W*scale)+'px');
    root.style.setProperty('--battle-height',(VIEW_H*scale)+'px');
    const dpr = Math.min(Controls.data.quality==='low'?1:2,Math.max(.5,scale*(window.devicePixelRatio || 1)));
    game.dpr = dpr;
    canvas.width = Math.round(VIEW_W * dpr);
    canvas.height = Math.round(VIEW_H * dpr);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange',()=>requestAnimationFrame(resizeCanvas));
  if(window.visualViewport) window.visualViewport.addEventListener('resize',resizeCanvas);
  if(window.ResizeObserver) new ResizeObserver(resizeCanvas).observe(document.body);
  if(window.matchMedia){
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = () => {
      game.isTouch = mq.matches || navigator.maxTouchPoints > 0;
    };
    if(mq.addEventListener) mq.addEventListener('change', onChange);
    else if(mq.addListener) mq.addListener(onChange);
  }

  UI.init(game);
  UI.showMenu();
  Input.init(canvas, game);
  const siege = new SiegeApp(game);
  const bootEl = document.getElementById('bootScreen');
  if(bootEl) setTimeout(() => bootEl.classList.add('is-done'), 520);

  document.addEventListener('visibilitychange', () => {
    if(document.hidden && game.state === 'playing') game.pause();
    else if(document.hidden && game.state === 'reward') game.saveGame(true);
  });
  window.addEventListener('beforeunload', () => {
    if(game.state === 'playing' || game.state === 'paused' || game.state === 'reward') game.saveGame(true);
  });

  window.__STEEL = game;
  window.__SF_UI = UI;
  window.__SF_DATA = { PLAYER_CLASSES, SKILL_COMBOS, TACTICAL_SKILLS, TACTICAL_COMBOS, ENEMY_FORMS, ENEMY_TYPES, COMBOS, UPGRADES, AI_TUNING, DIFFICULTIES, FIELD, BASE_CENTER, ENEMY_BASE_CENTER, TILE, ROWS, COLS,
    SECTORS, RELAY_CELLS, COMMAND_SUPPORTS, COMMAND_COST, PLAYER_SPAWNS, SPAWN_POINTS,
    Controls, TOWER_TYPES, PLAYER_MATCH_HP, Input, Sound, THEMES, BUFFS, POWERUPS, MODULE_VISUALS, drawModule, drawPowerup, BASE_RING, ENEMY_RING, BASE_TILES, ENEMY_BASE_TILES, buffLevel, generateMap, themeForWave, BattleRandom, FixedStepClock, BulletGrid, segDist,
    GAME_MODES, GAME_MODE_ORDER, MATCH_ENEMY_COUNT, DEFENSE_TOWER_COUNT, DEFENSE_TOWER_HP, DEFENSE_TOWER_RANGE, DEFENSE_TOWER_CD, DEFENSE_TOWER_RESPAWN, ZONE_RADIUS,
    RANK_TIERS, RANK_KEY, RANK_WIN, RANK_LOSS, rankInfo, RankStore };

  let last = performance.now();
  const simulationClock = new FixedStepClock();
  document.addEventListener('visibilitychange',()=>{
    simulationClock.reset(); last=performance.now();
  });
  function loop(now){
    requestAnimationFrame(loop);
    let dt = (now - last) / 1000;
    last = now;
    if(!isFinite(dt) || dt < 0) dt = 0;
    simulationClock.advance(dt,step=>siege.active?siege.frame(step):game.frame(step));
    if(siege.active) siege.render(); else game.render();
  }
  requestAnimationFrame(loop);
