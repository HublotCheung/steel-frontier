/* Check the generated runtime directly from disk with HTTP(S) disabled. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage(),errors=[],external=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/^https?:/,route=>{external.push(route.request().url());return route.abort();});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../app/index.html')).href);
    await page.locator('#bootScreen').waitFor({state:'hidden'});
    await page.locator('#ic-local').click();
    await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');
    assert.ok(await page.evaluate(()=>__IRON.state.tanks[0].x>160));
    assert.equal(await page.evaluate(()=>typeof Peer),'function');
    await page.locator('#ic-exit').click();await page.locator('#ic-classic').click();
    await page.locator('#langSelect').selectOption('en');
    await page.locator('[data-command=repair]').click();
    await page.locator('#startBtn').click();
    assert.equal(await page.evaluate(()=>__STEEL.commandId),'repair');
    await page.keyboard.press('p');await page.locator('#quitBtn').click();
    assert(await page.locator('#continueBtn').isVisible());
    await page.locator('#continueBtn').click();
    assert.equal(await page.evaluate(()=>__STEEL.relays.length),2);
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log('PASS file:// build: Ironclash local play, bundled PeerJS, classic language/support/save/resume; no external requests');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
