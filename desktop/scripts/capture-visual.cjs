/* v3.0: actual runtime captures. Both languages share the exact same scene state. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const output=path.resolve(__dirname,'../../docs/media');
const frames=fs.mkdtempSync(path.join(os.tmpdir(),'sf-v3-frames-'));
const langs=['zh-CN','en'];
const selected=new Set((process.env.SF_CAPTURE_ONLY||'').split(',').filter(Boolean));
const wants=name=>!selected.size||selected.has(name);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    for(const lang of langs){fs.mkdirSync(path.join(output,lang),{recursive:true});fs.mkdirSync(path.join(frames,lang));}
    const page=await browser.newPage({viewport:{width:1440,height:1120}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
    await page.waitForTimeout(60);
    const capture=async name=>{
      if(!wants(name))return;
      for(const lang of langs){
        await page.evaluate(lang=>{
          __SF_I18N.setLanguage(lang,false);const g=__STEEL,state=g.state;
          if(g.isTouch&&state==='paused')g.state='playing';
          g.render();g.state=state;
        },lang);
        await page.screenshot({path:path.join(output,lang,name+'.png'),animations:'disabled'});
      }
    };
    await capture('menu');
    await page.setViewportSize({width:390,height:844});await capture('mobile-menu');
    await page.locator('#diffRow').scrollIntoViewIfNeeded();await capture('mobile-menu-config');
    await page.setViewportSize({width:1440,height:1120});await page.locator('#startBtn').click();
    const setup=async(theme='jurassic',mode='campaign',scene='battle')=>{
      await page.evaluate(({theme,mode,scene})=>{
        let seed=215031;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        const g=__STEEL,d=__SF_DATA;g.nextRunSeed=scene.startsWith('sector-')?300+Number(scene.at(-1)):215031;g.themeChoice=theme;g.isTouch=false;
        const coop=['tactical','air-support','gameplay'].includes(scene);
        g.start('COMMANDER','cyan','normal',coop?'coop':'solo','assault',scene==='air-support'?'amphibious':'engineer',mode);
        g.enemies=[];g.powerups=[];g.particles=[];g.texts=[];g.clock=12;g.time=12;g.banner=null;
        // Only demonstration combat fixtures open this small inspection area.
        // The twelve theme captures retain the complete generated battlefield.
        if(!scene.startsWith('theme')&&!scene.startsWith('sector')){
          for(let y=8;y<=16;y++)for(let x=6;x<=17;x++){g.map[y][x]=0;g.mask[y][x]=0;g.brickHp[y][x]=0;}
        }
        g.players.forEach((p,i)=>{p.x=320+i*100;p.y=480;p.dir=0;p.spawnTimer=p.shield=p.invuln=0;});
        const p=g.players[0];
        if(!scene.startsWith('theme')){
          for(const id of ['siphon','rage','fortress'])g.applyPowerup('buff_'+id,{x:p.x,y:p.y,life:15},p);
          for(const id of ['multishot','armor','speed','drone','drop']){const u=d.UPGRADES.find(u=>u.id===id);u.apply(g);g.upgradeLevels[id]=1;}
        }
        const types=scene==='enemy-mecha'?Object.keys(d.ENEMY_FORMS):['heavy','scout','gunner'];
        types.forEach((type,i)=>{
          g.spawnEnemy(type,{x:220+i%3*100,y:270+Math.floor(i/3)*90});
          const e=g.enemies.at(-1);e.spawnTimer=e.shield=0;e.dir=2;
          if(scene==='enemy-mecha'){g.transformEnemy(e);e.transformT=e.flash=0;}
        });
        if(scene.startsWith('theme')||scene.startsWith('sector')){
          for(const unit of [...g.players,...g.enemies]){
            let best=null,score=Infinity;
            for(let row=3;row<21;row++)for(let col=2;col<22;col++){
              const x=d.FIELD.x+(col+.5)*d.TILE,y=d.FIELD.y+(row+.5)*d.TILE;
              const distance=Math.hypot(x-unit.x,y-unit.y);
              if(distance<score&&g.tankFits(unit,x,y)){best={x,y};score=distance;}
            }
            if(best)Object.assign(unit,best);
          }
        }
        if(scene==='battle'){
          ['star','buff_siphon','buff_fortress','buff_arc'].forEach((type,i)=>g.powerups.push({type,x:248+i*64,y:390,life:15,phase:i}));
        }
        if(['tactical','gameplay'].includes(scene)){
          if(scene==='gameplay'){g.useTransform(0);g.useTransform(1);}
          g.useTactical(1);g.useTactical(0);
          for(let i=0;i<10;i++)g.updateTactical(.033);
          g.deployTurret(g.players[1],1);
        }
        if(scene==='air-support'){
          g.players[1].y=220;g.useTactical(0);g.useTactical(1);
          for(let i=0;i<30;i++)g.updateTactical(.033);
        }
        if(scene==='frontline'||scene==='gameplay'){
          const a=g.relays[0],b=g.relays[1];
          Object.assign(p,{x:a.x,y:a.y});a.progress=scene==='gameplay'?.8:1;a.owner=scene==='gameplay'?null:'player';
          b.progress=-1;b.owner='enemy';g.commandId='strike';g.commandEnergy=100;
          if(scene==='frontline'){g.useCommand();g.commandPending.time=.65;}
        }
        if(scene==='combat-feedback'){
          g.enemies=[];g.spawnEnemy('heavy',{x:280,y:340});g.spawnEnemy('heavy',{x:460,y:340});
          const [a,b]=g.enemies;a.spawnTimer=a.shield=b.spawnTimer=b.shield=0;a.hp=a.maxHp=8;
          g.damageEnemy(a,1,{x:a.x-10,y:a.y,dir:1});g.damageEnemy(b,99);g.updateParticles(.065);
        }
        if(scene==='enemy-mecha')g.particles=[];
        g.themeCache=null;g.moduleFx=[];g.texts=[];g.banner=null;g.shake=g.flash=0;g.state='paused';g.render();
      },{theme,mode,scene});
    };
    await setup('rainforest');await capture('battle');
    await setup('industrial','campaign','frontline');await capture('frontline');
    for(let n=0;n<3;n++){await setup('industrial','campaign','sector-'+n);await capture('sector-'+n);}
    await page.setViewportSize({width:844,height:390});
    await page.evaluate(()=>{__STEEL.isTouch=true;});await capture('mobile-landscape');
    await page.setViewportSize({width:1440,height:1120});
    for(const [theme,mode,scene] of [
      ['industrial','campaign','enemy-mecha'],['cyberpunk','campaign','tactical'],
      ['neon','campaign','air-support'],['wasteland','campaign','combat-feedback'],
      ['mushroom','football','football'],['heroes','zone','hot-zone']
    ]){await setup(theme,mode,scene);await capture(scene);}
    const themes=await page.evaluate(()=>__SF_DATA.THEMES.map(t=>t.id));
    for(const theme of themes){await setup(theme,'campaign','theme-'+theme);await capture('theme-'+theme);}
    await setup('industrial');
    await page.evaluate(()=>{
      const g=__STEEL;g.enemies.forEach(e=>{e.skillPending=true;e.skillWindup=.65;e.skillDir=2;});
    });await capture('enemy-warning');
    await setup('jurassic');
    await page.evaluate(()=>{
      const g=__STEEL,t=g.defenseTowers.find(t=>t.team==='player'),p=g.players[0];
      p.x=t.x;p.y=t.y-45;p.spawnTimer=0;t.hp=1;g.salvage=12;g.state='playing';
      g.towerAction('repair');g.towerAction('boost');g.state='paused';
    });await capture('tower-support');
    await page.evaluate(()=>{
      const g=__STEEL;g.state='playing';g.waveCleared=true;g.upgradeLevels.firerate=2;
      g.openReward();
    });await capture('upgrade-routes');
    await setup('industrial');
    await page.evaluate(()=>{
      const g=__STEEL;g.battleReport={damageTaken:9,coreHits:3,salvageEarned:12,towerRepairs:2,towerBoosts:1};
      g.kills=18;g.score=3600;g.state='gameover';__SF_UI.showGameOver(g);
    });await capture('battle-review');
    await page.evaluate(()=>__SF_UI.openSettings());await capture('graphics-settings');
    await page.evaluate(()=>__SF_UI.hideAll());
    // Contact sheet uses live tower rendering; it is explicitly documented as a comparison.
    for(const lang of wants('tower-skins')?langs:[]){
      const sheet=await page.evaluate(lang=>{
        __SF_I18N.setLanguage(lang,false);
        const g=__STEEL,d=__SF_DATA,c=document.createElement('canvas');c.width=1200;c.height=780;
        const x=c.getContext('2d');x.fillStyle='#eef2f5';x.fillRect(0,0,c.width,c.height);
        x.fillStyle='#253e54';x.font='600 25px "PingFang SC",sans-serif';
        x.fillText(lang==='en'?'STEEL FRONTIER / 12 THEME TOWER SKINS':'钢铁前线 / 十二主题防御塔外观',30,43);
        x.font='12px sans-serif';x.fillStyle='#728698';x.fillText(lang==='en'?'GATLING · FROST · CANNON · REPAIR / v3.0.0 / © 2026 HUBLOT CHEUNG':'机炮 · 霜冻 · 重炮 · 维修 / v3.0.0 / © 2026 HUBLOT CHEUNG',30,68);
        d.THEMES.forEach((theme,i)=>{
          const px=24+i%4*294,py=91+Math.floor(i/4)*222;x.fillStyle=theme.floor;x.fillRect(px,py,276,204);
          x.fillStyle=['neon','cyberpunk','volcano'].includes(theme.id)?'#ffffff':'#203e49';x.font='600 15px "PingFang SC",sans-serif';x.fillText(lang==='en'?theme.en:theme.name,px+15,py+26);
          x.save();x.translate(px+20,py+86);x.scale(1.5,1.5);g.theme=theme;g.towerBeams=[];
          g.defenseTowers=Object.values(d.TOWER_TYPES).map((cfg,j)=>({team:'player',cfg,typeId:cfg.id,x:15+j*43,y:0,hp:cfg.hp,maxHp:cfg.hp,color:cfg.color,phase:0}));
          g.drawDefenseTowers(x,1);x.restore();x.save();x.translate(px+20,py+164);x.scale(1.2,1.2);
          for(const [j,t] of g.defenseTowers.entries()){x.save();x.translate(25+j*51,0);g.drawTowerSkin(x,{...t,team:'enemy'},1);x.restore();}x.restore();
        });return c.toDataURL('image/png');
      },lang);
      fs.writeFileSync(path.join(output,lang,'tower-skins.png'),Buffer.from(sheet.split(',')[1],'base64'));
    }
    // One deterministic live simulation, rendered in both languages after every fixed step.
    await page.setViewportSize({width:1000,height:740});await setup('jurassic','campaign','gameplay');
    for(let frame=0;wants('gameplay')&&frame<50;frame++){
      if(frame===15)await page.evaluate(()=>{__STEEL.state='playing';__STEEL.useCommand();});
      await page.evaluate(()=>{
        const g=__STEEL;g.state='playing';
        for(let k=0;k<6;k++)g.update(1/60);
        g.banner=null;g.shake=0;g.state='paused';
      });
      for(const lang of langs){
        await page.evaluate(lang=>{__SF_I18N.setLanguage(lang,false);__STEEL.render();},lang);
        await page.screenshot({path:path.join(frames,lang,String(frame).padStart(3,'0')+'.png')});
      }
    }
    assert.deepEqual(errors,[]);
    const names=fs.readdirSync(path.join(output,'en')).filter(n=>n.endsWith('.png'));
    assert.deepEqual(names,fs.readdirSync(path.join(output,'zh-CN')).filter(n=>n.endsWith('.png')));
    console.log(JSON.stringify({version:'3.0.0',pngPerLanguage:names.length,frames,frameCount:wants('gameplay')?50:0,durationMs:wants('gameplay')?5000:0,errors},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
