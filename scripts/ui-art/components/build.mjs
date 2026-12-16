import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import sharp from 'sharp';
import controls from './controls.mjs';
import panels from './panels.mjs';
import progression from './progression.mjs';
import inventory from './inventory.mjs';
import decorations from './decorations.mjs';
import {defsFor} from './studio.mjs';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const project=(path)=>resolve(root,path);
const sourceDir='scripts/ui-art/components/sources';
const definitions=[...controls,...panels,...progression,...inventory,...decorations];
const states=['hover','pressed','selected','disabled','active'];
const tints={hover:[.12,1,1],pressed:[0,.92,1],selected:[.035,1,1.09],disabled:[.2,.9,.08],active:[.12,1,1.12]};
function tint(color,state) {
  const [lift,gain,chroma]=tints[state];
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const luminance=.27*rgb[0]+.6*rgb[1]+.13*rgb[2];
  return '#'+rgb.map((v,i)=>{
    const lit=(luminance+(v-luminance)*chroma)*gain;
    return Math.round(Math.max(0,Math.min(255,lit*(1-lift)+[255,248,229][i]*lift))).toString(16).padStart(2,'0');
  }).join('');
}
async function build(asset) {
  const {id,name,category,use,material,box,art,interactive,originalPath,variantOf,quality}=asset;
  const output='src/assets/ui-library/'+category;
  const scale=asset.scale??3;
  const [width,height]=box.map(n=>n*scale);
  const source=sourceDir+'/'+category+'/'+id+'.svg';
  const entry={id,name,category,use,path:output+'/'+id+'.png',source,width,height,display:asset.display??[56,56],material,theme:'护林营地'};
  if(asset.slice) entry.slice=asset.slice.map(n=>n*scale);
  if(originalPath) entry.originalPath=originalPath;
  if(quality) entry.quality=quality;
  if(variantOf) entry.variantOf=variantOf;
  if(interactive) entry.states={};
  await mkdir(project(sourceDir+'/'+category),{recursive:true});
  await mkdir(project(output),{recursive:true});
  for(const state of interactive?['default',...states]:['default']) {
    let body=art(state);
    if(state==='pressed') body='<g transform="translate(0 3)">'+body+'</g>';
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${box.join(' ')}">\n<title>${name}</title>\n${defsFor(body)}\n<g id="artwork">\n${body}\n</g>\n</svg>\n`;
    if(state!=='default') svg=svg.replace(/#[a-fA-F0-9]{6}\b/g,color=>tint(color,state));
    let dest=entry.path;
    if(state==='default') await writeFile(project(source),svg);
    else {
      dest=output+'/states/'+id+'-'+state+'.png';
      await mkdir(project(output+'/states'),{recursive:true});
      entry.states[state]=dest;
    }
    await sharp(Buffer.from(svg)).png({palette:true,colours:256,dither:.32,effort:6}).toFile(project(dest));
  }
  return entry;
}
if(new Set(definitions.map(a=>a.id)).size!==definitions.length) throw new Error('Duplicate component ID');
const catalog=[];
for(const assets of [controls,panels,progression,inventory,decorations]) {
  for(let index=0;index<assets.length;index+=6) catalog.push(...await Promise.all(assets.slice(index,index+6).map(build)));
  console.log(assets[0].category,assets.length);
}
await writeFile(project('scripts/ui-art/components/catalog.json'),JSON.stringify(catalog,null,2)+'\n');
console.log(catalog.filter(a=>!a.variantOf).length+' original designs; '+catalog.filter(a=>a.variantOf).length+' tier variants; '+catalog.reduce((n,a)=>n+Object.keys(a.states??{}).length,0)+' state renders.');
