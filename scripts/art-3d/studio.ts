import * as T from 'three';
import { adventureFacilityLibrary, offsets } from '../../src/engine';
import type { ModelInstance } from '../../src/ui/board3d/landscape';
import { atmosphere } from '../../src/ui/board3d/atmosphere';
import { smokePlumes } from '../../src/ui/board3d/smoke';
import { facilityInstance, facilityParts, landscape } from '../../src/ui/board3d/landscape';
import type {Level,Terrain} from '../../src/engine';
import { campEffects } from '../../src/ui/board3d/campEffects';
import { disposeBatches, lightScene, loadArtLibrary, modelBatches } from '../../src/ui/board3d/models';
import { terrainMesh } from '../../src/ui/board3d/terrainMesh';

const assets=await loadArtLibrary(), renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
document.body.append(renderer.domElement);renderer.setClearColor(0,0);
const clock={value:.63},effects=campEffects(clock);
const materialFor=(base:T.MeshStandardMaterial,id:string)=>id==='pool_surface'?effects.pool:id==='flame'?effects.flame:base;
const scene=new T.Scene();lightScene(scene,renderer,0,'high');
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,60);
const shadow=new T.Mesh(new T.PlaneGeometry(35,35),new T.ShadowMaterial({color:0x937451,opacity:.14}));
shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true;scene.add(shadow);
function take(group:T.Object3D,width:number,height:number,yaw:number,pitch:number,plan?:[number,number]){
  renderer.setSize(width,height,false);
  const bounds=new T.Box3().setFromObject(group),center=bounds.getCenter(new T.Vector3());
  const sun=scene.children.find(o=>o instanceof T.DirectionalLight) as T.DirectionalLight;
  const radius=bounds.getSize(new T.Vector3()).length()*.55+.45;
  sun.position.set(center.x-4,8,center.z+3.3);sun.target.position.copy(center);
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius});sun.shadow.camera.updateProjectionMatrix();
  const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  if(plan){center.set(0,0,0);dir.set(0,1,0);}
  camera.up.set(0,plan?0:1,plan?-1:0);camera.position.copy(center).addScaledVector(dir,18);camera.lookAt(center);camera.updateMatrixWorld();
  const frame=new T.Box3(),box=new T.Box3(),matrix=new T.Matrix4(),instance=new T.Matrix4();
  if(!plan)group.traverse(node=>{
    if(!(node instanceof T.Mesh))return;
    const geo=node.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
    for(let i=0;i<(node instanceof T.InstancedMesh?node.count:1);i++){
      matrix.multiplyMatrices(camera.matrixWorldInverse,node.matrixWorld);
      if(node instanceof T.InstancedMesh){node.getMatrixAt(i,instance);matrix.multiply(instance);}
      frame.union(box.copy(geo.boundingBox!).applyMatrix4(matrix));
    }
  });
  const focus=frame.getCenter(new T.Vector3()),extent=frame.getSize(new T.Vector3());
  const span=plan?plan[1]/2:Math.max(extent.y,extent.x*height/width)*.555;
  const halfWidth=plan?plan[0]/2:span*width/height;
  camera.top=focus.y+span;camera.bottom=focus.y-span;camera.right=focus.x+halfWidth;camera.left=focus.x-halfWidth;camera.updateProjectionMatrix();
  scene.add(group);renderer.render(scene,camera);group.removeFromParent();
  return renderer.domElement.toDataURL('image/png').split(',')[1];
}
export const jobs:{id:string;rotation:number;plan?:boolean}[]=[];
for(const p of adventureFacilityLibrary)for(let rotation=0;rotation<(p.shape==='single'?1:4);rotation++){
  jobs.push({id:p.id,rotation});
  if(p.shape!=='single')jobs.push({id:p.id,rotation,plan:true});
}
for(const id of ['water','forest_0','rock_0','anchor','cloud_0'])jobs.push({id,rotation:0});
export function icon({id,rotation,plan}:typeof jobs[number]){
  const instances=facilityParts({model:id,x:0,z:0,angle:-rotation*Math.PI/2});
  const batch=modelBatches(assets,instances,materialFor);
  const piece=adventureFacilityLibrary.find(p=>p.id===id),cells=offsets(piece?.shape??'single',rotation);
  const w=1+Math.max(...cells.map(p=>p.c)),h=1+Math.max(...cells.map(p=>p.r));
  shadow.visible=!plan;shadow.position.y=-.009;
  const result=take(batch,plan?128*w:288,plan?128*h:256,.44,.55,plan?[w,h]:undefined);
  disposeBatches(batch);return result;
}

function terrainLevel(id:number,map:string[]):Level {
  const terrain:Terrain[]=[],names={f:'forest',m:'rock',w:'water'} as const;
  map.forEach((line,r)=>[...line].forEach((ch,c)=>{if(ch in names)terrain.push({r,c,kind:names[ch as keyof typeof names]});}));
  return {id,size:map.length,terrain,pieces:[],name:'',chapter:'',tip:'',rows:[],cols:[]};
}

export function sandboxScenery(){
  const level=terrainLevel(211,['f..w','f..w','...w','m...']);
  const layout=landscape(level,'ground','high',true),ground=terrainMesh(layout,assets.meadow,assets.granite,'high',false);
  const facilities=[['cabin_el',1,0],['fire_single',2,2],['camp_single',1,2],['picnic_domino',3,2]] as const;
  const objects=facilities.flatMap(([id,r,c])=>facilityParts(facilityInstance(adventureFacilityLibrary.find(p=>p.id===id)!,{r,c,rotation:0})));
  const group=new T.Group(),batch=modelBatches(assets,[...ground.objects,...objects],materialFor);
  group.add(ground.group,batch);shadow.visible=false;
  const half=level.size/2,span=half*1.02,yaw=.48,pitch=.62;
  camera.up.set(0,1,0);camera.position.set(half+18*Math.sin(yaw)*Math.cos(pitch),.18+18*Math.sin(pitch),half+18*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(half,.18,half);
  Object.assign(camera,{top:span,bottom:-span,left:-span*640/440,right:span*640/440});camera.updateProjectionMatrix();
  const sun=scene.children.find(o=>o instanceof T.DirectionalLight) as T.DirectionalLight;
  sun.position.set(half-5.2,7,half+3.7);sun.target.position.set(half,.18,half);
  const radius=level.size*.85+2;
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius});sun.shadow.camera.updateProjectionMatrix();
  renderer.setSize(640,440,false);scene.add(group);renderer.render(scene,camera);
  const result=renderer.domElement.toDataURL('image/png').split(',')[1];
  group.removeFromParent();ground.dispose();disposeBatches(batch);return result;
}

function buildCover(){
  const level=terrainLevel(214,['.fff.m','w....f','w.....','......','......','.....f']);
  const layout=landscape(level,'ground','high',true);
  const approach=layout.path!;
  const path=new T.CubicBezierCurve(new T.Vector2(0,3.50),new T.Vector2(1.27,3.42),new T.Vector2(2.11,4.04),new T.Vector2(3.20,3.62)).getPoints(16);
  layout.path={...approach,bounds:{...approach.bounds,xmax:3.65,zmax:Math.max(approach.bounds.zmax,4.4)},paint(x,z){
    let coverage=approach.paint(x,z);
    if(x<-.1||x>3.6||z<3.05||z>4.28)return coverage;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.y-a.y;
      const t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dz)/(dx*dx+dz*dz),0,1);
      const d=Math.hypot(x-a.x-t*dx,z-a.y-t*dz);
      coverage=Math.max(coverage,1-T.MathUtils.smoothstep(d,.17,.31+.03*Math.sin(x*8+z*4)));
    }
    return coverage;
  }};
  const ground=terrainMesh(layout,assets.meadow,assets.granite,'high',false);
  const world=new T.Scene();lightScene(world,renderer,level.size,'high');
  const weather=atmosphere(level.size,layout.seed,false,'#bad9df',assets.models.get('cloud_0')!);
  world.background=weather.haze;world.fog=new T.Fog(weather.haze,17,44);
  const camp:ModelInstance[]=[
    {model:'cabin_el',x:2.62,z:2.42,angle:.07,scale:1.31},
    {model:'tower_single',x:4.30,z:1.38,angle:-.26,scale:1.25},
    {model:'camp_domino',x:1.25,z:4.68,angle:-.38,scale:1.06},
    {model:'fire_single',x:3.15,z:4.15,angle:.15},
    {model:'picnic_domino',x:3.93,z:3.38,angle:.41},
    {model:'foodTruck_single',x:5.04,z:2.92,angle:.46},
    {model:'woodpile',x:1.48,z:1.73,angle:.1},
    {model:'camp_pack',x:.57,z:5.09,angle:.50},
    {model:'trail_bench',x:.35,z:3.6,angle:-.85},
  ];
  const objects=ground.objects.filter(o=>!(o.z>5.6 && o.z<13 && o.x>-1.5 && o.x<7.9 && (o.scale??1)>.7));
  for(const [model,x,z,scale,angle] of [
    ['round_grove',-.8,7.55,1.56,1.3],['round_grove',5.62,6.88,1.45,1.70],
    ['fern',4.92,5.59,1.16,.59],['bluebells',4.68,5.72,1.14,1.08],['fern',4.78,5.51,.77,.29],
  ] as const)objects.push({model,x,z,scale,angle,y:layout.height(x,z)-.012});
  // A broken granite crest rises behind the camp, across the valley from the river.
  for(const [x,z,scale,angle] of [[-5,-7,2.0,.5],[-6.6,-8.4,3.8,-.8],[-.8,-8.7,1.9,1.7],[3.8,-7.8,2.3,.28],[4.9,-8.7,3.2,1.5]]){
    if(layout.shore(x,z)>.6)objects.push({model:'rock_'+(scale>3?2:4),x,z,y:layout.height(x,z)-.08,scale,heightScale:.63,angle});
  }
  const batch=modelBatches(assets,[...objects,...camp.flatMap(facilityParts)],materialFor);
  const smokeClock={value:0},smoke=smokePlumes(camp,smokeClock);
  world.add(ground.group,batch,weather.group);if(smoke)world.add(smoke.mesh);
  const camera=new T.PerspectiveCamera(33,16/9,.03,200);
  camera.position.set(3.83,2.72,11.28);camera.lookAt(1.20,.61,2.36);
  const portraitCamera=new T.PerspectiveCamera(55,9/16,.03,200);
  portraitCamera.position.set(12.52,9.49,10.48);portraitCamera.lookAt(1.36,.42,2.51);
  return {world,camera,portraitCamera,ground,weather,smokeClock};
}

let cover:ReturnType<typeof buildCover>|undefined;
export function homeScenery(frame?:number,portrait=false){
  cover??=buildCover();
  const {world,camera,ground,weather,smokeClock}=cover,angle=(frame??0)*2*Math.PI;
  // A fixed camera keeps fine roof detail steady as the flame, smoke, stream and clouds loop.
  clock.value=1.8+1.55*Math.sin(angle);ground.time.value=2.4*Math.sin(angle);
  smokeClock.value=(frame??0)/.34;
  weather.tick(3*Math.sin(angle));
  const width=portrait?(frame===undefined?900:720):(frame===undefined?1920:1440);
  renderer.setSize(width,portrait?width*16/9:width*9/16,false);
  renderer.render(world,portrait?cover.portraitCamera:camera);
  return renderer.domElement.toDataURL('image/png').split(',')[1];
}
