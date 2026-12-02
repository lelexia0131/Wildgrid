import * as T from 'three';
import { noise } from './landscape';

// The horizon, sun and cloud banks are in world space. Turning toward another valley
// reveals a different skyline, including when the camera is level with the campsite.
export function atmosphere(size:number,seed:number,sky:boolean,horizon:string,cloud:T.Mesh){
  const group=new T.Group(), radius=145;
  const haze=new T.Color(horizon).lerp(new T.Color(sky?0xd5e4f5:0xc1e4ef),.74);
  const skyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{haze:{value:new T.Color(haze)},zenith:{value:new T.Color(sky?0x90bce9:0x77bdec)}},
    vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 direction;uniform vec3 haze;uniform vec3 zenith;
      void main(){vec3 n=normalize(direction);vec3 sun=normalize(vec3(-.58,.46,.67));
      float glow=max(dot(n,sun),0.);vec3 color=mix(haze,zenith,smoothstep(-.01,.72,n.y));
      color+=vec3(.13,.12,.09)*pow(glow,18.)+vec3(.88,.84,.72)*smoothstep(.996,.999,glow);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      }`});
  const dome=new T.Mesh(new T.SphereGeometry(radius,40,18),skyMaterial);
  dome.position.set(size/2,0,size/2);dome.renderOrder=-5;group.add(dome);
  const count=16,clouds=new T.InstancedMesh(cloud.geometry,cloud.material,count*2),matrix=new T.Object3D();
  for(let i=0;i<count;i++){
    const a=(i+noise(seed,i,12)*.6)*Math.PI*2/count,r=20+noise(seed,i,13)*25;
    const x=size/2+Math.cos(a)*r,z=size/2+Math.sin(a)*r,y=5+noise(seed,i,14)*8;
    const scale=.74+noise(seed,i,15)*.87;
    for(let j=0;j<2;j++){
      matrix.position.set(x-j*Math.sin(a)*2.1*scale,y-j*.41*scale,z+j*Math.cos(a)*2.1*scale);
      matrix.rotation.y=-a+Math.PI/2+j*.42;
      matrix.scale.set((j?2.9:5.2)*scale,(j?1.8:3.2)*scale,(j?2.6:4.2)*scale);matrix.updateMatrix();
      clouds.setMatrixAt(i*2+j,matrix.matrix);
    }
  }
  group.add(clouds);
  return {group,haze,tick(t:number){clouds.position.set(Math.sin(t*.021)*.82,0,Math.sin(t*.018)*.32);},dispose(){
    group.removeFromParent();dome.geometry.dispose();skyMaterial.dispose();clouds.dispose();
  }};
}
