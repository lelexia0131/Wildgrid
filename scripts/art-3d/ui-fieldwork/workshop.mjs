import * as T from 'three';
import { part, block, beam, cord, ring } from '../geometry.mjs';
export { block, beam, cord, ring };

// All metal hardware, cut wood, glazed enamel and unbleached sailcloth share these pigments.
export const oak='#bd804a', end='#ecbd78', bark='#754734', leather='#995337', teal='#23847c',
  pine='#285b55', mint='#79c5a5', gold='#e6ae51', brass='#bd823b', iron='#4e646e',
  steel='#a4c1c4', cream='#f5dfab', red='#d05f40', wine='#963f37', ink='#324750',
  sky='#72bcce', indigo='#486284', lilac='#a989ba', violet='#735e99', green='#82ab64';
export const half=Math.PI/2, tau=Math.PI*2;

export function sphere(g,p,s,c) {
  const m=part(g,new T.SphereGeometry(1,24,16),c,p);m.scale.set(...s);return m;
}
export function cylinder(g,p,rt,rb,h,c,n=28,rot=[0,0,0]) {
  return part(g,new T.CylinderGeometry(rt,rb,h,n),c,p,rot);
}
export function turned(g,p,profile,c) {
  return part(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),c,p);
}
export function silhouette(g, points, depth, color, pos=[0,0,0], bevel=.025) {
  const shape=new T.Shape();
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel});
  return part(g,geo,color,pos);
}
export function group(g,pos=[0,0,0],scale=1,rot=[0,0,0]) {
  const child=new T.Group();g.add(child);child.position.set(...pos);child.scale.setScalar(scale);child.rotation.set(...rot);return child;
}
export function star(g,p,r,c,tips=5) {
  const pts=Array.from({length:tips*2},(_,i)=>{const a=half+i*Math.PI/tips,l=i%2?r*.48:r;return [l*Math.cos(a),l*Math.sin(a)]});
  return silhouette(g,pts,r*.12,c,p,r*.045);
}
export function frontDisc(g,p,r,h,c,n=32) {return cylinder(g,p,r,r,h,c,n,[half,0,0]);}
export function stud(g,x,y,z,r=.046) {
  sphere(g,[x,y,z],[r,r,r*.42],gold);
}
export function treeMark(g,p,s=1,c=cream) {
  const m=group(g,p,s);
  silhouette(m,[[-.09,-.40],[.09,-.40],[.09,-.25],[.39,-.25],[.23,-.06],[.31,-.06],[.14,.14],[.21,.14],[0,.43],[-.21,.14],[-.14,.14],[-.31,-.06],[-.23,-.06],[-.39,-.25],[-.09,-.25]],.026,c);
}
export function chevron(g,p,s=1,c=cream) {
  const m=group(g,p,s);silhouette(m,[[-.42,-.16],[-.35,-.32],[0,-.06],[.35,-.32],[.42,-.16],[0,.15]],.035,c);
}
export function cross(g,p,s,c) {
  const m=group(g,p,s);silhouette(m,[[-.13,.38],[.13,.38],[.13,.13],[.38,.13],[.38,-.13],[.13,-.13],[.13,-.38],[-.13,-.38],[-.13,-.13],[-.38,-.13],[-.38,.13],[-.13,.13]],.055,c);
}
export function plank(g,p,s,c=oak) {
  const m=block(g,p,s,c,.045);m.userData.finish='wood';return m;
}
export function roof(g,w,d,y,rise=.53,c=red) {
  const a=Math.atan2(rise,w/2),length=Math.hypot(rise,w/2);
  for(const sign of [-1,1]) {
    const side=group(g,[sign*w/4,y+rise/2,0],1,[0,0,-sign*a]);
    block(side,[0,0,0],[length+.13,.15,d],bark,.046);
    for(let row=0;row<2;row++)for(let col=0;col<4;col++){
      const x=sign*((row-.5)*length*.50),z=(col-1.5)*d*.247;
      block(side,[x,.09+(1-row)*.035,z],[length*.56,.085,d*.247],c,.03);
    }
  }
  block(g,[0,y+rise+.10,0],[.17,.15,d+.03],c,.055);
}
export function pole(g,x,z,h,c=oak,y=0){beam(g,[x,y,z],[x,y+h,z],.095,c,.085,12);}
export function pineTree(g,p,s=1) {
  const t=group(g,p,s);cylinder(t,[0,.21,0],.11,.14,.42,bark,10);
  for(const [y,rt,rb,h,c] of [[.49,.06,.53,.72,pine],[.81,.045,.41,.68,teal],[1.08,.018,.29,.56,green]])
    cylinder(t,[0,y,0],rt,rb,h,c,9);
}
export function medalFace(g,p,r,c=teal) {
  frontDisc(g,p,r,.14,brass,32);
  frontDisc(g,[p[0],p[1],p[2]+.085],r*.90,.10,gold,32);
  frontDisc(g,[p[0],p[1],p[2]+.15],r*.78,.065,c,32);
  ring(g,[p[0],p[1],p[2]+.19],r*.71,r*.025,cream,[0,0,0]);
}
export function ribbon(g,x,y,z,w,h,c) {
  return silhouette(g,[[-w/2,0],[w/2,0],[w/2,-h],[0,-h*.78],[-w/2,-h]],.045,c,[x,y,z],.02);
}
