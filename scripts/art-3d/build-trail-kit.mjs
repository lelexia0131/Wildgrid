import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Scene } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import sharp from 'sharp';
import { openBrowser } from './browser.mjs';
import { bake } from './geometry.mjs';
import { campPack } from './camp-props.mjs';
import { fieldDividers, foldedMap, mapCase, surveyTable, trailCompass } from './trail-kit.mjs';

const root=new URL('../../src/assets/3d/',import.meta.url);
const kit={trail_compass:trailCompass,survey_table:surveyTable,folded_map:foldedMap,field_dividers:fieldDividers,map_case:mapCase};
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}
};
const scene=new Scene();
for(const [name,make] of Object.entries(kit))scene.add(bake(name,make));
const exporter=new GLTFExporter();
await writeFile(new URL('trail-kit.glb',root),new Uint8Array(await exporter.parseAsync(scene,{binary:true})));

// Bake the navigation illustrations from the props themselves, including the existing survival pack.
scene.add(bake('camp_pack',campPack));
const data=Buffer.from(await exporter.parseAsync(scene,{binary:true})).toString('base64');
const studio=await openBrowser();
try {
  const page=await studio.browser.newPage();
  await page.goto(studio.url+'/__wildgrid_art');
  const images=await page.evaluate(async bytes=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const {GLTFLoader}=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
    const buffer=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer;
    const file=await new GLTFLoader().parseAsync(buffer,'');
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
    renderer.setSize(256,256); renderer.setClearColor(0x000000,0);
    const world=new T.Scene(), key=new T.DirectionalLight(0xffe5c2,2.15);
    key.position.set(-3,6,4);world.add(key,new T.HemisphereLight(0xfff5dc,0xc8c6bb,1.8));
    const results={};
    for(const model of [...file.scene.children]){
      world.add(model);
      const bounds=new T.Box3().setFromObject(model),centre=bounds.getCenter(new T.Vector3());
      const camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
      camera.position.copy(centre).add(new T.Vector3(.38,model.name==='camp_pack'||model.name==='survey_table'?.69:1.8,1.2).normalize().multiplyScalar(4));
      camera.lookAt(centre);camera.updateMatrixWorld();
      // Frame the visible silhouette; slender tools would be tiny if framed by a sphere.
      const framing=new T.Box3(),point=new T.Vector3(),position=model.geometry.attributes.position;
      for(let i=0;i<position.count;i++)framing.expandByPoint(point.fromBufferAttribute(position,i).applyMatrix4(camera.matrixWorldInverse));
      const span=Math.max(framing.max.x-framing.min.x,framing.max.y-framing.min.y)*.55;
      const cx=(framing.min.x+framing.max.x)/2,cy=(framing.min.y+framing.max.y)/2;
      Object.assign(camera,{left:cx-span,right:cx+span,bottom:cy-span,top:cy+span});camera.updateProjectionMatrix();
      renderer.render(world,camera);
      results[model.name]=renderer.domElement.toDataURL().split(',')[1];model.removeFromParent();
    }
    renderer.dispose();
    return results;
  },data);
  const icons=new URL('trail-icons/',root);
  await mkdir(icons,{recursive:true});
  for(const [name,bytes] of Object.entries(images)){
    await sharp(Buffer.from(bytes,'base64')).trim({threshold:5}).resize({width:176,height:176,fit:'contain',background:'#0000'})
      .webp({quality:92,alphaQuality:100}).toFile(fileURLToPath(new URL(name+'.webp',icons)));
  }
}finally{await studio.close();}
