import { writeFile } from 'node:fs/promises';
import { Color, Float32BufferAttribute, Scene } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { bake, ball, beam, faces, tau } from './geometry.mjs';

// Broad interlocking boughs and tilted rock planes read at the scale of a hillside.
// Each sloping ring has an underside, a sunlit shoulder and an off-centre growing tip.
function crown(group,x,y,z,r,h,turn,dark,light){
  const vertices=[],colors=[],triangles=[],count=8;
  for(const [level,width] of [[0,.40],[.12,1],[.40,.67]]){
    for(let i=0;i<count;i++){
      const a=turn+tau*i/count,needle=i%2===0;
      const reach=r*width*(needle?1:.52)*(1+.22*Math.sin(3*a+turn));
      vertices.push([x+reach*Math.cos(a),y+h*(level+(needle?-.07:.12)+.085*Math.sin(a+turn)),z+reach*Math.sin(a)]);
      const tint=new Color(dark).lerp(new Color(light),level*1.5+(needle?.20:0));
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  const tip=vertices.length;
  vertices.push([x+.08*r,y+h,z-.14*r]);
  colors.push(...new Color(light).toArray());
  for(let i=0;i<count;i++){
    const j=(i+1)%count;
    triangles.push(count*2+i,tip,count*2+j);
    for(const offset of [0,count])triangles.push(offset+i,offset+i+count,offset+j,offset+j,offset+i+count,offset+j+count);
  }
  const mesh=faces(group,vertices,triangles,'#ffffff');
  mesh.geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
}

const scene=new Scene();
// A distant young fir has two overlapping whorls. Twenty-four faces keep a
// whole stand affordable, while the uneven skirt still reads against the sky.
scene.add(bake('alpine_young_fir',g=>{
  for(const [y,r,h,turn] of [[.02,.36,.72,0],[.43,.245,.62,.77]]){
    const vertices=[[.03,y-.13,0],[.04,y+h,-.03]],colors=[],indices=[];
    const palette=['#425f58','#819a78'];
    for(let i=0;i<6;i++){
      const a=tau*i/6+turn,reach=r*(1+.12*Math.sin(2*a+.58));
      vertices.push([reach*Math.cos(a),y+(i%2)*.085,reach*Math.sin(a)]);
      const j=2+(i+1)%6;indices.push(2+i,1,j,2+i,j,0);
      palette.push(i%2?'#738f76':'#527563');
    }
    for(const color of palette)colors.push(...new Color(color).toArray());
    faces(g,vertices,indices,'#ffffff').geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  }
}));
scene.add(bake('alpine_spruce',g=>{
  beam(g,[0,-.18,0],[.07,1.44,0],.052,'#625448',.014,5);
  for(let i=0;i<4;i++)crown(g,i*.024,.18+i*.29,0,.46-i*.079,.73-i*.063,i*1.92,'#305950','#739176');
  crown(g,-.19,.36,.12,.32,.38,1.76,'#365d52','#739176');
  crown(g,.26,.65,-.07,.26,.34,.87,'#365d52','#739176');
}));
scene.add(bake('alpine_larch',g=>{
  beam(g,[0,-.16,0],[.03,1.48,-.02],.043,'#795e45',.010,5);
  for(const [x,y,z,r,h] of [[-.13,.31,-.11,.27,.43],[.13,.43,.08,.28,.46],[-.10,.70,.06,.25,.42],[.08,.89,-.05,.21,.42],[.025,1.08,0,.18,.44]])
    crown(g,x,y,z,r,h,y*4.3,'#5d7353','#bdba74');
}));
scene.add(bake('alpine_juniper',g=>{
  for(const [x,z,h,r,col] of [[-.18,.03,.22,.34,'#627e64'],[.13,.09,.14,.29,'#818e65'],[.03,-.19,.25,.24,'#547666']]){
    const shrub=ball(g,[x,h*.48,z],[r,h,r*.71],col,0);
    shrub.rotation.set(.12,x*4,.30);
  }
}));

// A broken escarpment: parallel joints, a pitched bedding seam and lichen on the lip.
scene.add(bake('alpine_crag',g=>{
  for(const [x,z,width,depth,h,lean] of [[-.39,-.09,.51,.41,.72,-.20],[.14,.09,.55,.42,1.04,-.29],[.63,-.17,.38,.36,.54,-.16],[-.65,.26,.33,.27,.32,-.11]]){
    const vertices=[],colors=[],triangles=[],count=7;
    for(const [t,w,col] of [[-.78,1.57,'#758373'],[.19,1,'#8d9789'],[.25,.98,'#acac96'],[.32,.82,'#889389'],[.78,.68,'#a6aa9a'],[1,.29,'#acb398']]){
      for(let i=0;i<count;i++){
        const a=tau*i/count+.37,dx=width*w*Math.cos(a)*(1+.15*Math.cos(3*a+x)),dz=depth*w*Math.sin(a);
        vertices.push([x+dx+lean*t,h*t+dx*.41-dz*.57,z+dz+.13*t]);
        const tint=new Color(col).multiplyScalar(.90+.13*Math.cos(a+.35));
        colors.push(tint.r,tint.g,tint.b);
        if(vertices.length>count){
          const k=vertices.length-1,j=k-i+(i+1)%count;
          triangles.push(k-count,k,j-count,j-count,k,j);
        }
      }
    }
    for(let i=1;i<count-1;i++)triangles.push(5*count,5*count+i+1,5*count+i);
    const mesh=faces(g,vertices,triangles,'#ffffff');
    mesh.geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    const planes=mesh.geometry.toNonIndexed();mesh.geometry.dispose();
    planes.computeVertexNormals();mesh.geometry=planes;
  }
}));

globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}
};
const binary=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile(new URL('../../src/assets/3d/highlands.glb',import.meta.url),new Uint8Array(binary));
