// Photograph the same legal placement through the game's own camera controls.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { getSolution } from '../../src/engine/index.ts';
import { openBrowser } from './browser.mjs';

const session=await openBrowser();
try {
  const page=await session.browser.newPage({viewport:{width:1600,height:960},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error' && /shader|webglprogram/i.test(msg.text()))errors.push(msg.text());});
  const progress=getSolution(30).filter(at=>at.id.startsWith('cabin'));
  assert.equal(progress.length,1);
  await page.addInitScript(progress=>{
    if(sessionStorage.getItem('camp-review'))return;
    sessionStorage.setItem('camp-review','1');
    localStorage.setItem('wildgrid-display-v1',JSON.stringify({mode:'3d',quality:'high'}));
    localStorage.setItem('wildgrid-tutorial-v1',JSON.stringify({version:1,enabled:false,language:'zh'}));
    localStorage.setItem('wildgrid-save-v1',JSON.stringify({version:1,current:30,
      completed:Array.from({length:29},(_,i)=>i+1),progress:{30:progress},settings:{muted:true}}));
  },progress);
  await page.goto(session.url);
  await page.locator('.menu-adventure').click();
  await page.locator('.mode-adventure').click();
  const canvas=page.locator('.camp-canvas[data-ready="true"]');
  await canvas.waitFor();
  await page.locator('.guide-strip').waitFor({state:'hidden'});
  await page.locator('.tray-handle').click();
  const out=new URL('../../docs/3d/previews/',import.meta.url);
  await mkdir(out,{recursive:true});
  const board=page.locator('.board-section .board');
  const matrix=()=>board.evaluate(el=>el.style.transform);
  async function photograph(view){
    await page.mouse.move(2,2);
    await page.evaluate(()=>document.fonts.ready);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await sharp(await page.screenshot()).webp({quality:93}).toFile(fileURLToPath(new URL('ranger-'+view+'.webp',out)));
  }
  await photograph('clearing');
  const initial=await matrix(),cabin=board.locator('[data-cell="2,4"]');
  await cabin.hover();
  for(let i=0;i<3;i++){
    await page.mouse.wheel(0,-340);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  assert.notEqual(await matrix(),initial,'the wheel must move the live camera');
  const focus=await cabin.boundingBox();
  const x=focus.x+focus.width/2,y=focus.y+focus.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x-18,y-54,{steps:9});await page.mouse.up();
  await photograph('details');
  const zoomed=await matrix();
  const turn=page.locator('[data-camera="turn"]');
  await turn.click();
  await turn.click();
  await photograph('reverse');
  assert.notEqual(await matrix(),zoomed,'the second view must have a different projection');
  await page.evaluate(progress=>{
    const save=JSON.parse(localStorage.getItem('wildgrid-save-v1'));
    save.progress[30]=progress;
    localStorage.setItem('wildgrid-save-v1',JSON.stringify(save));
  },getSolution(30).filter(at=>at.id!=='camp-6'));
  await page.reload();await page.locator('.menu-adventure').click();await page.locator('.mode-adventure').click();
  await canvas.waitFor();await page.locator('.guide-strip').waitFor({state:'hidden'});
  const tray=page.locator('.tray-handle');
  if(await tray.getAttribute('aria-expanded')==='true')await tray.click();
  await photograph('settlement');
  console.log('Populated Day 30, high quality',await canvas.evaluate(el=>({...el.dataset})));
  assert.deepEqual(errors,[]);
} finally {await session.close();}
