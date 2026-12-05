// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';

// Gameplay owns this stream. Rendering, sound and particles use Math.random.
const BattleRandom = {
  state: 215,
  next(){
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(this.state ^ this.state >>> 15, 1 | this.state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
};
const simRnd = (a,b) => a + BattleRandom.next() * (b-a);
const simInt = (a,b) => Math.floor(simRnd(a,b+1));

class FixedStepClock {
  constructor(step=1/60, maxSteps=6){
    this.step=step; this.maxSteps=maxSteps; this.accumulator=0; this.dropped=0;
  }
  reset(){ this.accumulator=0; }
  advance(elapsed, tick){
    if(!Number.isFinite(elapsed) || elapsed<0) return 0;
    const accepted=Math.min(elapsed,this.step*this.maxSteps);
    this.dropped+=elapsed-accepted;
    this.accumulator+=accepted;
    let count=0;
    while(this.accumulator+1e-10>=this.step && count<this.maxSteps){
      this.accumulator-=this.step;
      tick(this.step); count++;
    }
    this.accumulator=Math.max(0,this.accumulator);
    return count;
  }
}

// Swept AABBs include the complete path, including shots crossing cell edges.
// Candidate indices stay sorted to preserve the original collision order.
class BulletGrid {
  constructor(size=64){ this.size=size; this.cells=new Map(); this.bounds=[]; }
  rebuild(bullets){
    this.cells.clear(); this.bounds.length=bullets.length;
    bullets.forEach((b,i)=>{
      if(!b || b.dead){ this.bounds[i]=null; return; }
      const x0=Math.floor((Math.min(b.px,b.x)-10)/this.size);
      const x1=Math.floor((Math.max(b.px,b.x)+10)/this.size);
      const y0=Math.floor((Math.min(b.py,b.y)-10)/this.size);
      const y1=Math.floor((Math.max(b.py,b.y)+10)/this.size);
      this.bounds[i]=[x0,x1,y0,y1];
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
        const key=x+','+y;
        let cell=this.cells.get(key);
        if(!cell) this.cells.set(key,cell=[]);
        cell.push(i);
      }
    });
  }
  candidates(i){
    const bounds=this.bounds[i];
    if(!bounds) return [];
    const [x0,x1,y0,y1]=bounds, found=new Set();
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      for(const j of this.cells.get(x+','+y)||[]) if(j>i) found.add(j);
    }
    return [...found].sort((a,b)=>a-b);
  }
}
