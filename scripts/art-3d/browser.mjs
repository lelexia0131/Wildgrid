import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';

// Use an isolated localhost origin and throwaway browser profile for both studio and QA.
export async function openBrowser({production=false,stablePageRaster=false}={}) {
  const local={host:'127.0.0.1',port:0,open:false};
  const server=production?await preview({preview:local,logLevel:'error'}):await createServer({server:local,logLevel:'error'});
  if(!production){
    server.middlewares.use('/__wildgrid_art',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end('<html><body style="margin:0"></body></html>');});
    await server.listen();
  }
  try {
    const args=['--enable-unsafe-swiftshader','--disable-background-timer-throttling'];
    // Skip GPU dithering of 2D image tiles during byte-for-byte selection checks. WebGL stays enabled.
    if(stablePageRaster)args.push('--disable-gpu-rasterization');
    const browser=await chromium.launch({channel:process.env.WILDGRID_BROWSER_CHANNEL||'chrome',headless:true,args});
    return {browser,url:server.resolvedUrls.local[0].replace(/\/$/,''),close:async()=>{await browser.close();await server.close();}};
  }catch(error){await server.close();throw error;}
}
