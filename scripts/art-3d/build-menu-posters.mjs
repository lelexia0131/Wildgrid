import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { openBrowser } from './browser.mjs';
import posterNames from '../../src/ui/board3d/menuPosters.json' with { type: 'json' };

const output=new URL('../../src/assets/3d/vistas/',import.meta.url);
const shots=[
  ...['adventure','sandbox','sandbox-size','sandbox-theme','sandbox-import','local-maps','diary'].map(view=>({view})),
  ...[0,1,2,3].map(chapter=>({view:'chapter',chapter})),
];
const shotName=shot=>shot.view==='chapter'?'chapter-'+shot.chapter:shot.view;
const flags=new Set(process.argv.slice(2));
for(const flag of flags){
  if(!shots.some(shot=>'--'+shotName(shot)===flag))throw new Error('Unknown menu view '+flag);
}
const selected=shots.filter(shot=>!flags.size||flags.has('--'+shotName(shot)));
await mkdir(output,{recursive:true});
const session=await openBrowser();
try{
  const page=await session.browser.newPage({viewport:{width:1120,height:630},reducedMotion:'reduce'});
  await page.route('**/__vista_studio',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(session.url+'/__vista_studio');
  await page.evaluate(async()=>{
    const {loadVistaLibrary,createVista}=await import('/src/ui/board3d/menuVistaScene.ts');
    const canvas=document.createElement('canvas');
    document.body.style.cssText='width:100vw;height:100vh;margin:0;overflow:hidden';
    canvas.style.cssText='display:block;width:100%;height:100%';
    document.body.append(canvas);
    const assets=await loadVistaLibrary();
    let ready;
    const scene=createVista(document.body,canvas,assets,'medium',()=>ready(),()=>{throw Error('Frame failed');});
    window.showVista=options=>new Promise(resolve=>{ready=resolve;scene.show(options);});
  });
  for(const portrait of [false,true]){
    if(portrait)await page.setViewportSize({width:540,height:1040});
    for(const shot of selected){
      await page.evaluate(options=>window.showVista(options),shot);
      const key=shotName(shot);
      const name=(posterNames[key]??key)+(portrait?'-portrait':'');
      await sharp(await page.locator('canvas').screenshot()).webp({quality:84}).toFile(fileURLToPath(new URL(name+'.webp',output)));
      console.log('Rendered '+name);
    }
  }
}finally{await session.close();}
