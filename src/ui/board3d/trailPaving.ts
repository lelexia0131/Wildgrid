import * as T from 'three';
import { noise, type landscape } from './landscape';

// Fieldstones are sunk into the busiest sections of the trail at the gate and bridge landings.
export function trailPaving(land:ReturnType<typeof landscape>){
  const route=land.path;
  if(!route)return;
  const positions:number[]=[], colors:number[]=[], faces:number[]=[];
  const palette=['#d6ad83','#c7aa88','#c3b39a','#d1b896','#b89f84'].map(s=>new T.Color(s));
  let travel=0,next=.14,station=0;
  for(let i=1;i<route.points.length;i++){
    const a=route.points[i-1],b=route.points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    if(len<.0001)continue;
    for(;next<travel+len;next+=.22,station++){
      const t=(next-travel)/len,px=a.x+t*dx,pz=a.z+t*dz;
      const bridge=route.bridge,fromBridge=bridge?Math.hypot(px-bridge.x,pz-bridge.z):Infinity;
      if(fromBridge<1.30 || (next>1.35 && fromBridge>1.99))continue;
      for(const side of [-1,1]){
        const variation=noise(land.seed,station,side),offset=side*(.099+.025*variation);
        const x=px-offset*dz/len,z=pz+offset*dx/len;
        if(land.shore(x,z)<.18)continue;
        const first=positions.length/3,tint=palette[Math.floor(variation*palette.length)];
        const lift=.029+.009*variation,angle=.32*variation;
        for(let ring=0;ring<3;ring++)for(let k=0;k<7;k++){
          const phase=angle+k*Math.PI*2/7,wobble=.94+.14*noise(land.seed+side,station,k);
          const scale=wobble*(ring===2?.80:1);
          const u=Math.cos(phase)*.106*scale,v=Math.sin(phase)*(.087+.014*variation)*scale;
          const gx=x+(dx*u-dz*v)/len,gz=z+(dz*u+dx*v)/len;
          positions.push(gx,land.height(gx,gz)+(ring===2?lift:ring===1?lift-.014:-.022),gz);
          const value=ring===0?.64:ring===1?.88:1;
          colors.push(tint.r*value,tint.g*value,tint.b*value);
          if(ring<2){
            const l=first+ring*7+k,r=first+ring*7+(k+1)%7;
            faces.push(l,l+7,r,r,l+7,r+7);
          }else if(k>0&&k<6)faces.push(first+14,first+15+k,first+14+k);
        }
      }
    }
    travel+=len;
  }
  if(!faces.length)return;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
  mesh.receiveShadow=true;mesh.castShadow=true;
  return mesh;
}
