// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const SAVE_KEY = 'sf.save.v2';
  const RankStore = {
    data:{ rp:0, wins:0, losses:0, bestRp:0, season:1 },
    load(){
      try{
        const raw = JSON.parse(Store.get(RANK_KEY, 'null'));
        if(raw && typeof raw === 'object'){
          this.data = {
            rp:Math.max(0, Math.round(+raw.rp || 0)),
            wins:Math.max(0, Math.round(+raw.wins || 0)),
            losses:Math.max(0, Math.round(+raw.losses || 0)),
            bestRp:Math.max(0, Math.round(+raw.bestRp || +raw.rp || 0)),
            season:Math.max(1, Math.round(+raw.season || 1))
          };
        }
      }catch(e){}
      return this.data;
    },
    save(){
      Store.set(RANK_KEY, JSON.stringify(this.data));
    },
    apply(result){
      const before = { rp:this.data.rp, info:rankInfo(this.data.rp, this.data.wins, this.data.losses) };
      let delta = 0;
      if(result === 'win'){ delta = RANK_WIN; this.data.wins++; }
      else if(result === 'lose'){ delta = RANK_LOSS; this.data.losses++; }
      this.data.rp = Math.max(0, this.data.rp + delta);
      this.data.bestRp = Math.max(this.data.bestRp, this.data.rp);
      this.save();
      return {
        delta,
        before:before.info,
        after:rankInfo(this.data.rp, this.data.wins, this.data.losses)
      };
    },
    info(){
      return rankInfo(this.data.rp, this.data.wins, this.data.losses);
    }
  };
  RankStore.load();

  /* ---------- 操作与画面设置 ---------- */
  const CONTROLS_KEY = 'sf.controls.v1';
  const CONTROLS_DEFAULTS = {
    scheme:'auto',
    size:100,
    layout:'right',
    display:'auto',
    quality:'high',
    custom:null,
    windowSize:'standard'
  };
  const CONTROL_POS = {
    move:  { x:0.084, y:0.870 },
    fire:  { x:0.636, y:0.830 },
    skill: { x:0.636, y:0.740 },
    ult:   { x:0.636, y:0.635 },
    tac:   { x:0.636, y:0.530 }
  };
  const CONTROL_BASE_RADIUS = { move:34, fire:34, skill:25, ult:25, tac:25 };
  const Controls = {
    data: Object.assign({}, CONTROLS_DEFAULTS),
    load(){
      try{
        const raw = JSON.parse(Store.get(CONTROLS_KEY, 'null'));
        if(raw && typeof raw === 'object') this.data = Object.assign({}, CONTROLS_DEFAULTS, raw);
      }catch(e){}
      if(!['auto','joystick','dpad'].includes(this.data.scheme)) this.data.scheme = 'auto';
      if(!['right','left','custom'].includes(this.data.layout)) this.data.layout = 'right';
      if(!['auto','compact','comfort','full'].includes(this.data.display)) this.data.display = 'auto';
      if(!['high','low'].includes(this.data.quality)) this.data.quality='high';
      this.data.size = clamp(Math.round(+this.data.size || 100), 70, 130);
      if(this.data.custom && typeof this.data.custom !== 'object') this.data.custom = null;
      return this.data;
    },
    save(){
      Store.set(CONTROLS_KEY, JSON.stringify(this.data));
      this.applyDisplay();
    },
    reset(){
      this.data = Object.assign({}, CONTROLS_DEFAULTS);
      this.save();
    },
    scheme(){ return this.data.scheme === 'dpad' ? 'dpad' : 'joystick'; },
    size(id, custom){
      const c = custom !== undefined ? custom : this.data.custom;
      const value = c && c[id] && c[id].size;
      return clamp(Number.isFinite(value) ? value : this.data.size, 70, 130);
    },
    scale(id = 'move', custom){ return this.size(id, custom) / 100; },
    pos(id, custom){
      const c = custom !== undefined ? custom : this.data.custom;
      if(c && c[id] && Number.isFinite(c[id].x) && Number.isFinite(c[id].y)){
        return { x:c[id].x * VIEW_W, y:c[id].y * VIEW_H };
      }
      let p = CONTROL_POS[id] || CONTROL_POS.move;
      if(this.data.layout === 'left') p = { x:1 - p.x, y:p.y };
      return { x:p.x * VIEW_W, y:p.y * VIEW_H };
    },
    radius(id, custom){ return (CONTROL_BASE_RADIUS[id] || 25) * this.scale(id, custom); },
    hit(id, x, y, custom){
      const p = this.pos(id, custom);
      return Math.hypot(x - p.x, y - p.y) <= this.radius(id, custom) * 1.22;
    },
    hitAny(x, y, custom){
      for(const id of ['tac','ult','skill','fire']){
        if(this.hit(id, x, y, custom)) return id;
      }
      if(this.scheme() === 'dpad'){
        const p = this.pos('move', custom);
        if(Math.hypot(x - p.x, y - p.y) <= this.radius('move', custom) * 1.9) return 'move';
      }else if(this.hit('move', x, y, custom)){
        return 'move';
      }
      return null;
    },
    displayZoom(){
      if(this.data.display === 'compact') return .82;
      if(this.data.display === 'comfort') return .92;
      return 1;
    },
    applyDisplay(){
      document.documentElement.style.setProperty('--stage-zoom', String(this.displayZoom()));
      document.documentElement.dataset.displaySize = this.data.display;
    }
  };
  Controls.load();
  Controls.applyDisplay();

  /* ============================================================
     0.5 多语言运行时 / i18n runtime
     中文源文本作为 key；Canvas 与 DOM 统一走 tr()，禁止硬编码漏翻。
  ============================================================ */
