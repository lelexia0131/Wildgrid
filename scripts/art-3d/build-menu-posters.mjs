import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { openBrowser } from './browser.mjs';

const output=new URL('../../src/assets/3d/vistas/',import.meta.url);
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
  const shots=[
    ...['adventure','sandbox','sandbox-size','sandbox-theme','sandbox-import','local-maps','diary'].map(view=>({view})),
    ...[0,1,2,3].map(chapter=>({view:'chapter',chapter})),
  ];
  for(const portrait of [false,true]){
    if(portrait)await page.setViewportSize({width:540,height:1040});
    for(const shot of shots){
      await page.evaluate(options=>window.showVista(options),shot);
      const name=(shot.view==='chapter'?'chapter-'+shot.chapter:shot.view)+(portrait?'-portrait':'');
      await sharp(await page.locator('canvas').screenshot()).webp({quality:84}).toFile(fileURLToPath(new URL(name+'.webp',output)));
      console.log('Rendered '+name);
    }
  }
}finally{await session.close();}
