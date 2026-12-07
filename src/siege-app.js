// © 2026 Hublot Cheung · Ironclash application / UI / input.
(function(){
  'use strict';
  const {W,H}=Ironclash;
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
  const languages={'zh-CN':'简体中文','zh-TW':'繁體中文',yue:'粵語',en:'English',ja:'日本語',ko:'한국어',fr:'Français',ru:'Русский',es:'Español',ar:'العربية'};
  class SiegeApp{
    constructor(){
      this.active=true;this.mode='menu';this.lang=Store.get('sf.united.lang',Store.get('sf.lang.v1','zh-CN'));if(!languages[this.lang])this.lang='zh-CN';this.rule='siege';this.chassis='assault';this.support='strike';this.crew=0;
      this.autoFire=Store.get('sf.autoFire.v1','1')!=='0';
      this.deployMode='solo';this.chassis2='scout';this.support2='repair';
      this.theme='random';this.keys=new Set();this.touch={x:0,y:0,fire:false};this.slot=0;this.clock=0;this.netClock=0;this.uiClock=0;
      this.root=document.createElement('div');this.root.id='ironclash';this.root.dataset.i18nSkip='';
      document.body.append(this.root);this.controls=new SiegeControls(this);this.bindInput();this.menu();
      window.__IRON=this;
    }
    t(zh,en){return this.lang==='zh-CN'?zh:this.lang==='en'?en:window.SiegeLocales[this.lang]?.[zh]||en;}
    label(i){return i===0?this.t('统一战线','United Front'):(MAIN[this.lang]||MAIN.en)[i];}
    ruleName(rule=this.rule){const r=Ironclash.RULES[rule];return this.t(r.zh,r.en);}
    ruleHint(rule=this.rule){const r=Ironclash.RULES[rule];return this.t(r.hint,r.hintEn);}
    scores(){return Ironclash.scores(this.state);}
    themeTitle(theme=this.theme){const v=SiegeThemes[theme];return v?this.t(v.zh,v.en):this.t('随机战场','Random battlefield');}
    choices(group,items){
      return `<div class="ic-picks ic-${group}" role="group" aria-label="${group}">${items.map(([key,title,sub,icon])=>`<button data-pick="${group}" data-value="${key}" aria-pressed="${this[group]===key}"><i aria-hidden="true">${icon}</i><b>${title}</b><small>${sub}</small></button>`).join('')}</div>`;
    }
    show(){
      this.active=true;this.root.hidden=false;document.body.classList.add('iron-active');
    }
    cleanup(){this.footerObserver?.disconnect();this.net?.close();this.net=null;this.sim=null;this.state=null;this.previousState=null;this.waitingForHost=false;this.renderer=null;this.finished=false;this.placing=false;this.buildCursor=null;this.keys.clear();this.touch={x:0,y:0,fire:false};this.paused=false;this.clock=0;this.netClock=0;this.cardKey='';this.lastFx=0;}
    menu(){
      SiegeProfile.save(this);this.cleanup();this.show();this.mode='menu';Sound.setMusicScene('menu');document.documentElement.lang=this.lang;document.documentElement.dir=this.lang==='ar'?'rtl':'ltr';
      if(this.deployMode!=='local')this.crew=0;
      const suffix=this.crew?'2':'';
      this.root.innerHTML=`<header class="ic-mast"><b>STEEL FRONTIER<span>© HUBLOT CHEUNG</span></b><span>OPERATION 09.1 · CLASSIC FIELD</span>
        <select id="ic-lang" aria-label="Language">${Object.entries(languages).map(([code,name])=>`<option value="${code}" ${code===this.lang?'selected':''}>${name}</option>`).join('')}</select></header>
        <main class="ic-menu"><section class="ic-hero"><div class="ic-kicker">TANK WARFARE / TOWER DEFENSE / ROGUELITE</div>
          <h1>${({'zh-CN':'钢铁前线','zh-TW':'鋼鐵前線',yue:'鋼鐵前線'}[this.lang]||'Steel Frontier')}<span>TRAVERSE. TRANSFORM. CONQUER.</span></h1><p class="ic-lead">${this.t('潜入林地，展开机甲，选择你的战场目标。','Slip into cover. Deploy your mech. Choose your objective.')}</p>
          <div class="ic-preview"><canvas id="ic-preview" aria-label="${this.t('原创像素战场预览','Original pixel battlefield preview')}"></canvas><span>FIELD STUDY / <b id="ic-theme-name">FOUNDRY</b></span></div>
          <div class="ic-loop"><span><b>01</b>${this.t('建造防线','BUILD')}</span><i>→</i><span><b>02</b>${this.t('双队交锋','CLASH')}</span><i>→</i><span><b>03</b>${this.t('随机改装','ADAPT')}</span></div>
          <h2 class="ic-section"><span>01</span>${this.t('选择远征目的地','PICK YOUR FRONTIER')}</h2>
          ${this.choices('theme',[['random',this.t('随机远征','Surprise me'),this.t('每局新地形','New terrain each match'),'⤨'],...Object.entries(SiegeThemes).map(([k,v],i)=>[k,this.t(v.zh,v.en),v.title,['▥','◭','❄','♣','▦','⌁','♜'][i]])])}
          <p class="ic-rule">${this.t('水洼可涉水，深水与熔岩池需绕行。植被中的坦克靠近后可侦测，空地始终可见。','Ford shallow pools, skirt deep water and lava. Spot tanks in foliage at close range. Open terrain stays visible.')}</p>
        </section><aside class="ic-brief"><div class="ic-kicker">ARMORY / READY YOUR CREW</div>
          <h2 class="ic-section"><span>02</span>${this.t('作战规则','MISSION RULE')}</h2>
          ${this.choices('rule',Object.entries(Ironclash.RULES).map(([k,r],i)=>[k,this.t(r.zh,r.en),r.unit,['⚑','✕','★','◉','◎'][i]]))}
          <p id="ic-rule-hint" class="ic-rule">${this.ruleHint()}</p>
          <h2 class="ic-section"><span>03</span>${this.t('座驾整备','CHASSIS BAY')}</h2>
          <div class="ic-hangar"><div class="ic-crew-stage"><canvas id="ic-tank-preview" width="320" height="104" aria-label="${this.t('座驾动态预览','Animated chassis preview')}"></canvas><div class="ic-crew-targets">${(this.deployMode==='local'?[0,1]:[0]).map(i=>`<button data-crew="${i}" aria-pressed="${this.crew===i}"><b>P${i+1}</b></button>`).join('')}</div></div><span id="ic-chassis-stats"></span></div>
          ${this.choices('chassis'+suffix,Object.entries(Ironclash.CHASSIS).map(([k,c],i)=>[k,this.t(c.zh,c.en),c.hp+' HP · '+c.speed+' SPD',['▰','⚒','➤','⬢','▣','»'][i]]))}<p id="ic-skill-info" class="ic-rule"></p>
          <h2 class="ic-section"><span>04</span>${this.t('指挥支援','COMMAND SUPPORT')}</h2>
          ${this.choices('support'+suffix,[['strike',this.t('轨道打击','Strike'),this.t('范围轰炸 / 破墙','Blast / demolish'),'⌖'],['repair',this.t('战地维护','Repair'),this.t('范围回复 80','Area heal 80'),'✚'],['emp',this.t('电磁压制','EMP'),this.t('瘫痪 2.5 秒','Disable 2.5s'),'ϟ']])}<canvas id="ic-support-preview" width="320" height="70" aria-label="Support"></canvas>
          <label class="ic-field">${this.t('画面细节','DETAIL')}<select id="ic-quality"><option value="high" ${Controls.data.quality==='high'?'selected':''}>${this.t('精细 · 60 FPS · 动态地表 / 氛围粒子','High · 60 FPS · animated terrain / particles')}</option><option value="low" ${Controls.data.quality==='low'?'selected':''}>${this.t('省电 · 30 FPS · 简化纹理 / 静态地表','Eco · 30 FPS · simple textures / static terrain')}</option></select></label>
          <label class="ic-field">${this.t('自动攻击','AUTO ATTACK')}<select id="ic-auto-setting"><option value="on" ${this.autoFire?'selected':''}>${this.t('开启（推荐）','On (recommended)')}</option><option value="off" ${this.autoFire?'':'selected'}>${this.t('关闭 · 手动开火','Off · manual fire')}</option></select></label>
          <p class="ic-rule">${this.t('默认自动瞄准并攻击近处、无遮挡的敌方坦克。SPACE 手动开火优先；AI 反应和火力已调低。','Automatically aim and fire at nearby visible enemy tanks. SPACE overrides with manual fire. Bots now react and fire more slowly.')}</p>
          <p class="ic-rule">${this.t('33 种主题装备，每件最高 LV5。开局整备 10 秒，轮间整备 5 秒。','33 biome items, each capped at LV5. Prepare for 10 seconds at launch and 5 seconds between rounds.')}</p>
          <button class="ic-quiet" id="ic-continue" ${SiegeProfile.load()?'':'hidden'}>${this.t('继续离线对局','Continue offline match')} →</button>
          <button class="ic-quiet" id="ic-menu-sound">${this.t('声音开关','Toggle sound')} ♪</button>
          <details class="ic-help"><summary>${this.t('操作与规则','Controls & rules')}</summary>${this.help()}</details>
          <small class="ic-legal">V9.1.0 · POLYFORM NONCOMMERCIAL</small>
        </aside>
        <div class="ic-community"><button data-share="game">${this.t('分享游戏','Share game')} ↗</button><button data-share="source">${this.t('分享源码 · 加入开发','Share source · Contribute')} ⌘</button><span>${this.t('非商业源码许可 · 欢迎贡献','Noncommercial source license · Contributions welcome')}</span></div>
        <section class="ic-deployment"><div class="ic-kicker">05 / ${this.t('配置完成，即刻出击','READY TO DEPLOY')}</div><div>
          <button class="ic-deploy" id="ic-solo"><span>01</span><div><b>${this.label(1)}</b><small>${this.t('1 位真人 + 3 位 AI','1 human + 3 AI')}</small></div><em>↗</em></button>
          <button class="ic-deploy" id="ic-local"><span>02</span><div><b>${this.label(2)}</b><small>${this.t('共用键盘 · 双人对抗','Shared keyboard · Rival teams')}</small></div><em>↗</em></button>
          <button class="ic-deploy" id="ic-online"><span>03</span><div><b>${this.label(3)}</b><small>${this.t('2–4 位真人 · AI 补位','2–4 humans · AI fills empty slots')}</small></div><em>↗</em></button>
        </div></section></main><div id="ic-toast" role="status"></div>`;
      this.root.querySelector('#ic-lang').onchange=e=>{this.lang=e.target.value;Store.set('sf.united.lang',this.lang);this.menu();};
      this.root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
        this[b.dataset.pick]=b.dataset.value;
        this.root.querySelectorAll(`[data-pick="${b.dataset.pick}"]`).forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        this.root.querySelector('#ic-rule-hint').textContent=this.ruleHint();this.preview();Sound.init();
      });
      const musicButton=this.root.querySelector('#ic-menu-sound');
      musicButton.textContent=this.t('音乐','Music')+' '+(Sound.musicEnabled?'ON':'OFF');musicButton.setAttribute('aria-pressed',String(Sound.musicEnabled));
      musicButton.onclick=()=>{Sound.init();Sound.musicEnabled=!Sound.musicEnabled;Store.set('sf.music.enabled',Sound.musicEnabled?'1':'0');Sound.updateMusicGain();musicButton.textContent=this.t('音乐','Music')+' '+(Sound.musicEnabled?'ON':'OFF');musicButton.setAttribute('aria-pressed',String(Sound.musicEnabled));};
      this.root.querySelector('#ic-continue').onclick=()=>this.resumeSave();
      this.root.querySelector('#ic-quality').onchange=e=>{Controls.data.quality=e.target.value;Controls.save();this.preview();};
      this.root.querySelector('#ic-auto-setting').onchange=e=>this.autoPreference(e.target.value==='on');
      const deploy=this.root.querySelector('.ic-deployment');this.root.querySelector('.ic-menu').prepend(deploy);
      deploy.querySelector('.ic-kicker').textContent=this.t('00 / 首先选择游戏模式','00 / CHOOSE YOUR MODE');
      const community=this.root.querySelector('.ic-community');community.querySelector('span').remove();
      const utility=document.createElement('div');utility.className='ic-utility';utility.append(community,this.root.querySelector('#ic-menu-sound'));this.root.querySelector('.ic-mast').append(utility);
      utility.insertAdjacentHTML('beforeend',`<label>♪ <input id="ic-volume" aria-label="Music volume" type="range" min="0" max="100" value="${Math.round(Sound.musicVolume*100)}"></label><button data-codex>${this.t('改装图鉴','Upgrade Codex')}</button><button id="ic-settings">${this.t('操作 / 布局','Controls')}</button>`);
      this.root.querySelector('[data-codex]').onclick=()=>this.codex();
      this.root.querySelector('#ic-volume').oninput=e=>{Sound.init();Sound.musicVolume=Number(e.target.value)/100;Store.set('sf.music.volume',e.target.value);Sound.updateMusicGain();};
      this.root.querySelector('#ic-settings').onclick=()=>this.controls.settings();
      const bay=this.root.querySelector('.ic-hangar');bay.insertAdjacentHTML('afterend',`<button class="ic-rig-switch" aria-pressed="${!!this.inspectMech}">${this.t('机甲','MECH')} ◇</button>`);
      const switcher=bay.nextElementSibling;switcher.onclick=()=>{this.inspectMech=!this.inspectMech;switcher.setAttribute('aria-pressed',String(this.inspectMech));};
      const rp=Number(SiegeProfile.read('sf.rank.v1',{}).rp)||0,tier=rp>=900?4:rp>=500?3:rp>=250?2:rp>=100?1:0;
      this.root.querySelector('[data-value="ranked"]').insertAdjacentHTML('beforeend',`<span class="ic-rank tier-${tier}"><i>${['⌾','◇','✦','♜','♛'][tier]}</i><span>${this.t(['青铜新兵','白银车长','黄金先锋','铂金统帅','传奇指挥官'][tier],['Bronze recruit','Silver captain','Gold vanguard','Platinum marshal','Legend commander'][tier])}<b>${rp} RP</b></span></span>`);
      this.root.querySelectorAll('[data-crew]').forEach(b=>b.onclick=()=>{const top=this.root.scrollTop;this.crew=Number(b.dataset.crew);this.menu();this.root.scrollTop=top;this.root.querySelector(`[data-crew="${this.crew}"]`).focus({preventScroll:true});});
      this.root.querySelector('.ic-brief').insertAdjacentHTML('beforeend',`<button id="ic-launch-config" class="ic-launch">${this.t('整备完成 · 部署出击','DEPLOY TO FRONTIER')} →</button>`);
      for(const mode of ['solo','local','online']){
        const b=this.root.querySelector('#ic-'+mode);b.setAttribute('aria-pressed',String(this.deployMode===mode));
        b.onclick=()=>{this.deployMode=mode;this.menu();};
      }
      this.root.querySelector('#ic-launch-config').onclick=()=>this.deployMode==='online'?this.lobby():this.start(this.deployMode);
      this.root.querySelectorAll('[data-pick="chassis2"],[data-pick="support2"]').forEach(b=>b.onclick=()=>{this[b.dataset.pick]=b.dataset.value;this.root.querySelectorAll(`[data-pick="${b.dataset.pick}"]`).forEach(el=>el.setAttribute('aria-pressed',String(el===b)));this.preview();});
      this.bindShares();
      this.preview();
    }
    preview(){
      const sim=new Ironclash.SiegeSim({seed:crypto.getRandomValues(new Uint32Array(1))[0],theme:this.theme,rule:this.rule,chassis:this.chassis});sim.s.phase='battle';
      for(const p of sim.s.tanks){p.y+=p.team?112:-112;p.x=p.id<2?W/2:p.team?W*.62:W*.38;p.inv=0;}
      this.previewRenderer=new SiegeRenderer(this.root.querySelector('#ic-preview'));this.previewState=sim.s;
      this.previewRenderer.render(sim.s,{menu:true});
      this.root.querySelector('#ic-theme-name').textContent=this.themeTitle(sim.s.theme);
      const selected=this.crew?this.chassis2:this.chassis;
      this.root.querySelector('#ic-chassis-stats').textContent='P'+(this.crew+1)+' · '+this.t(Ironclash.CHASSIS[selected].zh,Ironclash.CHASSIS[selected].en)+' / '+Ironclash.CHASSIS[selected].hp+' HP';
      for(const [id,key] of [['#ic-skill-info',selected]]){
        const def=Ironclash.CHASSIS[key],el=this.root.querySelector(id);if(el)el.textContent=this.t(def.skill,def.skillEn)+' · '+this.t(def.ult,def.ultEn);
      }
      this.hangarRenderer=new SiegeRenderer(this.root.querySelector('#ic-tank-preview'));
      this.hangarRenderer.canvas.width=320;this.hangarRenderer.canvas.height=104;
    }
    help(){
      return `<p>${this.t('默认 P1：WASD 移动，Space 开火，Q 地形技能，X 机甲大招，E 建造，R 切塔，C 支援，V 自动攻击。P2：方向键、Enter、/、单引号、.、,、分号、反斜线。所有作战按键均可在右上角重设。','P1 defaults: WASD move, Space fire, Q traverse, X mech, E build, R tower, C support, V auto. P2: arrows, Enter, slash, quote, period, comma, semicolon, backslash. Rebind combat keys in Controls.')}</p>
        <p>${this.t('每队有前后两排四座固定塔，可加建两座。按「选塔位」后点选附近空地；E 可直接在车头前建造，靠近友方塔时则维护。AI 不会占用自建名额。','Each team starts with four forts and can add two towers. Use Place tower to pick nearby open ground, or press E to build in front or service a nearby allied tower. Bots never use the extra slots.')}</p>
        <p>${this.t('手柄左摇杆或方向键移动，RT/R2/ZR 开火，下方面键地形技能，左面键建造，上面键支援，LB/L1/L 切塔，RB/R1/R 机甲。XBOX、PS、任天堂按物理位置统一，可自行映射。','Gamepad: left stick or D-pad move, RT/R2/ZR fire, bottom face traverse, left face build, top face support, left shoulder tower, right shoulder mech. Standard physical positions; all actions remappable.')}</p>
        <p>${this.t('己方炮弹不会伤害己方核心；敌对炮弹对撞会抵消。击破一座敌方护盾塔即可攻击核心；核心摧毁才结束对局。每轮 75 秒；普通敌方坦克 12% 掉稀有，精英 65% 掉 1–2 件史诗或传说，Boss 必掉 3 史诗或 2 史诗+1 传说。靠近己队战利品拾取，同件装备升至 LV5 后转零件。新局清空装备。','Friendly core immune; opposing shells cancel. Break one enemy shield generator, then destroy the core to win. 75s rounds. Normal: 12% rare loot; elite: 65% chance of 1–2 epic/legendary items; boss: exactly 3 epic or 2 epic + 1 legendary. Collect team loot nearby. Items cap at LV5, extras become parts. New matches reset gear.')}</p>`;
    }
    lobby(){
      this.cleanup();this.show();this.mode='lobby';this.slots=[0];
      this.root.innerHTML=`<header class="ic-mast"><b>IRONCLASH / ${this.label(3)}</b><button id="ic-back">${this.t('返回','Back')}</button></header>
        <main class="ic-lobby"><div class="ic-kicker">LIVE MULTIPLAYER / WEBRTC</div><h1>${this.t('集结你的车组','Assemble your crew')}</h1>
        <p>${this.t('房主为青队 P1，第一位加入者为金队 P2。其余依次补入两队。','Host is teal P1; first guest is amber P2. Remaining guests fill both teams in order.')}</p>
        <p id="ic-room-rules" class="ic-rule">${this.ruleName()} · ${this.themeTitle()} · ${this.t('每人使用自己局前选择的座驾与支援','Each player uses their selected chassis and support')}</p>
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
        if(data.config){this.rule=data.config.rule;this.theme=data.config.theme;this.root.querySelector('#ic-room-rules').textContent=this.ruleName()+' · '+this.themeTitle()+' · '+this.ruleHint();}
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
    codex(){
      const d=document.createElement('dialog');d.className='ic-codex';d.setAttribute('aria-labelledby','ic-codex-title');
      d.innerHTML=`<header><div><small>FIELD MANUAL / 09</small><h2 id="ic-codex-title">${this.t('改装图鉴','Upgrade Codex')}</h2></div><button aria-label="${this.t('关闭','Close')}">✕</button></header>
        <nav aria-label="${this.t('图鉴分类','Codex sections')}"><button data-tab="gear">${this.t('强化改装','Upgrades')} · 33</button><button data-tab="paths">${this.t('组合成长','Branch bonuses')}</button><button data-tab="skills">${this.t('战术技能','Tactical skills')}</button>
          <select aria-label="${this.t('掉落品质','Drop quality')}" data-grade><option value="1">${this.t('稀有 · 1级','Rare · LV1')}</option><option value="2">${this.t('史诗 · 2级','Epic · LV2')}</option><option value="3">${this.t('传说 · 3级','Legendary · LV3')}</option></select></nav>
        <p class="ic-codex-note">${this.t('品质决定拾取强化量：+1 / +2 / +3 级。相同装备叠加至 LV5，溢出每级转为 30 零件。下方数值按每级计算。','Quality grants +1 / +2 / +3 upgrade levels. Stack to LV5; each excess level yields 30 parts. Values below are per level.')}</p><section class="ic-codex-body"></section>`;
      let previewFrame=0;
      const body=d.querySelector('section');
      const tabs=[...d.querySelectorAll('[data-tab]')];
      const render=tab=>{
        tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
        d.querySelector('[data-grade]').hidden=tab!=='gear';
        const card=(id,title,copy,tag)=>`<article><canvas data-fx="${id}" data-equipment="${tab==='gear'}" width="158" height="96" aria-hidden="true"></canvas><small>${tag}</small><h3>${title}</h3><p>${copy}</p></article>`;
        if(tab==='gear')body.innerHTML=Ironclash.CARDS.map(([id,zh,en,cn,english,branch])=>{
          const g=Ironclash.GEAR[id];return card(id,this.t(zh,en),this.t(cn,english),`${g.theme?this.themeTitle(g.theme):'STANDARD'} · ${branch.toUpperCase()} · ${this.t('上限 LV5','CAP LV5')}`);
        }).join('');
        else if(tab==='paths')body.innerHTML=[
          card('bore',this.t('火力分支','Fire branch'),this.t('总等级 6：额外伤害 +10%；12：额外装填效率。','Level 6: +10% damage. Level 12: additional reload speed.'),'06 / 12'),
          card('regen',this.t('生存分支','Survival branch'),this.t('总等级 6：每秒修复 +2；12：额外移速 +6%。','Level 6: +2 HP/s. Level 12: +6% movement speed.'),'06 / 12'),
          card('ultimate',this.t('工程分支','Engineering branch'),this.t('总等级 6：建造费用额外 −20%；12：机甲额外充能 +0.25/秒。','Level 6: 20% lower construction cost. Level 12: +0.25 mech charge/s.'),'06 / 12')
        ].join('');
        else body.innerHTML=Object.entries(Ironclash.CHASSIS).map(([id,p])=>card(id,this.t(p.zh,p.en),this.t(p.skill,p.skillEn)+' · '+this.t(p.ult,p.ultEn),'CHASSIS')).join('')+
          [['strike','轨道打击','Orbital strike','范围轰炸与拆墙。','Area bombardment and demolition.'],['repair','战地维护','Field repair','修复友方载具和工事。','Repair allied vehicles and defenses.'],['emp','电磁压制','EMP','暂时瘫痪敌军。','Temporarily disables enemies.']].map(([id,zh,en,cn,ex])=>card(id,this.t(zh,en),this.t(cn,ex),'SUPPORT')).join('');
        body.scrollTop=0;
      };
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const tick=now=>{
        if(!d.open)return;
        const frame=body.getBoundingClientRect();
        for(const [i,a] of [...body.querySelectorAll('canvas')].entries()){
          const bounds=a.getBoundingClientRect();
          if(bounds.bottom<frame.top||bounds.top>frame.bottom)continue;
          const c=a.getContext('2d'),id=a.dataset.fx;c.clearRect(0,0,a.width,a.height);
          const f=reduced?.36:((now+i*173)%1350)/1350;
          if(Object.hasOwn(Ironclash.CHASSIS,id)){
            c.save();c.translate(79,41);c.scale(.83,.83);
            ArmoryArt.rig(c,Ironclash.rig({chassis:id}),{stripe:'#8fe7c5'},f,{mech:11.5,dir:0,shotAt:0,shotDir:0,motion:.9,stride:f*100},true);c.restore();
          }else if(['strike','repair','emp'].includes(id))ArmoryArt.command(c,id,79,46,f,.92,true);
          else if(a.dataset.equipment==='true')ArmoryArt.equipment(c,id,79,40,reduced?.48:now/1000,{level:Number(d.querySelector('[data-grade]').value),size:32,detail:true});
          else ArmoryArt.gear(c,id,79,39,.11+f*.64,43,true,7);
        }
        previewFrame=requestAnimationFrame(tick);
      };
      tabs.forEach(b=>b.onclick=()=>render(b.dataset.tab));
      d.querySelector('header button').onclick=()=>d.close();
      const resume=this.mode!=='online'&&this.sim&&!this.paused;if(resume)this.pause();this.keys.clear();this.sharing=true;
      d.addEventListener('close',()=>{cancelAnimationFrame(previewFrame);d.remove();this.sharing=false;if(resume&&this.paused)this.pause();},{once:true});
      this.root.append(d);render('gear');d.showModal();previewFrame=requestAnimationFrame(tick);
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
        loadouts:this.net?.loadouts()||(mode==='local'?{1:{chassis:this.chassis2,support:this.support2,autoFire:this.autoFire}}:{}),humans:humans||(mode==='local'?[0,1]:[0])});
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
        <div class="ic-battle-layout"><div class="ic-field-wrap"><canvas id="ic-field" aria-label="${this.t('装甲攻城战场','Ironclash battlefield')}"></canvas></div>
        <aside class="ic-intel"><details ${matchMedia('(max-width:600px)').matches?'':'open'}><summary>${this.t('战术终端','TACTICAL TERMINAL')} <span id="ic-fps">— FPS</span></summary>
          <canvas id="ic-minimap" width="${W/4}" height="${H/4}" aria-label="${this.t('战场小地图：青方下、金方上','Minimap: teal south, amber north')}"></canvas>
          <div id="ic-intel-stats"></div><h3>${this.t('防御蓝图','DEFENSE BLUEPRINTS')}</h3>
          <div class="ic-blueprints">${Ironclash.TOWERS.map((t,i)=>`<button data-tower="${i}" title="${this.t(['快速连射','范围爆炸 / 破墙','范围维修','命中减速','连锁攻击','持续灼烧'][i],['Rapid fire','Splash / demolition','Area repair','Slow on hit','Chain lightning','Burn over time'][i])}"><i>${['Ⅱ','◉','✚','❄','ϟ','♨'][i]}</i><b>${this.t(t.zh,t.en)}</b><small>${t.cost} ⚙</small></button>`).join('')}</div>
          <p id="ic-tower-help" class="ic-rule"></p><p id="ic-tower-count" class="ic-rule"></p><div id="ic-mods" class="ic-mods"></div>
          <div class="ic-share-row"><button data-share="result">${this.t('分享战况','Share stats')} ↗</button><button data-share="source">${this.t('源码','Source')} ⌘</button></div>
        </details></aside></div>
        <footer class="ic-footer"><div id="ic-player-status"></div><div class="ic-actions"><button data-action="autofire" id="ic-auto" aria-pressed="true"></button>${this.mode==='local'?'<button data-action="autofire" data-player="1" id="ic-auto-p2" aria-pressed="true"></button>':''}<button data-action="cycle" id="ic-tower"></button><button data-action="build">${this.t('建造 / 升级','Build / upgrade')} <kbd>E</kbd></button><button data-action="dash">${this.t('冲刺','Dash')} <kbd>Q</kbd></button><button data-action="support">${this.t('指挥支援','Support')} <kbd>C · 60</kbd></button></div>
        <div class="ic-objective">${this.ruleName(this.state.rule)} · ${this.ruleHint(this.state.rule)}</div>
        <small>${this.t('移动 WASD · 手动开火 SPACE · 自动攻击 V · 塔类型 R','Move WASD · Manual SPACE · Auto attack V · Tower R')}<span id="ic-p2-hint"></span></small></footer>
        <div id="ic-touch"><div class="ic-dpad"><button data-hold="up">▲</button><button data-hold="left">◀</button><button data-hold="down">▼</button><button data-hold="right">▶</button></div><button class="ic-fire" data-hold="fire">${this.t('开火','FIRE')}</button></div>
        <div id="ic-cards" class="ic-cards" hidden></div><div id="ic-over" class="ic-overlay" hidden></div><div id="ic-toast" role="status"></div>`;
      this.renderer=new SiegeRenderer(this.root.querySelector('#ic-field'));
      this.root.querySelector('.ic-actions').insertAdjacentHTML('beforeend',`<button id="ic-place" aria-pressed="false">${this.t('选塔位','Place tower')}</button>`);
      this.root.querySelector('.ic-share-row').insertAdjacentHTML('afterbegin',`<button data-codex>${this.t('改装图鉴','Upgrade Codex')}</button>`);
      this.root.querySelector('[data-codex]').onclick=()=>this.codex();
      const place=this.root.querySelector('#ic-place'),canvas=this.renderer.canvas;
      const exitPlacement=()=>{this.placing=false;this.buildCursor=null;place.setAttribute('aria-pressed','false');};
      place.onclick=()=>{if(this.placing){exitPlacement();return;}this.placing=true;place.setAttribute('aria-pressed','true');
        this.toast(this.t('点选附近空地，或点己方塔进行维护。','Choose nearby open ground, or select an allied tower to service it.'));};
      const pickPoint=e=>{
        const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/W,r.height/H);
        const x=(e.clientX-r.left-(r.width-W*scale)/2)/scale,y=(e.clientY-r.top-(r.height-H*scale)/2)/scale;
        if(!this.localSplit)return {x,y};
        const id=y>=H/2?0:1;
        return id===this.slot?{x:(x-W/4)*2,y:(y-(id===0?H/2:0))*2}:null;
      };
      canvas.onpointermove=e=>{if(this.placing)this.buildCursor=pickPoint(e);};
      canvas.onpointerleave=()=>{this.buildCursor=null;};
      canvas.onclick=e=>{
        if(!this.placing)return;
        const point=pickPoint(e);if(!point)return;
        const check=Ironclash.SiegeSim.buildSite(this.state,this.state.tanks[this.slot],point);
        if(!check.ok){this.actionMessage(check);return;}
        this.doAction(this.slot,'build',point);
        if(this.lastAction?.ok||this.mode==='online'&&!this.net.host)exitPlacement();
      };
      this.footerObserver?.disconnect();
      this.footerObserver=new ResizeObserver(()=>this.root.style.setProperty('--ic-footer-height',this.root.querySelector('.ic-footer').offsetHeight+'px'));
      this.footerObserver.observe(this.root.querySelector('.ic-footer'));
      this.root.querySelector('#ic-exit').onclick=()=>this.menu();
      this.root.querySelector('#ic-pause').onclick=()=>this.pause();
      this.root.querySelector('#ic-sound').onclick=()=>this.mute();
      this.root.querySelector('#ic-full').onclick=()=>this.fullscreen();
      this.root.querySelectorAll('[data-tower]').forEach(b=>b.onclick=()=>this.doAction(this.slot,'tower',Number(b.dataset.tower)));
      this.bindShares();
      this.root.querySelector('.ic-hud').insertAdjacentHTML('beforeend',`<button id="ic-battle-settings">${this.t('设置','Settings')}</button>`);
      this.root.querySelector('#ic-battle-settings').onclick=()=>{if(this.mode!=='online'&&!this.paused)this.pause();this.controls.settings();};
      this.root.querySelector('.ic-actions').insertAdjacentHTML('beforeend',`<button data-action="ultimate" id="ic-ultimate">${this.t('机甲','MECH')} <kbd>X</kbd></button>`);
      const skill=this.root.querySelector('[data-action="dash"]');skill.innerHTML=this.t('地形技能','Traverse')+' <kbd>'+this.controls.data.keys[0].dash+'</kbd>';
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
      this.controls.mountTouch();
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
    bindShares(){this.root.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>this.share(b.dataset.share));}
    async share(kind){
      const url=kind==='source'?'https://github.com/HublotCheung/steel-frontier':'https://hublotcheung.github.io/steel-frontier/';
      let text=kind==='source'?this.t('钢铁前线源码：欢迎参与开发（PolyForm 非商业许可）。','Steel Frontier source: contributions welcome (PolyForm Noncommercial).'):this.t('钢铁前线：坦克对抗 × 塔防 × 随机改装，一起来玩！','Steel Frontier: tanks, towers and roguelite upgrades. Join the battle!');
      if(kind==='result'&&this.state){
        const s=this.state,p=s.tanks[this.slot];
        text=`${this.ruleName(s.rule)} · ${this.themeTitle(s.theme)} · P${p.id+1} / ${p.team?'AMBER':'TEAL'} · ${s.phase==='over'?this.t('最终战绩','Final result'):this.t('实时战况','Live stats')} · ${this.scores().map(v=>Math.round(v*10)/10).join(' : ')} ${Ironclash.RULES[s.rule].unit} · ${p.kills} KO`;
      }
      SiegeShare(this,kind,url,text);
    }
    fullscreen(){const promise=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();promise?.catch(()=>this.toast(this.t('此浏览器不支持全屏，请横屏游玩','Fullscreen unavailable; rotate your device')));}
    toast(text,sticky=false){
      const el=this.root.querySelector('#ic-toast');if(el){el.textContent=text;el.classList.add('visible');this.toastUntil=sticky?Infinity:performance.now()+4000;}
    }
    actionMessage(result){
      const msgs={site:['选址需在 126 单位内的空地，避开单位和目标点','Place within 126 units on clear ground, away from units and objectives'],limit:['己方自建塔已达上限（2 座）','Both player-built tower slots are in use'],parts:['队伍零件不足','Not enough team parts'],max:['此塔已满级且耐久充足','Tower is fully upgraded and healthy'],cooldown:['技能尚未冷却或正在重生','Cooling down or respawning'],choice:['改装选择已失效','Upgrade choice expired']};
      msgs.energy=['需要 60 队伍能量，占领中继加快充能','Requires 60 team energy. Hold the relay to charge faster'];msgs.phase=['交战阶段才能呼叫支援','Support is available during combat'];
      const msg=msgs[result.reason];if(msg)this.toast(this.t(...msg));
    }
    autoPreference(value){this.autoFire=value!==false;Store.set('sf.autoFire.v1',this.autoFire?'1':'0');}
    doAction(slot,kind,value){
      this.lastAction=null;
      if(this.sharing||this.paused||!this.state||this.state.phase==='over')return;
      Sound.init();
      if(this.mode==='online'&&!this.net.host)this.net.action(kind,value);
      else{const result=this.lastAction=this.sim.action(slot,kind,value);if(!result.ok)this.actionMessage(result);
        else if(kind==='autofire'&&slot===this.slot)this.autoPreference(result.autoFire);}
    }
    bindInput(){
      window.addEventListener('keydown',e=>{
        if(!this.active||this.sharing)return;
        e.stopImmediatePropagation();
        if(this.controls.key(e))return;
        if(['INPUT','TEXTAREA','SELECT','SUMMARY'].includes(e.target.tagName))return;
        if(['menu','lobby'].includes(this.mode))return;
        if(e.code==='KeyM'&&!e.repeat){this.mute();return;}
        if(e.code==='KeyF'&&!e.repeat){this.fullscreen();return;}
        if(['Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash','Period','Comma'].includes(e.code))e.preventDefault();
        this.keys.add(e.code);if(e.repeat)return;
        if(e.code==='Escape'||e.code==='KeyP'){this.pause();return;}
        for(let player=0;player<(this.mode==='local'?2:1);player++){const action=this.controls.actionFor(e.code,player);if(action){e.preventDefault();this.doAction(player?1:this.slot,action);}}
        const n={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2,Digit7:0,Digit8:1,Digit9:2}[e.code];
        if(n!==undefined){const p2=['Digit7','Digit8','Digit9'].includes(e.code);if(!p2||this.mode==='local')this.doAction(p2?1:this.slot,'choose',n);}
      },true);
      window.addEventListener('keyup',e=>{if(this.active){e.stopImmediatePropagation();this.keys.delete(e.code);}},true);
      const clear=()=>{this.keys.clear();this.touch={x:0,y:0,fire:false};if(this.active&&this.mode!=='online'&&!['menu','lobby'].includes(this.mode)&&!this.paused&&this.state?.phase!=='over')this.pause();};
      window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
    }
    input(p2=false){
      return this.sharing?{x:0,y:0,fire:false}:this.controls.input(p2?1:0);
    }
    frame(dt){
      Sound.musicTick();
      this.controls.poll();
      if(['menu','lobby'].includes(this.mode))return;
      this.netClock+=dt;this.uiClock+=dt;
      this.saveClock=(this.saveClock||0)+dt;if(this.saveClock>=10){SiegeProfile.save(this);this.saveClock=0;}
      if(!this.paused&&(!this.sharing||this.mode==='online')){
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
      this.root.querySelector('#ic-phase').textContent=`${this.t('第','ROUND ')} ${s.round} · ${s.phase==='build'?this.t('建造 / 改装','BUILD / DRAFT'):s.phase==='over'?this.t('结束','FINISHED'):this.t('交战','COMBAT')}`;
      this.root.querySelector('#ic-clock').textContent=Math.max(0,Math.ceil(s.remaining))+'s';
      const ids=this.mode==='local'?[0,1]:[this.slot];
      this.root.querySelector('#ic-player-status').innerHTML=ids.map(id=>{const p=s.tanks[id];return `<span class="team-${p.team}"><b>P${id+1}</b> ${p.hp>0?'HP '+Math.ceil(p.hp)+'/'+p.maxHp:this.t('重生 ','Respawn ')+Math.max(0,p.dead).toFixed(2)+'s'} · <b>⚙ ${Math.floor(s.parts[p.team])}</b> · ${this.controls.data.keys[this.mode==='local'?id:0].dash.replace(/^Key/,'')} ${Math.max(p.dashCd,p.actionCd).toFixed(2)}s · ↻ ${p.cd.toFixed(2)}s · ${this.t('能量','ENERGY')} ${Math.floor(s.energy[p.team])}</span>`;}).join('');
      const p=s.tanks[this.slot],def=Ironclash.TOWERS[p.buildType];
      for(const button of this.root.querySelectorAll('[data-action]')){
        const kbd=button.querySelector('kbd');if(kbd)kbd.textContent=this.controls.data.keys[Number(button.dataset.player)||0][button.dataset.action]||'';
      }
      this.root.querySelector('#ic-ultimate').textContent=this.t('机甲','MECH')+' '+(p.mech>0?p.mech.toFixed(2)+'s':Math.floor(p.ult)+'%')+' ['+this.controls.data.keys[0].ultimate+']';
      for(const b of this.root.querySelectorAll('[data-action="dash"],[data-action="support"],[data-action="build"],[data-touch="dash"],[data-touch="fire"],[data-touch="support"],[data-touch="ultimate"]')){
        const u=s.tanks[this.mode==='local'?(Number(b.dataset.player)||0):this.slot],act=b.dataset.action||b.dataset.touch;
        const cd=act==='dash'?Math.max(u.dashCd,u.actionCd):act==='fire'?u.cd:u.actionCd;
        let tag=b.querySelector('.ic-cd');if(!tag){tag=document.createElement('small');tag.className='ic-cd';b.append(tag);}
        tag.textContent=act==='ultimate'?(u.mech>0?u.mech.toFixed(2)+'s':Math.floor(u.ult)+'%'):' '+cd.toFixed(2)+'s'+(act==='support'?' · '+Math.floor(s.energy[u.team])+'/60':'');
      }
      const patch=SiegeWorld.surface(s,p),surface=patch?SiegeWorld.SURFACES[patch.type]:null;
      this.root.querySelector('#ic-intel-stats').innerHTML=`<div class="ic-kicker">${this.themeTitle(s.theme)}</div><small>SEED ${s.seed}</small>
        <div class="ic-stat"><span>P${p.id+1} · ${this.t('装甲','ARMOR')}</span><b>${Math.ceil(p.hp)} / ${p.maxHp}</b></div><meter min="0" max="${p.maxHp}" value="${p.hp}"></meter>
        <div class="ic-stat"><span>${this.t('支援能量','SUPPORT')}</span><b>${Math.floor(s.energy[p.team])} / 100</b></div><meter min="0" max="100" value="${s.energy[p.team]}"></meter>
        <div class="ic-stat"><span>${this.t('击毁 / 队伍零件','KO / TEAM PARTS')}</span><b>${p.kills} / ${Math.floor(s.parts[p.team])}</b></div>
        <p class="ic-surface">${surface?this.t(surface.zh,surface.en):this.t('坚实地面 · 正常车速','Firm ground · normal speed')}${p.slow>0?' · ❄':''}${p.burn>0?' · ♨':''}</p>`;
      this.root.querySelector('#ic-fps').textContent=(this.fps||'—')+' FPS / '+(Controls.data.quality==='low'?30:60);
      this.root.querySelectorAll('[data-tower]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tower)===p.buildType)));
      this.root.querySelector('#ic-tower-help').textContent=this.t(['机枪：低成本持续压制。','迫击炮：范围轰炸，击碎掩体。','维修：每秒修复周围友军。','冰霜：命中后减速 45%，持续 2 秒。','电弧：向 90 范围内另一个敌人跳跃。','喷火：附加每秒 6 点灼烧，持续 2 秒。'][p.buildType],['Gun: affordable sustained fire.','Mortar: splash damage and demolition.','Repair: heals nearby allies every second.','Cryo: slows by 45% for 2 seconds.','Tesla: chains to one enemy within 90 units.','Flame: burns for 6 damage/s for 2 seconds.'][p.buildType]);
      const active=s.towers.filter(t=>t.team===p.team&&t.hp>0);
      this.root.querySelector('#ic-tower-count').textContent=this.t('固定塔 ','Forts ')+active.filter(t=>t.fixed).length+'/4 · '+this.t('自建塔 ','Built towers ')+active.filter(t=>!t.fixed).length+'/2';
      this.root.querySelector('#ic-mods').textContent=this.t('改装：','Upgrades: ')+(Object.entries(p.mods).map(([id,n])=>{const card=Ironclash.CARDS.find(c=>c[0]===id);return this.t(card[1],card[2])+' LV'+n+'/5';}).join(' · ')||this.t('击败敌方车队 / 轮间获取','Defeat convoys / draft between rounds'));
      const branches=[['fire','火力','Fire'],['guard','生存','Survival'],['engineer','工程','Engineering']];
      this.root.querySelector('#ic-mods').insertAdjacentHTML('beforeend','<div class="ic-tree">'+branches.map(([key,zh,en])=>{
        const lv=Object.entries(p.mods).reduce((n,[id,v])=>n+(Ironclash.GEAR[id]?.branch===key?v:0),0);
        return `<p>${this.t(zh,en)} ${lv} <span class="${lv>=6?'unlocked':''}">6 ◆</span> → <span class="${lv>=12?'unlocked':''}">12 ◆</span></p>`;
      }).join('')+`<small>${this.t('6 / 12 级解锁分支被动：火力→伤害/装填，生存→回复/移速，工程→造价/充能','Branch passives at 6 / 12: Fire damage/reload; Survival repair/speed; Engineering cost/charge')}</small></div>`);
      this.minimap(s);
      if(p.autoFire!==this.autoFire)this.autoPreference(p.autoFire);
      for(const [selector,id,key] of [['#ic-auto',this.slot,'V'],['#ic-auto-p2',1,'\\']]){
        const button=this.root.querySelector(selector);if(!button)continue;
        const enabled=s.tanks[id].autoFire;
        button.textContent=(selector.endsWith('p2')?'P2 ':'')+this.t('自动攻击','Auto attack')+' '+this.t(enabled?'开':'关',enabled?'ON':'OFF')+' ['+key+']';
        button.setAttribute('aria-pressed',String(enabled));
      }
      const discount=Ironclash.SiegeSim.prototype.mod.call(Ironclash.SiegeSim.prototype,p,'discount');
      this.root.querySelector('#ic-tower').textContent=this.t(def.zh,def.en)+' · '+Math.ceil(def.cost*Math.pow(.8,discount)*Ironclash.CHASSIS[p.chassis].cost)+' ⚙ ['+this.controls.data.keys[0].cycle+']';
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
        overlay.innerHTML=`<div><div class="ic-kicker">AFTER ACTION / ${s.round} ROUNDS</div><h2>${s.winner<0?this.t('平局','DRAW'):(s.winner?'AMBER':'TEAL')+' '+this.t('获胜','VICTORY')}</h2><p>${this.ruleName(s.rule)} · ${score.map(v=>Math.round(v*10)/10).join(' : ')} ${Ironclash.RULES[s.rule].unit}</p><p>${this.t('坦克击毁','Tank eliminations')} ${s.kills[0]} : ${s.kills[1]}</p>${delta===null?'':`<p>${this.t('本机积分（同屏计 P1）','Local rating (P1 for shared screen)')} ${delta>0?'+':''}${delta} RP</p>`}<button id="ic-again">${this.t('返回部署','Back to deployment')}</button><div class="ic-share-row"><button data-share="result">${this.t('分享战绩','Share result')}</button><button data-share="source">${this.t('参与开发','Contribute')}</button></div></div>`;
        this.bindShares();
        this.root.querySelector('#ic-again').onclick=()=>{this.finished=false;this.menu();};
      }
      if(performance.now()>this.toastUntil)this.root.querySelector('#ic-toast')?.classList.remove('visible');
      const latest=s.effects.filter(e=>e.id>this.lastFx);
      const pickups=latest.filter(e=>e.type==='equipment'&&e.pickup&&e.team===s.tanks[this.slot].team);
      if(pickups.length)this.toast(pickups.map(e=>{
        const item=Ironclash.CARDS.find(c=>c[0]===e.key);
        return `${this.t(item[1],item[2])} · LV${e.level} → ${e.added?'+'+e.added+' LV':''}${e.overflow?' +'+e.overflow*30+' ⚙':''}`;
      }).join(' / '));
      if(latest.some(e=>e.type==='boom'))Sound.explode(false);
      else if(latest.some(e=>e.type==='brick'))Sound.hitBrick?.();
      else if(latest.some(e=>e.type==='hit'))Sound.armorImpact(false);
      this.lastFx=Math.max(this.lastFx,...latest.map(e=>e.id));
    }
    minimap(s){
      const c=this.root.querySelector('#ic-minimap').getContext('2d');c.fillStyle='#1b2827';c.fillRect(0,0,W/4,H/4);
      for(const b of s.patches||[]){c.fillStyle=SiegeWorld.SURFACES[b.type].color;c.beginPath();b.points.forEach(([x,y],i)=>i?c.lineTo(x/4,y/4):c.moveTo(x/4,y/4));c.closePath();c.fill();}
      for(const b of s.bridges||[]){c.fillStyle='#9a957d';c.fillRect((b.x-b.w/2)/4,(b.y-b.h/2)/4,b.w/4,b.h/4);}
      c.fillStyle='#829182';for(const b of s.covers)if(b.hp>0)c.fillRect(b.x/4,b.y/4,b.w/4,b.h/4);
      for(const p of [...(Ironclash.coreRule(s.rule)?s.cores:[]),...s.towers,...s.tanks])if(p.hp>0&&SiegeWorld.visible(s,s.tanks[this.slot],p)&&(this.mode!=='local'||SiegeWorld.visible(s,s.tanks[1],p))){c.fillStyle=p.team?'#ffc176':'#8fe3d0';const size=typeof p.id==='string'?5:3;c.fillRect(p.x/4-size/2,p.y/4-size/2,size,size);}
      const p=s.tanks[this.slot];if(this.mode==='local'&&!SiegeWorld.visible(s,s.tanks[1],p))return;c.strokeStyle='#fff5ca';c.strokeRect(p.x/4-4,p.y/4-4,8,8);
    }
    render(){
      const now=performance.now(),interval=1000/(Controls.data.quality==='low'?30:60);
      if(this.lastRender&&now-this.lastRender<interval-.8)return;
      this.lastRender=this.lastRender?Math.max(this.lastRender+interval,now-interval):now;
      this.fpsFrames=(this.fpsFrames||0)+1;this.fpsSince??=now;
      if(now-this.fpsSince>=1000){this.fps=Math.round(this.fpsFrames*1000/(now-this.fpsSince));this.fpsSince=now;this.fpsFrames=0;}
      if(this.mode==='menu'&&this.previewState){
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.previewState.time=reduced?0:now/1000;this.previewRenderer.render(this.previewState,{menu:true});
        const r=this.hangarRenderer;r.ctx.clearRect(0,0,320,104);
        const dual=this.deployMode==='local',mech=this.inspectMech?10:!reduced&&now%10000>6500?12-(now%10000-6500)/1000:0;
        for(let i=0;i<(dual?2:1);i++)r.tank({x:dual?80+i*157:150,y:mech?58:46,dir:-.2,aimDir:reduced?-.2:Math.sin(now/1200)*.22-.2,team:i,hp:1,maxHp:1,chassis:i?this.chassis2:this.chassis,raider:false,id:i,human:true,mech,motion:reduced?0:.6,stride:now*.12,shotAt:reduced?null:Math.floor(now/1700)*1.7,animTime:now/1000},mech?(dual?1.12:1.25):(dual?1.15:1.5));
        const support=this.root.querySelector('#ic-support-preview'),c=support?.getContext('2d');
        if(c){
          c.clearRect(0,0,320,70);const types=dual?[this.support,this.support2]:[this.support];
          types.forEach((type,i)=>ArmoryArt.command(c,type,dual?80+i*160:160,44,reduced?.55:(now%1900)/1900,1,true));
        }
        return;
      }
      if(!this.renderer||!this.state||['menu','lobby'].includes(this.mode))return;
      let view=this.state;
      if(this.mode==='online'&&!this.net.host&&this.previousState?.round===view.round){
        const alpha=Math.min(1,(performance.now()-this.lastPacket)/(1000/15));view={...view};
        for(const list of ['tanks','raiders','bullets']){
          const previous=new Map(this.previousState[list].map(o=>[o.id,o]));
          view[list]=view[list].map(o=>{const p=previous.get(o.id);return p&&Math.hypot(o.x-p.x,o.y-p.y)<100?{...o,x:p.x+(o.x-p.x)*alpha,y:p.y+(o.y-p.y)*alpha}:o;});
        }
      }
      let placement=null;if(this.placing&&this.buildCursor){
        const p=view.tanks[this.slot],site=Ironclash.SiegeSim.buildSite(view,p,this.buildCursor);
        placement={...this.buildCursor,valid:site.ok};
      }
      this.localSplit=this.mode==='local'&&view.tanks.slice(0,2).some((p,i)=>p.hp>0&&!SiegeWorld.visible(view,view.tanks[1-i],p));
      if(this.localSplit){
        // Each perspective retains the entire battlefield while concealment is active.
        const ctx=this.renderer.ctx;
        this.sightRenderer??=new SiegeRenderer(document.createElement('canvas'));
        ctx.fillStyle='#14241e';ctx.fillRect(0,0,W,H);
        for(let id=0;id<2;id++){const r=this.sightRenderer,y=id===0?H/2:0;r.render(view,{focus:id,placement:id===this.slot?placement:null});
          ctx.drawImage(r.canvas,W/4,y,W/2,H/2);
          ctx.fillStyle='#f7dea3';ctx.font='bold 16px monospace';ctx.textAlign='left';ctx.fillText('P'+(id+1),24,y+28);}
        ctx.fillStyle='#d8c68c';ctx.fillRect(0,H/2-1,W,2);
      }else this.renderer.render(view,{focus:this.slot,placement});
    }
  }
  window.SiegeApp=SiegeApp;
})();
