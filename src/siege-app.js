// © 2026 Hublot Cheung · Ironclash application / UI / input.
(function(){
  'use strict';
  const MAIN={
    'zh-CN':['装甲攻城','单人训练','同屏对战','联机房间','经典模式','工业铸造厂','荒漠前哨','寒区基地'],
    'zh-TW':['裝甲攻城','單人訓練','同屏對戰','連線房間','經典模式','工業鑄造廠','荒漠前哨','寒區基地'],
    yue:['裝甲攻城','單人訓練','同屏對戰','連線房間','經典模式','工業鑄造廠','荒漠前哨','寒區基地'],
    en:['Ironclash','Solo training','Local versus','Online room','Classic modes','The foundry','Dust basin','Frost line'],
    ja:['装甲攻城','ソロ訓練','ローカル対戦','オンラインルーム','クラシック','鋳造工場','砂漠前哨基地','寒冷地基地'],
    ko:['기갑 공성전','솔로 훈련','로컬 대전','온라인 방','클래식 모드','주조 공장','사막 전초기지','설원 기지'],
    fr:['Siège blindé','Entraînement solo','Duel local','Salon en ligne','Modes classiques','La fonderie','Bassin aride','Front polaire'],
    ru:['Бронеосада','Тренировка','Локальная дуэль','Онлайн-комната','Классика','Литейный цех','Пустыня','Ледяной фронт'],
    es:['Asedio blindado','Entrenamiento','Duelo local','Sala en línea','Modos clásicos','La fundición','Cuenca árida','Frente helado'],
    ar:['الحصار المدرع','تدريب فردي','مواجهة محلية','غرفة عبر الإنترنت','الأوضاع الكلاسيكية','المسبك','حوض الغبار','الجبهة الجليدية']
  };
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  class SiegeApp{
    constructor(){
      this.active=true;this.mode='menu';this.lang=Store.get('sf.united.lang','zh-CN');this.rule='siege';this.chassis='assault';this.support='strike';
      this.autoFire=Store.get('sf.autoFire.v1','1')!=='0';
      this.theme='foundry';this.keys=new Set();this.touch={x:0,y:0,fire:false};this.slot=0;this.clock=0;this.netClock=0;this.uiClock=0;
      this.root=document.createElement('div');this.root.id='ironclash';this.root.dataset.i18nSkip='';
      document.body.append(this.root);this.bindInput();this.menu();
      window.__IRON=this;
    }
    t(zh,en){return /^(zh|yue)/.test(this.lang)?zh:en;}
    label(i){return i===0?this.t('统一战线','United Front'):(MAIN[this.lang]||MAIN.en)[i];}
    ruleName(rule=this.rule){const r=Ironclash.RULES[rule];return this.t(r.zh,r.en);}
    ruleHint(rule=this.rule){const r=Ironclash.RULES[rule];return this.t(r.hint,r.hintEn);}
    scores(){const s=this.state;return s.rule==='siege'?s.cores.map(c=>c.hp):['deathmatch','ranked'].includes(s.rule)?s.kills:s.score;}
    show(){
      this.active=true;this.root.hidden=false;document.body.classList.add('iron-active');
    }
    cleanup(){this.footerObserver?.disconnect();this.net?.close();this.net=null;this.sim=null;this.state=null;this.previousState=null;this.waitingForHost=false;this.renderer=null;this.finished=false;this.keys.clear();this.touch={x:0,y:0,fire:false};this.paused=false;this.clock=0;this.netClock=0;this.cardKey='';this.lastFx=0;}
    menu(){
      SiegeProfile.save(this);this.cleanup();this.show();this.mode='menu';Sound.setMusicScene('menu');document.documentElement.lang=this.lang;
      this.root.innerHTML=`<header class="ic-mast"><b>STEEL FRONTIER<span>© HUBLOT CHEUNG</span></b><span>OPERATION 05 · UNITED FRONT</span>
        <select id="ic-lang" aria-label="Language">${['zh-CN','en'].map(code=>`<option value="${code}" ${code===this.lang?'selected':''}>${code==='en'?'English':'简体中文'}</option>`).join('')}</select></header>
        <main class="ic-menu"><section class="ic-hero"><div class="ic-kicker">TANK WARFARE / TOWER DEFENSE / ROGUELITE</div>
          <h1>${this.label(0)}<span>UNITED FRONT</span></h1><p class="ic-lead">${this.t('五种交锋，一条战线。筑防、突击、随机进化。','Five rules. One front. Build, clash, evolve.')}</p>
          <div class="ic-preview"><canvas id="ic-preview" aria-label="${this.t('原创像素战场预览','Original pixel battlefield preview')}"></canvas><span>FIELD STUDY / <b id="ic-theme-name">FOUNDRY</b></span></div>
          <div class="ic-loop"><span><b>01</b>${this.t('建造防线','BUILD')}</span><i>→</i><span><b>02</b>${this.t('双队交锋','CLASH')}</span><i>→</i><span><b>03</b>${this.t('随机改装','ADAPT')}</span></div>
          <p class="ic-rule">${this.t('金队在上，青队在下。工业、荒漠与寒区共用清晰的三路战场。','Amber north. Teal south. Three clear lanes across foundry, desert and frost.')}</p>
        </section><aside class="ic-brief"><div class="ic-kicker">${this.t('任务配置 / 统一战场','MISSION / ONE BATTLEFIELD')}</div>
          <label class="ic-field">${this.t('作战规则','RULE')}<select id="ic-rule">${Object.entries(Ironclash.RULES).map(([key,r])=>`<option value="${key}" ${key===this.rule?'selected':''}>${this.t(r.zh,r.en)}</option>`).join('')}</select></label>
          <p id="ic-rule-hint" class="ic-rule">${this.ruleHint()}</p>
          <div class="ic-loadout"><label class="ic-field">${this.t('座驾','CHASSIS')}<select id="ic-chassis">${Object.entries(Ironclash.CHASSIS).map(([key,c])=>`<option value="${key}" ${key===this.chassis?'selected':''}>${this.t(c.zh,c.en)} · ${c.hp} HP</option>`).join('')}</select></label>
          <label class="ic-field">${this.t('指挥支援','SUPPORT')}<select id="ic-support">${[['strike','轨道打击','Strike'],['repair','战地维护','Repair'],['emp','电磁压制','EMP']].map(([k,zh,en])=>`<option value="${k}" ${k===this.support?'selected':''}>${this.t(zh,en)}</option>`).join('')}</select></label></div>
          <button class="ic-deploy" id="ic-solo"><span>01</span><div><b>${this.label(1)}</b><small>${this.t('1 位真人 + 3 位 AI · 熟悉融合规则','1 human + 3 AI · Learn the combined rules')}</small></div><em>↗</em></button>
          <button class="ic-deploy" id="ic-local"><span>02</span><div><b>${this.label(2)}</b><small>${this.t('共用键盘 · 2 位真人敌对 + 2 位 AI','Shared keyboard · 2 rival humans + 2 AI')}</small></div><em>↗</em></button>
          <button class="ic-deploy" id="ic-online"><span>03</span><div><b>${this.label(3)}</b><small>${this.t('2–4 位真人 · 空位由 AI 补齐','2–4 humans · AI fills empty slots')}</small></div><em>↗</em></button>
          <label class="ic-field">${this.t('本局战场','BATTLEFIELD')}<select id="ic-theme">${['foundry','desert','frost'].map((x,i)=>`<option value="${x}" ${x===this.theme?'selected':''}>${this.label(i+5)}</option>`).join('')}</select></label>
          <label class="ic-field">${this.t('画面细节','DETAIL')}<select id="ic-quality"><option value="high" ${Controls.data.quality==='high'?'selected':''}>${this.t('精细','High')}</option><option value="low" ${Controls.data.quality==='low'?'selected':''}>${this.t('流畅','Low')}</option></select></label>
          <label class="ic-field">${this.t('自动攻击','AUTO ATTACK')}<select id="ic-auto-setting"><option value="on" ${this.autoFire?'selected':''}>${this.t('开启（推荐）','On (recommended)')}</option><option value="off" ${this.autoFire?'':'selected'}>${this.t('关闭 · 手动开火','Off · manual fire')}</option></select></label>
          <p class="ic-rule">${this.t('默认自动瞄准并攻击近处、无遮挡的敌方坦克。SPACE 手动开火优先；AI 反应和火力已调低。','Automatically aim and fire at nearby visible enemy tanks. SPACE overrides with manual fire. Bots now react and fire more slowly.')}</p>
          <p class="ic-rule">${this.t('全模式共用 2v2、三类塔、六轮准备/交战与十二种随机改装。工程型建造 −20%；侦察型更快。占领中继加快支援充能。','Every rule shares 2v2, three tower types, six build/combat rounds and twelve upgrades. Engineers build for 20% less; scouts move faster. Hold the relay to charge support faster.')}</p>
          <button class="ic-quiet" id="ic-continue" ${SiegeProfile.load()?'':'hidden'}>${this.t('继续离线对局','Continue offline match')} →</button>
          <button class="ic-quiet" id="ic-menu-sound">${this.t('声音开关','Toggle sound')} ♪</button>
          <details class="ic-help"><summary>${this.t('操作与规则','Controls & rules')}</summary>${this.help()}</details>
          <small class="ic-legal">V5.1.0 · POLYFORM NONCOMMERCIAL<br>${this.t('原创机械像素美术 · 统一玩法 · 本机积分','Original mechanical pixel art · Unified rules · Local rating')} ${SiegeProfile.read('sf.rank.v1',{}).rp||0} RP</small>
        </aside></main>`;
      this.root.querySelector('#ic-lang').onchange=e=>{this.lang=e.target.value;Store.set('sf.united.lang',this.lang);this.menu();};
      this.root.querySelector('#ic-rule').onchange=e=>{this.rule=e.target.value;this.root.querySelector('#ic-rule-hint').textContent=this.ruleHint();this.preview();};
      this.root.querySelector('#ic-chassis').onchange=e=>{this.chassis=e.target.value;this.preview();};
      this.root.querySelector('#ic-support').onchange=e=>this.support=e.target.value;
      this.root.querySelector('#ic-menu-sound').onclick=()=>this.mute();
      this.root.querySelector('#ic-continue').onclick=()=>this.resumeSave();
      this.root.querySelector('#ic-theme').onchange=e=>{this.theme=e.target.value;this.preview();};
      this.root.querySelector('#ic-quality').onchange=e=>{Controls.data.quality=e.target.value;Controls.save();this.preview();};
      this.root.querySelector('#ic-auto-setting').onchange=e=>this.autoPreference(e.target.value==='on');
      this.root.querySelector('#ic-solo').onclick=()=>this.start('solo');
      this.root.querySelector('#ic-local').onclick=()=>this.start('local');
      this.root.querySelector('#ic-online').onclick=()=>this.lobby();
      this.preview();
    }
    preview(){
      const sim=new Ironclash.SiegeSim({theme:this.theme,rule:this.rule,chassis:this.chassis});sim.s.phase='battle';
      for(const p of sim.s.tanks){p.x=p.id<2?480:p.team?768:192;p.y=p.team?210:370;p.inv=0;}
      for(const pad of sim.s.pads.filter(p=>p.id%2===0))sim.s.towers.push({...pad,pad:pad.id,type:pad.id%3,hp:180,maxHp:180,level:2,dir:pad.team?Math.PI/2:-Math.PI/2});
      const renderer=new SiegeRenderer(this.root.querySelector('#ic-preview'));renderer.render(sim.s,{menu:true});
      this.root.querySelector('#ic-theme-name').textContent=SiegeThemes[this.theme].title;
    }
    help(){
      return `<p>P1 / ${this.t('联机','Online')}: WASD · SPACE ${this.t('开火','fire')} · Q ${this.t('冲刺','dash')} · E ${this.t('建造/升级/维修','build / upgrade / repair')} · R ${this.t('切换塔','tower type')}</p>
        <p>${this.t('自动攻击默认开启：280 范围内，炮塔独立瞄准敌方坦克，不改变行驶方向，也不锁定建筑、核心或球。SPACE / ENTER 优先沿车身朝向手动射击。V 切换 P1 自动攻击，P2 用反斜线键；也可点击底栏按钮。','Auto attack starts enabled: within 280 units, the turret aims at visible enemy tanks independently of driving. It does not target structures, cores or the ball. SPACE / ENTER fires manually along the hull direction. V toggles P1 auto attack; P2 uses backslash, or the footer buttons.')}</p>
        <p>P2: ↑↓←→ · ENTER · / · . · ,</p><p>${this.t('C / P2 分号：60 能量呼叫支援，1.1 秒预警；打击/电磁瞄准前方，维护作用于自身周围。同屏双方使用相同座驾与支援配置。','C / P2 semicolon: call support for 60 energy, with a 1.1s warning. Strike / EMP target ahead; repair centers on your tank. Local rivals share the selected loadout.')}</p><p>${this.t('靠近己方带 + 号的建造位，按 E / . 建造。受损塔优先维修，满血塔升至最高 3 级。准备阶段不能开火。零件由队伍共享，击毁目标与轮间补给可获得。','Stand near an allied + pad to build. Damaged towers repair first; healthy towers upgrade to level 3. No firing during preparation. Team parts come from kills and round supplies.')}</p>
        <p>${this.t('每轮 45 秒战斗；双方同时受到中立机械袭击。阵亡 5 秒后重生。新局清空改装。P / ESC 暂停离线对局。','45 seconds of combat per round; neutral machines attack both teams. Respawn after 5 seconds. Upgrades reset each match. P / ESC pauses offline matches.')}</p>`;
    }
    lobby(){
      this.cleanup();this.show();this.mode='lobby';this.slots=[0];
      this.root.innerHTML=`<header class="ic-mast"><b>IRONCLASH / ${this.label(3)}</b><button id="ic-back">${this.t('返回','Back')}</button></header>
        <main class="ic-lobby"><div class="ic-kicker">LIVE MULTIPLAYER / WEBRTC</div><h1>${this.t('集结你的车组','Assemble your crew')}</h1>
        <p>${this.t('房主为青队 P1，第一位加入者为金队 P2。其余依次补入两队。','Host is teal P1; first guest is amber P2. Remaining guests fill both teams in order.')}</p>
        <p id="ic-room-rules" class="ic-rule">${this.ruleName()} · ${SiegeThemes[this.theme].title} · ${this.t('每人使用自己局前选择的座驾与支援','Each player uses their selected chassis and support')}</p>
        <div class="ic-room-actions"><button id="ic-create">${this.t('创建房间','Create room')}</button><input id="ic-code" maxlength="80" placeholder="${this.t('粘贴房间码','Paste room code')}" aria-label="Room code"><button id="ic-join">${this.t('加入','Join')}</button></div>
        <div class="ic-room-code" id="ic-room-code"></div><p id="ic-net-status" role="status">${this.t('等待创建或加入房间','Create or join a room to begin')}</p>
        <div id="ic-slots" class="ic-slots"></div><button id="ic-launch" hidden>${this.t('开始对抗','Start match')}</button>
        <details class="ic-help"><summary>${this.t('网络设置与连接说明','Network settings & connectivity')}</summary>
          <p>${this.t('默认使用公共 PeerJS 信令，数据经 WebRTC 传输。受限网络可能需要 TURN；房主离开则本局结束，不支持中途加入。以下可填写自建 PeerJS / TURN 的选项 JSON，凭据仅用于本次房间，不存储。','Uses public PeerJS signaling and WebRTC data channels. Restricted networks may need TURN. The match ends if the host leaves; no mid-match joins. Optional custom PeerJS / TURN options JSON below; credentials stay in this room session only.')}</p>
          <textarea id="ic-net-options" rows="5" aria-label="PeerJS options JSON" placeholder='{"host":"your-server","port":443,"secure":true,"config":{"iceServers":[{"urls":"turn:your-server","username":"user","credential":"secret"}]}}'></textarea>
        </details><p class="ic-rule">${this.t('联机不能暂停。切换标签页时，房主应保持游戏窗口可见；离开页面前可用“离开”按钮结束连接。','Online matches cannot pause. The host should keep the game visible. Use Leave to close the connection before leaving the page.')}</p></main>`;
      this.root.querySelector('#ic-back').onclick=()=>this.menu();
      this.root.querySelector('#ic-create').onclick=()=>this.connect(true);
      this.root.querySelector('#ic-join').onclick=()=>this.connect(false);
      this.root.querySelector('#ic-launch').onclick=()=>{if(this.net?.host&&this.net.slots().length>=2)this.start('online',this.net.slots());};
      this.drawSlots();
    }
    async connect(host){
      Sound.init();
      const code=this.root.querySelector('#ic-code').value.trim();
      if(!host&&!/^[a-zA-Z0-9_-]{1,80}$/.test(code)){this.status(this.t('请填写有效房间码','Enter a valid room code'));return;}
      let options;
      try{options=JSON.parse(this.root.querySelector('#ic-net-options').value||'{}');if(!options||Array.isArray(options)||typeof options!=='object')throw Error();}
      catch{this.status(this.t('网络设置需要有效的 JSON 对象','Network settings must be a valid JSON object'));return;}
      this.net?.close();this.net=new SiegeNet((type,data)=>this.netEvent(type,data));
      this.net.config={rule:this.rule,theme:this.theme};this.net.loadout={chassis:this.chassis,support:this.support,autoFire:this.autoFire};
      this.root.querySelectorAll('#ic-create,#ic-join').forEach(b=>b.disabled=true);
      this.status(this.t('正在连接信令服务…','Connecting to signaling…'));
      try{if(host)await this.net.create(options);else await this.net.join(code,options);}
      catch(err){this.status(this.t('连接失败：','Connection failed: ')+err.message);this.root.querySelectorAll('#ic-create,#ic-join').forEach(b=>b.disabled=false);}
    }
    netEvent(type,data){
      if(type==='room'&&this.mode==='lobby'){
        this.slots=data.slots;this.slot=this.net.slot;
        const el=this.root.querySelector('#ic-room-code');el.textContent=data.code;
        if(data.config){this.rule=data.config.rule;this.theme=data.config.theme;this.root.querySelector('#ic-room-rules').textContent=this.ruleName()+' · '+SiegeThemes[this.theme].title+' · '+this.ruleHint();}
        this.status(this.t('房间已连接 · 将上方房间码发给朋友','Room connected · Share the code above with friends'));this.drawSlots();
      }else if(type==='state'){
        this.previousState=this.state;this.lastPacket=performance.now();this.slot=data.slot;this.state=data.state;this.matchId=data.state.matchId;
        if(this.waitingForHost){this.paused=false;this.waitingForHost=false;this.toast(this.t('连接已恢复','Connection restored'));}
        if(this.mode!=='online'){this.mode='online';this.paused=false;this.battleUI();}
      }else if(type==='input'&&this.sim)this.sim.setInput(data.slot,data.input);
      else if(type==='action'&&this.sim){const result=this.sim.action(data.slot,data.kind,data.value);if(!result.ok)this.net.result(data.slot,result);}
      else if(type==='result'&&!data.ok)this.actionMessage(data);
      else if(type==='left'){
        if(this.sim){const p=this.sim.s.tanks[data.slot];p.human=false;this.sim.setInput(data.slot,{});this.toast(this.t(`P${data.slot+1} 已断线，AI 接管`,`P${data.slot+1} disconnected; AI took over`));}
      }else if(type==='hostLeft'){this.paused=true;this.toast(this.t('房主已离开，本局结束。请返回重新组房。','Host left. Match ended. Leave to create a new room.'),true);}
      else if(type==='signalLost')this.toast(this.t('信令已断开；已建立的对局可继续','Signaling disconnected; established match may continue'));
      else if(type==='error'){
        this.status(this.t('连接错误：','Connection error: ')+data.message);
        this.root.querySelectorAll('#ic-create,#ic-join').forEach(b=>b.disabled=false);
      }
    }
    status(text){const el=this.root.querySelector('#ic-net-status');if(el)el.textContent=text;else this.toast(text);}
    drawSlots(){
      const el=this.root.querySelector('#ic-slots');if(!el)return;
      el.innerHTML=[0,1,2,3].map(i=>`<div class="ic-slot team-${i%2}"><b>P${i+1} / ${i%2?'AMBER':'TEAL'}</b><span>${this.slots.includes(i)?this.t('真人已就位','Human ready'):'AI'}</span></div>`).join('');
      const launch=this.root.querySelector('#ic-launch');launch.hidden=!this.net?.host;launch.disabled=this.slots.length<2;
    }
    start(mode,humans){
      if(mode!=='online')this.cleanup();this.show();this.mode=mode;this.slot=0;this.paused=false;
      this.matchId=crypto.randomUUID();this.saveClock=0;
      this.sim=new Ironclash.SiegeSim({seed:crypto.getRandomValues(new Uint32Array(1))[0],theme:this.theme,rule:this.rule,chassis:this.chassis,support:this.support,autoFire:this.autoFire,
        loadouts:this.net?.loadouts()||{},humans:humans||(mode==='local'?[0,1]:[0])});
      this.state=this.sim.s;this.state.matchId=this.matchId;this.battleUI();Sound.init();SiegeProfile.save(this);
      if(this.net?.host)this.net.snapshot(this.state);
    }
    resumeSave(){
      const data=SiegeProfile.load();if(!data)return;
      this.cleanup();this.show();this.mode=data.mode;this.slot=0;this.matchId=data.matchId;this.saveClock=0;
      this.sim=Ironclash.SiegeSim.restore(data.sim);this.state=this.sim.s;this.rule=this.state.rule;this.theme=this.state.theme;
      this.chassis=this.state.tanks[0].chassis;this.support=this.state.tanks[0].support;this.autoPreference(this.state.tanks[0].autoFire);this.battleUI();Sound.init();
    }
    battleUI(){
      Sound.setMusicScene('battle');
      this.keys.clear();this.cardKey='';this.uiClock=1;this.root.innerHTML=`<header class="ic-hud">
        <div class="ic-core team-0"><span>TEAL ↓ / ${Ironclash.RULES[this.state.rule].unit}</span><b id="ic-hp0"></b><meter id="ic-meter0" max="${Ironclash.RULES[this.state.rule].target}"></meter></div>
        <div class="ic-phase"><b id="ic-phase"></b><span id="ic-clock"></span></div>
        <div class="ic-core team-1"><span>AMBER ↑ / ${Ironclash.RULES[this.state.rule].unit}</span><b id="ic-hp1"></b><meter id="ic-meter1" max="${Ironclash.RULES[this.state.rule].target}"></meter></div>
        <button id="ic-pause">${this.t('暂停','Pause')}</button><button id="ic-exit">${this.t('离开','Leave')}</button><button id="ic-sound" aria-label="${this.t('切换静音','Toggle sound')}">${Sound.muted?'♪ ×':'♪'}</button><button id="ic-full" aria-label="${this.t('全屏','Fullscreen')}">⛶</button></header>
        <div class="ic-field-wrap"><canvas id="ic-field" aria-label="${this.t('装甲攻城战场','Ironclash battlefield')}"></canvas></div>
        <footer class="ic-footer"><div id="ic-player-status"></div><div class="ic-actions"><button data-action="autofire" id="ic-auto" aria-pressed="true"></button>${this.mode==='local'?'<button data-action="autofire" data-player="1" id="ic-auto-p2" aria-pressed="true"></button>':''}<button data-action="cycle" id="ic-tower"></button><button data-action="build">${this.t('建造 / 升级','Build / upgrade')} <kbd>E</kbd></button><button data-action="dash">${this.t('冲刺','Dash')} <kbd>Q</kbd></button><button data-action="support">${this.t('指挥支援','Support')} <kbd>C · 60</kbd></button></div>
        <div class="ic-objective">${this.ruleName(this.state.rule)} · ${this.ruleHint(this.state.rule)}</div>
        <small>${this.t('移动 WASD · 手动开火 SPACE · 自动攻击 V · 塔类型 R','Move WASD · Manual SPACE · Auto attack V · Tower R')}<span id="ic-p2-hint"></span></small></footer>
        <div id="ic-touch"><div class="ic-dpad"><button data-hold="up">▲</button><button data-hold="left">◀</button><button data-hold="down">▼</button><button data-hold="right">▶</button></div><button class="ic-fire" data-hold="fire">${this.t('开火','FIRE')}</button></div>
        <div id="ic-cards" class="ic-cards" hidden></div><div id="ic-over" class="ic-overlay" hidden></div><div id="ic-toast" role="status"></div>`;
      this.renderer=new SiegeRenderer(this.root.querySelector('#ic-field'));
      this.footerObserver?.disconnect();
      this.footerObserver=new ResizeObserver(()=>this.root.style.setProperty('--ic-footer-height',this.root.querySelector('.ic-footer').offsetHeight+'px'));
      this.footerObserver.observe(this.root.querySelector('.ic-footer'));
      this.root.querySelector('#ic-exit').onclick=()=>this.menu();
      this.root.querySelector('#ic-pause').onclick=()=>this.pause();
      this.root.querySelector('#ic-sound').onclick=()=>this.mute();
      this.root.querySelector('#ic-full').onclick=()=>this.fullscreen();
      this.root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>this.doAction(b.dataset.player===undefined?this.slot:Number(b.dataset.player),b.dataset.action));
      if(this.mode==='local')this.root.querySelector('#ic-p2-hint').textContent=this.t(' · P2 方向键 / ENTER / . 建造 / , 切塔',' · P2 Arrows / ENTER / . build / , tower');
      this.root.querySelectorAll('[data-hold]').forEach(b=>{
        const update=(down,e)=>{
          e.preventDefault();if(down)b.setPointerCapture(e.pointerId);
          const k=b.dataset.hold;if(k==='fire')this.touch.fire=down;else{const axis=['up','down'].includes(k)?'y':'x';this.touch[axis]=down?(['left','up'].includes(k)?-1:1):0;}
          b.classList.toggle('held',down);
        };
        b.onpointerdown=e=>update(true,e);b.onpointerup=e=>update(false,e);b.onpointercancel=e=>update(false,e);
      });
    }
    pause(){
      if(this.state?.phase==='over')return;
      if(this.mode==='online'){this.toast(this.t('联机对局不能暂停','Online matches cannot pause'));return;}
      this.paused=!this.paused;SiegeProfile.save(this);const overlay=this.root.querySelector('#ic-over');
      Sound.setMusicScene(this.paused?'none':'battle');
      overlay.hidden=!this.paused;overlay.innerHTML=this.paused?`<div><h2>${this.t('对局已暂停','Match paused')}</h2><button id="ic-resume">${this.t('继续','Resume')}</button><button id="ic-save-exit">${this.t('保存并退出','Save & leave')}</button><p>${this.t('ESC / P 继续','ESC / P to resume')}</p></div>`:'';
      if(this.paused){this.keys.clear();this.root.querySelector('#ic-resume').onclick=()=>this.pause();this.root.querySelector('#ic-save-exit').onclick=()=>this.menu();}
    }
    mute(){Sound.init();Sound.toggleMute();const b=this.root.querySelector('#ic-sound');if(b)b.textContent=Sound.muted?'♪ ×':'♪';}
    fullscreen(){const promise=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();promise?.catch(()=>this.toast(this.t('此浏览器不支持全屏，请横屏游玩','Fullscreen unavailable; rotate your device')));}
    toast(text,sticky=false){
      const el=this.root.querySelector('#ic-toast');if(el){el.textContent=text;el.classList.add('visible');this.toastUntil=sticky?Infinity:performance.now()+4000;}
    }
    actionMessage(result){
      const msgs={pad:['靠近己方 + 建造位','Move near an allied + pad'],parts:['队伍零件不足','Not enough team parts'],max:['此塔已满级且耐久充足','Tower is fully upgraded and healthy'],cooldown:['技能尚未冷却或正在重生','Cooling down or respawning'],choice:['改装选择已失效','Upgrade choice expired']};
      msgs.energy=['需要 60 队伍能量，占领中继加快充能','Requires 60 team energy. Hold the relay to charge faster'];msgs.phase=['交战阶段才能呼叫支援','Support is available during combat'];
      const msg=msgs[result.reason];if(msg)this.toast(this.t(...msg));
    }
    autoPreference(value){this.autoFire=value!==false;Store.set('sf.autoFire.v1',this.autoFire?'1':'0');}
    doAction(slot,kind,value){
      if(this.paused||!this.state||this.state.phase==='over')return;
      Sound.init();
      if(this.mode==='online'&&!this.net.host)this.net.action(kind,value);
      else{const result=this.sim.action(slot,kind,value);if(!result.ok)this.actionMessage(result);
        else if(kind==='autofire'&&slot===this.slot)this.autoPreference(result.autoFire);}
    }
    bindInput(){
      window.addEventListener('keydown',e=>{
        if(!this.active)return;
        e.stopImmediatePropagation();
        if(['INPUT','TEXTAREA','SELECT','SUMMARY'].includes(e.target.tagName))return;
        if(['menu','lobby'].includes(this.mode))return;
        if(e.code==='KeyM'&&!e.repeat){this.mute();return;}
        if(e.code==='KeyF'&&!e.repeat){this.fullscreen();return;}
        if(['Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash','Period','Comma'].includes(e.code))e.preventDefault();
        this.keys.add(e.code);if(e.repeat)return;
        if(e.code==='Escape'||e.code==='KeyP'){this.pause();return;}
        const action={KeyV:'autofire',Backslash:'autofire',KeyQ:'dash',KeyE:'build',KeyR:'cycle',KeyC:'support',Semicolon:'support',Slash:'dash',Period:'build',Comma:'cycle'}[e.code];
        if(action){const p2=['Slash','Period','Comma','Semicolon','Backslash'].includes(e.code);if(!p2||this.mode==='local')this.doAction(p2?1:this.slot,action);}
        const n={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2,Digit7:0,Digit8:1,Digit9:2}[e.code];
        if(n!==undefined){const p2=['Digit7','Digit8','Digit9'].includes(e.code);if(!p2||this.mode==='local')this.doAction(p2?1:this.slot,'choose',n);}
      },true);
      window.addEventListener('keyup',e=>{if(this.active){e.stopImmediatePropagation();this.keys.delete(e.code);}},true);
      const clear=()=>{this.keys.clear();this.touch={x:0,y:0,fire:false};if(this.active&&this.mode!=='online'&&!['menu','lobby'].includes(this.mode)&&!this.paused&&this.state?.phase!=='over')this.pause();};
      window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
    }
    input(p2=false){
      const k=this.keys;return {x:(k.has(p2?'ArrowRight':'KeyD')?1:0)-(k.has(p2?'ArrowLeft':'KeyA')?1:0)+(p2?0:this.touch.x),
        y:(k.has(p2?'ArrowDown':'KeyS')?1:0)-(k.has(p2?'ArrowUp':'KeyW')?1:0)+(p2?0:this.touch.y),
        fire:k.has(p2?'Enter':'Space')||(!p2&&this.touch.fire)};
    }
    frame(dt){
      Sound.musicTick();
      if(['menu','lobby'].includes(this.mode))return;
      this.netClock+=dt;this.uiClock+=dt;
      this.saveClock=(this.saveClock||0)+dt;if(this.saveClock>=10){SiegeProfile.save(this);this.saveClock=0;}
      if(!this.paused){
        if(this.mode==='online'&&!this.net.host){
          if(this.netClock>=.04){this.net.input(this.input());this.netClock=0;}
          if(performance.now()-this.lastPacket>10000){this.paused=true;this.waitingForHost=true;this.toast(this.t('房主超过 10 秒未响应，等待恢复或离开重连','Host unresponsive for 10 seconds. Waiting for recovery; you can leave and reconnect.'),true);}
        }else{
          this.sim.setInput(0,this.input());if(this.mode==='local')this.sim.setInput(1,this.input(true));
          this.net?.clearStale(this.sim);this.sim.tick(dt);this.state=this.sim.s;
          if(this.net&&this.netClock>=1/15){this.net.snapshot(this.state);this.netClock=0;}
        }
      }
      if(this.uiClock>=.1){this.updateHUD();this.uiClock=0;}
    }
    updateHUD(){
      const s=this.state;if(!s)return;
      const score=this.scores();
      for(let t=0;t<2;t++){this.root.querySelector('#ic-hp'+t).textContent=s.rule==='zone'?score[t].toFixed(1):Math.ceil(score[t]);this.root.querySelector('#ic-meter'+t).value=score[t];}
      this.root.querySelector('#ic-phase').textContent=`${this.t('第','ROUND ')} ${s.round} / 6 · ${s.phase==='build'?this.t('建造 / 改装','BUILD / DRAFT'):s.phase==='over'?this.t('结束','FINISHED'):this.t('交战','COMBAT')}`;
      this.root.querySelector('#ic-clock').textContent=Math.max(0,Math.ceil(s.remaining))+'s';
      const ids=this.mode==='local'?[0,1]:[this.slot];
      this.root.querySelector('#ic-player-status').innerHTML=ids.map(id=>{const p=s.tanks[id];return `<span class="team-${p.team}"><b>P${id+1}</b> ${p.hp>0?'HP '+Math.ceil(p.hp)+'/'+p.maxHp:this.t('重生 ','Respawn ')+Math.ceil(p.dead)+'s'} · <b>⚙ ${Math.floor(s.parts[p.team])}</b> · Q ${Math.ceil(p.dashCd)}s · ${this.t('能量','ENERGY')} ${Math.floor(s.energy[p.team])}</span>`;}).join('');
      const p=s.tanks[this.slot],def=Ironclash.TOWERS[p.buildType];
      if(p.autoFire!==this.autoFire)this.autoPreference(p.autoFire);
      for(const [selector,id,key] of [['#ic-auto',this.slot,'V'],['#ic-auto-p2',1,'\\']]){
        const button=this.root.querySelector(selector);if(!button)continue;
        const enabled=s.tanks[id].autoFire;
        button.textContent=(selector.endsWith('p2')?'P2 ':'')+this.t('自动攻击','Auto attack')+' '+this.t(enabled?'开':'关',enabled?'ON':'OFF')+' ['+key+']';
        button.setAttribute('aria-pressed',String(enabled));
      }
      this.root.querySelector('#ic-tower').textContent=this.t(def.zh,def.en)+' · '+Math.ceil(def.cost*Math.pow(.8,p.mods.discount||0)*Ironclash.CHASSIS[p.chassis].cost)+' ⚙ [R]';
      const key=s.round+':'+ids.map(i=>s.tanks[i].chosen).join(':')+':'+s.phase;
      if(key!==this.cardKey){
        this.cardKey=key;const cards=this.root.querySelector('#ic-cards'),players=ids.map(i=>s.tanks[i]).filter(p=>!p.chosen&&s.phase==='build');
        cards.hidden=!players.length;cards.innerHTML=players.map(p=>`<section><h3>P${p.id+1} · ${this.t('选择本轮改装','Choose your upgrade')}</h3><div>${p.choices.map((id,j)=>{const c=Ironclash.CARDS.find(c=>c[0]===id);return `<button data-player="${p.id}" data-choice="${j}"><small>${c[5].toUpperCase()} / ${p.id===1&&this.mode==='local'?j+7:j+1}</small><b>${this.t(c[1],c[2])}</b><span>${this.t(c[3],c[4])}</span></button>`;}).join('')}</div></section>`).join('');
        cards.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>this.doAction(Number(b.dataset.player),'choose',Number(b.dataset.choice)));
      }
      if(s.phase==='over'&&!this.finished){
        Sound.setMusicScene('none');
        this.finished=true;const overlay=this.root.querySelector('#ic-over');overlay.hidden=false;
        if(this.mode!=='online')Store.remove(SiegeProfile.saveKey);
        const delta=s.rule==='ranked'?SiegeProfile.settle(this.matchId,s.winner,s.tanks[this.slot].team):null;
        overlay.innerHTML=`<div><div class="ic-kicker">AFTER ACTION / ${s.round} ROUNDS</div><h2>${s.winner<0?this.t('平局','DRAW'):(s.winner?'AMBER':'TEAL')+' '+this.t('获胜','VICTORY')}</h2><p>${this.ruleName(s.rule)} · ${score.map(v=>Math.round(v*10)/10).join(' : ')} ${Ironclash.RULES[s.rule].unit}</p><p>${this.t('坦克击毁','Tank eliminations')} ${s.kills[0]} : ${s.kills[1]}</p>${delta===null?'':`<p>${this.t('本机积分（同屏计 P1）','Local rating (P1 for shared screen)')} ${delta>0?'+':''}${delta} RP</p>`}<button id="ic-again">${this.t('返回部署','Back to deployment')}</button></div>`;
        this.root.querySelector('#ic-again').onclick=()=>{this.finished=false;this.menu();};
      }
      if(performance.now()>this.toastUntil)this.root.querySelector('#ic-toast')?.classList.remove('visible');
      const latest=s.effects.filter(e=>e.id>this.lastFx);
      if(latest.some(e=>e.type==='boom'))Sound.explode(false);else if(latest.some(e=>e.type==='hit'))Sound.armorImpact(false);
      this.lastFx=Math.max(this.lastFx,...latest.map(e=>e.id));
    }
    render(){
      if(!this.renderer||!this.state||['menu','lobby'].includes(this.mode))return;
      let view=this.state;
      if(this.mode==='online'&&!this.net.host&&this.previousState?.round===view.round){
        const alpha=Math.min(1,(performance.now()-this.lastPacket)/(1000/15));view={...view};
        for(const list of ['tanks','raiders','bullets']){
          const previous=new Map(this.previousState[list].map(o=>[o.id,o]));
          view[list]=view[list].map(o=>{const p=previous.get(o.id);return p&&Math.hypot(o.x-p.x,o.y-p.y)<100?{...o,x:p.x+(o.x-p.x)*alpha,y:p.y+(o.y-p.y)*alpha}:o;});
        }
      }
      this.renderer.render(view,{focus:this.slot});
    }
  }
  window.SiegeApp=SiegeApp;
})();
