// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const LANG_KEY = 'sf.lang.v1';
  const LANG_DEFS = (window.SF_I18N && window.SF_I18N.languages) || [
    { code:'zh-CN', name:'简体中文', dir:'ltr' },
    { code:'zh-TW', name:'繁體中文', dir:'ltr' },
    { code:'yue',   name:'粵語',   dir:'ltr' },
    { code:'en',    name:'English', dir:'ltr' },
    { code:'ja',    name:'日本語', dir:'ltr' },
    { code:'ko',    name:'한국어', dir:'ltr' },
    { code:'fr',    name:'Français', dir:'ltr' },
    { code:'ru',    name:'Русский', dir:'ltr' },
    { code:'es',    name:'Español', dir:'ltr' },
    { code:'ar',    name:'العربية', dir:'rtl' }
  ];
  const LANG_CODES = LANG_DEFS.map(l => l.code);
  const I18N_TABLES = (window.SF_I18N && window.SF_I18N.tables) || {};
  const LOBBY_LABELS = {
    'zh-TW':['操作指南','操作與畫面'],yue:['操作指南','操作與畫面'],
    en:['Controls guide','Settings'],ja:['操作ガイド','設定'],ko:['조작 안내','설정'],
    fr:['Guide des commandes','Réglages'],ru:['Управление','Настройки'],
    es:['Guía de controles','Ajustes'],ar:['دليل التحكم','الإعدادات']
  };
  for(const [code,labels] of Object.entries(LOBBY_LABELS)){
    Object.assign(I18N_TABLES[code] || (I18N_TABLES[code] = {}), {'操作指南':labels[0],'操作与画面':labels[1]});
  }
  const S2T_MAP = (window.SF_I18N && window.SF_I18N.s2t) || {};
  const STRATEGY_KEYS=['火力路线','控制路线','生存路线','联动就绪','回收零件','靠近友方塔','维修防御塔','防御塔超载','战斗复盘','承受伤害','核心受击','塔支援','优先掩护核心','利用掩体规避齐射','保持当前推进节奏'];
  const STRATEGY_TEXT={
    'zh-TW':['火力路線','控制路線','生存路線','連動就緒','回收零件','靠近友方塔','維修防禦塔','防禦塔超載','戰鬥復盤','承受傷害','核心受擊','塔支援','優先掩護核心','利用掩體規避齊射','保持當前推進節奏'],
    yue:['火力路線','控制路線','生存路線','連動就緒','回收零件','行近友方塔','維修防禦塔','防禦塔超載','戰鬥回顧','受到傷害','核心中彈','塔支援','優先保護核心','用掩體避開齊射','保持目前推進節奏'],
    en:['Firepower','Control','Survival','Combo ready','Salvage','Near allied tower','Repair tower','Overdrive','Battle review','Damage taken','Core hits','Tower assists','Prioritize core defense','Use cover to evade volleys','Maintain your advance'],
    ja:['火力ルート','制御ルート','生存ルート','連携可能','回収部品','味方の塔の近く','塔を修理','塔を強化','戦闘分析','被ダメージ','コア被弾','塔支援','コア防衛を優先','遮蔽物で斉射を回避','現在の進撃を維持'],
    ko:['화력 경로','제어 경로','생존 경로','연계 준비','회수 부품','아군 포탑 근처','포탑 수리','포탑 과부하','전투 분석','받은 피해','코어 피격','포탑 지원','코어 방어 우선','엄폐물로 일제 사격 회피','현재 진격 유지'],
    fr:['Puissance de feu','Contrôle','Survie','Combo prêt','Pièces','Près d’une tour alliée','Réparer','Surcharge','Bilan du combat','Dégâts subis','Coups au cœur','Soutien des tours','Priorisez la défense du cœur','Évitez les salves à couvert','Maintenez votre progression'],
    ru:['Огневая мощь','Контроль','Выживание','Комбо готово','Детали','Рядом с союзной башней','Ремонт','Перегрузка','Разбор боя','Полученный урон','Попадания в ядро','Поддержка башен','Защищайте ядро в первую очередь','Укрывайтесь от залпов','Сохраняйте темп наступления'],
    es:['Potencia de fuego','Control','Supervivencia','Combo listo','Piezas','Cerca de torre aliada','Reparar','Sobrecarga','Análisis del combate','Daño recibido','Impactos al núcleo','Apoyo de torres','Prioriza la defensa del núcleo','Usa cobertura contra las salvas','Mantén tu avance'],
    ar:['القوة النارية','التحكم','البقاء','ترابط جاهز','قطع مستردة','قرب برج حليف','إصلاح البرج','تعزيز البرج','تحليل المعركة','الضرر المتلقى','إصابات النواة','دعم الأبراج','أعط الأولوية لحماية النواة','استخدم السواتر لتجنب الرشقات','حافظ على وتيرة التقدم']
  };
  for(const [code,values] of Object.entries(STRATEGY_TEXT)){
    Object.assign(I18N_TABLES[code]||(I18N_TABLES[code]={}),Object.fromEntries(STRATEGY_KEYS.map((key,i)=>[key,values[i]])));
  }
  const QUALITY_TEXT={
    'zh-TW':['畫面品質','精細畫面','流暢畫面'],yue:['畫面質素','精細畫面','流暢畫面'],
    en:['Graphics quality','High detail','Performance'],
    ja:['画質','高精細','軽量'],ko:['그래픽 품질','고화질','성능 우선'],
    fr:['Qualité graphique','Détails élevés','Performance'],ru:['Качество графики','Высокая детализация','Производительность'],
    es:['Calidad gráfica','Alta calidad','Rendimiento'],ar:['جودة الرسومات','تفاصيل عالية','أداء سلس']
  };
  for(const [code,values] of Object.entries(QUALITY_TEXT))Object.assign(I18N_TABLES[code],Object.fromEntries(['画面质量','精细画面','流畅画面'].map((key,i)=>[key,values[i]])));
  const SETTINGS_KEYS=['触屏操作','画面','操作方式','自动','摇杆','方向键','默认布局','技能右手','技能左手','自定义','自定义按钮位置与大小','游戏画面尺寸','自适应','紧凑','舒适','满屏','桌面窗口尺寸','切换全屏','恢复默认','完成','非商业','触屏操作、按钮布局与画面尺寸会自动保存在本机。','桌面窗口尺寸仅 Windows 桌面版可用；浏览器版本请使用全屏或画面尺寸。手机横屏时 HUD、摇杆和技能按钮会随屏幕缩放。'];
  const SETTINGS_TEXT={
    'zh-TW':['觸控操作','畫面','操作方式','自動','搖桿','方向鍵','預設佈局','技能右手','技能左手','自訂','自訂按鈕位置與大小','遊戲畫面尺寸','自適應','緊湊','舒適','滿屏','桌面視窗尺寸','切換全螢幕','恢復預設','完成','非商業','觸控操作、按鈕佈局與畫面尺寸會自動儲存在本機。','桌面視窗尺寸僅 Windows 桌面版可用；瀏覽器請使用全螢幕或畫面尺寸。手機橫向時 HUD、搖桿與技能按鈕會隨螢幕縮放。'],
    yue:['觸控操作','畫面','操作方式','自動','搖桿','方向鍵','預設佈局','技能右手','技能左手','自訂','自訂按鈕位置同大小','遊戲畫面尺寸','自動適應','緊湊','舒適','滿屏','桌面視窗尺寸','切換全螢幕','還原預設','完成','非商業','觸控操作、按鈕佈局同畫面尺寸會自動儲存喺本機。','桌面視窗尺寸只限 Windows 桌面版；瀏覽器請用全螢幕或畫面尺寸。手機橫向時 HUD、搖桿同技能按鈕會跟螢幕縮放。'],
    en:['Touch controls','Display','Input method','Auto','Joystick','D-pad','Default layout','Skills right','Skills left','Custom','Customize button positions and sizes','Game display size','Adaptive','Compact','Comfort','Fill','Desktop window size','Toggle fullscreen','Restore defaults','Done','Noncommercial','Touch controls, button layout and display size are saved on this device.','Window sizes are available in the Windows desktop edition. In browsers, use fullscreen or display scaling. HUD, joystick and ability buttons scale with the phone landscape viewport.'],
    ja:['タッチ操作','表示','操作方法','自動','スティック','方向キー','標準配置','スキル右','スキル左','カスタム','ボタンの位置とサイズを調整','ゲーム表示サイズ','自動調整','コンパクト','快適','最大','ウィンドウサイズ','全画面切替','初期設定に戻す','完了','非商用','タッチ操作、ボタン配置、表示サイズは端末に保存されます。','ウィンドウサイズは Windows 版で利用できます。ブラウザーでは全画面か表示倍率を使用してください。スマートフォンの横画面では HUD と操作ボタンが画面に合わせて拡縮します。'],
    ko:['터치 조작','화면','조작 방식','자동','조이스틱','방향키','기본 배치','스킬 오른쪽','스킬 왼쪽','사용자 지정','버튼 위치와 크기 조정','게임 화면 크기','자동 맞춤','작게','편안하게','가득','데스크톱 창 크기','전체 화면 전환','기본값 복원','완료','비상업용','터치 조작, 버튼 배치 및 화면 크기를 이 기기에 저장합니다.','창 크기는 Windows 버전에서 설정할 수 있습니다. 브라우저에서는 전체 화면이나 화면 배율을 사용하세요. 휴대폰 가로 화면에서 HUD와 조작 버튼이 화면에 맞게 조정됩니다.'],
    fr:['Commandes tactiles','Affichage','Mode de contrôle','Auto','Joystick','Croix','Disposition par défaut','Actions à droite','Actions à gauche','Personnalisé','Position et taille des boutons','Taille du jeu','Adaptative','Compacte','Confort','Remplir','Taille de fenêtre','Plein écran','Réinitialiser','Terminé','Non commercial','Les commandes, la disposition et la taille sont enregistrées sur cet appareil.','Les tailles de fenêtre sont disponibles sous Windows. Dans un navigateur, utilisez le plein écran ou la mise à l’échelle. En paysage sur téléphone, le HUD et les boutons s’adaptent à l’écran.'],
    ru:['Сенсорное управление','Экран','Способ управления','Авто','Джойстик','Крестовина','Стандартная схема','Умения справа','Умения слева','Своя схема','Положение и размер кнопок','Размер игрового экрана','Адаптивный','Компактный','Комфортный','Заполнить','Размер окна','Полный экран','Сбросить настройки','Готово','Некоммерческое','Управление, схема кнопок и размер экрана сохраняются на устройстве.','Размер окна доступен в версии Windows. В браузере используйте полный экран или масштаб. На телефоне в альбомном режиме HUD и кнопки подстраиваются под экран.'],
    es:['Controles táctiles','Pantalla','Método de control','Auto','Joystick','Cruceta','Diseño predeterminado','Acciones derecha','Acciones izquierda','Personalizado','Posición y tamaño de botones','Tamaño del juego','Adaptable','Compacto','Cómodo','Llenar','Tamaño de ventana','Pantalla completa','Restablecer','Listo','No comercial','Los controles, el diseño y el tamaño se guardan en este dispositivo.','Los tamaños de ventana están disponibles en Windows. En el navegador, usa pantalla completa o escala de pantalla. En modo horizontal del móvil, el HUD y los botones se adaptan a la pantalla.'],
    ar:['التحكم باللمس','العرض','طريقة التحكم','تلقائي','عصا تحكم','أزرار الاتجاه','التخطيط الافتراضي','المهارات يميناً','المهارات يساراً','مخصص','تخصيص مواضع الأزرار وأحجامها','حجم شاشة اللعبة','تكيفي','مضغوط','مريح','ملء الشاشة','حجم النافذة','تبديل ملء الشاشة','استعادة الافتراضي','تم','غير تجاري','تُحفظ إعدادات اللمس وتخطيط الأزرار وحجم العرض على هذا الجهاز.','تتوفر أحجام النوافذ في إصدار Windows. في المتصفح استخدم ملء الشاشة أو مقياس العرض. تتكيف الواجهة والأزرار مع شاشة الهاتف الأفقية.']
  };
  for(const [code,values] of Object.entries(SETTINGS_TEXT))Object.assign(I18N_TABLES[code],Object.fromEntries(SETTINGS_KEYS.map((key,i)=>[key,values[i]])));
  const I18N_PATTERNS = (window.SF_I18N && window.SF_I18N.patterns) || {};
  const I18N_PATTERNS_POST = (window.SF_I18N && window.SF_I18N.patternsPost) || {};
  const I18N_TERMS = (window.SF_I18N && window.SF_I18N.terms) || {};

  function detectLanguage(){
    const saved = Store.get(LANG_KEY, '');
    if(saved && LANG_CODES.indexOf(saved) >= 0) return saved;
    const tags = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for(const raw of tags){
      const tag = String(raw || '').toLowerCase();
      if(!tag) continue;
      if(tag.indexOf('yue') >= 0) return 'yue';
      if(tag.indexOf('zh') === 0){
        if(/(hant|tw|hk|mo)/.test(tag)) return /(hk|mo)/.test(tag) ? 'yue' : 'zh-TW';
        return 'zh-CN';
      }
      const base = tag.split('-')[0];
      if(LANG_CODES.indexOf(base) >= 0) return base;
    }
    return 'en';
  }
  let LANG = detectLanguage();
  function langDef(code){ return LANG_DEFS.filter(l => l.code === code)[0] || LANG_DEFS[0]; }

  function s2tText(text){
    return String(text).replace(/[\u4e00-\u9fff]/g, ch => S2T_MAP[ch] || ch);
  }
  function hasCJK(text){ return /[\u4e00-\u9fff]/.test(text); }
  const YUE_TERMS = [
    ['为什么','点解'],['為什麼','點解'],['什么','乜嘢'],['什麼','乜嘢'],['怎么','点'],['怎麼','點'],
    ['我们','我哋'],['我們','我哋'],['你们','你哋'],['你們','你哋'],['他们','佢哋'],['他們','佢哋'],
    ['没有','冇'],['沒有','冇'],['不是','唔係'],['不要','唔好'],['不会','唔會'],['不會','唔會'],
    ['可以','可以'],['现在','而家'],['現在','而家'],['这里','呢度'],['這裡','呢度'],
    ['那里','嗰度'],['那裡','嗰度'],['里面','入面'],['裡面','入面'],['这个','呢個'],['這個','呢個'],
    ['那个','嗰個'],['那個','嗰個'],['给','畀'],['給','畀'],['和','同'],['与','同'],['與','同'],
    ['的','嘅'],['是','係'],['不','唔'],['没','冇'],['沒有','冇'],['还','仲'],['還','仲'],
    ['很','好'],['了','咗'],['在','喺'],['也','都'],['这','呢'],['這','呢'],['那','嗰']
  ];
  function yueText(text){
    let out = String(text);
    for(const pair of YUE_TERMS){ if(out.indexOf(pair[0]) >= 0) out = out.split(pair[0]).join(pair[1]); }
    return out;
  }

  const TR_CACHE = new Map();
  const TRANSLATED = {};
  function isTranslatedText(text){
    const set = TRANSLATED[LANG];
    return !!(set && set.has(text));
  }
  function markTranslatedText(text){
    if(!text) return;
    if(!TRANSLATED[LANG]) TRANSLATED[LANG] = new Set();
    const set = TRANSLATED[LANG];
    if(set.size > 4000) set.clear();
    set.add(text);
  }
  const PHRASE_CACHE = {};
  const PATTERN_CACHE = {};
  const PATTERN_POST_CACHE = {};
  function phraseList(code){
    if(PHRASE_CACHE[code]) return PHRASE_CACHE[code];
    const table = I18N_TABLES[code] || {};
    const list = Object.keys(table)
      .filter(k => k.length >= 2 && !/^\d+$/.test(k))
      .sort((a,b) => b.length - a.length)
      .map(k => [k, table[k]]);
    PHRASE_CACHE[code] = list;
    return list;
  }
  function applyPatterns(text, code, post){
    const cache = post ? PATTERN_POST_CACHE : PATTERN_CACHE;
    let rules = cache[code];
    if(!rules){
      const src = post ? I18N_PATTERNS_POST : I18N_PATTERNS;
      rules = (src[code] || []).map(item => [new RegExp(item[0], 'g'), item[1]]);
      cache[code] = rules;
    }
    let out = text;
    for(const rule of rules) out = out.replace(rule[0], rule[1]);
    return out;
  }
  function replacePhrases(text, code){
    let out = text;
    for(const pair of phraseList(code)){
      if(out.indexOf(pair[0]) >= 0) out = out.split(pair[0]).join(pair[1]);
    }
    return out;
  }
  function translateDynamic(text, code){
    let out = applyPatterns(text, code, false);
    out = replacePhrases(out, code);
    out = applyPatterns(out, code, true);
    return out;
  }
  function tr(text){
    if(typeof text !== 'string' || !text) return text;
    if(LANG === 'zh-CN' || !hasCJK(text)) return text;
    if(isTranslatedText(text)) return text;
    if(LANG === 'ja' && /[\u3040-\u30ff]/.test(text)) return text;
    if(LANG === 'ko' && /[\uac00-\ud7af]/.test(text)) return text;
    const key = LANG + '\u0000' + text;
    if(TR_CACHE.has(key)) return TR_CACHE.get(key);
    let out;
    const table = I18N_TABLES[LANG] || {};
    if(LANG === 'zh-TW'){
      out = Object.prototype.hasOwnProperty.call(table, text) ? table[text] : s2tText(text);
    }else if(LANG === 'yue'){
      const base = Object.prototype.hasOwnProperty.call(table, text) ? table[text] : s2tText(text);
      out = yueText(base);
    }else if(Object.prototype.hasOwnProperty.call(table, text)){
      out = table[text];
    }else{
      out = translateDynamic(text, LANG);
      if(hasCJK(out) && LANG !== 'en'){
        const fallback = translateDynamic(out, 'en');
        if(!hasCJK(fallback)) out = fallback;
      }
    }
    if(TR_CACHE.size > 5000) TR_CACHE.clear();
    TR_CACHE.set(key, out);
    if(out !== text) markTranslatedText(out);
    return out;
  }

  const TXT_STATE = new WeakMap();
  const ATTR_STATE = new WeakMap();
  const I18N_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function isSkippedEl(el){
    return !!(el && el.closest && el.closest('[data-i18n-skip],.no-i18n,script,style,noscript'));
  }
  function translateTextNode(node){
    const parent = node.parentElement;
    if(!parent || isSkippedEl(parent)) return;
    const tag = parent.tagName;
    if(tag === 'TEXTAREA') return;
    if(!TXT_STATE.has(node)) TXT_STATE.set(node, node.nodeValue || '');
    const src = TXT_STATE.get(node);
    const core = (src || '').replace(/^\s+|\s+$/g, '');
    if(!core || !hasCJK(core)) return;
    const out = tr(core);
    const lead = (src.match(/^\s*/) || [''])[0];
    const tail = (src.match(/\s*$/) || [''])[0];
    const next = lead + out + tail;
    if(node.nodeValue !== next) node.nodeValue = next;
  }
  function translateAttrs(el){
    if(!(el instanceof Element) || isSkippedEl(el)) return;
    let state = ATTR_STATE.get(el);
    if(!state){ state = {}; ATTR_STATE.set(el, state); }
    for(const name of I18N_ATTRS){
      if(!el.hasAttribute(name)) continue;
      if(!(name in state)) state[name] = el.getAttribute(name);
      const src = state[name];
      if(!src || !hasCJK(src)) continue;
      const out = tr(src);
      if(out !== el.getAttribute(name)) el.setAttribute(name, out);
    }
  }
  function applyTranslations(root){
    root = root || document.body;
    if(!root) return;
    if(root.nodeType === 3){ translateTextNode(root); return; }
    if(root.nodeType !== 1 && root.nodeType !== 9) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n){
        const pe = n.parentElement;
        if(!pe) return NodeFilter.FILTER_REJECT;
        if(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA'].indexOf(pe.tagName) >= 0) return NodeFilter.FILTER_REJECT;
        if(isSkippedEl(pe)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const n of nodes) translateTextNode(n);
    if(root.querySelectorAll){
      translateAttrs(root);
      const els = root.querySelectorAll('[placeholder],[title],[aria-label],[alt]');
      for(const el of els) translateAttrs(el);
    }
  }
  function setLanguage(code, persist){
    if(LANG_CODES.indexOf(code) < 0) code = 'en';
    LANG = code;
    if(persist) Store.set(LANG_KEY, code);
    const def = langDef(code);
    document.documentElement.lang = code === 'yue' ? 'zh-HK' : code;
    document.documentElement.dir = def.dir;
    document.documentElement.classList.toggle('is-rtl', def.dir === 'rtl');
    document.title = tr('钢铁前线坦克大战');
    TR_CACHE.clear();
    applyTranslations(document.body);
    const sel = document.getElementById('langSelect');
    if(sel) sel.value = code;
    try{
      if(typeof UI !== 'undefined' && UI && UI.refreshLanguage) UI.refreshLanguage();
    }catch(e){}
    if(typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('sf:language', { detail:{ code } }));
  }
  function initLanguageSelect(){
    const sel = document.getElementById('langSelect');
    if(!sel || sel.dataset.i18nReady === '1') return;
    sel.dataset.i18nReady = '1';
    sel.innerHTML = LANG_DEFS.map(l => '<option value="' + l.code + '">' + l.name + '</option>').join('');
    sel.value = LANG;
    sel.addEventListener('change', () => {
      setLanguage(sel.value, true);
      try{ if(typeof Sound !== 'undefined' && Sound.ui) Sound.ui(); }catch(e){}
    });
  }

  /* Canvas 文本统一拦截：draw 代码无需逐处包 tr() */
  function installCanvasI18n(){
    const proto = CanvasRenderingContext2D.prototype;
    if(proto.__sfI18nPatched) return;
    proto.__sfI18nPatched = true;
    const origFill = proto.fillText;
    const origStroke = proto.strokeText;
    const origMeasure = proto.measureText;
    proto.fillText = function(text, x, y, maxWidth){
      const out = tr(String(text));
      return arguments.length > 3 ? origFill.call(this, out, x, y, maxWidth) : origFill.call(this, out, x, y);
    };
    proto.strokeText = function(text, x, y, maxWidth){
      const out = tr(String(text));
      return arguments.length > 3 ? origStroke.call(this, out, x, y, maxWidth) : origStroke.call(this, out, x, y);
    };
    proto.measureText = function(text){
      return origMeasure.call(this, tr(String(text)));
    };
  }
  installCanvasI18n();
  initLanguageSelect();
  applyTranslations(document.body);
  setLanguage(LANG, false);
  const DOM_I18N_OBSERVER = new MutationObserver(mutations => {
    for(const m of mutations){
      if(m.type === 'characterData'){
        translateTextNode(m.target);
      }else if(m.type === 'childList'){
        for(const node of m.addedNodes){
          if(node.nodeType === 3) translateTextNode(node);
          else if(node.nodeType === 1) applyTranslations(node);
        }
      }else if(m.type === 'attributes' && m.target.nodeType === 1){
        translateAttrs(m.target);
      }
    }
  });
  DOM_I18N_OBSERVER.observe(document.body, {
    subtree:true, childList:true, characterData:true,
    attributes:true, attributeFilter:I18N_ATTRS
  });
  window.__SF_I18N = { tr, setLanguage, get lang(){ return LANG; }, get langs(){ return LANG_CODES.slice(); }, apply: applyTranslations, srcOf: n => TXT_STATE.get(n) };

  function segDist(ax,ay,avx,avy,bx,by,bvx,bvy){
    const dx = bx - ax, dy = by - ay;
    const vx = bvx - avx, vy = bvy - avy;
    const vv = vx*vx + vy*vy;
    let t = vv > 0 ? -(dx*vx + dy*vy) / vv : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(dx + vx*t, dy + vy*t);
  }

  /* ============================================================
     1. 音效系统（WebAudio 实时合成，无外部素材）
  ============================================================ */
