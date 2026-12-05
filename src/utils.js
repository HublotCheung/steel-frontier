// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const FONT_UI = '-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Microsoft YaHei UI","Noto Sans Arabic","Geeza Pro","Segoe UI",sans-serif';
  const FONT_NUM = '"SF Mono","JetBrains Mono","Cascadia Mono","Bahnschrift","Segoe UI",monospace';

  const clamp = (v,a,b) => v < a ? a : (v > b ? b : v);
  const lerp = (a,b,t) => a + (b-a) * t;
  const dist = (ax,ay,bx,by) => Math.hypot(ax-bx, ay-by);
  const rnd = (a,b) => a + Math.random()*(b-a);
  const randInt = (a,b) => Math.floor(a + Math.random()*(b-a+1));

  function mulberry32(a){
    return function(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function mixHex(hex, target, amt){
    const h = hex.replace('#','');
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    const tr = (target >> 16) & 255, tg = (target >> 8) & 255, tb = target & 255;
    const c = (v,t) => Math.round(lerp(v,t,amt)).toString(16).padStart(2,'0');
    return '#' + c(r,tr) + c(g,tg) + c(b,tb);
  }
  const darken = (hex,a) => mixHex(hex, 0x000000, a);
  const lighten = (hex,a) => mixHex(hex, 0xffffff, a);

  function roundRect(ctx,x,y,w,h,r){
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr,y);
    ctx.lineTo(x+w-rr,y);
    ctx.arcTo(x+w,y,x+w,y+rr,rr);
    ctx.lineTo(x+w,y+h-rr);
    ctx.arcTo(x+w,y+h,x+w-rr,y+h,rr);
    ctx.lineTo(x+rr,y+h);
    ctx.arcTo(x,y+h,x,y+h-rr,rr);
    ctx.lineTo(x,y+rr);
    ctx.arcTo(x,y,x+rr,y,rr);
    ctx.closePath();
  }

  function drawStar(ctx,cx,cy,spikes,outer,inner,rot){
    ctx.beginPath();
    for(let i=0;i<spikes*2;i++){
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / (spikes*2)) * TAU - Math.PI/2 + (rot||0);
      const x = cx + Math.cos(a)*r, y = cy + Math.sin(a)*r;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath();
  }

  function spacedText(ctx, text, x, y, spacing, align){
    text = tr(text);
    const chars = Array.from(text);
    let total = 0;
    for(const ch of chars) total += ctx.measureText(ch).width + spacing;
    total -= spacing;
    let cx = x;
    if(align === 'center') cx = x - total/2;
    else if(align === 'right') cx = x - total;
    const old = ctx.textAlign;
    ctx.textAlign = 'left';
    for(const ch of chars){
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + spacing;
    }
    ctx.textAlign = old;
  }

  function hexA(hex, a){
    const h = hex.replace('#','');
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  const Store = {
    get(k,d){ try{ const v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } },
    set(k,v){ try{ localStorage.setItem(k, String(v)); }catch(e){} },
    remove(k){ try{ localStorage.removeItem(k); }catch(e){} }
  };
