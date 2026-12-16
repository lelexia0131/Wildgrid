// Coordinates are in model space, +Y up, +Z towards the viewer.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const p = {
  wood:'#ae6e3e', cut:'#e7ac68', bark:'#6a4230', brass:'#db9c36', gold:'#f0ad36', cream:'#ffdf9e',
  steel:'#738e91', silver:'#bed1d0', iron:'#374e53', blue:'#4d8392', teal:'#237b72', mint:'#80b7a0',
  moss:'#628641', leaf:'#8da941', pine:'#376a43', olive:'#a79d59', red:'#c85036', tomato:'#d84b31',
  rose:'#dc7959', orange:'#ec8536', plum:'#795078', violet:'#8876ad', butter:'#f3bd50', paper:'#f2d49c',
  sack:'#bd9054', twine:'#dfbb80', leather:'#995438', milk:'#f4e6c8', coal:'#37434b'
};
const metals=new Set([p.brass,p.gold,p.steel,p.silver,p.iron]);
const waxy=new Set([p.teal,p.plum,p.red,p.tomato,p.blue,p.mint]);
const timbers=new Set([p.wood,p.cut,p.bark]);
const fabrics=new Set([p.sack,p.twine,p.paper]);
const materialCache=new Map();
const textureCache=new Map();
// Subtle directional fibres for timber and alternating warp/weft for cloth.
function surfaceTexture(kind){
  if(textureCache.has(kind))return textureCache.get(kind);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(192,192);
  let seed=9227;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=Math.cos(y*.76+2.4*Math.sin(x*.032)+.7*Math.sin(y*.14+x*.016));
    const depth=kind==='wood'?13*Math.max(0,grain)**3+3*Math.cos(y*.38):3.7*(Math.cos(x*Math.PI*.5)+Math.sin(y*Math.PI*.5));
    const shade=Math.round(247-depth-(seed/4294967296)*7),i=(192*y+x)*4;
    pixels.data.set([shade,shade,shade,255],i);
  }
  ctx.putImageData(pixels,0,0);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;textureCache.set(kind,map);return map;
}
function material(color) {
  if(!materialCache.has(color)) materialCache.set(color,new T.MeshStandardMaterial({
    color, roughness:metals.has(color)?.34:waxy.has(color)?.43:.68,
    map:timbers.has(color)?surfaceTexture('wood'):fabrics.has(color)?surfaceTexture('weave'):null,
    metalness:metals.has(color)?.55:.015, side:T.DoubleSide
  }));
  return materialCache.get(color);
}
export function group(parent,position=[0,0,0],rotation=[0,0,0],scale=[1,1,1]) {
  const g=new T.Group(); g.position.set(...position); g.rotation.set(...rotation); g.scale.set(...scale); parent.add(g); return g;
}
function mesh(g,geometry,c,pos,rot=[0,0,0]){
  const m=new T.Mesh(geometry,material(c)); m.position.set(...pos); m.rotation.set(...rot); g.add(m); m.castShadow=true; m.receiveShadow=true; return m;
}
export function box(g,pos,size,c,r=.07,rot=[0,0,0]){
  return mesh(g,new RoundedBoxGeometry(...size,2,Math.min(r,Math.min(...size)*.48)),c,pos,rot);
}
export function oval(g,pos,size,c,rot=[0,0,0]){
  const m=mesh(g,new T.SphereGeometry(1,24,16),c,pos,rot); m.scale.set(...size); return m;
}
export function rock(g,pos,size,c,seed=0,detail=1){
  const geo=new T.IcosahedronGeometry(1,detail),vertices=geo.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const r=1+.115*Math.sin(seed*2.71+3*x+5*z)*Math.cos(y*4.2+seed);
    vertices.setXYZ(i,x*r,y*r,z*r);
  }
  geo.computeVertexNormals();
  const normal=geo.attributes.normal,radial=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<normal.count;i++){
    radial.fromBufferAttribute(vertices,i).normalize();n.fromBufferAttribute(normal,i).lerp(radial,.28).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
  }
  const m=mesh(g,geo,c,pos,[.28+seed,.22+seed*.27,seed*.69]);
  m.scale.set(...size); return m;
}
export function cyl(g,pos,bottom,top,height,c,n=32,rot=[0,0,0]){
  const geom=new T.CylinderGeometry(top,bottom,height,n);
  if(n<12){const facets=geom.toNonIndexed();facets.computeVertexNormals();geom.dispose();return mesh(g,facets,c,pos,rot);}
  return mesh(g,geom,c,pos,rot);
}
export function rod(g,a,b,r,c,end=r,n=16) {
  const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start);
  const m=cyl(g,[0,0,0],r,end,delta.length(),c,n);
  m.position.copy(start).addScaledVector(delta,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
}
export function tube(g,points,r,c) {
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return mesh(g,new T.TubeGeometry(path,Math.max(14,points.length*4),r,8),c,[0,0,0]);
}
export function hoop(g,pos,r,wire,c,rot=[Math.PI/2,0,0]){
  return mesh(g,new T.TorusGeometry(r,wire,10,48),c,pos,rot);
}
export function turned(g,pos,profile,c,n=36) {
  return mesh(g,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),n),c,pos);
}
export function grown(g,pos,profile,c) {
  const curve=new T.CatmullRomCurve3(profile.map(([r,h])=>new T.Vector3(r,h,0)));
  return turned(g,pos,curve.getPoints(profile.length*4).map(v=>[Math.max(0,v.x),v.y]),c);
}
// A bevelled cutout in the XY plane, front facing +Z.
export function plaque(g,pos,outline,depth,c,r=.025) {
  const s=new T.Shape(); s.moveTo(...outline[0]);for(const v of outline.slice(1))s.lineTo(...v);s.closePath();
  return mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:r>0,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r}),c,pos);
}
export function leaf(g,base,tip,width,c=p.leaf,arch=width*.42){
  const start=new T.Vector3(...base),end=new T.Vector3(...tip),axis=end.clone().sub(start);
  const side=axis.clone().cross(new T.Vector3(.2,.1,1)).normalize();
  const points=[],indices=[],midrib=[];
  for(let j=0;j<=8;j++){
    const t=j/8,bend=Math.sin(t*Math.PI),spread=width*Math.max(.008,bend**.82*(1.13-.35*t));
    const mid=start.clone().lerp(end,t);mid.z+=bend*arch;mid.y+=bend*width*.17;
    midrib.push([mid.x,mid.y,mid.z+.006]);
    for(const k of [-1,-.45,0,.45,1]){
      const v=mid.clone().addScaledVector(side,k*spread);
      v.z-=Math.abs(k)*bend*width*.37;v.y+=k*k*bend*width*.10;
      points.push(v.toArray());
    }
    if(j>0)for(let k=0;k<4;k++){const i=(j-1)*5+k;indices.push(i,i+5,i+1,i+1,i+5,i+6);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  geo.setIndex(indices);geo.computeVertexNormals();mesh(g,geo,c,[0,0,0]);
  tube(g,midrib.slice(0,7),width*.035,p.moss);
}
export function sprig(g,pos,size=1,count=5){
  const s=group(g,pos,[0,0,0],[size,size,size]);
  for(let i=0;i<count;i++){const a=i*2.39;leaf(s,[0,0,0],[.53*Math.cos(a),.34+.08*(i%3),.44*Math.sin(a)],.13,i%2?p.pine:p.leaf);}
}
export function rivet(g,x,y,z,r=.05){oval(g,[x,y,z],[r,r,r*.55],p.brass);}
export function wheel(g,pos,r,c=p.iron){
  const w=group(g,pos);
  cyl(w,[0,0,0],r,r,.13,c,32,[Math.PI/2,0,0]);
  hoop(w,[0,0,.075],r*.78,r*.07,p.steel,[0,0,0]);
  cyl(w,[0,0,.09],r*.26,r*.24,.09,p.brass,20,[Math.PI/2,0,0]);return w;
}
export function crate(g,pos=[0,0,0],size=1) {
  const b=group(g,pos,[0,0,0],[size,size,size]);
  box(b,[0,.02,0],[1.58,.14,1.10],p.bark);
  for(const z of [-.52,.52])for(const y of [.22,.48])box(b,[0,y,z],[1.62,.23,.08],p.cut);
  for(const x of [-.77,.77]) {
    for(const y of [.22,.48])box(b,[x,y,0],[.08,.23,1.03],p.wood);
    for(const z of [-.53,.53]){box(b,[x,.35,z],[.13,.75,.13],p.wood);rivet(b,x,.53,z+.08,.036);}
  }return b;
}
export function sack(g,pos=[0,0,0],c=p.sack,open=false){
  const s=group(g,pos);
  turned(s,[0,0,0],[[.01,0],[.35,.03],[.51,.2],[.54,.45],[.45,.74],[open?.43:.22,.89],[open?.48:.28,1.03],[open?.45:.01,1.06]],c);
  hoop(s,[0,.91,0],open?.44:.23,.043,p.twine);
  tube(s,[[.19,.91,.12],[.29,.80,.27],[.25,.65,.31]],.028,p.twine);
  for(const a of [-.85,.05,.85])tube(s,[[.38*Math.sin(a),.73,.38*Math.cos(a)],[.49*Math.sin(a+.06),.48,.49*Math.cos(a+.06)],[.43*Math.sin(a),.18,.43*Math.cos(a)]],.012,p.wood);
  return s;
}
export function barrel(g,pos=[0,0,0],c=p.wood){
  const b=group(g,pos);
  turned(b,[0,0,0],[[.01,0],[.45,.02],[.53,.27],[.56,.57],[.52,.9],[.46,1.04],[.01,1.04]],c);
  for(const [y,r] of [[.19,.516],[.82,.53],[1.04,.46]])hoop(b,[0,y,0],r,.042,p.iron);
  for(let i=0;i<12;i++){const a=i*Math.PI/6; tube(b,[[.46*Math.cos(a),.025,.46*Math.sin(a)],[.55*Math.cos(a),.56,.55*Math.sin(a)],[.46*Math.cos(a),1.02,.46*Math.sin(a)]],.011,p.bark);}
  return b;
}
