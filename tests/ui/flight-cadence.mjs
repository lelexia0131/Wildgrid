import assert from 'node:assert/strict';
import {openBrowser} from '../../scripts/art-3d/browser.mjs';

// Count distinct WebGL submissions from the actual game canvas while the camera is still.
const session=await openBrowser({production:true}),results=[];
try{
  for(const [quality,dpr] of [['low',1],['medium',1],['high',1],['high',2]]){
    const page=await session.browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:dpr,reducedMotion:'no-preference'});
    await page.addInitScript(quality=>{
      localStorage.setItem('wildgrid-display-v1',JSON.stringify({mode:'3d',quality}));
      localStorage.setItem('wildgrid-tutorial-v1',JSON.stringify({version:1,enabled:false}));
      localStorage.setItem('wildgrid-save-v1',JSON.stringify({version:1,current:24,completed:Array.from({length:23},(_,i)=>i+1),settings:{muted:true}}));
      const raf=window.requestAnimationFrame.bind(window);
      let timestamp=0;
      window.requestAnimationFrame=callback=>raf(now=>{timestamp=now;callback(now);});
      window.flightFrames=[];
      const gl=WebGL2RenderingContext.prototype,draw=gl.drawElementsInstanced;
      gl.drawElementsInstanced=function(...args){
        if(this.canvas.classList.contains('camp-canvas') && window.flightFrames.at(-1)!==timestamp)window.flightFrames.push(timestamp);
        return draw.apply(this,args);
      };
    },quality);
    await page.goto(session.url);await page.locator('.menu-adventure').click();await page.locator('.mode-adventure').click();
    await page.locator('.camp-canvas[data-ready]').waitFor();await page.mouse.move(2,2);
    await page.locator('.camp-canvas[data-flock]').waitFor({timeout:130000}).catch(async error=>{
      const state=await page.evaluate(()=>({screen:document.querySelector('.app')?.className,hidden:document.hidden,
        frames:window.flightFrames.length,canvas:document.querySelector('.camp-canvas')?.dataset.ready}));
      throw new Error(quality+' flight did not appear: '+JSON.stringify(state),{cause:error});
    });
    const onset=await page.evaluate(()=>window.flightFrames.at(-1)-window.flightFrames[0]);
    await page.waitForFunction(start=>window.flightFrames.at(-1)-window.flightFrames[0]>start+5400,onset);
    const result=await page.evaluate(start=>{
      const canvas=document.querySelector('.camp-canvas'),gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');
      const frames=window.flightFrames.map(t=>t-window.flightFrames[0]);
      function stats(start,end){
        const sample=frames.filter(t=>t>=start&&t<=end);
        const ms=sample.slice(1).map((t,i)=>t-sample[i]).sort((a,b)=>a-b);
        return {fps:+(1000*(sample.length-1)/(sample.at(-1)-sample[0])).toFixed(1),p95ms:+ms[Math.floor(ms.length*.95)].toFixed(1)};
      }
      return {buffer:[canvas.width,canvas.height],onsetSeconds:+(start/1000).toFixed(1),flock:canvas.dataset.flock,
        flight:stats(start+400,start+5300),quiet:stats(1000,4800),gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
    },onset);
    results.push({quality,...result});console.log(quality,JSON.stringify(result));await page.close();
  }
  for(const {quality,flight,flock,onsetSeconds} of results){
    assert.ok(flock && onsetSeconds>=29 && onsetSeconds<=121,'first flight timing on '+quality);
    assert.ok(flight.fps>=(quality==='low'?24:45),quality+' flight cadence: '+JSON.stringify(flight));
  }
}finally{await session.close();}
