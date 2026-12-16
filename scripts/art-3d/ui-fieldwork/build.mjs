import { mkdir,writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const categories={settlement:'林地建设',expedition:'巡林远征',events:'营地庆典',social:'护林通信',signals:'巡林状态'};
const originalIcons={
  'field-glasses':'menu-binoculars','storm-lantern':'menu-lantern','trail-boot':'menu-boots',
  'field-sliders':'menu-settings','paper-glider':'menu-share',
};
const requested=process.argv.slice(2);
for(const id of requested)if(!Object.hasOwn(categories,id))throw Error('Unknown category '+id);
const fullRun=requested.length===0;
const entries=[];
const browser=await chromium.launch({channel:process.env.WILDGRID_BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage();
  // Serve only local modules into a private, offline page. Hot reload would interrupt batch renders.
  await page.route('http://fieldwork.local/**',async route=>{
    const urlPath=new URL(route.request().url()).pathname;
    if(urlPath==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">'+JSON.stringify({imports:{
      three:'/node_modules/three/build/three.module.js','three/addons/':'/node_modules/three/examples/jsm/',
      'three-mesh-bvh':'/node_modules/three-mesh-bvh/build/index.module.js'}})+'</script>'});
    return route.fulfill({path:path.join(root,urlPath),contentType:'text/javascript'});
  });
  await page.goto('http://fieldwork.local/');
  await page.evaluate(async()=>{window.fieldwork=await import('/scripts/art-3d/ui-fieldwork/studio.mjs')});
  for(const category of fullRun?Object.keys(categories):requested){
    const {models}=await import('./'+category+'.mjs'),src='scripts/art-3d/ui-fieldwork/'+category+'.mjs',dir='src/assets/ui-library/'+category;
    await mkdir(path.join(root,dir),{recursive:true});
    for(const [id,name,use,material,,variantOf] of models){
      const file=dir+'/'+id+'.png';
      const png=await page.evaluate(([cat,key])=>window.fieldwork.render(cat,key),[category,id]);
      await sharp(Buffer.from(png,'base64')).resize(256,256).png({compressionLevel:9}).toFile(path.join(root,file));
      const entry={id,name,category,use,path:file,source:src,width:256,height:256,display:[48,48],material,theme:categories[category]};
      if(variantOf)entry.variantOf=variantOf;
      if(originalIcons[id])entry.originalPath='src/assets/icons/'+originalIcons[id]+'.svg';
      entries.push(entry);
    }
    console.log(category+': '+models.length+' renders');
  }
  if(fullRun)await writeFile(new URL('./catalog.json',import.meta.url),JSON.stringify(entries,null,2)+'\n');
}finally{await browser.close();}
