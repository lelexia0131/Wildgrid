import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { build } from 'vite';
import { chromium } from 'playwright-core';

const root=new URL('../../../',import.meta.url), sample=process.argv.slice(2);
// Bundle only this studio in memory so a dev-server reload cannot interrupt a batch.
const [studio]=await build({configFile:false,publicDir:false,logLevel:'error',build:{
  write:false,minify:false,lib:{entry:fileURLToPath(new URL('studio.mjs',import.meta.url)),name:'provisions',formats:['iife']}
}});
const browser=await chromium.launch({channel:process.env.WILDGRID_BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  await page.addScriptTag({content:studio.output[0].code});
  const rows=await page.evaluate(()=>window.provisions.catalog);
  for(const row of rows){
    if(sample.length&&!sample.includes(row.category)&&!sample.includes(row.id))continue;
    const png=await page.evaluate(([cat,id])=>window.provisions.render(cat,id),[row.category,row.id]);
    const path=new URL(row.path,root);await mkdir(new URL('./',path),{recursive:true});
    await sharp(Buffer.from(png,'base64')).resize(256,256).png({compressionLevel:9}).toFile(fileURLToPath(path));
    console.log(row.id);
  }
  if(!sample.length)await writeFile(new URL('catalog.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
}finally{await browser.close();}
