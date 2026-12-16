import * as T from 'three';
import { dress, loadVistaLibrary } from '../../src/ui/board3d/menuVistaScene';
import { menuShot, shotLevel } from '../../src/ui/board3d/menuShots';
import { facilityInstance, landscape } from '../../src/ui/board3d/landscape';
import { passingBirds } from '../../src/ui/board3d/birds';
import { getLevelById, getSolution } from '../../src/engine/levels';
import { reels } from './shots.mjs';

// "dress" is the same private set builder used by the live menu. The recording
// server exposes it on its temporary origin. No game modules on disk are patched.
const assets = await loadVistaLibrary();
const renderer = new T.WebGLRenderer({antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
const canvas = renderer.domElement;
document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
document.body.append(canvas);
renderer.shadowMap.autoUpdate = false;
const camera = new T.PerspectiveCamera(35,16/9,.025,195);
const target = new T.WebGLRenderTarget(1920,1080,{type:T.HalfFloatType, samples:4});
const quad = new T.Scene();
const flat = new T.OrthographicCamera(-1,1,1,-1,0,1);
const lens = new T.ShaderMaterial({
  uniforms: {
    frame:{value:target.texture}, warmth:{value:0},
  },
  vertexShader:`varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 vUv;
    uniform sampler2D frame;
    uniform float warmth;
    void main(){
      vec3 color=texture2D(frame,vUv).rgb;
      float luma=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(luma),color,1.14);
      color+=vec3(.003,.012,.021)*(1.-smoothstep(.0,.28,luma));
      float edge=dot(vUv-.5,vUv-.5);
      color*=1.10-.87*edge;
      color*=vec3(1.0+.07*warmth,1.0,1.0-.055*warmth);
      gl_FragColor=vec4(max(vec3(0.),color),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  depthTest:false,depthWrite:false,
});
quad.add(new T.Mesh(new T.PlaneGeometry(2,2),lens));

const skyTime={value:0};
function sky(material,night,sunset){
  material.uniforms.seconds=skyTime;
  material.defines={NIGHT:night?1:0,SUNSET:sunset?1:0};
  material.fragmentShader=`
    varying vec3 direction;
    uniform vec3 haze,zenith;
    uniform float seconds;
    void main(){
      vec3 n=normalize(direction);
      vec3 c=mix(haze,zenith,smoothstep(-.07,.34,n.y));
      #if NIGHT
        vec2 p=n.xy*84.;
        float seed=fract(sin(dot(floor(p),vec2(54.7,79.2)))*9287.2);
        float star=1.-smoothstep(.0,.088,length(fract(p)-vec2(.17+.66*seed,.4)));
        c+=step(.82,seed)*star*(.7+.3*sin(seed*94.+seconds*2.));
        float h=n.y-.23-.047*sin(n.x*8.+seconds*.29)-.032*sin(n.x*16.);
        float band=exp(-max(0.,h)*12.)*smoothstep(-.04,.008,h);
        c+=vec3(.012,.34,.23)*band*(.73+.16*sin(n.x*136.+seconds)+.11*cos(n.x*238.));
      #else
        vec3 sun=normalize(vec3(SUNSET==1?.43:-.68,.15,-1.));
        float r=length(n-sun);
        c+=vec3(1.,.45,.09)*(.41*exp(-r*4.)+2.2*exp(-r*12.));
        c+=vec3(3.,2.6,1.7)*(1.-smoothstep(.041,.044,r));
      #endif
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`;
}

// Raise the eighteen actual pieces in six groups, from the far bank forward.
// The pennants, water and flames keep their parent's timing and local origin.
function assembly(scene,props){
  const order=[...props].sort((a,b)=>a[2]-b[2]||a[1]-b[1]);
  const parts=[];
  scene.traverse(node=>{
    if(node.geometry?.getAttribute('outlet'))node.visible=false;
    if(!node.isInstancedMesh)return;
    for(let i=0;i<node.count;i++){
      const base=new T.Matrix4();
      node.getMatrixAt(i,base);
      const [x,,z]=base.elements.slice(12);
      const j=order.findIndex(([model,px,pz])=>Math.hypot(px-x,pz-z)<.22 &&
        (node.name===model||['pennant','pool_surface','flame'].includes(node.name)));
      if(j>=0)parts.push({node,i,base,start:Math.floor(j/3)*.6+(j%3)*.1});
    }
  });
  const m=new T.Matrix4(), scale=new T.Vector3();
  return time=>{
    for(const {node,i,base,start} of parts){
      const t=T.MathUtils.clamp((time-start)/.40,0,1)-1;
      const k=Math.max(.0001,1+2.55*t*t*t+1.55*t*t);
      m.copy(base).scale(scale.setScalar(k));
      if(node.name==='pennant')m.elements[13]-=(1-k)*1.303;
      node.setMatrixAt(i,m);node.instanceMatrix.needsUpdate=true;
    }
    renderer.shadowMap.needsUpdate=true;
  };
}

function fireflies(scene){
  const points=[];
  for(let i=0;i<170;i++){
    const a=i*2.4,r=.8+4.6*(i%17)/17;
    points.push(3.5+r*Math.cos(a),.16+1.9*(i%23)/23,3.7+r*Math.sin(a));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const material=new T.ShaderMaterial({
    uniforms:{seconds:skyTime},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float seconds;varying float glow;
      void main(){
        float phase=position.x*9.+position.y*14.+.92*seconds;
        vec3 p=position+vec3(.12*cos(phase),.07*sin(phase*1.8),.09*sin(phase));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        glow=pow(max(.0,sin(phase*1.8)),2.)*smoothstep(1.,2.,-mv.z);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(270./-mv.z,14.,100.);
      }`,
    fragmentShader:`varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.81,.14,glow*(.92*(1.-smoothstep(.025,.083,r))+.33*exp(-r*10.)));
      }`,
  });
  scene.add(new T.Points(geometry,material));
  return ()=>{geometry.dispose();material.dispose();};
}

let stage, birds, firelight, firstPass = 0, current, rise, releaseLights;
function prepare(shot) {
  releaseLights?.();releaseLights=undefined;
  birds?.dispose(); birds=undefined;
  stage?.dispose();
  const build=shot.set==='solved', close=shot.set==='camp', sunset=shot.name==='armada';
  const set = {...menuShot(build||close ? 'home' : shot.set)};
  if(set.cloudsea){
    set.sun=sunset?'#ffd6b3':'#ffc96f';set.sky=sunset?'#394c9c':'#236297';set.haze=sunset?'#fea4a5':'#ffca95';
    set.props=[
      ['airship_domino',3.57,3.63,1.61,-.30,3.05],
      ['cloud_0',5.9,2.63,2.8,1.25,1.76],['cloud_1',.28,2,3.2,.1,1.14],
      ['cloud_1',.76,5.81,2.6,-.3,1.84],['cloud_0',7.34,6.24,3.2,.7,2.12],
    ];
    if(sunset)set.props.push(
      ['balloon_single',7.52,1.12,1.25,.5,3.44],
      ['balloon_single',-1.97,.55,1.93,-.12,4.33],
      ['balloon_single',-.2,-2.6,1.22,.3,3.18],
      ['balloon_single',-1.73,5.8,1.28,.4,3.24],
      ['balloon_single',10.36,-2.86,1.37,-.3,4.73],
      ['balloon_single',1.2,-5.5,.93,.3,5.44],
      ['balloon_single',6.87,-6.41,1.05,.3,5.52],
    );
  }
  if(shot.set==='survival') {
    set.haze='#465287'; set.sky='#101e48'; set.sun='#a5cdff';
    set.props=[...set.props.filter(([id])=>id!=='fallen_log'),
      ['fern',2.10,4.70,1.20,-.23],['bluebells',4.58,4.34,.80,.16],
      ['env_lantern_post',4.78,2.31,1.05,-.43],['trail_bench',5.00,3.70,.85,.50],
    ];
  }
  if(shot.set==='home') {
    set.props=[...set.props,
      ['foodTruck_single',5.46,2.36,1.02,.51],
      ['env_lantern_post',1.24,3.03,.87,-.21],['trail_bench',.26,3.42,.90,-1.02],
      ['fern',4.70,5.71,1.18,.73],['bluebells',4.95,5.88,1.37,.38],
      ['bluebells',-.13,5.41,1.16,1.52],['grove_0',-2.74,6.71,1.22,.50],
    ];
  }
  if(build||close) {
    const level=getLevelById(build?45:15);
    set.recordedLevel=level;
    set.focus=build?[4,.44,4]:[3,.42,2]; set.yaw=build?.12:-.77; set.distance=build?12:5;
    set.props=getSolution(level.id).filter(at=>build||at.id!=='tower-6').map(at=>{
      const obj=facilityInstance(level.pieces.find(piece=>piece.id===at.id),at);
      return [obj.model,obj.x,obj.z,1,obj.angle??0];
    });
  }
  if(!set.twilight&&!set.cloudsea){set.haze='#ffdfb1';set.sun='#ffd79d';set.sky='#349acc';}
  stage=dress(set,assets,'high',renderer);
  stage.scene.fog.near=build||set.cloudsea?12:7;
  stage.scene.fog.far=set.twilight?27:set.cloudsea?55:32;
  if(set.cloudsea){
    stage.scene.fog.color.set(sunset?'#9a83bc':'#e29978');
    const key=new T.DirectionalLight(0xffe3c8,2.13);
    key.position.set(6,2.8,5);stage.scene.add(key);
  }
  stage.scene.traverse(node=>{
    if(node instanceof T.HemisphereLight&&!set.twilight){
      node.color.set('#c3e6ff');node.groundColor.set('#a48e74');node.intensity=1.1;
    }
    if(node instanceof T.DirectionalLight&&node.castShadow){
      node.position.set(set.focus[0]-5.6,5.0,set.focus[2]-4.3);
      node.shadow.mapSize.setScalar(4096);
      node.intensity=set.twilight?.65:set.cloudsea?2.5:3.7;
    }
    if(set.cloudsea&&node.geometry instanceof T.PlaneGeometry)node.visible=false;
    if(set.twilight&&node.isInstancedMesh&&!node.name)node.visible=false;
    if(node.material?.uniforms?.zenith)sky(node.material,set.twilight,sunset);
  });
  rise=build?assembly(stage.scene,set.props):undefined;
  firelight=undefined;
  if(close){
    firelight=new T.PointLight(0xff933a,1,2);
    firelight.position.set(3.5,.40,2.5);stage.scene.add(firelight);
  }
  if(set.twilight||shot.name==='creek') {
    if(set.twilight){
      releaseLights=fireflies(stage.scene);
      stage.scene.environmentIntensity=.09;
    }
    const land=landscape(shotLevel(set),'ground','high',true);
    const pose=new T.Matrix4(),center=new T.Vector3(),scale=new T.Vector3();
    stage.scene.traverse(node=>{
      if(set.twilight&&node instanceof T.HemisphereLight) {node.color.set('#7aa3fc');node.groundColor.set('#635573');node.intensity=.42;}
      if(set.twilight&&node instanceof T.DirectionalLight) node.intensity*=.71;
      if(node instanceof T.PointLight) {node.distance=4.20;firelight=node;}
      // The long lens can see under the valley's split rocks on steep ground.
      // Bed each large exterior boulder into the downhill edge of its footprint.
      if(node instanceof T.InstancedMesh && /^rock_/.test(node.name)) {
        for(let i=0;i<node.count;i++) {
          node.getMatrixAt(i,pose);
          center.setFromMatrixPosition(pose);scale.setFromMatrixScale(pose);
          if(scale.x<1.4)continue;
          const x=center.x,z=center.z,r=.34*scale.x;
          const foot=Math.min(land.height(x-r,z),land.height(x+r,z),land.height(x,z-r),land.height(x,z+r));
          pose.elements[13]=Math.min(center.y,foot-.07);
          node.setMatrixAt(i,pose);
        }
        node.instanceMatrix.needsUpdate=true;
      }
    });
  }
  if(shot.birds) {
    const land=landscape(shotLevel(set),'ground','high',true);
    birds=passingBirds(land,assets,327);
    firstPass=birds.update(0,true);
    stage.scene.add(birds.group);
  }
  renderer.shadowMap.needsUpdate=true;
  renderer.toneMappingExposure=set.twilight ? 1.17 : 1.02;
}
function size(width, height) {
  renderer.setSize(width,height,false);
  target.setSize(width,height);
  camera.aspect=width/height;
}
function draw(shot, progress, elapsed) {
  if(current!==shot) {prepare(shot); current=shot;}
  // Leave some velocity at both cut points, so cuts stay in motion.
  const p=progress*.62 + (.5-.5*Math.cos(Math.PI*progress))*.38;
  const [x,y,z,dist,angle,pitch,fov,offset]=shot.start.map((a,i)=>T.MathUtils.lerp(a,shot.end[i],p));
  camera.position.set(x+dist*Math.sin(angle)*Math.cos(pitch),y+dist*Math.sin(pitch),z+dist*Math.cos(angle)*Math.cos(pitch));
  camera.lookAt(x,y,z); camera.fov=fov; camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]+=offset;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  skyTime.value=elapsed;
  stage.tick(elapsed+2.25);
  rise?.(elapsed);
  if(firelight)firelight.intensity=(shot.set==='camp'?1.15:4.66)*(1+.075*Math.sin(elapsed*6.3)+.045*Math.sin(elapsed*11.9+.5));
  birds?.update(firstPass+elapsed+2.85,true);
  lens.uniforms.warmth.value=shot.set==='survival' ? .12 : .75;
  renderer.setRenderTarget(target); renderer.render(stage.scene,camera);
  renderer.setRenderTarget(null); renderer.render(quad,flat);
}
export function still(reel,index,progress,width,height) {
  size(width,height);
  const shot=reels[reel][index];
  draw(shot,progress,progress*shot.seconds);
  return canvas.toDataURL('image/png').split(',')[1];
}
export async function encodeReel(reel,width,height,fps) {
  size(width,height);
  const config = {codec:width>1920?'avc1.640034':'avc1.64002a',width,height,framerate:fps,
    bitrate:width>1920?88000000:36000000,latencyMode:'quality',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('Chrome has no H.264 encoder for '+width+'x'+height);
  let error, chunks=[];
  const encoder=new VideoEncoder({
    output(chunk) {const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);chunks.push(bytes);},
    error(e){error=e;},
  });
  encoder.configure(config);
  let frame=0;
  for(const shot of reels[reel]) {
    const count=Math.round(shot.seconds*fps);
    for(let i=0;i<count;i++,frame++) {
      draw(shot,i/(count-1),i/fps);
      const image=new VideoFrame(canvas,{timestamp:Math.round(frame*1e6/fps),duration:Math.round(1e6/fps)});
      encoder.encode(image,{keyFrame:i===0||i%fps===0});image.close();
      if(encoder.encodeQueueSize>=4) {
        await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}));
      }
      if(error)throw error;
    }
    await encoder.flush();
    const result=await fetch('/__world_encoded',{method:'POST',body:new Blob(chunks)});
    if(!result.ok)throw Error('Could not save '+shot.name);
    chunks=[];
    console.log('Captured '+shot.name+' ('+count+' frames)');
  }
  encoder.close();
  return frame;
}
