// Rephotograph the supply stop from the normal game page and its own camera controls.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { getLevelById } from '../../src/engine/index.ts';
import { landscape } from '../../src/ui/board3d/landscape.ts';
import { openBrowser } from './browser.mjs';

const level=getLevelById(15);
const stop=landscape(level,'ground','high','board').objects.find(o=>o.model==='env_supply_shed');
assert.ok(stop,'Day 15 supply stop');
const studio=await openBrowser();
try{
  const page=await studio.browser.newPage({viewport:{width:1600,height:960},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(day=>{
    localStorage.setItem('wildgrid-display-v1',JSON.stringify({mode:'3d',quality:'high'}));
    localStorage.setItem('wildgrid-tutorial-v1',JSON.stringify({version:1,enabled:false,language:'zh'}));
    localStorage.setItem('wildgrid-save-v1',JSON.stringify({version:1,current:day,
      completed:Array.from({length:day-1},(_,i)=>i+1),progress:{},settings:{muted:true}}));
  },level.id);
  const settled=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  async function photo(name){
    await page.mouse.move(2,2);await page.evaluate(()=>document.fonts.ready);await settled();
    const file=new URL('../../docs/3d/previews/environment-'+name+'.webp',import.meta.url);
    await sharp(await page.screenshot()).webp({quality:93}).toFile(fileURLToPath(file));
  }
  await page.goto(studio.url);
  await page.locator('.menu-adventure').click();
  await page.locator('.menu-vista[data-view="adventure"][data-ready="true"] canvas[data-ready="true"]').waitFor();
  await photo('trailhead');
  await page.locator('.mode-adventure').click();
  const canvas=page.locator('.camp-canvas[data-ready="true"]');
  await canvas.waitFor();
  await page.locator('.guide-strip').waitFor({state:'hidden'});
  const tray=page.locator('.tray-handle');
  if(await tray.getAttribute('aria-expanded')==='true')await tray.click();
  const stage=await canvas.boundingBox();
  const centre={x:stage.x+stage.width*.50,y:stage.y+stage.height*.59};
  const board=page.locator('.board-section .board');
  // Aim just in front of the service window. The board camera protects the
  // courtyard sight line when its focus point lies inside the shed's roof.
  const aimingPoint={x:stop.x,z:stop.z+1.08};
  function groundPixel(point){
    return board.evaluate((el,{x,z})=>{
      const matrix=new DOMMatrix(getComputedStyle(el).transform);
      const p=matrix.transformPoint(new DOMPoint(x*64,z*64,0,1));
      const rect=el.parentElement.getBoundingClientRect();
      return {x:rect.x+p.x/p.w,y:rect.y+p.y/p.w};
    },point);
  }
  async function panToStop(){
    const at=await groundPixel(aimingPoint);
    await page.mouse.move(at.x,at.y);await page.mouse.down({button:'right'});
    await page.mouse.move(centre.x,centre.y,{steps:9});await page.mouse.up({button:'right'});await settled();
  }
  await panToStop();
  await page.mouse.move(centre.x,centre.y);await page.mouse.down();
  await page.mouse.move(centre.x+125,centre.y-100,{steps:8});await page.mouse.up();await settled();
  await panToStop();
  for(let i=0;i<3;i++){
    await page.mouse.move(centre.x,centre.y);await page.mouse.wheel(0,-160);await settled();
  }
  await panToStop();
  const final=await groundPixel(aimingPoint);
  assert.ok(Math.hypot(final.x-centre.x,final.y-centre.y)<35,'courtyard projection '+JSON.stringify({final,centre}));
  await photo('board');
  assert.deepEqual(errors,[]);
  console.log('Photographed the live adventure trailhead and Day '+level.id+' supply stop at '+stop.x+', '+stop.z+'.');
}finally{await studio.close();}
