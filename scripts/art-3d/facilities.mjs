import { beam, block, faces, honey, tau, wood } from './geometry.mjs';

export { tent } from './canvas-camps.mjs';
export { cabin } from './ranger-lodge.mjs';
export { lookout, picnic, fire, truck, pylon, pool, poolSurface } from './trail-facilities.mjs';

export function flame(g){
  for(let i=0;i<5;i++){
    const a=i*2.4,x=i?.077*Math.cos(a):0,z=i?.077*Math.sin(a):0,h=i?.26+i%2*.1:.46;
    const vs=[],ix=[];
    const profile=[[0,0,.054],[-.016,.12,.084],[-.028,.29,.097],[-.019,.46,.079],[.006,.64,.053],[.041,.84,.027],[.052,1,.002]];
    for(const [shift,y,r] of profile){
      for(let j=0;j<12;j++)vs.push([x+shift+Math.cos(j*tau/12)*r,.10+y*h,z+Math.sin(j*tau/12)*r]);
    }
    for(let j=0;j<(profile.length-1)*12;j++){const n=Math.floor(j/12)*12+(j+1)%12;ix.push(j,j+12,n,n,j+12,n+12);}
    const tongue=faces(g,vs,ix,i%2?'#ffe878':'#fd8a34');
    tongue.userData.tongue=i;
  }
}
export function footbridge(g){
  const rise=x=>.12+.18*Math.max(0,1-(x/1.26)**2);
  const boards=['#bf925e','#c49a67','#be8a59','#c99a62'];
  for(let i=0;i<17;i++){
    const x=(i-8)*.148, tilt=-.22*x;
    block(g,[x,rise(x),0],[.146,.058,.64+(i%3)*.008],boards[i%4],.009,[0,0,tilt]).userData.surface='wood';
  }
  for(const x of [-1.13,1.13]){
    for(const z of [-.20,.20]){
      block(g,[x,-.065,z],[.26,.28,.41],'#a4ab9d',.038).userData.surface='stone';
      block(g,[x,.062,z],[.32,.09,.43],'#c1bcaa',.018).userData.surface='stone';
    }
  }
  const stations=[-1.17,-.59,0,.59,1.17];
  for(const z of [-.30,.30]){
    for(const [i,x] of stations.entries()){
      const y=rise(x);
      block(g,[x,y+.105,z],[.077,.48,.078],wood,.009);
      block(g,[x,y+.365,z],[.101,.044,.104],honey,.009);
      block(g,[x,y+.165,z],[.083,.038,.084],'#3e6275',.003);
      if(i===0)continue;
      const a=stations[i-1], b=rise(a);
      const tilt=Math.atan2(y-b,x-a),length=Math.hypot(x-a,y-b);
      block(g,[(a+x)/2,(b+y)/2-.079,z],[length+.022,.106,.083],wood,.012,[0,0,tilt]);
      block(g,[(a+x)/2,(b+y)/2+.29,z],[length,.060,.075],honey,.010,[0,0,tilt]);
      beam(g,[a,b+.08,z],[x,y+.235,z],.020,'#ab7a52',.020,6);
      beam(g,[a,b+.235,z+.008],[x,y+.08,z+.008],.020,'#ab7a52',.020,6);
    }
  }
}
export function pennant(g){
  const vertices=[],ix=[];
  for(let i=0;i<7;i++){
    const t=i/6,z=.023*Math.sin(t*5);
    vertices.push([t*.25,-t*.048,z],[t*.25,-.113+t*.06,z]);
    if(i)ix.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);
  }
  faces(g,vertices,ix,'#da7950');
}
