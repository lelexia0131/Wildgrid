import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { spawnSync } from 'node:child_process';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { reels } from './shots.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const output=path.join(root,'trailer/work/world');
await mkdir(output,{recursive:true});
const flags=process.argv.slice(2);
const proof=flags.includes('--proof');
const width=Number(process.env.WILDGRID_WORLD_WIDTH||3840), height=width*9/16, fps=60;
const selected=flags.filter(flag=>!flag.startsWith('--'));
const names=selected.length?selected:Object.keys(reels);
if(names.some(name=>!reels[name]))throw Error('Use opening, fireside, summit or closing.');
const ffmpeg=process.env.FFMPEG||['D:/视频下载助手CoApp/DownloadHelper CoApp/ffmpeg.exe','D:/m4a转mp3/ffmpeg.exe'].find(existsSync)||'ffmpeg';
let streamPath;
const server=await createServer({
  root, configFile:false, logLevel:'error', cacheDir:path.join(output,'.vite'),
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},
  plugins:[{
    name:'isolated-world-recorder',
    transform(code,id) {
      if(id.replaceAll('\\','/').endsWith('/src/ui/board3d/menuVistaScene.ts')) {
        const original='level=shotLevel(shot)';
        if(!code.includes(original))throw Error('Review the current game set builder before recording.');
        return {code:code.replace(original,'level=shot.recordedLevel??shotLevel(shot)')+'\nexport {dress};',map:null};
      }
    },
    enforce:'pre',
    configureServer(dev) {
      dev.middlewares.use('/__world',(_req,res)=>{
        res.setHeader('Content-Type','text/html');
        res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><title>Wildgrid film unit</title><body></body>');
      });
      dev.middlewares.use('/__world_encoded',async(req,res)=>{
        if(req.method!=='POST'||!streamPath) {res.statusCode=400;res.end();return;}
        try {await pipeline(req,createWriteStream(streamPath,{flags:'a'}));res.end('ok');}
        catch(error){res.statusCode=500;res.end(String(error));}
      });
    },
  }],
});
let browser;
try {
  await server.listen();
  const args=['--enable-unsafe-swiftshader','--disable-background-timer-throttling'];
  if(process.platform==='win32')args.push('--use-gl=angle','--use-angle=d3d11','--force_high_performance_gpu');
  browser=await chromium.launch({channel:process.env.WILDGRID_BROWSER_CHANNEL||'chrome',headless:true,args});
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.on('pageerror',console.error);
  page.on('console',msg=>{if(msg.type()==='error'||msg.text().startsWith('Captured'))console.log(msg.text());});
  await page.goto(server.resolvedUrls.local[0]+'__world');
  await page.evaluate(async()=>{window.film=await import('/trailer/world/scene.mjs');});
  for(const name of names) {
    if(proof) {
      for(const [index,shot] of reels[name].entries())for(const p of [0,.5,1]) {
        const png=await page.evaluate(args=>window.film.still(...args),[name,index,p,960,540]);
        await writeFile(path.join(output,shot.name+'-'+p+'.png'),Buffer.from(png,'base64'));
      }
    } else {
      streamPath=path.join(output,name+'.encoding.h264');
      await writeFile(streamPath,'');
      const frames=await page.evaluate(args=>window.film.encodeReel(...args),[name,width,height,fps]);
      const expected=reels[name].reduce((n,shot)=>n+Math.round(shot.seconds*fps),0);
      if(frames!==expected)throw Error('Frame count mismatch for '+name);
      const temp=path.join(output,name+'.pending.mp4');
      const result=spawnSync(ffmpeg,['-v','error','-y','-r',String(fps),'-i',streamPath,
        '-an','-c:v','copy','-bsf:v','setts=duration=1/('+fps+'*TB)','-movflags','+faststart',temp],{stdio:'inherit'});
      if(result.status!==0)throw Error('FFmpeg failed for '+name);
      await rename(temp,path.join(output,name+'.mp4')); await rm(streamPath);
      if(name==='opening') {
        const png=await page.evaluate(()=>window.film.still('opening',0,.63,3840,2160));
        await writeFile(path.join(output,'cover-source.png'),Buffer.from(png,'base64'));
      }
      console.log(name+' complete: '+frames+' frames');
    }
  }
} finally {await browser?.close();await server.close();}
