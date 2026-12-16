import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import stationsUrl from '../../assets/3d/field-stations.glb?url';
import kitUrl from '../../assets/3d/trail-kit.glb?url';
import { atmosphere } from './atmosphere';
import { campEffects } from './campEffects';
import { facilityParts, landscape } from './landscape';
import type { Quality } from './landscape';
import { disposeBatches, lightScene, loadArtLibrary, modelBatches } from './models';
import type { ArtLibrary } from './models';
import { menuShot, shotLevel, shotProps } from './menuShots';
import type { MenuShot, MenuVistaView } from './menuShots';
import { smokePlumes } from './smoke';
import { terrainMesh } from './terrainMesh';

let library:Promise<ArtLibrary>|undefined;
export function loadVistaLibrary(){
  return library??=Promise.all([loadArtLibrary(),new GLTFLoader().loadAsync(stationsUrl),new GLTFLoader().loadAsync(kitUrl)])
    .then(([art,stations,kit])=>{
      const models=new Map(art.models);
      for(const file of [stations,kit])for(const node of file.scene.children){
        if(node instanceof T.Mesh)models.set(node.name,node);
      }
      return {...art,models};
    }).catch(error=>{library=undefined;throw error;});
}

function dress(shot:MenuShot,assets:ArtLibrary,quality:Quality,renderer:T.WebGLRenderer){
  const scene=new T.Scene(),level=shotLevel(shot);
  const land=landscape(level,shot.cloudsea?'sky':'ground',quality,true);
  const props=shotProps(shot,land.height,land.waterLevel);
  const ground=terrainMesh(land,assets.meadow,assets.granite,quality,false,props);
  const clock={value:0},paint=campEffects(clock);
  const [focusX,,focusZ]=shot.focus,dx=Math.sin(shot.yaw),dz=Math.cos(shot.yaw);
  const surroundings=ground.objects.filter(o=>{
    const forward=(o.x-focusX)*dx+(o.z-focusZ)*dz;
    const lateral=Math.abs((o.x-focusX)*dz-(o.z-focusZ)*dx);
    if(forward>shot.distance+1 || lateral>Math.max(6,shot.distance-forward)*2.2)return false;
    // Clear the dolly path so a randomly placed foreground crown cannot cover the subject.
    if(forward>1 && lateral<3+forward*.25 && (o.scale??1)>.68)return false;
    return !props.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<.48*(p.scale??1)+.21*(o.scale??1));
  });
  const batches=modelBatches(assets,[...surroundings,...props.flatMap(facilityParts)],(base,id)=>
    id==='flame'?paint.flame:id==='pool_surface'?paint.pool:base,quality!=='low');
  scene.add(ground.group,batches);
  lightScene(scene,renderer,level.size,quality);
  const hemi=scene.children.find(n=>n instanceof T.HemisphereLight);
  if(hemi instanceof T.HemisphereLight){
    hemi.color.set(shot.twilight?'#b7c5e0':'#e9f4f5');hemi.groundColor.set(shot.twilight?'#926d67':'#a8ac83');
    hemi.intensity=shot.twilight?.77:1.35;
  }
  const sun=scene.children.find(n=>n instanceof T.DirectionalLight);
  if(sun instanceof T.DirectionalLight){
    sun.color.set(shot.sun);sun.intensity=shot.twilight?1.10:2.28;
    sun.position.set(focusX-5.4,shot.twilight?3.14:5.3,focusZ+2.85);
    sun.target.position.set(focusX,0,focusZ);
  }
  if(shot.twilight){
    const firelight=new T.PointLight(0xffa74d,3.6,3.5);
    const fire=props.find(p=>p.model==='fire_single')!;
    firelight.position.set(fire.x,.48,fire.z);scene.add(firelight);
  }
  const weather=atmosphere(level.size,land.seed,!!shot.cloudsea,shot.haze,assets.models.get('cloud_0')!);
  const haze=new T.Color(shot.haze);
  weather.group.traverse(n=>{
    if(n instanceof T.Mesh && n.material instanceof T.ShaderMaterial && n.material.uniforms.zenith){
      n.material.uniforms.haze.value.copy(haze);n.material.uniforms.zenith.value.set(shot.sky);
    }
  });
  scene.add(weather.group); scene.background=haze;scene.fog=new T.Fog(haze,9,shot.cloudsea?44:41);
  const smoke=quality==='low'?undefined:smokePlumes(props,clock);
  if(smoke)scene.add(smoke.mesh);
  const animated=batches.children.flatMap(node=>{
    if(!(node instanceof T.InstancedMesh)||!['canoe','airship_domino','propeller','balloon_single','pennant','kite_long'].includes(node.name))return [];
    const bases=Array.from({length:node.count},(_,i)=>{const m=new T.Matrix4();node.getMatrixAt(i,m);return m;});
    return [{mesh:node,bases}];
  });
  const local=new T.Matrix4(),result=new T.Matrix4();
  return {scene,tick(time:number){
    clock.value=time;ground.time.value=time;weather.tick(time);
    for(const {mesh,bases} of animated){
      for(let i=0;i<bases.length;i++){
        const wave=Math.sin(time*.73+i);
        if(mesh.name==='propeller')local.makeRotationX(time*5.6);
        else if(mesh.name==='pennant')local.makeRotationY(.25*Math.sin(time*1.9));
        else if(mesh.name==='canoe')local.makeRotationX(.024*wave).setPosition(0,.012*wave,0);
        else if(mesh.name==='airship_domino')local.makeTranslation(0,.047*wave,0);
        else local.makeRotationZ(.031*wave).setPosition(0,.054*wave,0);
        if(mesh.name==='propeller')local.setPosition(0,.047*wave,0);
        mesh.setMatrixAt(i,result.multiplyMatrices(bases[i],local));
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  },dispose(){
    disposeBatches(batches);smoke?.dispose();weather.dispose();ground.dispose();paint.dispose();
    scene.traverse(n=>{if(n instanceof T.DirectionalLight)n.dispose();});
    scene.environment?.dispose();
  }};
}

export interface VistaOptions {view:MenuVistaView;chapter?:number}
export function vistaContext(canvas:HTMLCanvasElement,quality:Quality){
  return canvas.getContext('webgl2',{antialias:quality!=='low',alpha:false,powerPreference:'low-power'});
}
export function createVista(stage:HTMLElement,canvas:HTMLCanvasElement,assets:ArtLibrary,quality:Quality,
  onFrame:(shot:string,running:boolean)=>void,onFailure:()=>void,context=vistaContext(canvas,quality)){
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context});
  renderer.shadowMap.autoUpdate=false;
  const camera=new T.PerspectiveCamera(35,1,.025,195);
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let set:ReturnType<typeof dress>|undefined,shot:MenuShot,frame=0,timer=0,last=0,elapsed=0,disposed=false;
  let activeKey='',reportedKey='',reportedMotion=false;
  const pixelBudget=quality==='high'?1600:quality==='low'?850:1240;
  function report(running:boolean){
    if(reportedKey===activeKey&&reportedMotion===running)return;
    reportedKey=activeKey;reportedMotion=running;onFrame(activeKey,running);
  }
  function draw(now:number){
    frame=0;
    if(disposed||!set||document.hidden||!stage.clientWidth||!stage.clientHeight)return;
    const running=!preference.matches;
    if(last && running)elapsed+=Math.min((now-last)/1000,.25);
    last=now;
    const w=stage.clientWidth,h=stage.clientHeight;
    const ratio=Math.min(devicePixelRatio,pixelBudget/Math.max(w,h),1.5);
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setDrawingBufferSize(w,h,ratio);
    const aspect=w/h,portrait=aspect<1;
    const angle=shot.yaw+.088*Math.sin(elapsed*.14);
    const distance=shot.distance*(1+.027*Math.sin(elapsed*.092))*(portrait?1.14:1);
    const [x,y,z]=shot.focus;
    const pitch=shot.pitch+.016*Math.sin(elapsed*.13);
    camera.aspect=aspect;camera.fov=portrait?48:35;
    camera.position.set(x+distance*Math.sin(angle)*Math.cos(pitch),y+distance*Math.sin(pitch),z+distance*Math.cos(angle)*Math.cos(pitch));
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]-=T.MathUtils.smoothstep(aspect,1,1.54)*.40;
    if(portrait)camera.projectionMatrix.elements[9]-=.23;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    set.tick(elapsed);renderer.render(set.scene,camera);
    canvas.dataset.ready='true';report(running);
    if(running)timer=window.setTimeout(schedule,quality==='low'?85:40);
  }
  function schedule(){
    if(!disposed&&!document.hidden&&!frame)frame=requestAnimationFrame(now=>{
      try{draw(now);}catch{onFailure();}
    });
  }
  function resume(){
    cancelAnimationFrame(frame);clearTimeout(timer);frame=0;last=0;
    if(!document.hidden)schedule();
    else if(canvas.dataset.ready)report(false);
  }
  const observer=new ResizeObserver(resume);
  observer.observe(stage);
  document.addEventListener('visibilitychange',resume);preference.addEventListener('change',resume);
  const lost=(event:Event)=>{event.preventDefault();onFailure();};
  canvas.addEventListener('webglcontextlost',lost);
  return {show({view,chapter}:VistaOptions){
    delete canvas.dataset.ready;set?.dispose();set=undefined;
    shot=menuShot(view,chapter);elapsed=0;
    set=dress(shot,assets,quality,renderer);
    activeKey=view==='chapter'?view+'-'+(chapter??0):view;reportedKey='';
    renderer.shadowMap.needsUpdate=true;resume();
  },dispose(){
    disposed=true;cancelAnimationFrame(frame);clearTimeout(timer);observer.disconnect();
    document.removeEventListener('visibilitychange',resume);preference.removeEventListener('change',resume);
    canvas.removeEventListener('webglcontextlost',lost);set?.dispose();renderer.dispose();renderer.forceContextLoss();delete canvas.dataset.ready;
  }};
}
