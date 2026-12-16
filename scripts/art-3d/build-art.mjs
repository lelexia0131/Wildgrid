import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { openBrowser } from './browser.mjs';

const root=new URL('../../src/assets/3d/',import.meta.url);
const portraitOnly=process.argv.includes('--portrait-cover');
const coverOnly=process.argv.includes('--cover')||portraitOnly;
if(!coverOnly)await prepareTexturesAndModels();
async function prepareTexturesAndModels(){
  await import('./build-models.mjs');
  await import('./build-environment.mjs');
  await import('./highland-station/build.mjs');
  await import('./build-rocks.mjs');
  await import('./build-highlands.mjs');
  await import('./build-field-stations.mjs');
  await import('./build-trail-kit.mjs');
  // Low painted blades sit between the taller grass meshes. Keep each clump within its tile.
  const blades=[];
  let seed=5187;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<88;i++){
    const x=19+random()*474,y=21+random()*470,angle=random()*360,scale=.55+random()*.7;
    const paint=random()>.51?'#fbffc9':'#4a743e';
    blades.push(`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${paint}" opacity=".46">
      <path d="M0 1Q-5 -2 -7 -10Q-1 -6 0 1ZM2 0Q1 -5 6 -13Q6 -5 2 0Z"/>
      </g>`);
  }
  const strokes=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${blades.join('')}</svg>`);
  await sharp(fileURLToPath(new URL('../../docs/3d/meadow-source.png',import.meta.url)))
    .resize(512,512).blur(1.08).modulate({saturation:.49,brightness:1.18})
    .linear([.53,.60,.50],[90,96,98]).composite([{input:strokes}]).webp({quality:89}).toFile(fileURLToPath(new URL('meadow.webp',root)));
  const atlas=sharp(fileURLToPath(new URL('../../docs/3d/material-source.png',import.meta.url)));
  const {width,height}=await atlas.metadata(), half=Math.floor(Math.min(width,height)/2);
  await atlas.extract({left:0,top:height-half,width:half,height:half}).resize(512).blur(.7).modulate({saturation:.74}).linear(.78,43).webp({quality:85}).toFile(fileURLToPath(new URL('granite.webp',root)));
  await sharp(fileURLToPath(new URL('../../docs/3d/material-source.png',import.meta.url)))
    .extract({left:width-half,top:0,width:half,height:Math.floor(half/3)}).resize(480,160).blur(.65).modulate({saturation:.85}).linear(.87,28)
    .webp({quality:83}).toFile(fileURLToPath(new URL('cedar.webp',root)));
}
const session=await openBrowser();
try{
  const page=await session.browser.newPage();
  await page.goto(session.url+'/__wildgrid_art');
  const jobs=await page.evaluate(async()=>{window.studio=await import('/scripts/art-3d/studio.ts');return window.studio.jobs;});
  async function save(directory,name,bytes){
    const dir=new URL(directory+'/',root);await mkdir(dir,{recursive:true});
    await sharp(Buffer.from(bytes,'base64')).webp({quality:89,alphaQuality:100}).toFile(fileURLToPath(new URL(name+'.webp',dir)));
  }
  if(!coverOnly){
    for(const job of jobs)await save('icons',job.id+'-'+job.rotation+(job.plan?'-plan':''),await page.evaluate(job=>window.studio.icon(job),job));
    await save('scenes','chapter-1',await page.evaluate(()=>window.studio.sandboxScenery()));
  }
  for(const portrait of portraitOnly?[true]:[false,true]){
    const suffix=portrait?'-portrait':'';
    await save('scenes','home'+suffix,await page.evaluate(vertical=>window.studio.homeScenery(undefined,vertical),portrait));
    const frames=[],count=48,width=portrait?720:1440,height=portrait?1280:810;
    for(let i=0;i<count;i++){
      const bytes=await page.evaluate(([phase,vertical])=>window.studio.homeScenery(phase,vertical),[i/count,portrait]);
      frames.push(await sharp(Buffer.from(bytes,'base64')).removeAlpha().raw().toBuffer());
    }
    // Preserve stationary pixels through the frame chain so the valley stays still at the loop seam.
    await sharp(Buffer.concat(frames),{raw:{width,height:height*count,pageHeight:height,channels:3}})
      .webp({nearLossless:true,quality:62,effort:4,loop:0,delay:Array(count).fill(90)}).toFile(fileURLToPath(new URL('scenes/home-motion'+suffix+'.webp',root)));
    console.log(`Rendered ${count} frames for the ${portrait?'portrait':'landscape'} camp cover.`);
  }
}finally{await session.close();}
if(!coverOnly)await import('./build-menu-posters.mjs');
