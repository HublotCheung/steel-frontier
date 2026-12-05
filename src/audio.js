// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const Sound = {
    ctx:null, master:null, sfx:null, music:null, noiseBuf:null,
    ready:false, muted: Store.get('sf.muted','0') === '1',
    musicActive:false, musicScene:'none', nextNote:0, step:0, lastHit:0,
    musicEnabled:Store.get('sf.music.enabled','1') !== '0',
    musicVolume:clamp(Number(Store.get('sf.music.volume','40')) || 0,0,100) / 100,

    init(){
      if(this.ctx){ this.resume(); return; }
      try{
        const AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) return;
        const ctx = new AC();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(ctx.destination);
        this.sfx = ctx.createGain(); this.sfx.gain.value = 0.55; this.sfx.connect(this.master);
        this.musicFilter = ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass'; this.musicFilter.frequency.value = 2800;
        this.musicFilter.Q.value = 0.45; this.musicFilter.connect(this.master);
        this.music = ctx.createGain(); this.music.gain.value = 0; this.music.connect(this.musicFilter);
        const len = Math.floor(ctx.sampleRate * 1);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for(let i=0;i<len;i++) d[i] = Math.random()*2 - 1;
        this.noiseBuf = buf;
        this.ready = true;
        this.nextNote = ctx.currentTime + 0.2;
        this.updateMusicGain();
        ctx.addEventListener('statechange', () => this.syncMusicUI());
      }catch(e){ this.ready = false; }
    },
    resume(){ if(this.ctx && this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(()=>{}); },
    setMuted(m){
      this.muted = m; Store.set('sf.muted', m ? '1' : '0');
      if(this.ready) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.03);
      this.syncMusicUI();
    },
    toggleMute(){ this.setMuted(!this.muted); return this.muted; },
    setMusicActive(on){
      this.setMusicScene(on ? 'battle' : 'none');
    },
    setMusicScene(scene){
      if(this.musicScene === scene){ this.updateMusicGain(); return; }
      this.musicScene = scene;
      this.musicActive = scene !== 'none';
      this.step = 0;
      if(this.ready){
        const old = this.music, now = this.ctx.currentTime;
        old.gain.cancelScheduledValues(now);
        old.gain.setTargetAtTime(0, now, .18);
        this.music = this.ctx.createGain(); this.music.gain.value = 0;
        this.music.connect(this.musicFilter);
        setTimeout(() => old.disconnect(), 1800);
        this.nextNote = now + .12;
      }
      this.updateMusicGain();
    },
    updateMusicGain(){
      if(this.ready) this.music.gain.setTargetAtTime(this.musicActive && this.musicEnabled ? this.musicVolume * .65 : 0, this.ctx.currentTime, .2);
      this.syncMusicUI();
    },
    syncMusicUI(){
      const button = document.getElementById('musicToggle'), status = document.getElementById('musicStatus');
      if(!button || !status) return;
      const playing = this.ready && this.ctx.state === 'running' && this.musicEnabled && !this.muted && this.musicActive && this.musicVolume > 0;
      button.dataset.playing = String(playing);
      button.setAttribute('aria-pressed', String(this.musicEnabled));
      status.textContent = (!this.musicEnabled || this.muted || this.musicVolume === 0 ? 'OFF' : playing ? 'ON' : 'PLAY') + ' · DAYBREAK PARADE';
    },

    tone(freq, dur, opt){
      opt = opt || {};
      if(!this.ready || this.muted) return;
      const ctx = this.ctx, t0 = ctx.currentTime + (opt.delay || 0);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = opt.type || 'square';
      o.frequency.setValueAtTime(Math.max(20,freq), t0);
      if(opt.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + opt.slide), t0 + dur);
      const vol = opt.vol == null ? 0.16 : opt.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.sfx);
      o.onended=()=>{o.disconnect();g.disconnect();};
      o.start(t0); o.stop(t0 + dur + 0.03);
    },
    noise(dur, opt){
      opt = opt || {};
      if(!this.ready || this.muted || !this.noiseBuf) return;
      const ctx = this.ctx, t0 = ctx.currentTime + (opt.delay || 0);
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = opt.type || 'lowpass';
      f.frequency.setValueAtTime(opt.freq || 900, t0);
      if(opt.slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, (opt.freq||900) + opt.slide), t0 + dur);
      f.Q.value = opt.q == null ? 1 : opt.q;
      const g = ctx.createGain();
      const vol = opt.vol == null ? 0.2 : opt.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.sfx);
      src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};
      src.start(t0); src.stop(t0 + dur + 0.03);
    },
    shoot(power){
      this.tone(power ? 620 : 760, 0.09, { type:'square', vol:.11, slide:-520 });
      this.noise(0.03, { type:'highpass', freq:2600, vol:.06 });
    },
    hitBrick(){ this.noise(0.08, { type:'bandpass', freq:1100, q:.9, vol:.18, slide:-700 }); },
    hitSteel(){ this.tone(1500, 0.05, { type:'triangle', vol:.10, slide:-900 }); this.noise(0.03,{type:'highpass',freq:2200,vol:.05}); },
    armorImpact(heavy=false){
      if(!this.ready || this.muted) return;
      const now=this.ctx.currentTime;
      if(now-(this.lastArmorImpact ?? -1)<.045) return;
      this.lastArmorImpact=now;
      this.noise(.085,{type:'bandpass',freq:1900,q:.65,vol:.19,slide:-1050});
      this.tone(heavy?170:240,.13,{type:'triangle',vol:heavy?.17:.12,slide:-110});
      this.tone(940,.075,{type:'sine',vol:.07,slide:-380,delay:.012});
    },
    explode(big){
      if(!this.ready || this.muted) return;
      const now=this.ctx.currentTime;
      if(now-(this.lastExplosion ?? -1)<.055) return;
      this.lastExplosion=now;
      const s=big?1:.76;
      this.noise(.065,{type:'highpass',freq:1700,vol:.20*s});
      this.noise(.48*s,{type:'lowpass',freq:1500,slide:-1320,vol:.38*s,delay:.015});
      this.tone(116,.30*s,{type:'sine',vol:.25*s,slide:-78});
      this.tone(215,.12,{type:'triangle',vol:.11*s,slide:-160});
      this.noise(.22,{type:'bandpass',freq:650,q:.5,vol:.09*s,delay:.12});
    },
    playerHit(){
      this.noise(0.5, { type:'lowpass', freq:900, slide:-800, vol:.36 });
      this.tone(300, 0.55, { type:'sawtooth', vol:.16, slide:-250 });
      this.tone(150, 0.6, { type:'sine', vol:.18, slide:-110 });
    },
    powerup(){
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n,i)=> this.tone(n, 0.12, { type:'square', vol:.09, delay:i*0.065 }));
    },
    freeze(){
      this.tone(1400, 0.5, { type:'sine', vol:.12, slide:-1150 });
      this.noise(0.3, { type:'highpass', freq:3000, vol:.05, slide:-1800 });
    },
    waveStart(){
      this.tone(392, 0.14, { type:'square', vol:.1 });
      this.tone(523.25, 0.2, { type:'square', vol:.1, delay:0.14 });
      this.tone(659.25, 0.26, { type:'triangle', vol:.09, delay:0.3 });
    },
    banner(){
      this.tone(523, 0.12, { type:'sine', vol:.12 });
      this.tone(659, 0.12, { type:'sine', vol:.12, delay:0.1 });
      this.tone(784, 0.2, { type:'sine', vol:.13, delay:0.2 });
      this.tone(1046, 0.3, { type:'sine', vol:.1, delay:0.32 });
    },
    bossWarn(){
      this.tone(110, 0.5, { type:'sawtooth', vol:.12, slide:-20 });
      this.tone(110, 0.5, { type:'sawtooth', vol:.12, slide:-20, delay:0.55 });
    },
    victory(){
      this.tone(523, 0.16, { type:'sine', vol:.13 });
      this.tone(659, 0.16, { type:'sine', vol:.13, delay:0.14 });
      this.tone(784, 0.2, { type:'sine', vol:.14, delay:0.28 });
      this.tone(1046, 0.45, { type:'sine', vol:.12, delay:0.44 });
      this.tone(1318, 0.5, { type:'triangle', vol:.08, delay:0.6 });
    },
    gameover(){
      const notes = [392, 349.23, 293.66, 220];
      notes.forEach((n,i)=> this.tone(n, 0.32, { type:'triangle', vol:.11, delay:i*0.24 }));
      this.noise(0.8, { type:'lowpass', freq:600, slide:-500, vol:.18, delay:0.6 });
    },
    ui(){ this.tone(880, 0.04, { type:'square', vol:.06 }); },
    shieldHit(){ this.tone(1200, 0.06, { type:'sine', vol:.09, slide:-600 }); },
    cancel(){
      this.tone(1450, 0.05, { type:'triangle', vol:.09, slide:850 });
      this.noise(0.035, { type:'highpass', freq:3200, vol:.05 });
    },

    musicTone(freq, dur, when, type, vol){
      if(!this.ready || !this.musicActive || !this.musicEnabled || this.muted) return;
      const ctx = this.ctx;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + Math.min(.018, dur * .08));
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g); g.connect(this.music);
      o.start(when); o.stop(when + dur + 0.02);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    },
    musicNoise(when, vol){
      if(!this.ready || !this.musicActive || !this.musicEnabled || this.muted || !this.noiseBuf) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .55;
      const g = ctx.createGain();
      g.gain.setValueAtTime(.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + .005);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
      src.connect(f); f.connect(g); g.connect(this.music);
      src.start(when); src.stop(when + 0.09);
      src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
    },
    musicTick(){
      if(!this.ready || !this.musicActive || !this.musicEnabled || this.muted || document.hidden || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      if(this.nextNote < ctx.currentTime) this.nextNote = ctx.currentTime + 0.06;
      let guard = 0;
      while(this.nextNote < ctx.currentTime + 0.22 && guard++ < 6){
        const step = this.step;
        const t = this.nextNote;
        const menu = this.musicScene === 'menu', beat = 60 / (menu ? 96 : 112);
        const bar = Math.floor(step / 8), eighth = step % 8;
        const score = menu ? this.scores.menu : this.scores.battle;
        const chord = score.chords[bar % 8], hz = n => 440 * Math.pow(2,(n-69)/12);
        // Sixteen bars, diatonic major harmony, dry short notes and deliberate rests.
        // No detuning, stereo movement, delay, long pads or overlapping chord tails.
        if(eighth === 0 || eighth === 4){
          this.musicTone(hz(chord[0] - 12),beat*.48,t,'triangle',.16);
          if(!menu) this.musicTone(72,.1,t,'sine',.12);
        }
        if(eighth === 2 || eighth === 6){
          chord.slice(1).forEach(n => this.musicTone(hz(n),beat*.32,t,'triangle',.055));
          this.musicNoise(t,menu ? .025 : .05);
        }
        const phrase = score.melody[bar % 8], note = phrase[eighth];
        if(note > 0){
          // The second eight bars answer the first with a softer, lower register.
          const pitch = note - (bar >= 8 ? 12 : 0);
          this.musicTone(hz(pitch),beat*(eighth === 6 ? .8 : .48),t,'triangle',menu ? .17 : .15);
          this.musicTone(hz(pitch),beat*.55,t,'sine',.055);
        }
        if(!menu && eighth === 7 && bar % 4 === 3) this.musicNoise(t,.025);
        this.step = (step + 1) % 128;
        this.nextNote += beat / 2;
      }
    },
    scores:{
      menu:{ // Daybreak Parade · G major · 96 BPM · 16 bars
        chords:[[55,59,62],[55,59,62],[48,52,55],[50,54,57],[55,59,62],[52,55,59],[48,52,55],[50,54,57]],
        melody:[
          [67,0,71,0,74,0,71,0],[69,0,67,0,62,0,0,0],
          [64,0,67,0,72,0,71,0],[69,0,66,0,62,0,0,0],
          [67,0,69,71,74,0,71,0],[67,0,64,0,59,0,0,0],
          [64,0,67,0,69,0,67,0],[66,0,62,0,67,0,0,0]
        ]},
      battle:{ // Blue Sky Advance · C major · 112 BPM · 16 bars
        chords:[[48,52,55],[53,57,60],[48,52,55],[55,59,62],[57,60,64],[53,57,60],[55,59,62],[48,52,55]],
        melody:[
          [64,0,67,0,72,0,67,0],[65,0,69,0,72,0,0,0],
          [67,0,64,67,72,0,76,0],[74,0,71,0,67,0,0,0],
          [69,0,72,0,76,0,72,0],[69,0,65,0,60,0,0,0],
          [62,0,67,0,71,0,74,0],[72,0,67,0,64,0,0,0]
        ]}
    }
  };

  /* ============================================================
     2. 输入系统（键盘 / 鼠标 / 触屏虚拟摇杆）
  ============================================================ */
