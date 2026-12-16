import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { oak,end,bark,leather,gold,brass,iron,steel } from './workshop.mjs';

const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setSize(512,512);renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const world=new T.Scene(), pmrem=new T.PMREMGenerator(renderer);
const room=new RoomEnvironment(), env=pmrem.fromScene(room,.035);
world.environment=env.texture;world.environmentIntensity=.40;room.dispose();pmrem.dispose();
world.add(new T.HemisphereLight(0xffeedb,0xa2a5b1,.97));
const key=new T.DirectionalLight(0xffebcf,2.48);key.position.set(-3.6,5.4,4.9);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:3.1,bottom:-2,near:.2,far:18});
key.shadow.bias=-.00024;key.shadow.normalBias=.009;world.add(key);
const rim=new T.DirectionalLight(0xe4f3f1,1.10);rim.position.set(3.6,4.0,-3.3);world.add(rim);
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,40), materialCache=new Map();
const grain=document.createElement('canvas');grain.width=256;grain.height=128;
const context=grain.getContext('2d'),grainData=context.createImageData(256,128);
for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const waves=y*1.26+2.1*Math.sin(x*.035+y*.021)+Math.sin(.06*x+y*.072);
  const value=248-8*Math.pow(.5+.5*Math.sin(waves),3)-3*Math.sin(y*.36+x*.04);
  const i=(y*256+x)*4;grainData.data.set([value,value,value,255],i);
}
context.putImageData(grainData,0,0);
const grainMap=new T.CanvasTexture(grain);grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping;grainMap.colorSpace=T.SRGBColorSpace;
function material(color,finish) {
  const key=finish==='glass'?'glass:'+color:color;
  if(!materialCache.has(key)){
    const metal=[gold,brass,iron,steel].includes(color);
    const glass=finish==='glass';
    materialCache.set(key,new T.MeshStandardMaterial({color,vertexColors:true,metalness:metal?.48:.018,roughness:glass?.19:metal?.31:.54,
      transparent:glass,opacity:glass?.37:1,depthWrite:!glass,map:[oak,end,bark,leather].includes(color)?grainMap:null,side:T.DoubleSide}));
  }
  return materialCache.get(key);
}
// A short hemisphere at each vertex darkens seams under lids, bindings and overlapping roof tiles.
function bakeContact(model) {
  const solids=[];
  model.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.finish==='glass')return;
    const shape=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
    for(const name of Object.keys(shape.attributes))if(name!=='position')shape.deleteAttribute(name);
    solids.push(shape.applyMatrix4(mesh.matrixWorld));
  });
  const all=mergeGeometries(solids),tree=new MeshBVH(all),ray=new T.Ray();
  const directions=[[-.53,.82,.20],[.74,.57,.32],[-.30,.37,-.88],[.2,.89,-.45],[.49,-.40,.74],[-.66,-.37,.65],[.43,-.52,-.73],[-.68,-.50,-.53]].map(a=>new T.Vector3(...a).normalize());
  const position=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3();
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,colors=new Float32Array(p.count*3);
    nm.getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<p.count;i++){
      position.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
      ray.origin.copy(position).addScaledVector(normal,.004);
      let total=0,blocked=0;
      for(const d of directions){
        const cosine=normal.dot(d);if(cosine<=0)continue;total+=cosine;ray.direction.copy(d);
        const hit=tree.raycastFirst(ray,T.DoubleSide,.002,.24);
        if(hit)blocked+=cosine*Math.pow(1-hit.distance/.24,1.1);
      }
      const shade=1-.59*blocked/(total||1);
      colors.set([shade,shade,shade],3*i);
    }
    mesh.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  });
  all.dispose();solids.forEach(s=>s.dispose());
}
const modules=new Map();
export async function render(category,id) {
  if(!modules.has(category))modules.set(category,(await import('./'+category+'.mjs')).models);
  const entry=modules.get(category).find(([key])=>key===id);
  const model=new T.Group();entry[4](model);world.add(model);model.updateMatrixWorld(true);bakeContact(model);
  camera.position.set(3.4,3.0,7.3);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  const frame=new T.Box3(),v=new T.Vector3(),matrix=new T.Matrix4();
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;mesh.material=material(mesh.userData.color,mesh.userData.finish);mesh.castShadow=mesh.userData.finish!=='glass';mesh.receiveShadow=true;
    matrix.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix);frame.expandByPoint(v);}
  });
  const center=frame.getCenter(new T.Vector3()),size=frame.getSize(new T.Vector3()),extent=Math.max(size.x,size.y)*.57;
  Object.assign(camera,{left:center.x-extent,right:center.x+extent,top:center.y+extent,bottom:center.y-extent});
  camera.updateProjectionMatrix();renderer.render(world,camera);
  const png=renderer.domElement.toDataURL('image/png').split(',')[1];world.remove(model);
  model.traverse(mesh=>{if(mesh.isMesh)mesh.geometry.dispose()});return png;
}
