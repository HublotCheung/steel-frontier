// © 2026 Hublot Cheung · Persistent keyboard, Gamepad and touch controls.
(function(){
  'use strict';
  const DEFAULT_KEYS=[
    {up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',fire:'Space',dash:'KeyQ',build:'KeyE',cycle:'KeyR',support:'KeyC',ultimate:'KeyX',autofire:'KeyV'},
    {up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',fire:'Enter',dash:'Slash',build:'Period',cycle:'Comma',support:'Semicolon',ultimate:'Quote',autofire:'Backslash'}
  ];
  const DEFAULT_PAD={fire:7,dash:0,build:2,cycle:4,support:3,ultimate:5,autofire:1,pause:9};
  const LABELS={up:'向上 / Up',down:'向下 / Down',left:'向左 / Left',right:'向右 / Right',fire:'开火 / Fire',dash:'地形技能 / Traverse',build:'建造 / Build',cycle:'切换塔 / Tower',support:'支援 / Support',ultimate:'机甲 / Mech',autofire:'自动攻击 / Auto',pause:'暂停 / Pause'};
  const DEFAULT_LAYOUT={stick:{x:16,y:70,size:112},fire:{x:85,y:73,size:70},dash:{x:72,y:60,size:58},ultimate:{x:88,y:42,size:62},support:{x:61,y:75,size:54},build:{x:48,y:78,size:54}};
  const bounded=(n,a,b,f)=>Number.isFinite(Number(n))?Math.max(a,Math.min(b,Number(n))):f;
  class SiegeControls{
    constructor(app){
      this.app=app;const data=SiegeProfile.read('sf.input.v7',{});this.data={keys:structuredClone(DEFAULT_KEYS),pad:{...DEFAULT_PAD},deadzone:.18,axes:[0,1],layout:structuredClone(DEFAULT_LAYOUT)};
      for(let i=0;i<2;i++)for(const key in DEFAULT_KEYS[i])if(typeof data.keys?.[i]?.[key]==='string')this.data.keys[i][key]=data.keys[i][key];
      for(const key in DEFAULT_PAD)this.data.pad[key]=bounded(data.pad?.[key],0,31,DEFAULT_PAD[key]);
      this.data.deadzone=bounded(data.deadzone,.05,.5,.18);this.data.axes=[0,1].map((v,i)=>bounded(data.axes?.[i],0,15,v));
      for(const key in DEFAULT_LAYOUT){const d=data.layout?.[key],f=DEFAULT_LAYOUT[key];this.data.layout[key]={x:bounded(d?.x,5,95,f.x),y:bounded(d?.y,10,90,f.y),size:bounded(d?.size,36,150,f.size)};}
      this.padInputs=[{},{}];this.previous=new Map();this.slots=[];this.capture=null;this.editing=false;
    }
    save(){Store.set('sf.input.v7',JSON.stringify(this.data));}
    key(e){
      if(this.capture?.type==='key'){
        e.preventDefault();
        if(['KeyP','KeyM','KeyF','Digit1','Digit2','Digit3','Digit7','Digit8','Digit9','Numpad1','Numpad2','Numpad3'].includes(e.code)){
          this.dialog.querySelector('#ic-pad-status').textContent='此键用于暂停、声音、全屏或改装选择，请选择其他键。 / Reserved shortcut; choose another key.';return true;
        }
        if(e.code!=='Escape'){
          const {player,action}=this.capture,old=this.data.keys[player][action];
          for(const mapping of this.data.keys)for(const key in mapping)if(mapping[key]===e.code)mapping[key]=old;
          this.data.keys[player][action]=e.code;this.save();
        }
        this.capture=null;this.settings();return true;
      }
      return !!this.dialog?.open;
    }
    actionFor(code,player){return Object.entries(this.data.keys[player]).find(([a,k])=>k===code&&!['up','down','left','right','fire'].includes(a))?.[0];}
    input(player){
      if(this.dialog?.open)return {x:0,y:0,fire:false};
      const keys=this.app.keys,m=this.data.keys[player],pad=this.padInputs[player]||{},touch=player?{}:this.app.touch;
      return {x:(keys.has(m.right)?1:0)-(keys.has(m.left)?1:0)+(pad.x||0)+(touch.x||0),
        y:(keys.has(m.down)?1:0)-(keys.has(m.up)?1:0)+(pad.y||0)+(touch.y||0),
        fire:keys.has(m.fire)||!!pad.fire||!!touch.fire};
    }
    poll(){
      const pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected);
      this.slots=this.slots.map(index=>pads.some(p=>p.index===index)?index:null);
      for(const p of pads)if(!this.slots.includes(p.index)){
        const empty=this.slots.indexOf(null);
        if(empty>=0)this.slots[empty]=p.index;else if(this.slots.length<2)this.slots.push(p.index);
      }
      this.padInputs=[{},{}];
      for(const pad of pads){
        const player=this.slots.indexOf(pad.index);if(player<0||player>1)continue;
        const previous=this.previous.get(pad.index)||[],buttons=pad.buttons.map(b=>b.pressed||b.value>.55);
        if(this.capture?.type==='pad'){
          const pressed=buttons.findIndex((down,i)=>down&&!previous[i]);
          if(pressed>=0){
            const old=this.data.pad[this.capture.action];for(const key in this.data.pad)if(this.data.pad[key]===pressed)this.data.pad[key]=old;
            this.data.pad[this.capture.action]=pressed;this.save();this.capture=null;this.settings();
          }
        }
        const axis=i=>{const v=pad.axes[this.data.axes[i]]||0,d=this.data.deadzone;return Math.abs(v)<=d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);};
        this.padInputs[player]={x:axis(0)+(buttons[15]?1:0)-(buttons[14]?1:0),y:axis(1)+(buttons[13]?1:0)-(buttons[12]?1:0),fire:!!buttons[this.data.pad.fire]};
        if(!this.dialog?.open&&!['menu','lobby'].includes(this.app.mode)&&(player===0||this.app.mode==='local')){
          const tank=this.app.state?.tanks[player===0?this.app.slot:1],draft=this.app.state?.phase==='build'&&!tank?.chosen;
          for(const [action,index] of Object.entries(this.data.pad)){
            if(action==='fire'||draft&&action!=='pause'||!buttons[index]||previous[index])continue;
            if(action==='pause'){if(player===0)this.app.pause();}
            else if(player===0||this.app.mode==='local')this.app.doAction(player===0?this.app.slot:1,action);
          }
          if(draft)for(let choice=0;choice<3;choice++)if(buttons[choice]&&!previous[choice])this.app.doAction(player===0?this.app.slot:1,'choose',choice);
        }
        this.previous.set(pad.index,buttons);
      }
      for(const index of this.previous.keys())if(!pads.some(p=>p.index===index))this.previous.delete(index);
      const status=this.dialog?.querySelector('#ic-pad-status');
      if(status)status.textContent=pads.length?pads.map((p,i)=>`P${i+1}: ${p.id} · ${p.mapping||'自定义映射 / Custom mapping'}`).join(' / '):'连接手柄并按任意按键 / Connect a controller and press a button';
    }
    settings(){
      this.dialog?.remove();this.app.keys.clear();this.app.touch={x:0,y:0,fire:false};
      const d=document.createElement('dialog');d.className='ic-settings';this.dialog=d;
      d.innerHTML=`<header><h2>操作与布局 / Controls</h2><button id="ic-settings-close">完成 / Done</button></header>
        <p>${this.app.t('手柄使用标准物理位置。P1 使用首个手柄，P2 使用第二个。','Standard controller layout. P1 uses the first pad, P2 the second.')}</p>
        <p id="ic-pad-status" role="status"></p><p class="ic-rule">键盘点选后按新键，Esc 取消；重复键自动交换。P/M/F 与改装数字键保留。手柄点选后按目标按钮。</p>
        <div class="ic-binding-grid">${[0,1].map(player=>`<section><h3>P${player+1} KEYBOARD</h3>${Object.keys(DEFAULT_KEYS[player]).map(action=>`<label>${LABELS[action]}<button data-key="${action}" data-player="${player}">${this.capture?.type==='key'&&this.capture.player===player&&this.capture.action===action?'按新键…':this.data.keys[player][action]}</button></label>`).join('')}</section>`).join('')}
        <section><h3>CONTROLLER</h3>${Object.keys(DEFAULT_PAD).map(action=>`<label>${LABELS[action]}<button data-pad="${action}">${this.capture?.type==='pad'&&this.capture.action===action?'按手柄键…':'Button '+this.data.pad[action]}</button></label>`).join('')}
        <label>死区 / Deadzone<input id="ic-deadzone" type="range" min=".05" max=".5" step=".01" value="${this.data.deadzone}"></label>
        ${this.data.axes.map((n,i)=>`<label>${i?'Y':'X'} Axis<input data-axis="${i}" type="number" min="0" max="15" value="${n}"></label>`).join('')}</section></div>
        <h3>触控布局 / Touch layout</h3><p>拖动预览中的摇杆和技能按钮；选择按钮后调整尺寸。布局按战场区域比例保存。</p>
        <div id="ic-layout-preview">${Object.entries(this.data.layout).map(([key,v])=>`<button data-layout="${key}" style="left:${v.x}%;top:${v.y}%;width:${v.size*.6}px;height:${v.size*.6}px">${key==='stick'?'✥':LABELS[key].split(' / ')[0]}</button>`).join('')}</div>
        <label>尺寸 / Size <input id="ic-layout-size" type="range" min="36" max="150" value="${this.data.layout[this.selectedLayout||'stick'].size}"><span id="ic-layout-name">${this.selectedLayout||'stick'}</span></label>
        <label>音乐音量 / Music <input id="ic-settings-volume" type="range" min="0" max="100" value="${Sound.musicVolume*100}"></label>
        <button id="ic-input-reset">恢复默认 / Reset controls</button>`;
      const localize=node=>{for(const n of node.childNodes){if(n.nodeType===3){
        const raw=n.textContent.trim();if(!raw||!/[\u3400-\u9fff]/.test(raw))continue;
        const [zh,en]=raw.split(' / ');const hints={'键盘点选后按新键，Esc 取消；重复键自动交换。P/M/F 与改装数字键保留。手柄点选后按目标按钮。':'Select an action and press a key or gamepad button. Esc cancels. Duplicate bindings swap. P/M/F and draft digits are reserved.','拖动预览中的摇杆和技能按钮；选择按钮后调整尺寸。布局按战场区域比例保存。':'Drag controls to move them; select a control to resize it.','按新键…':'Press a key…','按手柄键…':'Press a button…'};
        const replacement=this.app.t(zh,en||hints[zh]||LABELS[Object.keys(LABELS).find(k=>LABELS[k].startsWith(zh+' / '))]?.split(' / ')[1]||zh);n.textContent=n.textContent.replace(raw,replacement);
      }else localize(n);}};localize(d);
      this.app.root.append(d);d.showModal();d.querySelector('#ic-settings-close').onclick=()=>d.close();
      d.onclose=()=>{this.capture=null;this.save();this.mountTouch();d.remove();};
      d.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{this.capture={type:'key',player:Number(b.dataset.player),action:b.dataset.key};this.settings();});
      d.querySelectorAll('[data-pad]').forEach(b=>b.onclick=()=>{this.capture={type:'pad',action:b.dataset.pad};this.settings();});
      d.querySelector('#ic-deadzone').oninput=e=>{this.data.deadzone=Number(e.target.value);this.save();};
      d.querySelector('#ic-settings-volume').oninput=e=>{Sound.init();Sound.musicVolume=Number(e.target.value)/100;Store.set('sf.music.volume',e.target.value);Sound.updateMusicGain();};
      d.querySelectorAll('[data-axis]').forEach(el=>el.onchange=()=>{this.data.axes[Number(el.dataset.axis)]=Math.round(bounded(el.value,0,15,0));this.save();});
      const area=d.querySelector('#ic-layout-preview');
      area.querySelectorAll('[data-layout]').forEach(b=>{
        b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.selectedLayout=b.dataset.layout;d.querySelector('#ic-layout-name').textContent=this.selectedLayout;d.querySelector('#ic-layout-size').value=this.data.layout[this.selectedLayout].size;};
        b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;const r=area.getBoundingClientRect(),v=this.data.layout[b.dataset.layout];v.x=bounded((e.clientX-r.left)/r.width*100,5,95,50);v.y=bounded((e.clientY-r.top)/r.height*100,10,90,50);b.style.left=v.x+'%';b.style.top=v.y+'%';this.save();};
      });
      d.querySelector('#ic-layout-size').oninput=e=>{const key=this.selectedLayout||'stick',v=this.data.layout[key];v.size=Number(e.target.value);const b=area.querySelector(`[data-layout="${key}"]`);b.style.width=b.style.height=v.size*.6+'px';this.save();};
      d.querySelector('#ic-input-reset').onclick=()=>{this.data={keys:structuredClone(DEFAULT_KEYS),pad:{...DEFAULT_PAD},axes:[0,1],deadzone:.18,layout:structuredClone(DEFAULT_LAYOUT)};this.capture=null;this.save();this.settings();};
    }
    mountTouch(){
      const wrap=this.app.root.querySelector('.ic-field-wrap');if(!wrap)return;
      this.app.root.querySelector('#ic-touch')?.remove();
      const layer=document.createElement('div');layer.id='ic-touch';layer.innerHTML=Object.entries(this.data.layout).map(([key,v])=>`<button data-touch="${key}" aria-label="${key}" style="left:${v.x}%;top:${v.y}%;width:${v.size}px;height:${v.size}px">${key==='stick'?'<i></i>':LABELS[key].split(' / ')[0]}</button>`).join('');
      wrap.append(layer);
      for(const b of layer.querySelectorAll('button')){
        const key=b.dataset.touch;
        const move=e=>{if(key!=='stick'||!b.hasPointerCapture(e.pointerId))return;const r=b.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.35),dy=(e.clientY-r.top-r.height/2)/(r.height*.35),n=Math.max(1,Math.hypot(dx,dy));this.app.touch.x=dx/n;this.app.touch.y=dy/n;b.firstChild.style.transform=`translate(${dx/n*25}px,${dy/n*25}px)`;};
        b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(key==='fire')this.app.touch.fire=true;else if(key==='stick')move(e);else this.app.doAction(this.app.slot,key);};
        b.onpointermove=move;
        b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(key==='fire')this.app.touch.fire=false;if(key==='stick'){this.app.touch.x=this.app.touch.y=0;b.firstChild.style.transform='';}};
      }
    }
  }
  window.SiegeControls=SiegeControls;
})();
