import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { Scene } from 'three';
import { exportGlb } from './export-glb.mjs';
import sharp from 'sharp';
import { bakeGrounded } from './geometry.mjs';
import { habitat } from './environment-habitat.mjs';
import { structures } from './environment-structures.mjs';
import { stores } from './environment-stores.mjs';
import { models as stationModels } from './highland-station/models.mjs';

const root=new URL('../../',import.meta.url);
const directory='src/assets/3d/environment', docs='docs/3d/environment';
const entries=[...structures,...stores,...habitat], io=new NodeIO();
const availableIds=new Set([...entries,...stationModels].map(e=>e.id));
assert.equal(availableIds.size,entries.length+stationModels.length,'Duplicate environment model ID');
// These scene authors place models by literal ID. Derive the game pack from those
// placements so adding an environment piece to either scene includes its geometry.
const sceneSources=['src/ui/board3d/landscape.ts','src/ui/board3d/menuShots.ts'];
const runtimeIds=new Set();
for(const file of sceneSources){
  const source=await readFile(new URL(file,root),'utf8');
  for(const match of source.matchAll(/['"](env_[a-z0-9_]+)['"]/g))runtimeIds.add(match[1]);
}
assert.ok(runtimeIds.size,'No environment models referenced by either scene');
for(const id of runtimeIds)assert.ok(availableIds.has(id),'Missing environment model '+id);
await mkdir(new URL(directory+'/',root),{recursive:true});
await mkdir(new URL(docs+'/',root),{recursive:true});

// Keep the existing camp UV layout, with a compact embedded atlas usable in a standalone GLB.
const camp=await io.read(fileURLToPath(new URL('src/assets/3d/campsite.glb',root)));
const original=camp.getRoot().listNodes().find(n=>n.getName()==='camp_single').getMesh().listPrimitives()[0].getMaterial();
const maps={};
for(const slot of ['BaseColor','Normal','MetallicRoughness','Emissive']){
  const source=original['get'+slot+'Texture'](), mime=source.getMimeType();
  const resized=sharp(source.getImage()).resize({width:256,withoutEnlargement:true});
  maps[slot]={name:source.getName(),mime,buffer:await (mime==='image/jpeg'?resized.jpeg({quality:91,chromaSubsampling:'4:4:4'}):resized.png()).toBuffer()};
}
async function encode(object,includeMaterial=true){
  const doc=await io.readBinary(await exportGlb(object)),mat=doc.getRoot().listMaterials()[0];
  if(includeMaterial){
    mat.setName('Camp surfaces').setRoughnessFactor(original.getRoughnessFactor())
      .setMetallicFactor(original.getMetallicFactor()).setNormalScale(original.getNormalScale())
      .setEmissiveFactor(original.getEmissiveFactor());
    for(const [slot,{name,mime,buffer}] of Object.entries(maps))
      mat['set'+slot+'Texture'](doc.createTexture(name).setImage(buffer).setMimeType(mime));
  }else mat.dispose();
  for(const mesh of doc.getRoot().listMeshes())for(const primitive of mesh.listPrimitives()){
    const uv=primitive.getAttribute('TEXCOORD_0');
    uv.setArray(Uint16Array.from(uv.getArray(),v=>Math.round(v*65535))).setNormalized(true);
  }
  return io.writeBinary(doc);
}
const scene=new Scene(), models=[];
for(const {id,name,group,use,make} of entries){
  const mesh=bakeGrounded(id,make),geometry=mesh.geometry;
  const box=geometry.boundingBox;
  const size=box.max.clone().sub(box.min);
  assert.ok(size.toArray().every(n=>Number.isFinite(n)&&n>0),id);
  const file=directory+'/'+id+'.glb';
  const glb=await encode(mesh);
  await writeFile(new URL(file,root),glb);
  scene.add(mesh);
  models.push({id,name,group,use,file,source:'scripts/art-3d/environment-'+group+'.mjs',
    size:size.toArray().map(v=>Number(v.toFixed(3))),triangles:geometry.index.count/3,bytes:glb.byteLength});
}
const pack='src/assets/3d/field-environment.glb', data=await encode(scene);
await writeFile(new URL(pack,root),data);
const runtimeScene=new Scene();
for(const mesh of scene.children)if(runtimeIds.has(mesh.name))runtimeScene.add(mesh.clone());
for(const {id,make} of stationModels)if(runtimeIds.has(id))runtimeScene.add(bakeGrounded(id,make));
const runtimeFile='src/assets/3d/field-environment-runtime.glb', runtimeData=await encode(runtimeScene,false);
await writeFile(new URL(runtimeFile,root),runtimeData);
const runtime={file:runtimeFile,bytes:runtimeData.byteLength,ids:[...runtimeIds].sort(),materialSource:'camp_single',sceneSources};
await writeFile(new URL(docs+'/catalog.json',root),JSON.stringify({pack,runtime,models},null,2)+'\n');
console.log(`Baked ${models.length} independent GLBs, ${pack} (${data.byteLength} bytes), and ${runtimeIds.size} in-game models (${runtime.bytes} bytes).`);
