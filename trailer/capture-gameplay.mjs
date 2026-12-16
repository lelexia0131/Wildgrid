import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { tsImport } from 'tsx/esm/api';
import { openBrowser } from '../scripts/art-3d/browser.mjs';

// The browser runs the unmodified game. Every edit after the opening position is a
// real pointer input, including camera drags, card rotations and the award trigger.
const root = fileURLToPath(new URL('../', import.meta.url));
const ultraHD = process.argv.includes('--4k');
const output = path.join(root, 'trailer/work',ultraHD?'gameplay4k':'gameplay');
const solutions = JSON.parse(await readFile(path.join(root, 'src/game-data/solutions.json'), 'utf8'));
const fps = 60, viewport = ultraHD ? {width:1920,height:1080} : {width:1440,height:810};
const deviceScaleFactor=ultraHD?2:4/3;
const pixels=ultraHD?[3840,2160]:[1920,1080];
const cell = (r,c) => `.board [data-cell="${r},${c}"]`;
const card = (kind,shape='single') => `[data-facility="${kind}"][data-shape="${shape}"]`;
const ready = '.camp-canvas[data-ready="true"]';
const films = {
  adventure: {
    day:15, duration:12, omit:['camp-1','fire-4','tower-6'],
    actions:[
      [.9,'.row-clues .clue:nth-child(2)','hover'],
      [1.8,card('camp','long')],[3.6,cell(1,2)],[4.8,'.board-mode'],
      [6.6,card('fire')],[8.4,cell(2,3)],[9.6,'.tray-handle']
    ],
    reference:[.9,3.6,4.8,8.4,11.6]
  },
  sky:{
    day:56,duration:9.6,omit:['airship-14'],
    actions:[
      [.9,cell(1,1),'hover'],[1.8,'[data-layer-button="sky"]'],
      [3,card('airship','domino')],[4.2,card('airship','domino')],
      [6,cell(0,1)]
    ],
    reference:[1.1,2.4,5.9,6,8.4]
  },
  survival:{
    day:1,duration:7.2,omit:[],
    actions:[
      [1.8,'.survival-difficulty:nth-child(4)'],[3,card('camp')],
      [4.2,'generated-camp'],[5.4,'.survival-collect']
    ],
    reference:[.9,1.7,1.8,2.5,4.2,5.6,6.8]
  },
  library:{
    day:1,duration:7.2,omit:[],
    actions:[
      [1.2,'.local-map-card:nth-child(2)'],[2.4,'.local-map-card:nth-child(3)'],
      [4.2,'.local-map-edit']
    ],
    reference:[.5,1.6,3,4.2,5.5,6.8]
  },
  sandbox:{
    day:1,duration:7.2,omit:[],
    actions:[
      [1.2,'[data-terrain="water"]'],[2.4,cell(3,3)],
      [3.6,card('camp')],[5.4,cell(4,3)]
    ],
    reference:[.6,2.4,5.3,5.4,6.6]
  }
};

async function findEncoder(){
  if(process.env.FFMPEG)return process.env.FFMPEG;
  for(const file of ['D:/视频下载助手CoApp/DownloadHelper CoApp/ffmpeg.exe','D:/m4a转mp3/ffmpeg.exe']){
    try{await access(file);return file;}catch{/* Try PATH next. */}
  }
  return 'ffmpeg';
}

async function dressSandbox(page){
  // Build the opening set using the same editor as a player. Leave the centre of
  // the clearing open so that the new pond and tent are legible on camera.
  for(const [terrain,points] of Object.entries({
    forest:[[0,0],[1,0],[0,5],[2,5],[5,0]],rock:[[0,3],[4,5]],
    water:[[2,2],[2,3],[3,2],[4,1]]
  })){
    await page.locator(`[data-terrain="${terrain}"]`).click();
    for(const [r,c] of points)await page.locator(cell(r,c)).click();
  }
  for(const [kind,shape,r,c] of [
    ['cabin','el',0,4],['camp','single',4,2],['camp','single',1,2],['fire','single',5,2],
    ['tower','single',1,3],['picnic','domino',0,1]
  ]){
    await page.locator(card(kind,shape)).click();
    await page.locator(cell(r,c)).click();
  }
  await page.keyboard.press('Escape');
  await page.locator(card('camp')).evaluate(el=>el.scrollIntoView({block:'nearest'}));
}

// Carry the actual collection from the challenge into a fresh browser profile.
// The other entries are playable blueprints made from project levels.
async function librarySave(proofOnly){
  const file=path.join(output,proofOnly?'survival-proof.json':'survival.json');
  const {collection}=JSON.parse(await readFile(file,'utf8')).result;
  const {encodeMap,getLevelById,getSolution}=await tsImport('../src/engine/index.ts',import.meta.url);
  for(const [day,customName,icon] of [[56,'云端邮局','binoculars'],[30,'松林驿站','cabin'],[15,'溪边小憩','fire'],[41,'山谷集市','foodTruck']]){
    const code=encodeMap({level:getLevelById(day),placements:getSolution(day)});
    collection.maps.push({id:collection.maps.length+1,customName,icon,code,progress:[]});
  }
  return collection;
}

async function prepare(studio,name,film,proofOnly){
  const page=await studio.browser.newPage({viewport,deviceScaleFactor,locale:'zh-CN',timezoneId:'Asia/Shanghai'});
  page.setDefaultTimeout(20000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/webglprogram|shader error/i.test(m.text()))errors.push(m.text());});
  await page.addInitScript(({day,progress,collection})=>{
    let seed=34029+day;
    Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    localStorage.setItem('wildgrid-display-v1',JSON.stringify({mode:'3d',quality:'high'}));
    localStorage.setItem('wildgrid-tutorial-v1',JSON.stringify({version:1,enabled:false,language:'zh'}));
    if(collection){
      localStorage.setItem('wildgrid-survival-v1',JSON.stringify(collection.survival));
      localStorage.setItem('wildgrid-local-maps-v1',JSON.stringify({version:1,maps:collection.maps}));
    }
    localStorage.setItem('wildgrid-save-v1',JSON.stringify({version:1,current:day,
      completed:Array.from({length:day-1},(_,i)=>i+1),progress:{[day]:progress},
      settings:{muted:true,facilityTips:true,ruleDisplay:true,facilityNames:false,continuousPlacement:false}
    }));
  },{day:film.day,progress:solutions[film.day].filter(at=>!film.omit.includes(at.id)),
    collection:name==='library'?await librarySave(proofOnly):null});
  await page.goto(studio.url);
  await page.locator('.menu-adventure').click();
  if(name==='sandbox'){
    await page.locator('.mode-sandbox').click();
    await page.locator('.sandbox-choice').first().click();
    await page.locator('.sandbox-size-card').first().click();
  }else if(name==='survival')await page.locator('.mode-survival').click();
  else if(name==='library')await page.locator('.mode-maps').click();
  else await page.locator('.mode-adventure').click();
  if(name==='survival')await page.locator('.survival-difficulty').first().waitFor();
  else if(name==='library')await page.locator('.local-map-card.active .survival-card-state').waitFor();
  else await page.locator(ready).waitFor();
  if(name==='adventure')await page.locator('.board-mode').click();
  if(name==='sandbox')await dressSandbox(page);
  await page.mouse.move(8,viewport.height-20);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(700);
  const time=new Date('2026-12-12T04:00:00Z');
  await page.clock.install({time});
  await page.clock.pauseAt(new Date(time.getTime()+1000));
  await page.evaluate(()=>{
    const cursor=document.createElement('div');
    cursor.id='film-pointer'; cursor.style.cssText='position:fixed;top:0;left:0;pointer-events:none;z-index:2147483647;will-change:transform;';
    cursor.innerHTML='<svg width="27" height="33" viewBox="-2 -2 27 33" style="overflow:visible;filter:drop-shadow(0px 2px 2px #172c2266)"><path d="M1 1 L2 23 L8 18 L13 27 L17 25 L12 16 L21 15 Z" fill="#fff6dc" stroke="#254a3b" stroke-width="1.9" stroke-linejoin="round"/></svg>';
    const halo=document.createElement('span');
    halo.style.cssText='position:absolute;left:-21px;top:-21px;width:42px;height:42px;border:2px solid #fff6cb;box-shadow:0 0 0 1px #4966428c;border-radius:100%;pointer-events:none;';
    cursor.prepend(halo);document.body.append(cursor);
    const animations=new WeakMap();
    window.updateFilmPointer=({x,y,beat,t,visible})=>{
      cursor.style.transform=`translate3d(${x}px,${y}px,0)`;
      cursor.style.opacity=String(visible);
      const k=Math.min(1,Math.max(0,(t-beat)/.40));
      halo.style.opacity=String(1-k);
      halo.style.transform=`scale(${.22+k*1.18})`;
      // Chromium advances CSS animations on compositor time. Sample those animations
      // on the same clock as the game, including the genuine board win sequence.
      for(const anim of document.getAnimations()){
        if(anim.playState==='finished'||anim.playState==='idle')continue;
        if(!animations.has(anim)){
          animations.set(anim,{t,start:Number(anim.currentTime)||0});
          anim.pause();
        }
        const entry=animations.get(anim);
        anim.currentTime=entry.start+(t-entry.t)*1000;
      }
    };
  });
  return {page,errors};
}

const ease=t=>t*t*(3-2*t);
async function record(studio,name,proofOnly){
  const film=films[name],{page,errors}=await prepare(studio,name,film,proofOnly);
  const session=await page.context().newCDPSession(page);
  // Frame the map list more tightly at native output resolution. Return to
  // device scale 2 for the editor, matching the game's WebGL pixel ratio cap.
  let view=name==='library'&&ultraHD?{width:1536,height:864}:viewport;
  const frameView=()=>session.send('Emulation.setDeviceMetricsOverride',{
    ...view,deviceScaleFactor:pixels[0]/view.width,mobile:false
  });
  await frameView();
  const target=path.join(output,name+'.mp4'),partial=path.join(output,name+'.encoding.mp4');
  let encoder,finish;
  if(!proofOnly){
    encoder=spawn(await findEncoder(),['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','14','-threads','4','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-movflags','+faststart',partial],{stdio:['pipe','inherit','inherit'],windowsHide:true});
    finish=once(encoder,'exit');
  }
  const step=proofOnly?6:1;
  let x=viewport.width/3,y=viewport.height*.86,lastClick=-50,action=0,move=null,dragging=false;
  let oldMs=0,prevVis=1,verifiedFrame=false;
  const shots=new Set(film.reference.map(t=>Math.floor(t*fps/step)*step));
  const actions=film.actions.map(([time,selector,type])=>({time,selector,type}));
  const orbitStart=name==='adventure'?10:name==='library'?4.7:null;
  const fadeAt={sky:6.25,sandbox:5.7,survival:5.7}[name];
  const events=[];
  try{
    for(let frame=0;frame<Math.round(film.duration*fps);frame+=step){
      const t=frame/fps,ms=Math.round(t*1000),cue=actions[action];
      let visible=1;
      if(cue&&t+1e-5>=cue.time-.84){
        if(!move){
          if(cue.selector==='generated-camp'){
            const code=await page.evaluate(()=>JSON.parse(localStorage.getItem('wildgrid-survival-v1')).challenge.code);
            const blueprint=JSON.parse(Buffer.from(code.slice(4),'base64url'));
            const [,,r,c]=blueprint.f.find(([model])=>model==='camp_single');
            cue.selector=cell(r,c);
          }
          const el=page.locator(cue.selector);
          const box=await el.evaluate(node=>{
            if(node.closest('.facility-list'))node.scrollIntoView({block:'nearest'});
            const r=node.getBoundingClientRect();
            const x=r.left+r.width/2,y=r.top+r.height/2;
            return {x,y,hit:document.elementFromPoint(x,y)?.closest('button')===node||!node.matches('button')};
          });
          assert.ok(box.hit,`Picking ${name} ${cue.selector} at ${JSON.stringify(box)}`);
          move={x0:x,y0:y,x1:box.x,y1:box.y};
        }
        const k=ease(Math.max(0,Math.min(1,(t-(cue.time-.84))/.66)));
        x=move.x0+(move.x1-move.x0)*k;
        y=move.y0+(move.y1-move.y0)*k-Math.sin(k*Math.PI)*Math.min(18,Math.abs(move.x1-move.x0)*.025);
        // Let the game preview only the intended cell, not every tile crossed
        // by the animated cursor on its way from the inventory.
        if(!cue.selector.includes('data-cell')||k===1)await page.mouse.move(x,y);
        if(t+1e-5>=cue.time){
          if(cue.type!=='hover'){await page.mouse.down();await page.mouse.up();lastClick=t;}
          if(cue.selector.startsWith('.survival-difficulty')){
            await page.locator('.survival-game').waitFor({state:'attached',timeout:35000});
          }
          if(cue.selector==='.local-map-edit'){
            view=viewport;
            await frameView();
          }
          if(cue.selector==='.board-mode'||cue.selector==='.local-map-edit'||cue.selector.startsWith('.survival-difficulty')){
            // The first decoded 3D frame cuts in directly. Loading frames do not occupy screen time.
            for(let retry=0;retry<120&&!await page.locator(ready).count();retry++)await page.clock.runFor(16);
            assert.ok(await page.locator(ready).count(),'3D view switch');
          }
          events.push({time:t,selector:cue.selector,action:cue.type||'click'});
          action++;move=null;
        }
      }
      if(name==='library'&&t>=4.2)visible=0;
      if(orbitStart!==null&&t>=orbitStart){
        visible=0;
        const k=ease((t-orbitStart)/(film.duration-orbitStart));
        x=viewport.width*.445+92*k;y=viewport.height*.642-52*k;
        if(!dragging){await page.mouse.move(x,y);await page.mouse.down();dragging=true;}
        await page.mouse.move(x,y);
      }else if(t>fadeAt){
        visible=Math.max(0,1-((t-fadeAt)/.32));
      }
      if(!visible&&prevVis&&!dragging)await page.mouse.move(8,viewport.height-20);
      prevVis=visible;
      // Render WebGL after this frame's inputs so the board and its DOM
      // indicators agree even on the exact frame a piece is placed.
      if(ms>oldMs)await page.clock.runFor(ms-oldMs);
      oldMs=ms;
      await page.evaluate(info=>window.updateFilmPointer(info),{t,x,y,visible,beat:lastClick});
      if(!proofOnly||shots.has(frame)){
        const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true,optimizeForSpeed:true,
          clip:{x:0,y:0,...view,scale:1}});
        const image=Buffer.from(data,'base64');
        if(!verifiedFrame){
          const {width,height}=await sharp(image).metadata();
          assert.deepEqual([width,height],pixels,'native compositor frame dimensions');
          verifiedFrame=true;
        }
        if(encoder&&!encoder.stdin.write(image))await once(encoder.stdin,'drain');
        if(shots.has(frame))await writeFile(path.join(output,`${name}-${t.toFixed(1)}.jpg`),image);
      }
      if(!proofOnly&&frame%180===0)console.log(`${name}: ${frame}/${Math.round(film.duration*fps)}`);
    }
    if(dragging)await page.mouse.up();
    const report=await page.evaluate(()=>{
      const save=JSON.parse(localStorage.getItem('wildgrid-save-v1'));
      const canvas=document.querySelector('.camp-canvas');
      const gl=canvas?.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info');
      return {title:document.querySelector('.game-title h1')?.textContent,renderer:document.querySelector('.board-section')?.dataset.renderer,
        position:save.progress[save.current],badges:save.badges,win:!!document.querySelector('.win-modal[open]'),
        cells:[...document.querySelectorAll('.tile[data-piece-id]')].map(n=>({cell:n.dataset.cell,id:n.dataset.pieceId})),
        pond:document.querySelector('[data-cell="3,3"]').classList.contains('terrain-water'),
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,buffer:canvas?[canvas.width,canvas.height]:null};
    });
    assert.equal(action,actions.length);
    assert.equal(report.renderer,'3d');
    assert.deepEqual(report.buffer,pixels,'native WebGL drawing buffer');
    if(name==='adventure')for(const id of ['camp-1','fire-4'])assert.ok(report.cells.some(c=>c.id===id),id);
    if(name==='sky'){
      assert.equal(report.win,true);assert.equal(report.badges[56],'gold');
      const box=await page.locator('.win-modal[open]').boundingBox();
      assert.ok(Math.abs(box.x+box.width/2-viewport.width/2)<1&&Math.abs(box.y+box.height/2-viewport.height/2)<1,'centered victory panel');
      const stamp=await page.locator('.win-modal .completion-stamp').boundingBox();
      assert.ok(box.width>=420&&stamp.width>=76,'large victory panel and check mark');
      report.victory={box,stamp};
    }
    if(name==='sandbox'){assert.ok(report.pond);assert.ok(report.cells.some(c=>c.cell==='4,3'));}
    if(name==='survival'){
      report.collection=await page.evaluate(()=>({
        survival:JSON.parse(localStorage.getItem('wildgrid-survival-v1')),
        maps:JSON.parse(localStorage.getItem('wildgrid-local-maps-v1')).maps
      }));
      const {maps,survival}=report.collection;
      assert.equal(survival.challenge.difficulty,4);
      assert.equal(survival.progress.placements.length,1);
      assert.equal(maps[0].code,survival.challenge.code);
      assert.equal(maps[0].survival.challengeId,survival.challenge.id);
    }
    if(name==='library'){
      assert.equal(await page.locator('.sandbox-save').count(),1,'editing local blueprint');
      assert.deepEqual([...new Set(report.cells.map(c=>c.id))].sort(),solutions[30].map(p=>p.id).sort());
    }
    assert.deepEqual(errors,[]);
    if(encoder){
      encoder.stdin.end();const [code]=await finish;assert.equal(code,0);
      await rename(partial,target);
    }
    await writeFile(path.join(output,`${name}${proofOnly?'-proof':''}.json`),JSON.stringify({fps,pixels,duration:film.duration,input:events,result:report},null,2));
    console.log(`${name} ${proofOnly?'proof':'master'} checked: ${report.title}, ${report.renderer}, ${report.gpu}`);
  }finally{if(encoder&&encoder.exitCode===null)encoder.kill();await page.close();}
}

await mkdir(output,{recursive:true});
const requested=process.argv.slice(2).filter(name=>!['--proof','--4k'].includes(name));
// A production preview keeps live reloads out of frame during long captures.
const studio=await openBrowser({production:true});
try{
  for(const name of requested.length?requested:Object.keys(films)){
    assert.ok(Object.hasOwn(films,name),name);
    await record(studio,name,process.argv.includes('--proof'));
  }
}finally{await studio.close();}
