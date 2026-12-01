/* Capture actual v2.13 rendering with deterministic inspection fixtures. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const output=path.resolve(__dirname,'../../docs/media');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1120}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.SF_TEST_URL||'http://127.0.0.1:8124/');
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.screenshot({path:path.join(output,'menu.png')});
    await page.locator('#startBtn').click();
    for(const [mode,theme,name] of [['campaign','rainforest','battle'],['football','mushroom','football'],['zone','heroes','hot-zone']]){
      await page.evaluate(({mode,theme})=>{
        const g=__STEEL,d=__SF_DATA;g.themeChoice=theme;
        g.start('COMMANDER','cyan','normal','solo','assault','engineer',mode);
        g.enemies=[];g.powerups=[];g.banner=null;
        for(let y=8;y<=16;y++)for(let x=6;x<=17;x++){g.map[y][x]=0;g.mask[y][x]=0;g.brickHp[y][x]=0;}
        const p=g.players[0];p.x=350;p.y=480;p.spawnTimer=p.shield=0;p.dir=0;
        for(const id of ['siphon','rage','fortress'])g.applyPowerup('buff_'+id,{x:p.x,y:p.y,life:15},p);
        for(const id of ['multishot','armor','speed','drone','drop']){
          const u=d.UPGRADES.find(u=>u.id===id);u.apply(g);g.upgradeLevels[id]=1;
        }
        for(const [i,type] of ['heavy','scout','gunner'].entries()){
          g.spawnEnemy(type,{x:270+i*82,y:250+i%2*50});
          const e=g.enemies.at(-1);e.spawnTimer=e.shield=0;e.dir=2;
        }
        for(const [i,type] of ['star','buff_siphon','buff_fortress','buff_arc'].entries())
          g.powerups.push({type,x:248+i*64,y:380,life:15,phase:i});
        if(mode==='campaign'){
          const e=g.enemies[1];g.damageEnemy(e,1,{x:e.x-6,y:e.y+10,dir:0});
          g.updateParticles(.04);
        }
        g.moduleFx=[];g.texts=[];g.shake=g.flash=0;g.state='paused';g.render();
      },{mode,theme});
      await page.screenshot({path:path.join(output,name+'.png')});
      if(mode==='campaign'){
        await page.setViewportSize({width:844,height:390});
        await page.evaluate(()=>{__STEEL.isTouch=true;__STEEL.render();});
        await page.screenshot({path:path.join(output,'mobile-landscape.png')});
        await page.setViewportSize({width:1440,height:1120});
      }
    }
    const sheet=await page.evaluate(()=>{
      const g=__STEEL,d=__SF_DATA,canvas=document.createElement('canvas');canvas.width=1200;canvas.height=780;
      const c=canvas.getContext('2d');c.fillStyle='#eef2f5';c.fillRect(0,0,1200,780);
      c.fillStyle='#253e54';c.font='600 25px "PingFang SC",sans-serif';c.fillText('STEEL FRONTIER / 12 THEME TOWER SKINS',30,43);
      c.font='12px sans-serif';c.fillStyle='#728698';c.fillText('GATLING · FROST · CANNON · REPAIR  /  © 2026 HUBLOT CHEUNG',30,68);
      d.THEMES.forEach((theme,i)=>{
        const x=24+(i%4)*294,y=91+Math.floor(i/4)*222;
        c.fillStyle=theme.floor;c.fillRect(x,y,276,204);
        c.fillStyle='#ffffff';c.font='600 15px "PingFang SC",sans-serif';c.fillText(theme.name,x+15,y+26);
        c.save();c.translate(x+20,y+86);c.scale(1.5,1.5);g.theme=theme;g.towerBeams=[];
        g.defenseTowers=Object.values(d.TOWER_TYPES).map((cfg,j)=>({team:'player',cfg,typeId:cfg.id,x:15+j*43,y:0,hp:cfg.hp,maxHp:cfg.hp,color:cfg.color,phase:0}));
        g.drawDefenseTowers(c,1);c.restore();
        c.save();c.translate(x+20,y+164);c.scale(1.2,1.2);
        for(const [j,t] of g.defenseTowers.entries()){c.save();c.translate(25+j*51,0);g.drawTowerSkin(c,{...t,team:'enemy'},1);c.restore();}
        c.restore();
      });
      return canvas.toDataURL('image/png');
    });
    fs.writeFileSync(path.join(output,'tower-skins.png'),Buffer.from(sheet.split(',')[1],'base64'));
    await page.evaluate(()=>__SF_UI.showMenu(true));await page.setViewportSize({width:390,height:844});
    await page.locator('#diffRow').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(output,'mobile-menu.png')});
    assert.deepEqual(errors,[]);console.log('PASS seven current screenshots, including tower skin rendering sheet');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
