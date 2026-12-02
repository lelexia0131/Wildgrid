import { Group, Shape, ExtrudeGeometry, Vector3 } from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { part } from './geometry.mjs';

// Hewn boards and cut stones have one planar bevel along each edge (44 triangles).
export function hewnBlock(g,position,size,color,radius,rotation) {
  const corner=[],bevel=Math.min(radius,...size.map(s=>s/3));
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    for(let axis=0;axis<3;axis++){
      const xyz=[x,y,z].map((sign,i)=>sign*(size[i]/2-(i===axis?0:bevel)));
      corner.push(new Vector3(...xyz));
    }
  }
  const geometry=new ConvexGeometry(corner),pos=geometry.getAttribute('position'),normal=geometry.getAttribute('normal');
  for(let i=0;i<pos.count;i++){
    const n=size.map((length,axis)=>{
      const value=pos.getComponent(i,axis);
      return Math.abs(Math.abs(value)-length/2)<1e-6?Math.sign(value):0;
    });
    normal.setXYZ(i,...n);
  }
  return part(g,geometry,color,position,rotation);
}

// Sections are built facing +Z. The secondary bay and side windows rotate as whole assemblies.
export function assembly(parent,x,z,angle=0) {
  const group=new Group();
  group.position.set(x,0,z);group.rotation.y=angle;parent.add(group);
  return group;
}
export function profile(g,outline,z,depth,color,bevel=.006) {
  const shape=new Shape();
  outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
  shape.closePath();
  return part(g,new ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:1}),color,[0,0,z]);
}
