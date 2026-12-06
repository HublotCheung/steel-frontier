// © 2026 Hublot Cheung · One simulation, one rendering loop.
'use strict';
const siege=new SiegeApp();
const simulationClock=new FixedStepClock();
let last=performance.now();
document.addEventListener('visibilitychange',()=>{
  SiegeProfile.save(siege);simulationClock.reset();last=performance.now();
});
window.addEventListener('beforeunload',()=>SiegeProfile.save(siege));
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.max(0,(now-last)/1000);last=now;
  simulationClock.advance(dt,step=>siege.frame(step));siege.render();
}
requestAnimationFrame(loop);
