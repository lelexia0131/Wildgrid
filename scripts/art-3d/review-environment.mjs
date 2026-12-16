import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root=new URL('../../',import.meta.url), local=file=>fileURLToPath(new URL(file,root));
const {pack,runtime,models}=JSON.parse(await readFile(local('docs/3d/environment/catalog.json'),'utf8'));
const io=new NodeIO(), bundle=(await io.read(local(pack))).getRoot();
const ids=models.map(m=>m.id).sort();
const filenames=await readdir(local('src/assets/3d/environment'));
assert.deepEqual(filenames.filter(f=>f.endsWith('.glb')).sort(),ids.map(id=>id+'.glb'));
assert.deepEqual(bundle.listScenes()[0].listChildren().map(n=>n.getName()).sort(),ids);
const game=(await io.read(local(runtime.file))).getRoot(), gameNodes=game.listScenes()[0].listChildren();
assert.equal((await stat(local(runtime.file))).size,runtime.bytes);
assert.deepEqual(gameNodes.map(n=>n.getName()).sort(),runtime.ids);
assert.equal(game.listTextures().length,0);assert.equal(game.listMaterials().length,0);
const placed=new Set();
for(const file of runtime.sceneSources){
  const text=await readFile(local(file),'utf8');
  for(const match of text.matchAll(/['"](env_[a-z0-9_]+)['"]/g))placed.add(match[1]);
}
assert.deepEqual([...placed].sort(),runtime.ids,'Rebuild runtime pack after changing scene placements');

const slots=['BaseColor','Normal','MetallicRoughness','Emissive'];
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const signature=image=>createHash('sha256').update(image).digest('hex');
const checkedImages=new Set();
async function materialSignature(mat) {
  const maps=[];
  for(const slot of slots){
    const tex=mat['get'+slot+'Texture']();
    assert.ok(tex,slot+' texture missing');
    const data=tex.getImage(), hash=signature(data);
    if(!checkedImages.has(hash)){
      const {info}=await sharp(data).raw().toBuffer({resolveWithObject:true});
      assert.ok(info.width>0 && info.height>0 && info.channels>=3,slot+' texture');
      checkedImages.add(hash);
    }
    maps.push(hash);
  }
  return [maps,mat.getRoughnessFactor(),mat.getMetallicFactor(),mat.getEmissiveFactor(),mat.getNormalScale(),
    mat.getBaseColorFactor(),mat.getDoubleSided(),mat.getAlphaMode()];
}
function checkGeometry(entry,node,copy){
  const originals=node.getMesh().listPrimitives();
  assert.equal(originals.length,1,entry.id);
  const a=originals[0];
  assert.deepEqual(copy.getWorldMatrix(),node.getWorldMatrix(),entry.id);
  const primitives=copy.getMesh().listPrimitives();assert.equal(primitives.length,1,entry.id);
  const b=primitives[0], count=b.getAttribute('POSITION').getCount();
  for(const key of ['POSITION','NORMAL','TEXCOORD_0','COLOR_0','indices']){
    const first=key==='indices'?a.getIndices():a.getAttribute(key);
    const second=key==='indices'?b.getIndices():b.getAttribute(key);
    assert.ok(first && second,entry.id+' '+key);
    assert.equal(first.getComponentType(),second.getComponentType());
    assert.equal(first.getType(),second.getType());assert.equal(first.getNormalized(),second.getNormalized());
    assert.ok(bytes(first.getArray()).equals(bytes(second.getArray())),entry.id+' '+key);
    assert.ok(second.getArray().every(Number.isFinite),entry.id+' '+key);
    if(key==='indices')assert.ok(second.getArray().every(n=>n<count && n>=0),entry.id+' index range');
    else assert.equal(second.getCount(),count,entry.id+' vertex count');
  }
  assert.equal(b.getMode(),4,entry.id+' primitive topology');
  assert.equal(b.getIndices().getCount(),entry.triangles*3,entry.id+' triangle count');
}
let triangles=0;
const references=new Map();
for(const entry of models){
  assert.equal((await stat(local(entry.file))).size,entry.bytes,entry.file);
  const single=(await io.read(local(entry.file))).getRoot().listScenes()[0].listChildren();
  const node=bundle.listScenes()[0].listChildren().find(n=>n.getName()===entry.id);
  assert.equal(single.length,1,entry.id);assert.equal(single[0].getName(),entry.id);
  checkGeometry(entry,node,single[0]);
  const a=node.getMesh().listPrimitives()[0];
  assert.deepEqual(await materialSignature(a.getMaterial()),await materialSignature(single[0].getMesh().listPrimitives()[0].getMaterial()),entry.id+' material');
  references.set(entry.id,{entry,node});
  triangles+=entry.triangles;
}
const stationIds=runtime.ids.filter(id=>!references.has(id));
if(stationIds.length){
  const station=JSON.parse(await readFile(local('docs/3d/highland-station/catalog.json'),'utf8'));
  for(const id of stationIds){
    const entry=station.models.find(m=>m.id===id);
    assert.ok(entry,'Missing reserve catalog entry: '+id);
    const single=(await io.read(local(entry.file))).getRoot().listScenes()[0].listChildren();
    assert.equal(single.length,1,id);assert.equal(single[0].getName(),id);
    references.set(id,{entry,node:single[0]});
  }
}
for(const gameNode of gameNodes){
  const {entry,node}=references.get(gameNode.getName());
  checkGeometry(entry,node,gameNode);
}

const browser=await chromium.launch({channel:process.env.WILDGRID_BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  // Serve native modules directly to the private review tab, without running game code or HMR.
  const imports={three:'/node_modules/three/build/three.module.js','three/addons/':'/node_modules/three/examples/jsm/'};
  await page.route('http://environment.local/**',route=>{
    const pathname=new URL(route.request().url()).pathname;
    if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">'+JSON.stringify({imports})+'</script>'});
    if(pathname.startsWith('/node_modules/three/')||pathname.startsWith('/src/assets/3d/'))
      return route.fulfill({path:local(pathname.slice(1)),contentType:pathname.endsWith('.glb')?'model/gltf-binary':'text/javascript'});
    return route.abort();
  });
  await page.goto('http://environment.local/');
  const image=await page.evaluate(async({pack,models})=>{
    const T=await import('three');
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
    const loader=new GLTFLoader();
    const assert=(condition,message)=>{if(!condition)throw new Error(message);};
    function loadedMesh(mesh){
      assert(mesh.isMesh && mesh.material.vertexColors,mesh.name+' vertex colours');
      for(const slot of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap']){
        const img=mesh.material[slot]?.image;
        assert(img?.width>0 && img.height>0,mesh.name+' '+slot);
      }
    }
    function release(mesh){
      mesh.geometry.dispose();
      const textures=new Set(['map','normalMap','roughnessMap','metalnessMap','emissiveMap'].map(k=>mesh.material[k]));
      for(const t of textures)t.dispose();
      mesh.material.dispose();
    }
    const combined=(await loader.loadAsync('/'+pack)).scene;
    combined.traverse(mesh=>{if(mesh.isMesh)loadedMesh(mesh);});

    const families=[['habitat','林地与溪岸'],['structures','建筑与临水设施'],['stores','物资与营地装备']];
    const margin=34,columns=3,cardW=652,cardH=262,pad=14,caption=58;
    const groups=families.map(([id,name])=>({name,entries:models.filter(m=>m.group===id)}));
    assert(groups.flatMap(g=>g.entries).length===models.length,'Unknown environment group');
    const sheet=document.createElement('canvas');sheet.width=margin*2+columns*cardW;
    sheet.height=132+groups.reduce((h,g)=>h+caption+Math.ceil(g.entries.length/columns)*cardH+14,0)+margin;
    const ctx=sheet.getContext('2d');
    const label=(text,x,y,size,color,bold=false)=>{
      ctx.fillStyle=color;ctx.font=(bold?'600 ':'')+size+'px "Microsoft YaHei", sans-serif';ctx.fillText(text,x,y);
    };
    ctx.fillStyle='#ecebdd';ctx.fillRect(0,0,sheet.width,sheet.height);
    ctx.fillStyle='#28493e';ctx.fillRect(0,0,sheet.width,126);
    label('野格 · 营地环境模型',margin,62,42,'#fff2d3',true);
    label(models.length+' 件模型   /   每件展示正面与反面斜视图',margin,99,22,'#e4d8b3');

    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    const w=(cardW-pad)/2-10,h=174;
    renderer.setSize(w,h);renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
    renderer.toneMapping=T.NeutralToneMapping;
    const world=new T.Scene(), key=new T.DirectionalLight('#fff0d3',2.22);
    const pmrem=new T.PMREMGenerator(renderer), studio=new RoomEnvironment(), env=pmrem.fromScene(studio,.04);
    world.environment=env.texture;world.environmentIntensity=.24;studio.dispose();pmrem.dispose();
    world.add(new T.HemisphereLight('#e9f3ff','#a4ad88',1.42), key,key.target);
    key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0002;
    const ground=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.09}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.0005;ground.receiveShadow=true;world.add(ground);
    const camera=new T.OrthographicCamera(),point=new T.Vector3(),worldPoint=new T.Vector3();
    let y=132;
    for(const group of groups){
      label(group.name+'  /  '+group.entries.length,margin,y+39,27,'#29473a',true);y+=caption;
      for(const [i,entry] of group.entries.entries()){
        const x=margin+(i%columns)*cardW,top=y+Math.floor(i/columns)*cardH;
        ctx.fillStyle='#faf8ed';ctx.beginPath();ctx.roundRect(x,top,cardW-pad,cardH-pad,12);ctx.fill();
        const item=(await loader.loadAsync('/'+entry.file)).scene;
        const mesh=item.getObjectByName(entry.id);loadedMesh(mesh);world.add(item);
        mesh.castShadow=mesh.receiveShadow=true;
        const box=new T.Box3().setFromObject(item,true),center=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3());
        assert(Math.abs(box.min.y)<.00001 && s.toArray().every((v,i)=>Math.abs(v-entry.size[i])<.00051),'World bounds: '+entry.id);
        const scale=Math.max(s.x,s.y,s.z);
        key.target.position.copy(center);key.position.copy(center).add(new T.Vector3(-1.4,5.6,1.6).multiplyScalar(scale));
        Object.assign(key.shadow.camera,{left:-scale,right:scale,top:scale,bottom:-scale,near:scale,far:scale*8});
        key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=scale*.002;
        for(const [side,yaw] of [.64,Math.PI+.64].entries()){
          camera.position.copy(center).addScaledVector(new T.Vector3(Math.sin(yaw),.57,Math.cos(yaw)).normalize(),scale*3);
          camera.lookAt(center);camera.updateMatrixWorld(true);
          const frame=new T.Box3(),pos=mesh.geometry.attributes.position;
          for(let j=0;j<pos.count;j++){
            worldPoint.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld);
            frame.expandByPoint(point.copy(worldPoint).applyMatrix4(camera.matrixWorldInverse));
          }
          const hw=(frame.max.x-frame.min.x)/2,hh=(frame.max.y-frame.min.y)/2,span=Math.max(hw/(w/h),hh)*1.13;
          const cx=(frame.max.x+frame.min.x)/2,cy=(frame.max.y+frame.min.y)/2;
          Object.assign(camera,{left:cx-span*w/h,right:cx+span*w/h,bottom:cy-span,top:cy+span,near:scale*.03,far:scale*8});
          camera.updateProjectionMatrix();renderer.render(world,camera);
          ctx.drawImage(renderer.domElement,x+5+side*(w+6),top+6);
        }
        label(entry.name,x+18,top+210,23,'#233e33',true);label(entry.id,x+18,top+236,16,'#5a695e');
        world.remove(item);release(mesh);
      }
      y+=Math.ceil(group.entries.length/columns)*cardH+14;
    }
    const result=sheet.toDataURL('image/png').split(',')[1];
    env.dispose();ground.geometry.dispose();ground.material.dispose();renderer.dispose();
    return result;
  },{pack,models});
  assert.deepEqual(errors,[]);
  const dest='docs/3d/previews/environment-models.webp';
  await mkdir(local('docs/3d/previews'),{recursive:true});
  const out=await sharp(Buffer.from(image,'base64')).webp({quality:92,effort:5}).toFile(local(dest));
  console.log(`Verified ${models.length} packed and separate models, ${triangles} triangles, ${checkedImages.size} embedded texture images. ${gameNodes.length} in-game meshes match, without embedded textures. ${dest} (${out.width} × ${out.height}).`);
}finally{await browser.close();}
