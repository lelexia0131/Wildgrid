import { ball, beam, cord, faces, tau } from './geometry.mjs';

// A continuous back and belly taper into the tail. The bill and shoulder point towards +Z.
function body(g,sections,back,belly){
  const rings=sections.map(([z,y,w,h])=>Array.from({length:10},(_,i)=>{
    const a=i*tau/10;return [w*Math.cos(a),y+h*Math.sin(a),z];
  }));
  for(let i=0;i<10;i++){
    const next=(i+1)%10,v=rings.flatMap(r=>[r[i],r[next]]),ix=[];
    for(let j=0;j<rings.length-1;j++){const n=j*2;ix.push(n,n+1,n+2,n+1,n+3,n+2);}
    faces(g,v,ix,i<5?back:belly);
  }
}
function bill(g,z,y,length,width,color){
  faces(g,[[-width,y,z],[0,y+width*.69,z],[width,y,z],[0,y-width*.48,z],[0,y-.005,z+length]],
    [0,1,4,1,2,4,2,3,4,3,0,4],color);
}
export function birdBody(g,species){
  const goose=species==='goose',heron=species==='heron';
  const back=goose?'#866e58':heron?'#698594':'#254552',breast=goose?'#e4cc9d':heron?'#cbd6c8':'#f6ecd6';
  body(g,[[-.24,.01,.006,.009],[-.15,.009,.060,.042],[-.02,0,.088,.070],[.09,.006,.071,.066],[.15,.016,.030,.036]],back,breast);
  if(goose){
    beam(g,[0,.024,.110],[0,.082,.236],.037,'#353e3f',.027,9);
    beam(g,[0,.082,.225],[0,.079,.350],.029,'#343b3c',.024,9);
    ball(g,[0,.078,.350],[.046,.045,.061],'#30383b',1);
    for(const s of [-1,1])ball(g,[s*.040,.064,.353],[.014,.024,.041],'#fff2cf',1);
    bill(g,.39,.071,.071,.026,'#413b32');
  }else if(heron){
    cord(g,[[0,.027,.098],[0,.075,.163],[0,.104,.200],[0,.132,.150],[0,.143,.163],[0,.149,.247]],.030,breast);
    ball(g,[0,.151,.252],[.040,.036,.068],'#e2decb',1);bill(g,.292,.148,.155,.022,'#d1943e');
    for(const s of [-1,1]){
      faces(g,[[s*.030,.175,.272],[s*.031,.16,.212],[s*.055,.151,.084]],[0,1,2],'#324c60');
      beam(g,[s*.034,-.029,-.106],[s*.045,-.047,-.318],.010,'#797652',.007,6);
      beam(g,[s*.045,-.047,-.318],[s*.050,-.038,-.455],.008,'#595a44',.004,5);
    }
  }else{
    ball(g,[0,.037,.125],[.055,.052,.066],'#243e47',1);
    bill(g,.174,.035,.063,.022,'#313a40');
    for(const s of [-1,1]){
      faces(g,[[0,.011,-.117],[s*.057,.009,-.14],[s*.067,.016,-.276],[s*.038,.025,-.413],[0,.023,-.469]],
        [0,1,2,0,2,3,0,3,4],s<0?'#366469':'#294e61');
      ball(g,[s*.067,.027,-.033],[.025,.026,.086],'#f6efdc',1);
    }
  }
}
export function birdWing(g,species,s){
  const palette={
    swallow:[.43,.124,'#506976','#354a59','#708796'],magpie:[.39,.171,'#354d59','#263e50','#f5eedb'],
    goose:[.54,.204,'#aa8f72','#4b4946','#c3a88a'],heron:[.59,.226,'#91aaba','#516c7e','#afc0bc'],
  };
  const [span,chord,cover,primary,bar]=palette[species],fast=species==='swallow';
  const stations=[0,.12,.28,.43,.54,.63,.70,.77,.83,.89,.94,.98];
  // A closed, cambered airfoil joins all the primaries. The short notches belong to
  // its trailing edge; the leading edge is uninterrupted from shoulder to wingtip.
  const rings=stations.map((t,i)=>{
    const x=s*span*t,bow=Math.sin(t*Math.PI),y=.049*bow-.016*t;
    const front=.051+.057*bow-(fast?.177:.115)*t*t;
    const width=chord*(.62+.58*bow)*(1-Math.pow(t,fast?2.1:4.1));
    const notch=!fast&&i>=5&&i<=10&&i%2===0?.016:0;
    const back=front-width+notch,thickness=.018*Math.sin((.10+.90*t)*Math.PI);
    return [[x,y,front],[x,y+thickness,front-width*.30],[x,y+thickness*.48,front-width*.55],[x,y-.010*bow,back],
      [x,y-thickness*.65,front-width*.37]];
  });
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i],t=stations[i];
    for(let k=0;k<5;k++){
      const next=(k+1)%5;
      const color=k>=3?(t>.69?primary:cover):k===1&&t>.17&&t<.79?bar:t>.74||k===2?primary:cover;
      faces(g,[a[k],b[k],b[next],a[next]],[0,1,2,0,2,3],color);
    }
  }
  const last=rings[rings.length-1],tip=[s*span,-.016,.051-(fast?.177:.115)];
  for(let k=0;k<5;k++)faces(g,[last[k],tip,last[(k+1)%5]],[0,1,2],primary);
}
