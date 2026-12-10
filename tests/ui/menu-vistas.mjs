import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { openBrowser } from '../../scripts/art-3d/browser.mjs';

const output=new URL('../../.desktop-smoke/menu-vistas/',import.meta.url);
await mkdir(output,{recursive:true});
const studio=await openBrowser({production:true,stablePageRaster:true});
try{
  const page=await studio.browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('wildgrid-tutorial-v1',JSON.stringify({version:1,enabled:false,language:'zh'})));
  await page.goto(studio.url);
  const click=selector=>page.locator(selector).first().click();
  async function checkStyle(selector, property, expected) {
    const actual = await page.locator(selector).evaluate(async (el, property) => {
      await Promise.all(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
      return getComputedStyle(el)[property];
    }, property);
    assert.ok(actual.includes(expected), `${selector} ${property}: expected ${expected}, got ${actual}`);
  }
  async function verify(view,file=view){
    const canvas=page.locator(`.menu-vista[data-view="${view}"][data-ready="true"] canvas[data-ready="true"]`);
    await canvas.waitFor();await page.evaluate(()=>document.fonts.ready);
    assert.ok(await canvas.evaluate(el=>el.width>0 && el.getContext('webgl2').drawingBufferHeight>0));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await writeFile(new URL(file+'.webp',output),await sharp(await page.screenshot()).webp({quality:91}).toBuffer());
  }
  await verify('home');
  for (const [selector, fill] of [
    ['.menu-adventure', 'rgb(251, 179, 67)'], ['.menu-journal', 'rgb(244, 223, 183)'], ['.menu-guide', 'rgb(244, 223, 183)'],
  ]) {
    await checkStyle(selector, 'backgroundImage', fill);
    await page.locator(selector).hover();
    await checkStyle(selector, 'backgroundImage', fill);
  }
  await click('.menu-adventure');await verify('adventure');
  await page.mouse.move(0, 0);
  for (const [selector, ink] of [
    ['.mode-adventure', 'rgb(123, 81, 40)'], ['.mode-survival', 'rgb(137, 84, 63)'],
    ['.mode-sandbox', 'rgb(55, 88, 119)'], ['.mode-maps', 'rgb(110, 88, 127)'],
  ]) {
    await checkStyle(selector + ' strong', 'color', ink);
    await page.locator(selector).hover();
    await checkStyle(selector, 'backgroundColor', 'rgb(244, 223, 183)');
  }
  await click('.mode-sandbox');await verify('sandbox');
  // Check pixels away from buttons, title entrance effects and other DOM animation.
  const clip={x:690,y:140,width:480,height:480},photo=()=>page.screenshot({clip});
  const still=await photo();await page.waitForTimeout(350);
  assert.ok(still.equals(await photo()),'the reduced-motion scene stays still');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.menu-vista[data-motion="running"]').waitFor();
  const moving=await photo();await page.waitForTimeout(800);
  assert.ok(!moving.equals(await photo()),'the 3D scene moves with idle input');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.locator('.menu-vista[data-motion="paused"]').waitFor();
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.locator('.menu-vista[data-motion="running"]').waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('.sandbox-choice');await verify('sandbox-size');await click('.sandbox-size-card:nth-child(2)');await verify('sandbox-theme');
  await click('.sandbox-back');await click('.sandbox-back');await click('.sandbox-choice:nth-child(2)');await verify('sandbox-import');
  await click('.sandbox-back');await click('.sandbox-back');await click('.mode-maps');await verify('local-maps');
  const payload = {v:1,s:6,t:[['water',0,0]],f:[['camp_single','camp',0,1,0]],r:[1,0,0,0,0,0],c:[0,1,0,0,0,0]};
  const code = 'WG1:' + Buffer.from(JSON.stringify(payload)).toString('base64url');
  await page.evaluate(code => localStorage.setItem('wildgrid-local-maps-v1', JSON.stringify({version:1,maps:[{id:1,code,progress:[]}]})), code);
  await page.reload();
  await click('.menu-adventure');await click('.mode-maps');
  await checkStyle('.local-map-card[aria-pressed="true"]', 'backgroundColor', 'rgb(244, 223, 183)');
  await checkStyle('.local-map-card[aria-pressed="true"]', 'borderTopColor', 'rgb(166, 123, 65)');
  await checkStyle('.local-map-enter', 'backgroundColor', 'rgb(251, 179, 67)');
  await click('.sandbox-back');await click('.mode-survival');await verify('survival');
  await click('.survival-heading .back-link');await click('.sandbox-back');await click('.menu-journal');await verify('diary');
  await click('.chapter-card');await verify('chapter');
  await click('.levels-page .back-link');await click('.levels-page .back-link');
  await page.setViewportSize({width:390,height:844});
  await click('.menu-adventure');await verify('adventure','adventure-portrait');
  await click('.mode-sandbox');await verify('sandbox','sandbox-portrait');
  await page.locator('.menu-vista canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.locator('.menu-vista[data-ready="false"] img.menu-vista-poster').evaluate(img=>img.decode());
  await click('.sandbox-choice');await click('.sandbox-size-card');
  await page.locator('.camp-canvas[data-ready="true"]').waitFor();
  assert.equal(await page.locator('.menu-vista').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS: ten live menu views, landscape and portrait, still / moving frames, visibility, context-loss fallback and entry into the 3D editor.');
}finally{await studio.close();}
