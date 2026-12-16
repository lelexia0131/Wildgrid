import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const get=id=>document.getElementById(id);
const groups={structures:'营地建筑',stores:'物资与装备',habitat:'林地与溪岸'};
const status=get('status'), picker=get('model'), reset=get('reset');
const numbers=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
function note(message){
  status.textContent=message;
  status.hidden=!message;
}

function disposeModel(object){
  const geometry=new Set(),materials=new Set(),textures=new Set(),bitmaps=new Set();
  object.traverse(node=>{
    if(!node.isMesh)return;
    geometry.add(node.geometry);
    for(const mat of [].concat(node.material))materials.add(mat);
  });
  for(const mat of materials){
    for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);
    mat.dispose();
  }
  for(const t of textures){
    if(typeof t.image?.close==='function')bitmaps.add(t.image);
    t.dispose();
  }
  for(const image of bitmaps)image.close();
  for(const g of geometry)g.dispose();
}

function studio(host){
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.08;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','可旋转和缩放的三维模型');
  host.append(canvas);
  const world=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.01,250);
  world.background=new T.Color('#e9eddf');
  world.fog=new T.FogExp2('#e9eddf',.071);
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  const env=pmrem.fromScene(room,.05);
  room.dispose();pmrem.dispose();
  world.environment=env.texture;world.environmentIntensity=.35;
  const hemi=new T.HemisphereLight(0xfffae9,0x97a791,1.53);
  const key=new T.DirectionalLight(0xffe7b9,2.35);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0002;
  const fill=new T.DirectionalLight(0xdcecf8,.72);fill.position.set(2,3,-3);
  const floor=new T.Mesh(new T.PlaneGeometry(320,320),new T.MeshStandardMaterial({color:'#d4d8c6',roughness:1}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.004;floor.receiveShadow=true;
  const grid=new T.GridHelper(40,40,'#858f7f','#a3ac99');
  grid.material.transparent=true;grid.material.opacity=.22;grid.material.depthWrite=false;
  grid.position.y=-.002;
  world.add(hemi,key,key.target,fill,floor,grid);
  const controls=new OrbitControls(camera,canvas);
  controls.maxPolarAngle=Math.PI*.488;controls.listenToKeyEvents(canvas);
  const loader=new GLTFLoader();
  let model=null,frame=0,request=null,closed=false;
  const centre=new T.Vector3(), direction=new T.Vector3(.90,.61,1.25).normalize();
  let radius=1;
  function redraw(){
    if(frame||closed)return;
    frame=requestAnimationFrame(()=>{frame=0;renderer.render(world,camera);});
  }
  function frameModel(){
    const half=T.MathUtils.degToRad(camera.fov*.5);
    const dist=radius*1.13/Math.sin(Math.min(half,Math.atan(Math.tan(half)*camera.aspect)));
    controls.target.copy(centre);
    camera.position.copy(centre).addScaledVector(direction,dist);
    controls.minDistance=radius*.28;controls.maxDistance=dist*4;
    camera.near=Math.max(.002,radius*.007);camera.far=Math.max(80,dist*9);
    camera.updateProjectionMatrix();controls.update();redraw();
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    if(model)frameModel();else redraw();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  controls.addEventListener('change',redraw);
  function clear(){
    if(!model)return;
    world.remove(model);disposeModel(model);model=null;delete canvas.dataset.model;
    renderer.shadowMap.needsUpdate=true;redraw();
  }
  async function show(asset){
    request?.abort();const current=new AbortController();request=current;
    clear();reset.disabled=true;note('正在加载模型…');
    try{
      const url=new URL('/'+asset.file,location.origin);
      const response=await fetch(url,{signal:current.signal});
      if(!response.ok)throw Error('GLB '+response.status);
      const bytes=await response.arrayBuffer();
      if(current.signal.aborted)return;
      const gltf=await loader.parseAsync(bytes,new URL('.',url).href);
      if(current.signal.aborted){disposeModel(gltf.scene);return;}
      model=gltf.scene;
      model.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
      world.add(model);
      const bounds=new T.Box3().setFromObject(model,true);
      bounds.getCenter(centre);
      radius=Math.max(.025,bounds.getSize(new T.Vector3()).length()*.5);
      key.position.copy(centre).add(new T.Vector3(-2.5,4.3,2.8).multiplyScalar(radius));
      key.target.position.copy(centre);
      const extent=radius*2.1;
      Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:radius*.03,far:radius*12});
      key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=radius*.008;
      renderer.shadowMap.needsUpdate=true;
      canvas.dataset.model=asset.id;
      frameModel();note('');reset.disabled=false;
    }catch(error){
      if(current.signal.aborted)return;
      note('模型读取失败，可重新选择或下载 GLB。');console.error(error);
    }
  }
  return {show,reset:frameModel,dispose(){
    closed=true;request?.abort();cancelAnimationFrame(frame);observer.disconnect();
    controls.dispose();clear();
    grid.geometry.dispose();grid.material.dispose();floor.geometry.dispose();floor.material.dispose();
    key.dispose();env.dispose();renderer.dispose();
  }};
}

async function start(){
  const response=await fetch('./catalog.json');
  if(!response.ok)throw Error('Catalog '+response.status);
  const {models}=await response.json();
  const byId=new Map(models.map(model=>[model.id,model]));
  for(const [id,name] of Object.entries(groups)){
    const group=document.createElement('optgroup');group.label=name;
    for(const model of models.filter(m=>m.group===id))group.append(new Option(model.name,model.id));
    if(group.children.length)picker.append(group);
  }
  get('count').textContent=models.length+' 件模型';
  let view;
  try{view=studio(get('canvas-host'));}catch(error){console.error(error);note('当前环境无法打开三维视图，仍可下载模型。');}
  function select(){
    const model=byId.get(picker.value);
    if(!model)return;
    get('details').hidden=false;
    get('group').textContent=groups[model.group];get('name').textContent=model.name;get('use').textContent=model.use;
    get('size').textContent=model.size.map(x=>numbers.format(x)).join(' × ')+' 米';
    get('triangles').textContent=numbers.format(model.triangles);
    get('bytes').textContent=numbers.format(model.bytes/1024)+' KiB';
    const filename=model.file.split('/').at(-1),link=get('download');
    get('filename').textContent=filename;link.href='/'+model.file;link.download=filename;
    view?.show(model);
  }
  picker.disabled=false;picker.addEventListener('change',select);
  reset.addEventListener('click',()=>view?.reset());
  picker.value=byId.has('env_supply_shed')?'env_supply_shed':models[0].id;select();
  addEventListener('pagehide',event=>{if(!event.persisted)view?.dispose();});
}
start().catch(error=>{note('模型目录读取失败，请确认本地开发服务已启动。');console.error(error);});
