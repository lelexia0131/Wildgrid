import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import libraryUrl from '../../assets/3d/campsite.glb?url';
import rockUrl from '../../assets/3d/rocks.glb?url';
import highlandUrl from '../../assets/3d/highlands.glb?url';
import fieldEnvironmentUrl from '../../assets/3d/field-environment-runtime.glb?url';
import meadowUrl from '../../assets/3d/meadow.webp';
import graniteUrl from '../../assets/3d/granite.webp';
import type { ModelInstance, Quality } from './landscape';

export interface ArtLibrary { models: Map<string,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>; meadow: T.Texture; granite:T.Texture }
let pending: Promise<ArtLibrary> | undefined;
export function loadArtLibrary(): Promise<ArtLibrary> {
  return pending ??= Promise.all([new GLTFLoader().loadAsync(libraryUrl),new GLTFLoader().loadAsync(rockUrl),new GLTFLoader().loadAsync(highlandUrl),new GLTFLoader().loadAsync(fieldEnvironmentUrl),new T.TextureLoader().loadAsync(meadowUrl),new T.TextureLoader().loadAsync(graniteUrl)]).then(([file,rocks,highlands,environment,meadow,granite])=>{
    for(const texture of [meadow,granite]){
      texture.colorSpace=T.SRGBColorSpace; texture.wrapS=texture.wrapT=T.RepeatWrapping; texture.anisotropy=4;
    }
    const models: ArtLibrary['models']=new Map();
    for(const node of [...file.scene.children,...rocks.scene.children,...highlands.scene.children])if(node instanceof T.Mesh){
      models.set(node.name,node);
    }
    for(const id of ['camp_single','rock_0'])if(!models.get(id)?.material.map)throw new Error('Missing embedded material for '+id);
    const campMaterial=models.get('camp_single')!.material;
    for(const node of environment.scene.children)if(node instanceof T.Mesh){
      node.material=campMaterial;
      models.set(node.name,node);
    }
    return {models,meadow,granite};
  }).catch(error=>{ pending=undefined; throw error; });
}
export function lightScene(scene:T.Scene, renderer:T.WebGLRenderer, size:number, quality:Quality) {
  scene.add(new T.HemisphereLight(0xe6f3ff,0x99aa91,1.55));
  const sun=new T.DirectionalLight(0xfff6e9,2.15);
  sun.position.set(size*.5-5.2,7,size*.5+3.7); sun.target.position.set(size*.5,0,size*.5);
  sun.castShadow=quality!=='low'; sun.shadow.mapSize.setScalar(quality==='high'?2048:1024);
  const radius=size*.76+1.2;
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:30});
  sun.shadow.normalBias=.009; sun.shadow.bias=-.00022;sun.shadow.radius=2;sun.shadow.intensity=.70;
  scene.add(sun,sun.target);
  const bounce=new T.DirectionalLight(0xd3e6ff,.66);bounce.position.set(3,4,-5);scene.add(bounce);
  // A sky-to-ground reflection gives the glass and ironwork a horizon to pick up.
  // A one-dimensional gradient is enough; the directional light supplies the sun.
  if(quality!=='low'){
    const sky=new T.Color(0x99c9f3),horizon=new T.Color(0xf5faf5),ground=new T.Color(0x536e54);
    const reflection=new Uint8Array(64*32*4),tone=new T.Color();
    for(let row=0;row<32;row++){
      const altitude=Math.sin((row/31-.5)*Math.PI);
      tone.copy(horizon).lerp(altitude<0?ground:sky,Math.min(1,Math.abs(altitude)*2)).convertLinearToSRGB();
      for(let col=0;col<64;col++)reflection.set([tone.r*255,tone.g*255,tone.b*255,255],4*(row*64+col));
    }
    const environment=new T.DataTexture(reflection,64,32);
    environment.mapping=T.EquirectangularReflectionMapping;environment.colorSpace=T.SRGBColorSpace;environment.needsUpdate=true;
    scene.environment=environment;scene.environmentIntensity=.24;
  }
  renderer.shadowMap.enabled=quality!=='low'; renderer.shadowMap.type=T.PCFShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.08;
}
export function modelBatches(assets:ArtLibrary, objects:ModelInstance[], override?:T.Material|((base:T.MeshStandardMaterial,id:string)=>T.Material), shadows=true) {
  const group=new T.Group(), batches=new Map<string,ModelInstance[]>();
  for(const obj of objects){
    const batch=batches.get(obj.model);
    if(batch)batch.push(obj);else batches.set(obj.model,[obj]);
  }
  const matrix=new T.Object3D();
  for(const [id,items] of batches){
    const source=assets.models.get(id);
    if(!source)throw new Error('Missing campsite model '+id);
    const material=typeof override==='function'?override(source.material,id):override||source.material;
    const mesh=new T.InstancedMesh(source.geometry,material,items.length);
    mesh.name=id; mesh.castShadow=shadows && id!=='flame'&&id!=='pool_surface'&&!id.startsWith('cloud_')&&!id.startsWith('alpine_'); mesh.receiveShadow=shadows;
    items.forEach((obj,i)=>{
      matrix.position.set(obj.x,obj.y??.012,obj.z); matrix.rotation.set(0,obj.angle??0,0);
      const scale=obj.scale??1;matrix.scale.set(scale,scale*(obj.heightScale??1),scale);matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix);
    });
    group.add(mesh);
  }
  return group;
}
export function disposeBatches(group:T.Group) {
  group.traverse(node=>{if(node instanceof T.InstancedMesh)node.dispose();});
  group.removeFromParent();
}
