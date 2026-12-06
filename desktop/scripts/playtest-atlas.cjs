'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=process.env.SF_TEST_OUT||'/private/tmp/sf8-atlas',url=process.env.SF_TEST_URL||'http://127.0.0.1:8168/';
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{const p=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));
if(url.startsWith('file:'))await p.route(/^https?:/,r=>{external.push(r.request().url());return r.abort();});
await p.goto(url);
const lang=p.locator('#ic-lang'),pick=(group,value)=>p.locator(`[data-pick="${group}"][data-value="${value}"]`).click();
const languages=await lang.locator('option').evaluateAll(opts=>opts.map(o=>o.value));assert.equal(languages.length,10);
for(const l of languages){await lang.selectOption(l);assert.equal(await p.locator('html').getAttribute('lang'),l);
  const title=await p.locator('[data-value="football"] b').textContent();assert(title.length>1);if(!['zh-CN','zh-TW','yue','en'].includes(l))assert.notEqual(title,'Armored football');
  assert.equal(await p.locator('html').getAttribute('dir'),l==='ar'?'rtl':'ltr');}
await p.reload();assert.equal(await lang.inputValue(),'ar');await lang.selectOption('zh-CN');
assert((await p.locator('h1').textContent()).startsWith('钢铁前线'));
assert.equal(await p.locator('[data-pick="chassis"]').count(),6);
await p.locator('[data-codex]').click();
const codex=p.locator('.ic-codex');
assert.equal(await codex.locator('article').count(),33);
const preview=codex.locator('canvas').first(),pixels=await preview.evaluate(c=>c.toDataURL());
await p.waitForFunction(pixels=>document.querySelector('.ic-codex canvas').toDataURL()!==pixels,pixels);
await p.screenshot({path:path.join(out,'codex.png')});
await codex.locator('[data-tab="paths"]').click();assert.equal(await codex.locator('article').count(),3);
await codex.locator('[data-tab="skills"]').click();assert.equal(await codex.locator('article').count(),9);
await p.keyboard.press('Escape');
await p.locator('#ic-solo').click();await pick('theme','foundry');await p.locator('#ic-launch-config').click();
await p.locator('#ic-place').click();
const tower=await p.evaluate(()=>{
  const {state:s,renderer:r}=__IRON,{W,H,SiegeSim}=Ironclash,t=s.tanks[0];
  Object.assign(t,{x:W/2,y:H-178,vx:0,vy:0,actionCd:0});s.parts[0]=999;
  const q=Array.from({length:16},(_,i)=>({x:t.x+Math.cos(i*Math.PI/8)*88,y:t.y+Math.sin(i*Math.PI/8)*88})).find(q=>{const site=SiegeSim.buildSite(s,t,q);return site.ok&&!site.tower;});
  const b=r.canvas.getBoundingClientRect(),k=Math.min(b.width/W,b.height/H);
  return {q,W,H,screen:{x:b.left+(b.width-W*k)/2+q.x*k,y:b.top+(b.height-H*k)/2+q.y*k}};
});
assert.deepEqual([tower.W,tower.H],[576,864]);
await p.mouse.move(tower.screen.x,tower.screen.y);await p.mouse.click(tower.screen.x,tower.screen.y);
const placed=await p.evaluate(()=>__IRON.state.towers.filter(t=>!t.fixed));
assert.equal(placed.length,1);assert.equal(placed[0].team,0);assert(Math.hypot(placed[0].x-tower.q.x,placed[0].y-tower.q.y)<3,JSON.stringify({placed,tower}));
await p.screenshot({path:path.join(out,'portrait-field.png')});
await p.locator('#ic-exit').click();
await p.locator('.ic-rig-switch').click();assert.equal(await p.locator('.ic-rig-switch').getAttribute('aria-pressed'),'true');
await p.locator('#ic-local').click();await p.locator('[data-crew="1"]').click();await pick('chassis2','engineer');await pick('support2','emp');await p.locator('[data-crew="0"]').click();await pick('chassis','scout');
await pick('theme','jurassic');await pick('rule','ranked');assert(await p.locator('[data-value="ranked"] .ic-rank').isVisible());await p.evaluate(()=>__IRON.root.scrollTop=0);await p.screenshot({path:path.join(out,'menu.png')});
await p.locator('[data-share="game"]').click();const d=p.locator('.ic-share-dialog');assert(await d.locator('canvas').isVisible());
for(const name of ['保存二维码','保存卡片']){const download=p.waitForEvent('download');await d.getByText(name,{exact:true}).click();const data=fs.readFileSync(await (await download).path());assert.equal(data.toString('ascii',1,4),'PNG');}
await d.getByText('关闭',{exact:true}).click();
for(const rule of ['siege','ranked','deathmatch','football','zone']){await pick('rule',rule);await p.locator('#ic-launch-config').click();assert.deepEqual(await p.evaluate(()=>[__IRON.state.rule,...__IRON.state.tanks.slice(0,2).map(t=>t.chassis)]),[rule,'scout','engineer']);
  if(rule==='siege'){
    await p.keyboard.press('q');await p.waitForFunction(()=>__IRON.state.tanks[0].dashCd>0);
    await p.waitForFunction(()=>/[1-9]\.\d{2}s/.test(document.querySelector('[data-action="dash"] .ic-cd')?.textContent||''));
    await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.energy[0]=100;__IRON.state.tanks[0].actionCd=0;});await p.keyboard.press('c');
    await p.waitForFunction(()=>__IRON.state.orders.some(o=>o.team===0));await p.waitForFunction(()=>__IRON.state.effects.some(e=>e.type==='order-strike'));
  }
  if(rule==='zone'){
    await p.evaluate(()=>{const a=__IRON,s=a.state,b=s.patches.find(p=>p.type==='brush');s.tanks[0].x=b.points.reduce((n,v)=>n+v[0],0)/b.points.length;s.tanks[0].y=b.points.reduce((n,v)=>n+v[1],0)/b.points.length;a.paused=true;a.render();});
    await p.waitForTimeout(160);await p.screenshot({path:path.join(out,'brush.png')});
    const sight=await p.evaluate(()=>{
      const {state:s,renderer:r}=__IRON,copy=structuredClone(s),[observer,near,,distant]=copy.tanks;
      copy.patches=[{type:'brush',points:[[150,200],[250,200],[250,300],[150,300]]},
        {type:'forest',points:[[475,200],[550,200],[550,300],[475,300]]}];
      copy.terrainRevision++;Object.assign(observer,{x:160,y:240});Object.assign(near,{x:220,y:240});Object.assign(distant,{x:495,y:240});
      const rendered=[],draw=r.tank;r.tank=function(p,...args){rendered.push(p.id);return draw.call(this,p,...args);};
      try{
        r.render(copy,{focus:0});const hidden=rendered.splice(0);
        const pixel=()=>Array.from(r.ctx.getImageData(530,38,1,1).data);
        const inBrush=pixel();observer.x=135;r.render(copy,{focus:0});const outOfBrush=pixel();
        rendered.length=0;distant.x=580;r.render(copy,{focus:0});const open=rendered.slice();
        return {near: hidden.includes(1),concealed:!hidden.includes(3),open:open.includes(3),inBrush,outOfBrush};
      }finally{r.tank=draw;r.cache=null;}
    });
    assert(sight.near&&sight.concealed&&sight.open);assert.deepEqual(sight.inBrush,sight.outOfBrush);
  }
  if(rule==='football'){await p.evaluate(()=>{__IRON.sim.nextPhase();__IRON.state.score[0]=1;Object.assign(__IRON.state.ball,{x:Ironclash.W/2,y:60});});await p.locator('#ic-again').waitFor();
    await p.locator('#ic-over [data-share="result"]').click();assert((await d.locator('textarea').inputValue()).includes('2 : 0'));await p.screenshot({path:path.join(out,'report.png')});await d.getByText('关闭',{exact:true}).click();await p.locator('#ic-again').click();}
  else await p.locator('#ic-exit').click();}
await p.setViewportSize({width:390,height:844});await lang.selectOption('ar');assert(await p.evaluate(()=>__IRON.root.scrollWidth<=innerWidth));
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({url,languages,objectives:5,qrAndCard:'PNG',crew:'P1 scout / P2 engineer',foliage:'near concealed and distant open tanks visible; no map shading',errors,external}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
