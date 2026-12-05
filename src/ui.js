// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
function scoreRank(score){
    if(score >= 25000) return 'S';
    if(score >= 15000) return 'A';
    if(score >= 7000) return 'B';
    return 'C';
  }
  function fmt(n){
    return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  const UI = {
    selectedColor: 'cyan',
    init(game){
      this.game = game;
      const musicToggle = document.getElementById('musicToggle');
      const musicVolume = document.getElementById('musicVolume');
      musicVolume.value = Math.round(Sound.musicVolume * 100);
      musicToggle.addEventListener('click', () => {
        const startOnly = !Sound.ready || Sound.ctx.state !== 'running' || Sound.muted;
        Sound.init(); Sound.resume();
        Sound.musicEnabled = startOnly ? true : !Sound.musicEnabled;
        Store.set('sf.music.enabled', Sound.musicEnabled ? '1' : '0');
        if(Sound.musicEnabled && Sound.muted) Sound.setMuted(false);
        Sound.updateMusicGain();
      });
      musicVolume.addEventListener('input', () => {
        Sound.musicVolume = Number(musicVolume.value) / 100;
        Store.set('sf.music.volume', musicVolume.value); Sound.updateMusicGain();
      });
      const unlockAudio = e => {
        if(e.target.closest && e.target.closest('#musicToggle')) return;
        if(e.type === 'keydown' && (e.repeat || e.metaKey || e.ctrlKey || e.altKey)) return;
        Sound.init(); Sound.resume(); Sound.syncMusicUI();
      };
      document.addEventListener('pointerdown', unlockAudio, {capture:true});
      document.addEventListener('keydown', unlockAudio, {capture:true});
      document.addEventListener('visibilitychange', () => {
        if(!Sound.ctx) return;
        if(document.hidden) Sound.ctx.suspend().catch(()=>{});
        else Sound.resume();
      });
      this.menuEl = document.getElementById('menu');
      this.pauseEl = document.getElementById('pauseScreen');
      this.overEl = document.getElementById('overScreen');
      this.nameInput = document.getElementById('playerName');
      this.startBtn = document.getElementById('startBtn');
      this.continueBtn = document.getElementById('continueBtn');
      this.continueMeta = document.getElementById('continueMeta');
      this.modeRow = document.getElementById('modeRow');
      this.gameModeRow = document.getElementById('gameModeRow');
      this.gameModeNote = document.getElementById('gameModeNote');
      this.rankBadge = document.getElementById('rankBadge');
      this.resumeBtn = document.getElementById('resumeBtn');
      this.quitBtn = document.getElementById('quitBtn');
      this.giveUpBtn = document.getElementById('giveUpBtn');
      this.retryBtn = document.getElementById('retryBtn');
      this.menuBtn = document.getElementById('menuBtn');
      this.submitScoreBtn = document.getElementById('submitScoreBtn');
      this.submitStatus = document.getElementById('submitStatus');
      this.codexEl = document.getElementById('codexScreen');
      this.codexBody = document.getElementById('codexBody');
      this.shareEl = document.getElementById('shareScreen');
      this.shareLink = document.getElementById('shareLink');
      this.shareStatus = document.getElementById('shareStatus');
      this.qrCanvas = document.getElementById('qrCanvas');
      this.shareReturn = 'menu';
      this.shareData = null;
      this.leaderboardEl = document.getElementById('leaderboardScreen');
      this.lbList = document.getElementById('lbList');
      this.lbStatus = document.getElementById('lbStatus');
      this.lbDiff = document.getElementById('lbDiff');
      this.lbMode = document.getElementById('lbMode');
      this.lbApiBase = document.getElementById('lbApiBase');
      this.settingsEl = document.getElementById('settingsScreen');
      this.schemeRow = document.getElementById('schemeRow');
      this.layoutControlSize = document.getElementById('layoutControlSize');
      this.layoutControlSizeVal = document.getElementById('layoutControlSizeVal');
      this.layoutSelectedControl = document.getElementById('layoutSelectedControl');
      this.layoutRow = document.getElementById('layoutRow');
      this.displayRow = document.getElementById('displayRow');
      this.windowRow = document.getElementById('windowRow');
      this.windowSizeWrap = document.getElementById('windowSizeWrap');
      this.layoutBar = document.getElementById('layoutEditorBar');
      this.codexTab = 'upgrades';
      this.menuHigh = document.getElementById('menuHigh');
      this.menuWave = document.getElementById('menuWave');
      this.overEyebrow = document.getElementById('overEyebrow');
      this.overTitle = document.getElementById('overTitle');
      this.overSub = document.getElementById('overSub');
      this.statScore = document.getElementById('statScore');
      this.statWave = document.getElementById('statWave');
      this.statKills = document.getElementById('statKills');
      this.statAcc = document.getElementById('statAcc');
      this.statLabel1 = document.getElementById('statLabel1');
      this.statLabel2 = document.getElementById('statLabel2');
      this.statLabel3 = document.getElementById('statLabel3');
      this.statLabel4 = document.getElementById('statLabel4');
      this.overRank = document.getElementById('overRank');
      this.overSubmit = document.getElementById('overSubmit');
      this.newRecord = document.getElementById('newRecord');
      this.rewardEl = document.getElementById('rewardScreen');
      this.rewardCards = document.getElementById('rewardCards');
      this.rewardSub = document.getElementById('rewardSub');
      this.diffRow = document.getElementById('diffRow');
      this.diffDesc = document.getElementById('diffDesc');
      this.recordNote = document.getElementById('recordNote');
      this.modsSummary = document.getElementById('modsSummary');
      this.feedbackEl = document.getElementById('feedbackScreen');
      this.feedbackBtn = document.getElementById('feedbackBtn');
      this.fbName = document.getElementById('fbName');
      this.fbType = document.getElementById('fbType');
      this.fbText = document.getElementById('fbText');
      this.fbError = document.getElementById('fbError');
      this.fbStatus = document.getElementById('fbStatus');
      this.fbMailLink = document.getElementById('fbMailLink');
      this.fbName.addEventListener('focus', () => this.fbName.select());

      this.nameInput.value = game.commander;
      this.selectedColor = game.paint.id;
      this.selectedDiff = game.difficultyId;
      this.selectedMode = game.mode;
      const savedGameMode = Store.get('sf.gamemode', 'campaign');
      this.selectedGameMode = GAME_MODES[savedGameMode] ? savedGameMode : (GAME_MODES[game.gameMode] ? game.gameMode : 'campaign');
      this.selectedClass1 = game.p1ClassId;
      this.selectedClass2 = game.p2ClassId;
      const themeSelect = document.getElementById('themeSelect');
      const themes = [{id:'auto',name:'自动轮换 · 全部主题'}, ...THEMES];
      for(const theme of themes){
        const option = document.createElement('option');
        option.value = theme.id; option.textContent = theme.name;
        themeSelect.appendChild(option);
      }
      themeSelect.value = themes.some(t => t.id === game.themeChoice) ? game.themeChoice : 'auto';
      const updateTheme = () => {
        game.themeChoice = themeSelect.value;
        Store.set('sf.theme',game.themeChoice);
        const selected = THEMES.find(t => t.id === game.themeChoice);
        document.getElementById('themeNote').textContent = tr(selected ? (selected.desc || selected.name) : '每 45 秒切换外观，保留战局进度。');
      };
      themeSelect.addEventListener('change', updateTheme);
      updateTheme();
      const commandRow=document.getElementById('commandRow');
      const selectCommand=id=>{
        Store.set('sf.command',COMMAND_SUPPORTS[id]?id:'strike');
        commandRow.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.command===Store.get('sf.command'))));
      };
      commandRow.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectCommand(b.dataset.command)));
      selectCommand(Store.get('sf.command')||'strike');
      this.drawHangarTank();
      this.classRow1 = document.getElementById('classRow1');
      this.classRow2 = document.getElementById('classRow2');
      this.p2ClassWrap = document.getElementById('p2ClassWrap');
      this.classNote = document.getElementById('classNote');
      this.nameInput.addEventListener('focus', () => this.nameInput.select());
      this.nameInput.addEventListener('input', () => { this.game.defaultName = false; });
      this.continueBtn.addEventListener('click', () => this.continueGame());
      this.modeRow.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === this.selectedMode);
        btn.addEventListener('click', () => {
          this.selectedMode = btn.dataset.mode;
          this.modeRow.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b === btn));
          this.syncModeUI();
          Sound.init(); Sound.ui();
        });
      });
      if(this.gameModeRow){
        this.gameModeRow.querySelectorAll('.gm-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.gamemode === this.selectedGameMode);
          btn.addEventListener('click', () => {
            this.selectedGameMode = GAME_MODES[btn.dataset.gamemode] ? btn.dataset.gamemode : 'campaign';
            Store.set('sf.gamemode', this.selectedGameMode);
            this.syncModeUI();
            Sound.init(); Sound.ui();
          });
        });
      }
      this.classRow1.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.class === this.selectedClass1);
        btn.addEventListener('click', () => {
          this.selectedClass1 = btn.dataset.class;
          this.classRow1.querySelectorAll('.class-btn').forEach(b => b.classList.toggle('active', b === btn));
          this.updateClassNote();
          Sound.init(); Sound.ui();
        });
      });
      this.classRow2.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.class === this.selectedClass2);
        btn.addEventListener('click', () => {
          this.selectedClass2 = btn.dataset.class;
          this.classRow2.querySelectorAll('.class-btn').forEach(b => b.classList.toggle('active', b === btn));
          this.updateClassNote();
          Sound.init(); Sound.ui();
        });
      });
      document.getElementById('codexBtn').addEventListener('click', () => { Sound.init(); Sound.ui(); this.openCodex(); });
      document.getElementById('codexClose').addEventListener('click', () => { Sound.ui(); this.closeCodex(); });
      const shareBtn = document.getElementById('shareBtn');
      if(shareBtn) shareBtn.addEventListener('click', () => { Sound.init(); Sound.ui(); this.openShare('menu'); });
      const shareScoreBtn = document.getElementById('shareScoreBtn');
      if(shareScoreBtn) shareScoreBtn.addEventListener('click', () => { Sound.ui(); this.openShare('over'); });
      const shareClose = document.getElementById('shareClose');
      if(shareClose) shareClose.addEventListener('click', () => { Sound.ui(); this.closeShare(); });
      const copyLinkBtn = document.getElementById('copyLinkBtn');
      if(copyLinkBtn) copyLinkBtn.addEventListener('click', () => this.copyShareLink());
      const systemShareBtn = document.getElementById('systemShareBtn');
      if(systemShareBtn) systemShareBtn.addEventListener('click', () => this.systemShare());
      const shareCardBtn = document.getElementById('shareCardBtn');
      if(shareCardBtn) shareCardBtn.addEventListener('click', () => this.shareScoreCard());
      const downloadQrBtn = document.getElementById('downloadQrBtn');
      if(downloadQrBtn) downloadQrBtn.addEventListener('click', () => this.downloadShareQr());
      document.getElementById('leaderboardBtn').addEventListener('click', () => { Sound.init(); Sound.ui(); this.openLeaderboard(); });
      document.getElementById('lbClose').addEventListener('click', () => { Sound.ui(); this.closeLeaderboard(); });
      document.getElementById('lbRefresh').addEventListener('click', () => this.loadLeaderboard());
      document.getElementById('lbSaveApi').addEventListener('click', () => {
        Leaderboard.setBase(this.lbApiBase.value);
        this.loadLeaderboard();
      });
      this.lbDiff.addEventListener('change', () => this.loadLeaderboard());
      this.lbMode.addEventListener('change', () => this.loadLeaderboard());

      const settingsBtn = document.getElementById('settingsBtn');
      if(settingsBtn) settingsBtn.addEventListener('click', () => { Sound.init(); Sound.ui(); this.openSettings(); });
      document.getElementById('settingsDoneBtn').addEventListener('click', () => { Sound.ui(); this.closeSettings(); });
      document.getElementById('qualitySelect').addEventListener('change',event=>{
        Controls.data.quality=event.target.value;Controls.save();
        this.game.themeCache=null;this.game.cachedMap=null;
        window.dispatchEvent(new Event('resize'));
      });
      document.getElementById('settingsResetBtn').addEventListener('click', () => {
        Sound.ui();
        Controls.reset();
        this.game.themeCache=null;this.game.cachedMap=null;
        window.dispatchEvent(new Event('resize'));
        this.syncSettingsUI();
      });
      document.getElementById('editLayoutBtn').addEventListener('click', () => { Sound.ui(); this.openLayoutEditor(); });
      document.getElementById('settingsFullscreenBtn').addEventListener('click', () => {
        Sound.ui();
        if(window.sfDesktop && window.sfDesktop.toggleFullscreen) window.sfDesktop.toggleFullscreen();
        else this.game.toggleFullscreen();
      });
      this.schemeRow.querySelectorAll('[data-scheme]').forEach(btn => {
        btn.addEventListener('click', () => {
          Controls.data.scheme = btn.dataset.scheme;
          Controls.save();
          this.syncSettingsUI();
          Sound.ui();
        });
      });
      this.layoutControlSize.addEventListener('input', () => {
        const g = this.game;
        if(!g.layoutEditing || !g.layoutCustom || !g.layoutSelected) return;
        g.layoutCustom[g.layoutSelected].size = clamp(+this.layoutControlSize.value || 100, 70, 130);
        this.syncLayoutEditor();
      });
      this.layoutSelectedControl.addEventListener('change', () => {
        this.game.layoutSelected = this.layoutSelectedControl.value;
        this.syncLayoutEditor();
      });
      this.layoutRow.querySelectorAll('[data-layout]').forEach(btn => {
        btn.addEventListener('click', () => {
          if(btn.dataset.layout === 'custom'){
            if(Controls.data.custom){
              Controls.data.layout = 'custom';
              Controls.save();
              this.syncSettingsUI();
            }else{
              this.openLayoutEditor();
            }
            Sound.ui();
            return;
          }
          Controls.data.layout = btn.dataset.layout;
          Controls.data.custom = null;
          Controls.save();
          this.syncSettingsUI();
          Sound.ui();
        });
      });
      this.displayRow.querySelectorAll('[data-display]').forEach(btn => {
        btn.addEventListener('click', () => {
          Controls.data.display = btn.dataset.display;
          Controls.save();
          this.syncSettingsUI();
          Sound.ui();
        });
      });
      this.windowRow.querySelectorAll('[data-window]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sizes = { small:[1024,758], standard:[1180,860], large:[1360,1006] };
          const sz = sizes[btn.dataset.window];
          if(sz && window.sfDesktop && window.sfDesktop.resize) window.sfDesktop.resize(sz[0], sz[1]);
          Controls.data.windowSize = btn.dataset.window;
          Controls.save();
          this.syncSettingsUI();
          Sound.ui();
        });
      });
      document.getElementById('layoutSaveBtn').addEventListener('click', () => {
        Sound.ui();
        this.game.saveLayoutEditor();
        this.layoutBar.classList.add('hidden');
        this.openSettings();
      });
      document.getElementById('layoutCancelBtn').addEventListener('click', () => {
        Sound.ui();
        this.game.cancelLayoutEditor();
        this.layoutBar.classList.add('hidden');
        this.openSettings();
      });
      document.getElementById('layoutResetBtn').addEventListener('click', () => {
        Sound.ui();
        this.game.layoutCustom = Object.fromEntries(Object.entries(CONTROL_POS).map(([id,p]) => [id,{...p,size:100}]));
        this.game.endLayoutDrag();
        this.syncLayoutEditor();
      });

      document.querySelectorAll('.codex-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          this.codexTab = btn.dataset.tab;
          document.querySelectorAll('.codex-tab').forEach(b => b.classList.toggle('active', b === btn));
          this.renderCodex();
          Sound.ui();
        });
      });
      this.submitScoreBtn.addEventListener('click', () => this.submitScore());
      document.querySelectorAll('.swatch').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.id === this.selectedColor);
        btn.addEventListener('click', () => {
          this.selectedColor = btn.dataset.id;
          document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b === btn));
          Sound.init(); Sound.ui();
        });
      });
      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === this.selectedDiff);
        btn.addEventListener('click', () => {
          this.selectedDiff = btn.dataset.diff;
          this.game.setDifficulty(this.selectedDiff);
          document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b === btn));
          this.updateMenuStats();
          Sound.init(); Sound.ui();
        });
      });

      this.startBtn.addEventListener('click', () => this.startFromMenu());
      this.nameInput.addEventListener('keydown', e => {
        if(e.key === 'Enter'){ e.preventDefault(); this.startFromMenu(); }
      });
      this.resumeBtn.addEventListener('click', () => { Sound.ui(); this.game.resume(); });
      this.quitBtn.addEventListener('click', () => {
        Sound.ui();
        this.game.saveGame();
        this.hideAll();
        this.game.toMenu();
      });
      this.giveUpBtn.addEventListener('click', () => {
        Sound.ui();
        this.game.clearSave();
        this.hideAll();
        this.game.toMenu();
      });
      this.retryBtn.addEventListener('click', () => {
        Sound.ui();
        this.hideAll();
        this.game.start(this.game.defaultName ? '' : this.game.commander, this.game.paint.id, this.game.difficultyId, this.game.mode, this.game.p1ClassId, this.game.p2ClassId, this.game.gameMode);
      });
      this.menuBtn.addEventListener('click', () => {
        Sound.ui();
        this.hideAll();
        this.game.toMenu();
      });
      this.rewardCards.addEventListener('click', e => {
        const card = e.target.closest('.reward-card');
        if(card) this.game.chooseReward(+card.dataset.index);
      });
      this.feedbackBtn.addEventListener('click', () => {
        Sound.init(); Sound.ui();
        this.openFeedback();
      });
      document.getElementById('fbClose').addEventListener('click', () => { Sound.ui(); this.closeFeedback(); });
      document.getElementById('fbSend').addEventListener('click', () => this.sendFeedback());
      document.getElementById('fbCopy').addEventListener('click', () => this.copyFeedback());
      window.addEventListener('keydown', e => {
        if(e.code === 'Escape' && !this.feedbackEl.classList.contains('hidden')) this.closeFeedback();
        else if(e.code === 'Escape' && this.shareEl && !this.shareEl.classList.contains('hidden')) this.closeShare();
      });

      this.updateMenuStats();
      this.refreshContinue();
      this.syncModeUI();
      this.refreshLanguage();
    },

    drawHangarTank(){
      const canvas=document.getElementById('hangarTank'),g=canvas.getContext('2d');
      canvas.width=1440;canvas.height=720;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,720,360);
      // Original hangar floor: projected service platform and painted bay markings.
      g.fillStyle='#101a1d';g.fillRect(0,0,720,360);
      g.strokeStyle='#30413f';g.lineWidth=1;
      for(let i=-6;i<14;i++){g.beginPath();g.moveTo(i*80,0);g.lineTo(i*80+400,360);g.stroke();}
      for(let i=0;i<9;i++){g.beginPath();g.moveTo(0,i*65);g.lineTo(720,i*65-180);g.stroke();}
      g.fillStyle='#1f302f';g.beginPath();g.moveTo(74,245);g.lineTo(384,105);g.lineTo(679,225);g.lineTo(380,350);g.closePath();g.fill();
      g.strokeStyle='#ae9460';g.setLineDash([18,9]);g.stroke();g.setLineDash([]);
      g.fillStyle='#b8c8bd';g.font='11px monospace';g.fillText('SF / ARMORED DIVISION',24,30);
      g.fillStyle='#8ba79c';g.fillText('BAY 03   //   READY',24,49);
      g.fillStyle='#edbf76';g.font='bold 52px monospace';g.fillText('03',606,69);
      // Original orthographic model: real track separation, a low hull and an independent turret.
      const P=(x,y,z)=>[395+x*.88-y*.64,232+x*.25+y*.37-z*.9];
      const poly=(pts,color)=>{
        g.beginPath();pts.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
        g.fillStyle=color;g.fill();g.strokeStyle='#41586b40';g.lineWidth=.8;g.lineJoin='round';g.stroke();
      };
      const prism=(outline,z,h,top,side)=>{
        for(let i=0;i<outline.length;i++){
          const a=outline[i],b=outline[(i+1)%outline.length];
          poly([[...a,z],[...b,z],[...b,z+h],[...a,z+h]],side);
        }
        poly(outline.map(([x,y])=>[x,y,z+h]),top);
      };
      const line=(pts,color,w=1)=>{
        g.beginPath();pts.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=w;g.stroke();
      };
      const shadow=g.createRadialGradient(393,262,5,393,262,225);shadow.addColorStop(0,'#20364a35');shadow.addColorStop(1,'#20364a00');
      g.fillStyle=shadow;g.beginPath();g.ellipse(393,272,242,65,.12,0,TAU);g.fill();
      const track=(y)=>{
        prism([[-171,y-17],[157,y-17],[178,y-7],[178,y+10],[150,y+18],[-150,y+18],[-176,y+7],[-176,y-5]],0,39,'#46525b','#26343e');
        for(let i=0;i<7;i++){
          const [x,v]=P(-137+i*46,y+19,20);
          g.fillStyle='#73818b';g.beginPath();g.ellipse(x,v,17,17,.04,0,TAU);g.fill();g.strokeStyle='#192d3c';g.lineWidth=3;g.stroke();
          g.fillStyle='#b3bdc2';g.beginPath();g.ellipse(x,v,7,8,0,0,TAU);g.fill();
          g.fillStyle='#394b57';g.beginPath();g.arc(x,v,3,0,TAU);g.fill();
        }
        for(let x=-158;x<164;x+=13){line([[x,y+20,1],[x+5,y+20,8]],'#80909a',2);line([[x,y-15,40],[x,y+14,40]],'#87949c',1.5);}
      };
      track(-71);
      prism([[-164,-65],[157,-65],[177,-43],[173,45],[150,67],[-164,67],[-185,45],[-185,-43]],25,38,'#d4dce0','#71828d');
      poly([[-185,-43,63],[-130,-54,78],[-124,54,78],[-185,45,63]],'#b8c5ce');
      poly([[-130,-54,78],[150,-54,63],[150,54,63],[-124,54,78]],'#e3e8ea');
      track(72);
      // Segmented side skirts leave the road wheels visible.
      for(let x=-148;x<158;x+=51){
        prism([[x,55],[x+46,55],[x+46,94],[x,94]],35,25,'#d9e0e3','#94a4af');
        line([[x+6,95,55],[x+37,95,55]],'#eff3f6',1.3);
      }
      prism([[-163,-95],[162,-95],[162,-52],[-163,-52]],52,10,'#c5cfd5','#83949e');
      for(let i=0;i<11;i++)line([[88+i*5,-41,65],[88+i*5,35,65]],'#74848c',2);
      for(const y of [-45,45]){prism([[-184,y-8],[-169,y-8],[-169,y+8],[-184,y+8]],49,9,'#405768','#667a8a');line([[-185,y-6,56],[-185,y+6,56]],'#ecf8ff',3);}
      // Turret ring and sharply faceted composite armor.
      prism([[-71,-38],[40,-48],[94,-25],[93,37],[26,53],[-74,34]],68,13,'#889da9','#536b79');
      prism([[-81,-34],[-46,-54],[66,-45],[101,-15],[95,27],[43,52],[-57,40],[-87,17]],80,32,'#e6ecee','#899ba8');
      poly([[-81,-34,112],[-46,-54,112],[66,-45,112],[44,-24,124],[-40,-28,124]],'#f4f6f7');
      poly([[-87,17,112],[-57,40,112],[43,52,112],[37,24,124],[-45,17,124]],'#c4d0d8');
      // Armored gun mantlet, thermal sleeve and dark muzzle aperture.
      prism([[-103,-13],[-66,-13],[-66,13],[-103,13]],84,26,'#b2c1cb','#617989');
      prism([[-314,-5],[-101,-5],[-101,5],[-314,5]],96,9,'#d7e0e5','#708593');
      for(const x of [-280,-215,-155])line([[x,-5,105],[x,5,105],[x,5,96]],'#607784',2);
      prism([[-331,-8],[-310,-8],[-310,8],[-331,8]],93,15,'#aabcc8','#4a6273');
      poly([[-332,-5,96],[-332,5,96],[-332,5,104],[-332,-5,104]],'#132837');
      prism([[6,-19],[39,-19],[39,12],[6,12]],114,6,'#9aaebc','#5b7485');
      prism([[-47,-30],[-25,-30],[-25,-16],[-47,-16]],121,10,'#bdcdd7','#507184');
      line([[-47,-30,126],[-25,-30,126]],'#178fe0',3);
      line([[66,24,114],[71,24,173]],'#526c7e',1.4);
      line([[-145,96,48],[-94,96,48]],'#208cda',3);
      const [tx,ty]=P(-35,95,46);g.fillStyle='#4f6575';g.font='600 9px '+FONT_NUM;g.fillText('SF / 01',tx,ty);
      g.fillStyle='#657d91';g.font='9px '+FONT_NUM;g.textAlign='right';g.fillText('SF—01  /  MULTIROLE ARMORED PLATFORM',678,337);
    },

    startFromMenu(){
      if(this.game.state !== 'menu') return;
      Sound.init();
      Sound.ui();
      const name = this.game.defaultName ? '' : this.nameInput.value;
      this.hideAll();
      this.game.start(name, this.selectedColor, this.selectedDiff, this.selectedMode, this.selectedClass1, this.selectedClass2, this.selectedGameMode);
      if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    },

    syncModeUI(){
      if(this.p2ClassWrap) this.p2ClassWrap.classList.toggle('hidden', this.selectedMode !== 'coop');
      this.updateClassNote();
      const gm = GAME_MODES[this.selectedGameMode] || GAME_MODES.campaign;
      document.getElementById('commandLoadout')?.classList.toggle('hidden',gm.id!=='campaign');
      if(this.modeRow){
        this.modeRow.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === this.selectedMode));
      }
      if(this.gameModeRow){
        this.gameModeRow.querySelectorAll('.gm-btn').forEach(b => b.classList.toggle('active', b.dataset.gamemode === gm.id));
      }
      if(this.gameModeNote) this.gameModeNote.textContent = (gm.note || gm.desc) + (gm.id !== 'campaign' ? ' · 3V3 SQUAD' : '');
      if(this.rankBadge){
        const ri = RankStore.info();
        const val = this.rankBadge.querySelector('b');
        const meta = this.rankBadge.querySelector('em');
        if(val) val.textContent = ri.name;
        if(meta) meta.textContent = ri.rp + ' RP · ' + ri.wins + 'W ' + ri.losses + 'L';
        this.rankBadge.style.setProperty('--rank', ri.color);
        this.rankBadge.classList.toggle('rank-focus', !!gm.ranked);
      }
    },

    updateClassNote(){
      const a = PLAYER_CLASSES[this.selectedClass1] || PLAYER_CLASSES.assault;
      const b = PLAYER_CLASSES[this.selectedClass2] || PLAYER_CLASSES.engineer;
      this.classNote.textContent = this.selectedMode === 'coop'
        ? 'P1 ' + a.name + '：' + a.ult.name + ' / ' + a.tactical.name + ' · P2 ' + b.name + '：' + b.ult.name + ' / ' + b.tactical.name
        : a.name + '：' + a.ult.name + ' · 战术 ' + a.tactical.name + ' · ' + a.passive;
    },

    continueGame(){
      const data = this.game.readSave();
      if(!data){ this.refreshContinue(); return; }
      Sound.init(); Sound.ui();
      this.hideAll();
      this.game.restoreSave(data);
    },

    refreshContinue(){
      const data = this.game.readSave();
      if(!data){ this.continueBtn.classList.add('hidden'); return; }
      const diff = DIFFICULTIES[data.difficultyId] || DIFFICULTIES.normal;
      const gm = GAME_MODES[data.gameMode] || GAME_MODES.campaign;
      const when = new Date(data.savedAt || Date.now());
      const pad = n => String(n).padStart(2,'0');
      const modeText = data.mode === 'coop' ? '双人' : '单人';
      const progressText = gm.id === 'campaign' ? ('第 ' + data.wave + ' 波') : gm.name;
      this.continueMeta.textContent = diff.name + ' · ' + modeText + ' · ' + progressText + ' · ' +
        pad(when.getMonth()+1) + '/' + pad(when.getDate()) + ' ' + pad(when.getHours()) + ':' + pad(when.getMinutes());
      this.continueBtn.classList.remove('hidden');
    },

    openSettings(){
      this.hideAll();
      this.syncSettingsUI();
      if(this.settingsEl) this.settingsEl.classList.remove('hidden');
    },

    closeSettings(){
      this.hideAll();
      this.showMenu(true);
    },

    syncSettingsUI(){
      if(!this.settingsEl) return;
      document.getElementById('qualitySelect').value=Controls.data.quality;
      this.schemeRow.querySelectorAll('[data-scheme]').forEach(b => b.classList.toggle('active', b.dataset.scheme === Controls.data.scheme));
      this.layoutRow.querySelectorAll('[data-layout]').forEach(b => b.classList.toggle('active', b.dataset.layout === Controls.data.layout));
      this.displayRow.querySelectorAll('[data-display]').forEach(b => b.classList.toggle('active', b.dataset.display === Controls.data.display));
      this.windowRow.querySelectorAll('[data-window]').forEach(b => b.classList.toggle('active', b.dataset.window === Controls.data.windowSize));
      if(this.windowSizeWrap) this.windowSizeWrap.classList.toggle('hidden', !(window.sfDesktop && window.sfDesktop.isDesktop));
    },

    syncLayoutEditor(){
      const id = this.game.layoutSelected || 'move';
      const size = Controls.size(id, this.game.layoutCustom);
      this.layoutSelectedControl.value = id;
      this.layoutControlSize.value = size;
      this.layoutControlSizeVal.textContent = size + '%';
    },

    openLayoutEditor(){
      this.hideAll();
      const custom = {};
      for(const id of ['move','fire','skill','ult','tac']){
        const q = Controls.pos(id);
        custom[id] = { x:q.x / VIEW_W, y:q.y / VIEW_H, size:Controls.size(id) };
      }
      this.game.layoutCustom = custom;
      this.game.layoutEditing = true;
      this.game.layoutDrag = null;
      this.game.layoutSelected = 'move';
      this.syncLayoutEditor();
      if(this.layoutBar) this.layoutBar.classList.remove('hidden');
    },

    hideAll(){
      document.getElementById('stage').classList.remove('menu-open');
      this.menuEl.classList.add('hidden');
      this.pauseEl.classList.add('hidden');
      this.overEl.classList.add('hidden');
      this.rewardEl.classList.add('hidden');
      this.feedbackEl.classList.add('hidden');
      this.codexEl.classList.add('hidden');
      this.leaderboardEl.classList.add('hidden');
      if(this.settingsEl) this.settingsEl.classList.add('hidden');
      if(this.layoutBar) this.layoutBar.classList.add('hidden');
      if(this.shareEl) this.shareEl.classList.add('hidden');
    },

    showMenu(preserveSelection=false){
      this.hideAll();
      document.getElementById('stage').classList.add('menu-open');
      Sound.setMusicScene('menu');
      this.menuEl.classList.remove('hidden');
      if(!preserveSelection){
        this.nameInput.value = this.game.commander;
        this.selectedColor = this.game.paint.id;
        this.selectedDiff = this.game.difficultyId;
        this.selectedMode = this.game.mode;
        this.selectedGameMode = GAME_MODES[this.game.gameMode] ? this.game.gameMode : 'campaign';
        this.selectedClass1 = this.game.p1ClassId;
        this.selectedClass2 = this.game.p2ClassId;
      }
      document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b.dataset.id === this.selectedColor));
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === this.selectedDiff));
      if(this.modeRow) this.modeRow.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === this.selectedMode));
      if(this.classRow1) this.classRow1.querySelectorAll('.class-btn').forEach(b => b.classList.toggle('active', b.dataset.class === this.selectedClass1));
      if(this.classRow2) this.classRow2.querySelectorAll('.class-btn').forEach(b => b.classList.toggle('active', b.dataset.class === this.selectedClass2));
      this.syncModeUI();
      this.refreshContinue();
      this.updateMenuStats();
    },

    showPause(){
      this.pauseEl.classList.remove('hidden');
      const combos = COMBOS.filter(c => this.game.comboFlags && this.game.comboFlags[c.id]).map(c => c.name);
      const classes = this.game.players.map((p, i) => p && p.classCfg ? ('P' + (i+1) + ' ' + p.classCfg.name) : '').filter(Boolean);
      const skillCombos = this.game.players.map(p => { const c = this.game.skillComboFor(p); return c ? c.name : ''; }).filter(Boolean);
      const tacCombos = this.game.players.map(p => { const c = this.game.tacticalComboFor(p); return c ? c.name : ''; }).filter(Boolean);
      this.modsSummary.textContent = '模式：' + this.game.modeCfg.name + (this.game.isMatchMode()
        ? ' · 剩余 ' + Math.ceil((this.game.match && this.game.match.timeLeft) || 0) + ' 秒'
        : ' · 第 ' + this.game.wave + ' 波') +
        (classes.length ? '\n座驾：' + classes.join(' · ') : '') +
        '\n改装：' + (this.game.isMatchMode() ? '仅核心战役可用' : this.game.modSummary()) +
        '\n组合技：' + (combos.length ? combos.join(' · ') : '尚未激活') +
        '\n技能联动：' + (skillCombos.length ? skillCombos.join(' · ') : '尚未满足条件') +
        '\n战术联动：' + (tacCombos.length ? tacCombos.join(' · ') : '尚未满足条件');
      this.modsSummary.textContent += '\n\n'+tr('击败敌军拾取增强，同类拾取升级，最高 Lv.3。')+'\n'+this.game.players.map((p,i)=>
        'P'+(i+1)+' · '+(Object.entries(BUFFS).filter(([id])=>buffLevel(p,id)).map(([id,b])=>
          tr(b.name)+' Lv.'+buffLevel(p,id)+' · '+this.game.buffStatus(p,id)+'\n'+tr(b.desc)).join('\n')||tr('尚未拾取增强'))).join('\n\n');
      const towers=this.game.defenseTowers||[];
      this.modsSummary.textContent+='\n\n'+tr('防御塔 我方')+' '+towers.filter(t=>t.team==='player'&&t.hp>0).length+' · '+tr('敌方')+' '+towers.filter(t=>t.team!=='player'&&t.hp>0).length;
    },

    hidePause(){
      this.pauseEl.classList.add('hidden');
    },

    openFeedback(){
      this.hideAll();
      this.feedbackEl.classList.remove('hidden');
      this.fbName.value = this.game.commander || '';
      this.fbType.value = '玩法建议';
      this.fbText.value = '';
      this.fbError.classList.add('hidden');
      this.fbStatus.classList.add('hidden');
      this.fbStatus.textContent = '';
    },

    closeFeedback(){
      this.feedbackEl.classList.add('hidden');
      this.showMenu();
    },

    feedbackBody(){
      const name = this.fbName.value.trim() || '匿名指挥官';
      const type = this.fbType.value;
      const g = this.game;
      const gmName = (g.modeCfg && g.modeCfg.name) || '核心战役';
      const progress = g.state === 'menu'
        ? '主菜单'
        : (gmName + ' · ' + (g.gameMode === 'campaign'
          ? ('第 ' + Math.max(1, g.wave) + ' 波')
          : ('剩余 ' + Math.ceil((g.match && g.match.timeLeft) || 0) + ' 秒')) + ' · ' + g.difficulty.name + '难度');
      return [
        '【钢铁前线 · 玩家反馈】',
        '反馈类型：' + type,
        '称呼：' + name,
        '游戏版本：v' + VERSION,
        '游戏进度：' + progress,
        '',
        '反馈内容：',
        this.fbText.value.trim(),
        '',
        '—— 由《钢铁前线》玩家反馈表单生成'
      ].join('\n');
    },

    sendFeedback(){
      if(this.fbText.value.trim().length < 2){
        this.fbError.classList.remove('hidden');
        this.fbStatus.classList.add('hidden');
        this.fbText.focus();
        return;
      }
      this.fbError.classList.add('hidden');
      const name = this.fbName.value.trim() || '匿名指挥官';
      const subject = '[钢铁前线反馈] ' + this.fbType.value + ' - ' + name;
      const href = 'mailto:hublot_zhang@163.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(this.feedbackBody());
      this.fbMailLink.href = href;
      this.fbStatus.textContent = '正在打开邮箱客户端……若未弹出，请点击“复制反馈内容”并发送至 hublot_zhang@163.com。';
      this.fbStatus.classList.remove('hidden');
      try { this.fbMailLink.click(); } catch(e) {}
    },

    async copyFeedback(){
      if(this.fbText.value.trim().length < 2){
        this.fbError.classList.remove('hidden');
        this.fbStatus.classList.add('hidden');
        this.fbText.focus();
        return;
      }
      this.fbError.classList.add('hidden');
      const text = '收件人：hublot_zhang@163.com\n主题：[钢铁前线反馈] ' +
        this.fbType.value + '\n\n' + this.feedbackBody();
      let ok = false;
      try{
        await navigator.clipboard.writeText(text);
        ok = true;
      }catch(e){}
      if(!ok){
        try{
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        }catch(e){}
      }
      this.fbStatus.textContent = ok
        ? '已复制反馈内容，请粘贴到邮件中发送至 hublot_zhang@163.com。'
        : '复制失败，请手动发送至 hublot_zhang@163.com。';
      this.fbStatus.classList.remove('hidden');
    },

    /* ==========================================================
       分享 / Share kit
    ========================================================== */
    shareUrl(){
      const fallback = 'https://hublotcheung.github.io/steel-frontier/';
      try{
        const u = new URL(location.href);
        if(/^https?:$/.test(u.protocol) && !/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(u.hostname)){
          return u.origin + u.pathname;
        }
      }catch(e){}
      return fallback;
    },

    buildQrCanvas(text, size){
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const g = canvas.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0,0,size,size);
      if(typeof window.qrcode !== 'function') return canvas;
      try{
        const qr = window.qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        const n = qr.getModuleCount();
        const pad = Math.round(size * 0.085);
        const cell = (size - pad * 2) / n;
        g.fillStyle = '#05090f';
        for(let y=0;y<n;y++){
          for(let x=0;x<n;x++){
            if(qr.isDark(x,y)) g.fillRect(Math.floor(pad + x*cell), Math.floor(pad + y*cell), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }catch(e){}
      return canvas;
    },

    renderShareQr(){
      if(!this.qrCanvas) return;
      this.qrCanvas.width = 520;
      this.qrCanvas.height = 520;
      const g = this.qrCanvas.getContext('2d');
      g.clearRect(0,0,520,520);
      g.drawImage(this.buildQrCanvas(this.shareUrl(), 520), 0, 0);
    },

    setShareStatus(msg, error){
      if(!this.shareStatus) return;
      this.shareStatus.textContent = msg;
      this.shareStatus.style.color = error ? '#ff7b86' : '#7f96a3';
    },

    collectShareData(mode){
      const g = this.game;
      if(mode === 'over'){
        return {
          commander: g.commander || tr('指挥官'),
          modeName: (g.modeCfg || GAME_MODES.campaign).name,
          diffName: g.difficulty.name,
          score: g.score || 0,
          wave: g.wave || 0,
          kills: g.kills || 0,
          accuracy: g.accuracy(),
          result: g.victory ? '胜利' : (g.draw ? '平局' : '战斗结束')
        };
      }
      const gm = GAME_MODES[this.selectedGameMode] || GAME_MODES.campaign;
      const diff = DIFFICULTIES[this.selectedDiff] || DIFFICULTIES.normal;
      return {
        commander: g.commander || tr('指挥官'),
        modeName: gm.name,
        diffName: diff.name,
        score: g.high || 0,
        wave: g.highWave || 0,
        kills: null,
        accuracy: null,
        result: '最高战绩'
      };
    },

    openShare(mode){
      this.shareReturn = mode === 'over' ? 'over' : 'menu';
      this.shareData = this.collectShareData(mode);
      this.hideAll();
      this.shareEl.classList.remove('hidden');
      if(this.shareLink) this.shareLink.value = this.shareUrl();
      this.renderShareQr();
      this.setShareStatus('链接通过 GitHub Pages 托管，打开即可游玩。');
    },

    closeShare(){
      if(!this.shareEl) return;
      this.shareEl.classList.add('hidden');
      if(this.shareReturn === 'over'){
        this.overEl.classList.remove('hidden');
      }else{
        this.showMenu();
      }
    },

    async copyShareLink(){
      const url = this.shareUrl();
      let ok = false;
      try{
        if(navigator.clipboard && navigator.clipboard.writeText){
          await navigator.clipboard.writeText(url);
          ok = true;
        }
      }catch(e){}
      if(!ok && this.shareLink){
        try{
          this.shareLink.removeAttribute('readonly');
          this.shareLink.select();
          this.shareLink.setSelectionRange(0, url.length);
          ok = document.execCommand('copy');
          this.shareLink.setAttribute('readonly','readonly');
        }catch(e){ ok = false; }
      }
      this.setShareStatus(ok ? '已复制游戏链接，快分享给朋友吧。' : '复制失败，请手动选择链接复制。', !ok);
    },

    async systemShare(){
      const url = this.shareUrl();
      const payload = {
        title: tr('钢铁前线'),
        text: tr('把战场链接分享给朋友，一起守住核心。欢迎通过 GitHub 参与开发。'),
        url
      };
      if(navigator.share){
        try{
          await navigator.share(payload);
          this.setShareStatus('已打开系统分享。');
          return;
        }catch(e){
          if(e && e.name === 'AbortError') return;
        }
      }
      await this.copyShareLink();
      if(!navigator.share) this.setShareStatus('当前浏览器不支持系统分享，已复制游戏链接。');
    },

    roundRectPath(g,x,y,w,h,r){
      roundRect(g,x,y,w,h,r);
    },

    buildScoreCard(){
      const d = this.shareData || this.collectShareData('menu');
      const W = 1200, H = 630;
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const g = canvas.getContext('2d');
      const bg = g.createLinearGradient(0,0,W,H);
      bg.addColorStop(0,'#07131f'); bg.addColorStop(.55,'#050a12'); bg.addColorStop(1,'#0a1c28');
      g.fillStyle = bg; g.fillRect(0,0,W,H);
      g.strokeStyle = 'rgba(90,200,215,.07)'; g.lineWidth = 1;
      for(let x=0;x<W;x+=48){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,H); g.stroke(); }
      for(let y=0;y<H;y+=48){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
      g.fillStyle = '#45e6d0'; g.fillRect(0,0,9,H);
      g.fillStyle = 'rgba(255,182,72,.9)'; g.fillRect(0,H-6,W,6);
      g.strokeStyle = 'rgba(69,230,208,.45)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(56,64); g.lineTo(56,42); g.lineTo(100,42); g.stroke();
      g.beginPath(); g.moveTo(W-56,64); g.lineTo(W-56,42); g.lineTo(W-100,42); g.stroke();

      g.textAlign = 'left';
      g.fillStyle = '#e9f6ff';
      g.font = '900 50px ' + FONT_UI;
      g.fillText(tr('钢铁前线'), 64, 112);
      g.fillStyle = '#5fd8cb'; g.font = '800 17px ' + FONT_NUM;
      g.fillText('STEEL FRONTIER  //  BATTLE REPORT', 66, 142);

      g.fillStyle = 'rgba(69,230,208,.12)';
      this.roundRectPath(g, 64, 170, 190, 34, 6);
      g.fill();
      g.strokeStyle = 'rgba(69,230,208,.5)'; g.lineWidth = 1;
      this.roundRectPath(g, 64, 170, 190, 34, 6); g.stroke();
      g.fillStyle = '#7ef6e5'; g.font = '800 14px ' + FONT_UI;
      g.fillText(tr(d.result), 84, 193);

      g.fillStyle = '#7f98ad'; g.font = '700 14px ' + FONT_UI;
      g.fillText(tr('得分'), 66, 255);
      g.fillStyle = '#ffcf5c'; g.font = '900 92px ' + FONT_NUM;
      g.fillText(fmt(d.score || 0), 62, 346);

      const stats = [
        [tr('模式'), tr(d.modeName)],
        [tr('难度'), tr(d.diffName)],
        [tr('波次'), String(d.wave || 0)],
        [tr('命中率'), d.accuracy == null ? '—' : (d.accuracy + '%')]
      ];
      stats.forEach((s,i) => {
        const x = 66 + i * 186;
        g.fillStyle = '#6f899b'; g.font = '700 12px ' + FONT_UI;
        g.fillText(s[0], x, 410);
        g.fillStyle = '#e9f6ff'; g.font = '800 22px ' + FONT_UI;
        let text = s[1];
        while(text.length > 1 && g.measureText(text).width > 168) text = text.slice(0, -1);
        g.fillText(text, x, 442);
      });

      g.fillStyle = '#8fa8b9'; g.font = '700 18px ' + FONT_UI;
      const cmdr = d.commander || '—';
      const cmdrLabel = tr('指挥官');
      g.fillText(cmdr === cmdrLabel ? cmdr : cmdrLabel + ' · ' + cmdr, 66, 536);
      g.fillStyle = '#526975'; g.font = '500 12px ' + FONT_NUM;
      g.fillText('© 2026 HUBLOT CHEUNG · NONCOMMERCIAL', 66, 580);

      const qr = this.buildQrCanvas(this.shareUrl(), 460);
      const qx = W - 376, qy = 146, qs = 280;
      g.fillStyle = 'rgba(255,255,255,.96)';
      this.roundRectPath(g, qx, qy, qs, qs, 18); g.fill();
      g.drawImage(qr, qx + 22, qy + 22, qs - 44, qs - 44);
      g.textAlign = 'center';
      g.fillStyle = '#7ef6e5'; g.font = '800 17px ' + FONT_NUM;
      g.fillText('SCAN TO PLAY', qx + qs/2, qy + qs + 38);
      g.fillStyle = '#6f899b'; g.font = '600 12px ' + FONT_UI;
      g.fillText(tr('扫码进入战场'), qx + qs/2, qy + qs + 62);
      g.textAlign = 'left';
      return canvas;
    },

    canvasToFile(canvas, name){
      return new Promise(resolve => {
        try{
          canvas.toBlob(blob => {
            if(!blob) return resolve(null);
            try{ resolve(new File([blob], name, { type:'image/png' })); }
            catch(e){ resolve(null); }
          }, 'image/png');
        }catch(e){ resolve(null); }
      });
    },

    saveCanvas(canvas, name){
      try{
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        return true;
      }catch(e){ return false; }
    },

    async shareScoreCard(){
      const canvas = this.buildScoreCard();
      const file = await this.canvasToFile(canvas, 'steel-frontier-score.png');
      if(file && navigator.canShare && navigator.canShare({ files:[file] })){
        try{
          await navigator.share({
            files:[file],
            title: tr('钢铁前线'),
            text: tr('我的钢铁前线战绩')
          });
          this.setShareStatus('成绩卡片已分享。');
          return;
        }catch(e){
          if(e && e.name === 'AbortError') return;
        }
      }
      if(this.saveCanvas(canvas, 'steel-frontier-score.png')){
        this.setShareStatus('成绩卡片已下载，可直接分享。');
      }else{
        this.setShareStatus('浏览器不支持下载，请截图分享。', true);
      }
    },

    downloadShareQr(){
      const size = 1024, padTop = 74, capH = 180;
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size + padTop + capH;
      const g = canvas.getContext('2d');
      g.fillStyle = '#e9f2f4'; g.fillRect(0,0,canvas.width,canvas.height);
      g.fillStyle = '#071018'; g.fillRect(0,0,canvas.width,padTop);
      g.fillStyle = '#7ef6e5'; g.font = '800 30px ' + FONT_NUM;
      g.textAlign = 'center';
      g.fillText('STEEL FRONTIER  //  SCAN TO PLAY', size/2, 48);
      g.drawImage(this.buildQrCanvas(this.shareUrl(), size - 120), 60, padTop + 10, size - 120, size - 120);
      g.fillStyle = '#0a2028'; g.font = '800 34px ' + FONT_UI;
      g.fillText(tr('钢铁前线'), size/2, size + padTop + 18);
      g.fillStyle = '#48626d'; g.font = '600 20px ' + FONT_UI;
      g.fillText(tr('扫码进入战场'), size/2, size + padTop + 54);
      g.fillStyle = '#6b8792'; g.font = '500 16px ' + FONT_NUM;
      g.fillText('© 2026 HUBLOT CHEUNG · NONCOMMERCIAL', size/2, size + padTop + 96);
      if(this.saveCanvas(canvas, 'steel-frontier-qr.png')){
        this.setShareStatus('二维码已下载，可用于海报或社交平台。');
      }else{
        this.setShareStatus('浏览器不支持下载，请截图保存。', true);
      }
    },

    openCodex(){
      this.hideAll();
      this.codexEl.classList.remove('hidden');
      this.codexTab = 'upgrades';
      document.querySelectorAll('.codex-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === 'upgrades'));
      this.renderCodex();
    },

    closeCodex(){
      this.codexEl.classList.add('hidden');
      this.showMenu(true);
    },

    renderCodex(){
      if(this.codexTab === 'buffs'){
        this.codexBody.innerHTML='<p>'+tr('击败敌军拾取增强，同类拾取升级，最高 Lv.3。')+'</p><p>'+tr('普通敌军 22% · 重装 40% · 首领必掉；本局持续，双人独立。')+'</p><div class="codex-grid">'+
          Object.entries(BUFFS).map(([id,b])=>'<div class="combo-card" style="--c:'+b.color+'"><div class="cc-name">'+b.icon+' '+tr(b.name)+'</div><div class="cc-req">Lv.1 / Lv.2 / Lv.3</div><div class="cc-desc">'+tr(b.desc)+'</div><div class="cc-req">'+tr('战斗识别')+' · '+tr(MODULE_VISUALS['buff_'+id][1])+'</div></div>').join('')+'</div>';
      }else if(this.codexTab === 'combos'){
        this.codexBody.innerHTML = '<div class="codex-grid">' + COMBOS.map(c =>
          '<div class="combo-card" style="--c:' + c.color + '">' +
            '<div class="cc-name">' + c.name + '</div>' +
            '<div class="cc-req">' + c.reqText + '</div>' +
            '<div class="cc-desc">' + c.desc + '</div>' +
            '<div class="cc-req">' + tr('战斗识别') + ' · ' + tr(MODULE_VISUALS[c.id][1]) + '</div>' +
          '</div>'
        ).join('') + '</div>';
      }else if(this.codexTab === 'skills'){
        this.codexBody.innerHTML =
          '<div class="codex-grid">' + PLAYER_CLASS_ORDER.map(id => {
            const c = PLAYER_CLASSES[id];
            return '<div class="combo-card" style="--c:' + c.color + '">' +
              '<div class="cc-name">' + c.name + ' · ' + c.en + '</div>' +
              '<div class="cc-req">被动：' + c.passive + '</div>' +
              '<div class="cc-desc"><b>Q ' + c.skill.name + '</b>（' + c.skill.cd + 's）<br>' + c.skill.desc +
              '<br><b>R ' + c.ult.name + '</b>（' + c.ult.cd + 's / ' + c.ult.duration + 's）<br>' + c.ult.desc +
              '<br><b>E ' + c.tactical.name + '</b>（' + c.tactical.cd + 's / 战术）<br>' + c.tactical.desc + '</div>' +
            '</div>';
          }).join('') + '</div>' +
          '<div style="margin:14px 0 8px;font-size:10px;letter-spacing:.14em;color:#8fa8b9">技能联动</div>' +
          '<div class="codex-grid">' + SKILL_COMBOS.map(c =>
            '<div class="combo-card" style="--c:' + c.color + '">' +
              '<div class="cc-name">' + c.name + '</div>' +
              '<div class="cc-req">' + c.reqText + '</div>' +
              '<div class="cc-desc">' + c.desc + '</div>' +
              '<div class="cc-req">' + tr('战斗识别') + ' · ' + tr(MODULE_VISUALS[c.id][1]) + '</div>' +
            '</div>'
          ).join('') + '</div>' +
          '<div style="margin:14px 0 8px;font-size:10px;letter-spacing:.14em;color:#8fa8b9">战术联动</div>' +
          '<div class="codex-grid">' + TACTICAL_COMBOS.map(c =>
            '<div class="combo-card" style="--c:' + c.color + '">' +
              '<div class="cc-name">' + c.name + '</div>' +
              '<div class="cc-req">' + c.reqText + '</div>' +
              '<div class="cc-desc">' + c.desc + '</div>' +
              '<div class="cc-req">' + tr('战斗识别') + ' · ' + tr(MODULE_VISUALS[c.id][1]) + '</div>' +
            '</div>'
          ).join('') + '</div>' +
          '<div style="margin:14px 0 8px;font-size:10px;letter-spacing:.14em;color:#8fa8b9">敌方机甲变形</div>' +
          '<div class="codex-grid">' + Object.keys(ENEMY_FORMS).map(id => {
            const f = ENEMY_FORMS[id];
            const e = ENEMY_TYPES[id];
            return '<div class="codex-item" style="--c:' + f.color + '">' +
              '<div class="ci-icon">' + e.name.slice(0,1) + '</div>' +
              '<div><div class="ci-name">' + e.name + ' → ' + f.name + '</div>' +
              '<div class="ci-meta">耐久 ' + Math.round(f.threshold * 100) + '% 触发 · 机甲 ' + f.duration + 's · ' + e.skill + '</div>' +
              '<div class="ci-desc">' + f.note + '</div></div>' +
            '</div>';
          }).join('') + '</div>';
      }else{
        this.codexBody.innerHTML = '<div class="codex-grid">' + UPGRADES.map(u =>
          '<div class="codex-item" style="--c:' + u.color + '">' +
            '<div class="ci-icon">' + u.icon + '</div>' +
            '<div><div class="ci-name">' + u.name + '</div>' +
            '<div class="ci-meta">' + u.rarity + ' · ' + (u.max > 10 ? '可重复补给' : '最多 ' + u.max + ' 级') + '</div>' +
            '<div class="ci-desc">' + u.desc + '</div><div class="ci-meta">' + tr('战斗识别') + ' · ' + tr(MODULE_VISUALS[u.id][1]) + '</div></div>' +
          '</div>'
        ).join('') + '</div>';
      }
    },

    openLeaderboard(){
      this.hideAll();
      this.leaderboardEl.classList.remove('hidden');
      this.lbApiBase.value = Leaderboard.base();
      this.lbDiff.value = 'normal';
      this.lbMode.value = 'all';
      this.loadLeaderboard();
    },

    closeLeaderboard(){
      this.leaderboardEl.classList.add('hidden');
      this.showMenu(true);
    },

    async loadLeaderboard(){
      if(!Leaderboard.isReady()){
        this.lbStatus.className = 'lb-status err';
        this.lbStatus.textContent = '尚未配置排行榜服务器。请在上方填写已部署的 API 地址（例如 http://localhost:8080），或通过 HTTP 托管本游戏。';
        this.lbList.innerHTML = '<div class="lb-empty">未连接服务器 · 不展示任何演示数据</div>';
        return;
      }
      this.lbStatus.className = 'lb-status';
      this.lbStatus.textContent = '正在连接真实排行榜服务器……';
      this.lbList.innerHTML = '';
      try{
        const data = await Leaderboard.fetchScores({
          difficulty:this.lbDiff.value,
          mode:this.lbMode.value,
          limit:50
        });
        if(!data.entries.length){
          this.lbStatus.textContent = '已连接 · 共 0 条真实记录';
          this.lbList.innerHTML = '<div class="lb-empty">服务器暂无符合条件的真实成绩。<br>完成一局并上传，即可成为第一条记录。</div>';
          return;
        }
        this.lbStatus.textContent = '已连接 · 共 ' + data.total + ' 条真实记录 · 显示前 ' + data.entries.length + ' 名';
        const diffName = id => (DIFFICULTIES[id] ? DIFFICULTIES[id].name : id);
        this.lbList.innerHTML =
          '<div class="lb-row head"><span>RANK</span><span>指挥官 / 数据</span><span style="text-align:right">SCORE</span><span style="text-align:right">WAVE</span></div>' +
          data.entries.map((e, i) =>
            '<div class="lb-row">' +
              '<span class="lb-rank">#' + (i + 1) + '</span>' +
              '<span class="lb-name">' + escapeHtml(e.name) + '<small>' + diffName(e.difficulty) + ' · ' + (e.mode === 'coop' ? '双人' : '单人') + ' · 命中 ' + (e.accuracy == null ? 0 : e.accuracy) + '%</small></span>' +
              '<span class="lb-score">' + fmt(e.score) + '</span>' +
              '<span class="lb-wave">' + e.wave + '</span>' +
            '</div>'
          ).join('');
      }catch(err){
        this.lbStatus.className = 'lb-status err';
        let msg = '无法连接排行榜服务器（' + (err.message || err) + '）。';
        if(err.message === 'NO_SERVER') msg = '未配置服务器地址。';
        else if(err.status === 429) msg = '提交过于频繁，请稍后再试。';
        this.lbStatus.textContent = msg + ' 请确认 API 地址、HTTPS/CORS 与后端运行状态。';
        this.lbList.innerHTML = '<div class="lb-empty">连接失败 · 不展示任何演示数据</div>';
      }
    },

    async submitScore(){
      const g = this.game;
      if(g.state !== 'gameover') return;
      if(g.isMatchMode()){
        this.submitStatus.textContent = '线上排行榜仅收录核心战役成绩。';
        return;
      }
      if(g.scoreSubmitted){
        this.submitStatus.textContent = '本局成绩已经上传。';
        return;
      }
      if(!Leaderboard.isReady()){
        this.submitStatus.textContent = '尚未配置排行榜服务器，请先填写 API 地址。';
        this.openLeaderboard();
        return;
      }
      this.submitScoreBtn.disabled = true;
      this.submitScoreBtn.textContent = '正在上传……';
      this.submitStatus.textContent = '正在向真实服务器提交成绩……';
      try{
        const res = await Leaderboard.submit({
          name:g.commander, score:g.score, wave:g.wave,
          difficulty:g.difficultyId, mode:g.mode,
          kills:g.kills, accuracy:g.accuracy(), durationSec:Math.max(10, Math.round(g.time || 0))
        });
        g.scoreSubmitted = true;
        this.submitScoreBtn.textContent = '已上传';
        this.submitStatus.textContent = '上传成功 · 当前排名第 ' + (res.rank || 1) + ' 名（可在排行榜中查看真实记录）';
      }catch(err){
        this.submitScoreBtn.disabled = false;
        this.submitScoreBtn.textContent = '重新上传';
        let msg = '上传失败：' + (err.message || err);
        if(err.status === 429) msg = '上传过于频繁（同一网络每 10 秒只能提交一次），请稍后重试。';
        else if(err.status === 400) msg = '成绩未通过服务器校验：' + ((err.data && err.data.error) || '数据格式不正确');
        else if(err.message === 'NO_SERVER') msg = '未配置排行榜服务器。';
        this.submitStatus.textContent = msg;
      }
    },

    showReward(choices, levels, wave, theme){
      this.hideAll();
      this.rewardEl.classList.remove('hidden');
      const activeCombos = COMBOS.filter(c => this.game.comboFlags[c.id]).map(c => c.name);
      this.rewardSub.textContent = '第 ' + wave + ' 波肃清 · ' + theme.name + ' · 选择一项改装继续' +
        (activeCombos.length ? ' · 已激活：' + activeCombos.join(' / ') : '');
      this.rewardCards.innerHTML = choices.map((u, i) => {
        const lv = levels[u.id] || 0;
        const synergy=this.game.upgradeSynergies(u);
        const lvText = u.max > 10 ? '补给' : 'Lv.' + (lv + 1) + ' / ' + u.max;
        return '<button class="reward-card" data-index="' + i + '" style="--c:' + u.color + '">' +
          '<span class="rc-key">[' + (i + 1) + ']</span>' +
          '<div class="rc-top"><span class="rc-rarity">' + u.rarity + '</span><span class="rc-level">' + lvText + '</span></div>' +
          '<div class="rc-icon">' + u.icon + '</div>' +
          '<div class="rc-body"><div class="rc-name">' + u.name + '</div>' +
          '<div class="rc-desc">' + u.desc + '</div>' +
          '<div class="rc-route">'+this.game.upgradeRoute(u.id).name+'</div>'+
          (synergy.length?'<div class="rc-synergy">联动就绪 · '+synergy.map(c=>c.name).join(' / ')+'</div>':'')+'</div>' +
          '</button>';
      }).join('');
      applyTranslations(this.rewardEl);
    },

    hideReward(){
      this.rewardEl.classList.add('hidden');
    },

    showGameOver(game){
      this.hideAll();
      this.overEl.classList.remove('hidden');
      const isMatch = !!(game.isMatchMode && game.isMatchMode());
      const gm = game.modeCfg || GAME_MODES.campaign;
      const m = game.match || {};
      const zone = game.zone || { holdP:0, holdE:0 };
      if(isMatch){
        this.overEyebrow.textContent = gm.en + ' · ' + game.difficulty.name + (game.mode === 'coop' ? ' · CO-OP' : ' · SOLO');
      }else{
        this.overEyebrow.textContent = (game.victory ? 'MISSION COMPLETE · ' : 'BATTLE REPORT · ') + game.difficulty.name + (game.mode === 'coop' ? ' · CO-OP' : '') + ' · RANK ' + scoreRank(game.score);
      }
      this.overTitle.textContent = game.overReason || (isMatch ? '战斗结束' : '防线失守');
      this.overTitle.className = game.victory ? 'success' : (game.draw ? '' : 'fail');
      if(isMatch){
        let detail;
        if(game.gameMode === 'football'){
          detail = '比分 ' + ((m.goals && m.goals[0]) || 0) + ' : ' + ((m.goals && m.goals[1]) || 0);
        }else if(game.gameMode === 'zone'){
          detail = '守卫 ' + zone.holdP.toFixed(1) + 's · 敌方 ' + zone.holdE.toFixed(1) + 's';
        }else{
          detail = '击杀 ' + (m.playerScore || 0) + ' : ' + (m.enemyScore || 0);
        }
        this.overSub.textContent = gm.name + ' · ' + game.theme.name + (game.overSubEn ? ' · ' + game.overSubEn : '') + ' · ' + detail
          + ((game.allies && game.allies.length) ? ' · SQUAD ' + game.allies.map(a => a ? a.name + ' ' + (a.kills || 0) + 'K' : '').join(' / ') : '');
      }else{
        this.overSub.textContent = game.theme.name + ' · ' + (game.overSubEn ? game.overSubEn + ' · ' : '') + (game.victory ? '突破至第 ' : '坚守至第 ') + game.wave + ' 波';
      }
      this.statLabel1.textContent = '得分';
      this.statScore.textContent = fmt(game.score);
      if(isMatch){
        if(game.gameMode === 'football'){
          this.statLabel2.textContent = '进球';
          this.statLabel3.textContent = '失球';
          this.statWave.textContent = (m.goals && m.goals[0]) || 0;
          this.statKills.textContent = (m.goals && m.goals[1]) || 0;
        }else if(game.gameMode === 'zone'){
          this.statLabel2.textContent = '守卫';
          this.statLabel3.textContent = '被占';
          this.statWave.textContent = zone.holdP.toFixed(1) + 's';
          this.statKills.textContent = zone.holdE.toFixed(1) + 's';
        }else{
          this.statLabel2.textContent = '击杀';
          this.statLabel3.textContent = '阵亡';
          this.statWave.textContent = m.playerScore || 0;
          this.statKills.textContent = m.enemyScore || 0;
        }
        this.statLabel4.textContent = '命中率';
        this.statAcc.textContent = game.accuracy() + '%';
      }else{
        this.statLabel2.textContent = '波次';
        this.statLabel3.textContent = '击毁';
        this.statLabel4.textContent = '命中率';
        this.statWave.textContent = game.wave;
        this.statKills.textContent = game.kills;
        this.statAcc.textContent = game.accuracy() + '%';
      }
      if(game.gameMode === 'ranked' && game.rankResult){
        const rr = game.rankResult;
        const cls = rr.delta > 0 ? 'up' : (rr.delta < 0 ? 'down' : 'same');
        const sign = rr.delta > 0 ? '+' : '';
        const deltaText = rr.delta === 0 ? '±0 RP' : sign + rr.delta + ' RP';
        this.overRank.innerHTML = '排位结算 · ' + rr.before.name + ' <b>' + rr.before.rp + '</b> RP → ' +
          rr.after.name + ' <b>' + rr.after.rp + '</b> RP <span class="' + cls + '">' + deltaText + '</span>';
        this.overRank.classList.remove('hidden');
      }else{
        this.overRank.classList.add('hidden');
        this.overRank.textContent = '';
      }
      this.newRecord.classList.toggle('hidden', isMatch || !game.isNewHigh);
      let report=document.getElementById('battleReview');
      if(!report){
        report=document.createElement('p');report.id='battleReview';report.className='battle-review';
        this.overSub.insertAdjacentElement('afterend',report);
      }
      const review=game.battleReport||game.freshReport();
      const advice=review.coreHits>2?'优先掩护核心':review.damageTaken>game.kills?'利用掩体规避齐射':'保持当前推进节奏';
      report.textContent='战斗复盘 · 承受伤害 '+review.damageTaken+' · 核心受击 '+review.coreHits+
        ' · 塔支援 '+(review.towerRepairs+review.towerBoosts)+'\n'+advice;
      this.overSubmit.classList.toggle('hidden', isMatch);
      this.submitScoreBtn.disabled = false;
      this.submitScoreBtn.textContent = '上传到线上排行榜';
      const base = Leaderboard.base();
      this.submitStatus.textContent = isMatch
        ? '线上排行榜仅收录核心战役成绩。'
        : (base
          ? '将提交到：' + base
          : (Leaderboard.isReady() ? '将提交到当前站点的排行榜接口（与游戏同源）' : '尚未配置排行榜服务器，点击后会打开设置面板。'));
      this.updateMenuStats();
      applyTranslations(this.overEl);
    },

    refreshLanguage(){
      const theme = document.getElementById('themeSelect');
      if(theme){
        theme.value = this.game.themeChoice;
        const t = THEMES.find(t => t.id === theme.value);
        document.getElementById('themeNote').textContent = tr(t ? (t.desc || t.name) : '每 45 秒切换外观，保留战局进度。');
      }
      if(this.game.defaultName && this.nameInput &&
         (!this.nameInput.value || this.nameInput.value === this.game.commander)){
        this.game.commander = tr('指挥官');
        this.nameInput.value = this.game.commander;
      }
      this.updateMenuStats();
      this.syncModeUI();
      this.refreshContinue();
      if(this.codexEl && !this.codexEl.classList.contains('hidden')) this.renderCodex();
      applyTranslations(document.body);
    },

    updateMenuStats(){
      const d = this.game.difficulty;
      this.menuHigh.textContent = fmt(this.game.high);
      this.menuWave.textContent = this.game.highWave;
      if(this.recordNote) this.recordNote.textContent = d.name + '难度记录';
      if(this.diffDesc) this.diffDesc.textContent = d.desc;
      if(this.diffRow){
        this.diffRow.querySelectorAll('.diff-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.diff === this.game.difficultyId);
        });
      }
    }
  };

  /* ============================================================
     10. 启动
  ============================================================ */
