import { Document, NodeIO } from '@gltf-transform/core';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Color, Float32BufferAttribute } from 'three';
import { bake, faces, tau } from './geometry.mjs';

// Each outcrop has a distinct skyline. The large face, broken shoulder and
// talus share tilted bedding, with a narrow fissure between the main masses.
// Each entry gives the centre, horizontal radii, summit height and turn.
const outcrops=[
  [[-.03,-.09,.39,.31,.61,.15],[.15,.12,.23,.24,.28,-.26],[-.22,.19,.17,.12,.10,.62]],
  [[-.08,-.08,.36,.33,.37,.55],[.20,.09,.20,.24,.22,.87],[-.17,.22,.18,.10,.12,-.52]],
  [[.03,-.05,.34,.33,.69,-.22],[-.22,.08,.20,.22,.28,.25],[.20,.17,.16,.16,.16,-.48]],
  [[-.10,.03,.29,.36,.42,-.58],[.13,-.12,.24,.22,.52,-.21],[.20,.18,.17,.12,.13,.54]],
  [[-.11,-.12,.28,.24,.65,-.11],[.11,.01,.27,.31,.32,.49],[-.16,.19,.20,.16,.16,.85]],
  [[-.01,-.08,.38,.29,.47,.37],[-.19,.16,.17,.14,.17,-.17],[.22,.12,.14,.17,.31,.34]]
];
const footprint=[[-.84,-.56],[-.35,-.98],[.57,-.89],[.98,-.28],[.85,.70],[.21,.97],[-.66,.83],[-.98,.35]];
const shelves=[[-.075,.93],[.05,1.00],[.24,.96],[.29,.98],[.32,.85],[.35,.79],
  [.54,.75],[.57,.78],[.605,.64],[.63,.62],[.87,.54],[.95,.50],[.99,.39]];
const clamp=n=>Math.max(0,Math.min(1,n));
const slate=new Color('#677b91'), pearl=new Color('#d4dbd6'), ochre=new Color('#d2be9f'), moss=new Color('#8bb861');
function escarpment(g,[cx,cz,w,d,h,turn],seed){
  const rim=[], vertices=[], colors=[], indices=[];
  const tint=new Color();
  // Round the corners of the fracture outline, retaining a broad plane on
  // each side and a narrow highlight where faces meet.
  for(let i=0;i<footprint.length;i++){
    const [x,z]=footprint[i], previous=footprint[(i+7)%8],next=footprint[(i+1)%8];
    for(const neighbour of [previous,next])rim.push([.89*x+.11*neighbour[0],.89*z+.11*neighbour[1]]);
  }
  const n=rim.length;
  for(let layer=0;layer<shelves.length;layer++){
    const [height,reach]=shelves[layer];
    for(let j=0;j<n;j++){
      const [u,v]=rim[j],a=Math.atan2(v,u);
      const fault=.080*Math.cos(a*2+seed)+.06*Math.sin(a*3+.3*seed);
      const cut=Math.max(0,Math.cos(a-seed))*Math.max(0,Math.sin(a*2-seed));
      const upper=layer>5, turnOfFault=seed+(upper?.40:-.95);
      const exposed=clamp(.49+.58*Math.cos(a-turnOfFault)+.24*Math.sin(2*a+seed));
      const taper=1-.59*Math.max(0,height);
      const radius=(taper+(reach-taper)*exposed)*(1+fault)-.26*cut*Math.max(0,height);
      const x=u*w*radius+(.26*Math.cos(seed)-.17)*w*height, z=v*d*radius-.36*d*height;
      // The thin diagonal slip line on one face broadens into a broken shelf
      // on the opposite face. The upper planes rise towards the back corner.
      const skew=(.12*u-.115*v+.065*Math.cos(a*3+.7*seed)+.081*Math.sin(a+turnOfFault))*Math.min(1,Math.max(0,height)*4);
      const y=h*(height+skew)+.011*Math.sin(a+seed);
      vertices.push([cx+x*Math.cos(turn)-z*Math.sin(turn),y,cz+x*Math.sin(turn)+z*Math.cos(turn)]);
      const stoneLight=.28+.38*height+.18*Math.cos(a+.6*seed);
      tint.copy(slate).lerp(pearl,clamp(stoneLight));
      tint.lerp(ochre,.12+.39*Math.max(0,Math.cos(2*a+seed)));
      if(layer===2||layer===6)tint.multiplyScalar(1-.16*exposed);
      if(layer===3||layer===7)tint.lerp(ochre,.16*exposed);
      if(layer===4||layer===8)tint.lerp(moss,.41*exposed*clamp(Math.cos(3*a+seed)*1.8));
      if(layer>=11){
        const island=clamp((.44*Math.sin(2.1*a+seed)+.33*Math.cos(a+.4*seed)+.19)*2.5);
        tint.lerp(moss,island*(layer===11?.33:.98));
      }
      colors.push(tint.r,tint.g,tint.b);
      if(layer){
        const p=layer*n+j, q=layer*n+(j+1)%n;
        indices.push(p-n,p,q-n,q-n,p,q);
      }
    }
  }
  const cap=vertices.length,base=(shelves.length-1)*n;
  vertices.push([cx+(.26*Math.cos(seed)-.17)*w,h*1.03,cz-.34*d]);
  tint.copy(pearl).lerp(moss,.27+.19*Math.cos(seed)); colors.push(tint.r,tint.g,tint.b);
  for(let j=0;j<n;j++)indices.push(base+j,cap,base+(j+1)%n);
  for(let j=1;j<n-1;j++)indices.push(0,j,j+1);
  const mesh=faces(g,vertices,indices,'#ffffff');
  mesh.geometry.setAttribute('color',new Float32BufferAttribute(colors,3));mesh.userData.surface='stone';
}

const doc=new Document(),buffer=doc.createBuffer(),scene=doc.createScene();
const side=128, pixels=Buffer.alloc(side*side*3);
for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const u=x/side*tau,v=y/side*tau;
  const stripe=Math.cos(v*5+.79*Math.sin(2*u)+.34*Math.sin(u+3*v));
  const value=244+4*Math.sin(2*u+3*v)+2.5*Math.cos(4*u-v)-7.5*Math.max(0,(stripe-.76)/.24);
  pixels.fill(Math.round(value),(y*side+x)*3,(y*side+x+1)*3);
}
const grain=doc.createTexture('Fine bedding').setImage(await sharp(pixels,{raw:{width:side,height:side,channels:3}}).jpeg({quality:90}).toBuffer()).setMimeType('image/jpeg');
const mat=doc.createMaterial('Weathered granite').setMetallicFactor(0).setRoughnessFactor(.94).setBaseColorTexture(grain);
for(const [i,profile] of outcrops.entries()){
  const name='rock_'+i;
  const mesh=bake(name,g=>profile.forEach((slab,j)=>escarpment(g,slab,i*1.43+j*1.08)));
  const geometry=mesh.geometry,uv=geometry.getAttribute('uv');
  // bake() maps stone UVs into the lower left quadrant of the campsite atlas.
  // This dedicated material uses the whole mineral tile.
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2,uv.getY(j)*2-1);
  const p=doc.createPrimitive().setMaterial(mat);
  for(const [name,type,semantic] of [['position','VEC3','POSITION'],['normal','VEC3','NORMAL'],['color','VEC3','COLOR_0'],['uv','VEC2','TEXCOORD_0']]){
    const attr=geometry.getAttribute(name);
    p.setAttribute(semantic,doc.createAccessor().setType(type).setArray(attr.array).setNormalized(attr.normalized).setBuffer(buffer));
  }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(geometry.getIndex().array).setBuffer(buffer));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)));
  geometry.dispose();
}
await new NodeIO().write(fileURLToPath(new URL('../../src/assets/3d/rocks.glb',import.meta.url)),doc);
