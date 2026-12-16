import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SAOPass } from 'three/addons/postprocessing/SAOPass.js';
import { economy } from './economy.mjs';
import { agriculture } from './agriculture.mjs';
import { production } from './production.mjs';

const collections={economy,agriculture,production};
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setSize(512,512);renderer.setClearColor(0,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
const occlusion=new SAOPass(scene,camera,new T.Vector2(512,512));
Object.assign(occlusion.params,{saoIntensity:.068,saoScale:2.5,saoKernelRadius:23,saoBias:.23,saoMinResolution:.00013,saoBlurRadius:4,saoBlurStdDev:2});
camera.position.set(3.4,2.55,6.8);camera.lookAt(0,0,0);camera.updateMatrixWorld();
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
scene.environment=pmrem.fromScene(room,.07).texture;scene.environmentIntensity=.46;
room.dispose();pmrem.dispose();
scene.add(new T.HemisphereLight(0xfff5e3,0x536673,.54));
const key=new T.DirectionalLight(0xffe9cd,2.35);key.position.set(-4.2,5,3.6);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;key.shadow.bias=-.00022;
Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:14});scene.add(key);
const rim=new T.DirectionalLight(0xd9f3f9,1.57);rim.position.set(3,3,-3);scene.add(rim);
const themes={economy:'营地物资',agriculture:'林地农场',production:'护林工坊'};
export const catalog=Object.entries(collections).flatMap(([category,items])=>items.map(({draw,...entry})=>({
  ...entry,id:entry.id,category,path:'src/assets/ui-library/'+category+'/'+entry.id+'.png',
  source:'scripts/art-3d/ui-provisions/'+category+'.mjs',width:256,height:256,display:[48,48],theme:themes[category]
})));
export function render(category,id){
  const g=new T.Group();collections[category].find(row=>row.id===id).draw(g);
  const bounds=new T.Box3().setFromObject(g,true), center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  g.position.copy(center).multiplyScalar(-1);const holder=new T.Group();holder.add(g);
  holder.scale.setScalar(1.65/Math.max(size.x,size.y,size.z));scene.add(holder);scene.updateMatrixWorld();
  const point=new T.Vector3(), min=new T.Vector2(Infinity,Infinity),max=new T.Vector2(-Infinity,-Infinity);
  holder.traverse(obj=>{
    if(!obj.isMesh)return;
    const pos=obj.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      min.x=Math.min(min.x,point.x);min.y=Math.min(min.y,point.y);
      max.x=Math.max(max.x,point.x);max.y=Math.max(max.y,point.y);
    }
  });
  const cx=(min.x+max.x)/2,cy=(min.y+max.y)/2,half=Math.max(max.x-min.x,max.y-min.y)*.568;
  Object.assign(camera,{left:cx-half,right:cx+half,bottom:cy-half,top:cy+half});camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  occlusion.saoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
  occlusion.render(renderer,null,null);
  const bytes=renderer.domElement.toDataURL('image/png').split(',')[1];
  scene.remove(holder);holder.traverse(obj=>obj.geometry?.dispose());return bytes;
}
