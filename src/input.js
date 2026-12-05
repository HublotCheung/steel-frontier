// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const Input = {
    keys:new Set(), order:[], fireHeld:false, fire2Held:false,
    joy:{ active:false, id:null, ox:0, oy:0, x:0, y:0, dx:0, dy:0 },
    fireTouch:{ active:false, id:null },
    dpad:{ active:false, id:null, dir:null },

    init(canvas, game){
      const dirMap = {
        ArrowUp:0, KeyW:0, ArrowRight:1, KeyD:1,
        ArrowDown:2, KeyS:2, ArrowLeft:3, KeyA:3
      };
      const isTyping = () => {
        const el = document.activeElement;
        return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
      };

      window.addEventListener('keydown', e => {
        if(game.state === 'menu' && document.activeElement && document.activeElement.closest('button,select,summary,input,textarea')) return;
        if(e.code === 'Enter' && game.state === 'menu' && !isTyping()){ UI.startFromMenu(); return; }
        if(isTyping()) return;
        if(game.state === 'reward'){
          const keyMap = { Digit1:0, Numpad1:0, Digit2:1, Numpad2:1, Digit3:2, Numpad3:2 };
          if(keyMap[e.code] !== undefined){
            e.preventDefault();
            game.chooseReward(keyMap[e.code]);
          }
          return;
        }
        if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','NumpadEnter','Slash','Period'].includes(e.code)) e.preventDefault();
        if(e.repeat) return;
        if(e.code === 'Space'){
          this.fireHeld = true;
          if(game.state === 'playing') game.playerFire(0);
        } else if(e.code === 'Enter' || e.code === 'NumpadEnter'){
          this.fire2Held = true;
          if(game.state === 'playing') game.playerFire(1);
        } else if(e.code === 'KeyQ'){
          game.useSkill(0);
        } else if(e.code === 'KeyR'){
          game.useTransform(0);
        } else if(e.code === 'KeyE'){
          game.useTactical(0);
        } else if(e.code === 'Slash'){
          game.useSkill(1);
        } else if(e.code === 'Period'){
          game.useTransform(1);
        } else if(e.code === 'Comma'){
          game.useTactical(1);
        } else if(e.code === 'KeyP' || e.code === 'Escape'){
          game.togglePause();
        } else if(e.code === 'KeyM'){
          game.toggleMute();
        } else if(e.code === 'KeyF'){
          game.toggleFullscreen();
        } else if(e.code === 'KeyC'){
          game.useCommand();
        } else if(e.code === 'KeyT'){
          game.towerAction('repair');
        } else if(e.code === 'KeyY'){
          game.towerAction('boost');
        }
        const d = dirMap[e.code];
        if(d !== undefined && !this.order.includes(e.code)){
          this.order.push(e.code);
          this.keys.add(e.code);
        }
      });

      window.addEventListener('keyup', e => {
        this.keys.delete(e.code);
        const i = this.order.indexOf(e.code);
        if(i >= 0) this.order.splice(i,1);
        if(e.code === 'Space') this.fireHeld = false;
        if(e.code === 'Enter' || e.code === 'NumpadEnter') this.fire2Held = false;
      });

      window.addEventListener('blur', () => {
        this.keys.clear(); this.order.length = 0;
        this.fireHeld = false; this.fire2Held = false;
        this.joy.active = false; this.fireTouch.active = false;
        this.dpad = { active:false, id:null, dir:null };
        if(game.state === 'playing') game.pause();
      });

      const toCanvas = e => {
        const r = canvas.getBoundingClientRect();
        return {
          x:(e.clientX - r.left) / r.width * VIEW_W,
          y:(e.clientY - r.top) / r.height * VIEW_H
        };
      };

      canvas.addEventListener('pointerdown', e => {
        const p = toCanvas(e);
        if(game.layoutEditing){
          e.preventDefault();
          try{ canvas.setPointerCapture(e.pointerId); }catch(err){}
          game.beginLayoutDrag(p, e.pointerId);
          return;
        }
        if(e.pointerType === 'mouse'){
          if(game.state === 'playing' || game.state === 'paused'){
            const id = game.hudHit(p.x,p.y);
            if(id){ game.onHudClick(id); e.preventDefault(); }
          }
          return;
        }
        if(game.state !== 'playing') return;
        e.preventDefault();
        try{ canvas.setPointerCapture(e.pointerId); }catch(err){}
        const hit = Controls.hitAny(p.x, p.y);
        if(hit === 'tac'){ game.useTactical(0); return; }
        if(hit === 'ult'){ game.useTransform(0); return; }
        if(hit === 'skill'){ game.useSkill(0); return; }
        if(hit === 'fire'){
          this.fireTouch = { active:true, id:e.pointerId };
          game.playerFire();
          return;
        }
        if(hit === 'move'){
          if(Controls.scheme() === 'dpad'){
            this.dpad = { active:true, id:e.pointerId, dir:this.dpadDirAt(p) };
          }else{
            this.startJoystick(p, e.pointerId, true);
          }
          return;
        }
        if(p.x > FIELD.x && p.x < FIELD.x + FIELD.w && p.y > FIELD.y && p.y < FIELD.y + FIELD.h){
          const movePos = Controls.pos('move');
          const moveLeft = movePos.x < VIEW_W * 0.5;
          const onMoveSide = moveLeft ? p.x < FIELD.x + FIELD.w * 0.5 : p.x >= FIELD.x + FIELD.w * 0.5;
          if(onMoveSide && !this.joy.active && !this.dpad.active){
            if(Controls.scheme() === 'dpad'){
              this.dpad = { active:true, id:e.pointerId, dir:this.dpadDirAt(p) };
            }else{
              this.startJoystick(p, e.pointerId, false);
            }
          }else if(!onMoveSide && !this.fireTouch.active){
            this.fireTouch = { active:true, id:e.pointerId };
            game.playerFire();
          }
        } else if(p.x > HUD.x){
          const id = game.hudHit(p.x,p.y);
          if(id) game.onHudClick(id);
        }
      });

      canvas.addEventListener('pointermove', e => {
        const p = toCanvas(e);
        if(game.layoutEditing && game.layoutDrag && e.pointerId === game.layoutDragId){
          game.moveLayoutDrag(p);
          return;
        }
        if(e.pointerType === 'mouse'){
          game.setHover(p.x, p.y);
          return;
        }
        if(this.dpad.active && e.pointerId === this.dpad.id){
          this.dpad.dir = this.dpadDirAt(p);
          return;
        }
        if(this.joy.active && e.pointerId === this.joy.id){
          let dx = p.x - this.joy.ox, dy = p.y - this.joy.oy;
          const len = Math.hypot(dx,dy), max = 54 * Controls.scale();
          if(len > max){ dx = dx/len*max; dy = dy/len*max; }
          this.joy.dx = dx; this.joy.dy = dy;
          this.joy.x = this.joy.ox + dx; this.joy.y = this.joy.oy + dy;
        }
      });

      const release = e => {
        if(game.layoutEditing && game.layoutDrag && e.pointerId === game.layoutDragId){
          game.endLayoutDrag();
        }
        if(this.joy.active && e.pointerId === this.joy.id){
          this.joy.active = false; this.joy.id = null; this.joy.dx = 0; this.joy.dy = 0;
        }
        if(this.fireTouch.active && e.pointerId === this.fireTouch.id){
          this.fireTouch.active = false; this.fireTouch.id = null;
        }
        if(this.dpad.active && e.pointerId === this.dpad.id){
          this.dpad = { active:false, id:null, dir:null };
        }
      };
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);
      canvas.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse') game.setHover(-1,-1); });
    },

    startJoystick(p, id, fixed){
      const c = Controls.pos('move');
      const ox = fixed ? c.x : p.x;
      const oy = fixed ? c.y : p.y;
      let dx = p.x - ox, dy = p.y - oy;
      const len = Math.hypot(dx,dy), max = 54 * Controls.scale();
      if(len > max){ dx = dx/len*max; dy = dy/len*max; }
      this.joy = { active:true, id, ox, oy, x:ox+dx, y:oy+dy, dx, dy };
    },

    dpadDirAt(p){
      const c = Controls.pos('move');
      const dx = p.x - c.x, dy = p.y - c.y;
      if(Math.hypot(dx,dy) < 12 * Controls.scale()) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
    },

    dirKey(player){
      if(this.order.length === 0) return null;
      const p1Only = player === 0 && gameMode() === 'coop';
      const p2Only = player === 1;
      const map = { ArrowUp:0, KeyW:0, ArrowRight:1, KeyD:1, ArrowDown:2, KeyS:2, ArrowLeft:3, KeyA:3 };
      for(let i=this.order.length-1;i>=0;i--){
        const code = this.order[i];
        const arrow = code.startsWith('Arrow');
        if(p1Only && arrow) continue;
        if(p2Only && !arrow) continue;
        return map[code] == null ? null : map[code];
      }
      return null;
    },
    touchDir(){
      if(Controls.scheme() === 'dpad') return this.dpad.dir;
      if(!this.joy.active) return null;
      const { dx, dy } = this.joy;
      if(Math.hypot(dx,dy) < 13 * Controls.scale('move')) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
    },
    currentDir(){
      const k = this.dirKey(0);
      return k !== null ? k : this.touchDir();
    },
    playerDir(i){
      if(i === 0) return this.currentDir();
      return this.dirKey(1);
    },
    firing(){ return this.fireHeld || this.fireTouch.active; },
    firingFor(i){
      if(i === 0) return this.fireHeld || this.fireTouch.active;
      return this.fire2Held;
    }
  };
  function gameMode(){
    return (window.__STEEL && window.__STEEL.mode) || 'solo';
  }

  /* ============================================================
     3. 配置数据
  ============================================================ */
