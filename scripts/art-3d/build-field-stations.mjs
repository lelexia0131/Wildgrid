import { writeFile } from 'node:fs/promises';
import { CatmullRomCurve3, Scene, TubeGeometry, Vector3 } from 'three';
import { exportGlb } from './export-glb.mjs';
import { bake, ball, beam, block, brass, cord, faces, honey, part, rope, tau, wood } from './geometry.mjs';

function trailhead(g) {
  for(const x of [-.56,.56]) {
    block(g,[x,.71,0],[.102,1.42,.107],wood);
    block(g,[x,.10,0],[.138,.2,.15],'#727976');
  }
  block(g,[0,.90,.018],[1.04,.62,.10],honey);
  block(g,[0,.916,.074],[.96,.53,.025],'#285957');
  const crest=(points,z,tone)=>faces(g,points.map(([x,y])=>[x,y,z]),
    Array.from({length:points.length-2},(_,i)=>[0,i+1,i+2]).flat(),tone);
  crest([[-.46,.785],[-.35,.912],[-.295,.895],[-.18,1.04],[.01,.785]],.090,'#86a67c');
  crest([[-.23,.78],[.082,1.096],[.35,.78]],.091,'#eeca83');
  crest([[.082,1.096],[.125,.932],[.09,.945],[.14,.864],[.084,.879],[.026,.78],[.35,.78]],.092,'#a88555');
  crest([[.014,1.026],[.082,1.098],[.149,1.020],[.096,1.043],[.075,1.03],[.056,1.047]],.092,'#fff1cb');
  crest([[.11,.78],[.266,.955],[.445,.78]],.093,'#79a599');
  crest([[-.46,.805],[-.32,.836],[-.19,.801],[-.06,.825],[.12,.807],[.26,.842],[.456,.812],[.456,.695],[-.46,.695]],.095,'#4b8276');
  crest([[-.03,.805],[.062,.800],[-.051,.772],[.182,.754],[.037,.693],[-.08,.694],[.095,.75],[-.114,.769]],.097,'#a3d5c6');
  for(const [x,y,size] of [[-.37,.758,.10],[-.30,.748,.074],[.377,.746,.098],[.321,.75,.066]]) {
    const points=[[0,1.35],[-.36,.64],[-.19,.64],[-.48,.10],[-.23,.14],[-.56,-.28],[.54,-.28],[.22,.15],[.47,.08],[.18,.65],[.35,.64]];
    crest(points.map(([a,b])=>[x+a*size,y+b*size]),.099,'#315e53');
  }
  ball(g,[-.28,1.054,.09],[.040,.040,.009],'#f5c66f',1);
  for(const [x,y] of [[-.41,1.11],[-.39,1.115],[.27,1.025],[.29,1.030]])
    cord(g,[[x-.012,y,.091],[x,y-.005,.091],[x+.013,y+.002,.091]],.0024,'#d8cb97');
  for(const x of [-.446,.446])for(const y of [.681,1.15])ball(g,[x,y,.088],[.008,.008,.005],brass,0);
  for(const x of [-.56,.56])for(const y of [.63,1.18])ball(g,[x,y,.065],[.021,.021,.008],brass,1);
  for(const side of [-1,1])for(let i=0;i<12;i++)
    block(g,[-.652+i*.119,1.383,-.008+side*.091],[.124,.047,.229],i%3===1?'#ba6941':'#a3543a',.009,[side*.45,0,0]);
  beam(g,[-.76,1.454,0],[.76,1.454,0],.043,'#a75c3a',.043);
  for(const x of [-.30,.23])cord(g,[[x,.626,.032],[x,.535,.047]],.010,rope);
  block(g,[-.038,.471,.036],[.77,.119,.05],'#d09c5d');
  crest([[-.30,.455],[.158,.455],[.158,.43],[.25,.473],[.158,.51],[.158,.489],[-.30,.489]],.064,'#815038');
}

function flysheet(g) {
  g.scale.y=1.18;
  const ridgeZ=-.08, span=.99, sideCount=6;
  // Height and reach of the same tensioned canvas surface at every seam and eyelet.
  function cloth(u,v,side,lift=0) {
    const centre=1-u*u, sag=Math.sin(Math.PI*v);
    const y=1.536-.396*v-centre*(.006+.078*v)-.079*sag;
    const edge=side<0?-.82:.74;
    return [u*span,y+lift,ridgeZ+(edge-ridgeZ)*v*(1-.062*centre*v)];
  }
  function strip(start,end,rows,side,tone,lift=0) {
    const vertices=[],indices=[];
    for(const v of rows)for(const u of [start,(start+end)/2,end])vertices.push(cloth(u,v,side,lift));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<2;i++){
      const a=j*3+i;
      indices.push(a,a+3,a+1,a+1,a+3,a+4);
    }
    if(side<0)indices.reverse();
    faces(g,vertices,indices,tone).userData.surface='canvas';
  }
  for(const x of [-.93,.93]) {
    beam(g,[x,0,ridgeZ],[x,1.57,ridgeZ],.041,wood,.028,8);
    for(const y of [.08,1.43])beam(g,[x,y,ridgeZ],[x,y+.055,ridgeZ],.043,'#477b74',.043,8);
    for(const side of [-1,1]) {
      const corner=cloth(Math.sign(x),1,side),z=corner[2];
      const end=[x*1.28,.055,z*1.42];
      cord(g,[corner,[x*1.15,.57,z*1.20],end],.008,rope);
      beam(g,[end[0]-.014,0,end[2]],[end[0]+.014,.12,end[2]],.015,wood);
      beam(g,[end[0]-.008,.06,end[2]],[end[0]+.006,.10,end[2]],.014,'#dfb76f');
    }
  }
  beam(g,[-1.025,1.505,ridgeZ],[1.025,1.505,ridgeZ],.026,honey);
  for(const side of [-1,1]){
    for(let i=0;i<sideCount;i++){
      const left=2*i/sideCount-1,right=2*(i+1)/sideCount-1;
      const light=i===2||i===3;
      strip(left,right,[0,.18,.44,.72,.92,1],side,light?'#f5d593':i%2?'#d58148':'#df9457');
      strip(left,right,[.905,.932],side,light?'#638d83':'#edc78b',.003);
      const points=[],indices=[];
      for(const [s,drop] of [[0,.025],[.10,.064],[.27,.09],[.50,.095],[.73,.09],[.90,.064],[1,.025]]){
        const [x,y,z]=cloth(left+(right-left)*s,1,side);
        points.push([x,y+.002,z],[x,y-drop,z+.005*side]);
        const j=points.length-2;
        if(j)indices.push(j-2,j-1,j,j,j-1,j+1);
      }
      if(side<0)indices.reverse();
      faces(g,points,indices,light?'#477a72':'#ae643e').userData.surface='canvas';
      if(i>0)strip(left-.004,left+.004,[0,.18,.44,.72,.92,1],side,light?'#d0aa72':'#e5b177',.003);
    }
    // An eight-point compass printed across the two centre gores of the survey shelter.
    const centre=cloth(0,.48,side,.007);
    for(let i=0;i<8;i++){
      const angle=i*tau/8,reach=i%2?.095:.166;
      const point=(u,v)=>cloth(u,.48+v,side,.007);
      const tip=point(Math.cos(angle)*reach,Math.sin(angle)*reach*1.75);
      for(const edge of [-1,1]){
        const shoulder=point(Math.cos(angle+edge*.38)*.055,Math.sin(angle+edge*.38)*.095);
        const vertex=[centre,tip,shoulder];
        faces(g,vertex,side*edge>0?[0,2,1]:[0,1,2],edge===1?'#426d66':'#75a295');
      }
    }
  }
}

function transit(g) {
  for(let i=0;i<3;i++){
    const a=tau*i/3,x=Math.cos(a),z=Math.sin(a);
    beam(g,[x*.39,.018,z*.39],[x*.083,.97,z*.083],.027,honey,.037);
    beam(g,[x*.34,.14,z*.34],[x*.39,.008,z*.39],.029,'#52676a',.009);
  }
  beam(g,[0,.91,0],[0,1.02,0],.127,'#397e7a',.10,12);
  beam(g,[0,1,0],[0,1.06,0],.075,brass,.074,12);
  for(const z of [-.087,.087])block(g,[0,1.137,z],[.095,.176,.04],brass);
  beam(g,[-.225,1.14,0],[.248,1.20,0],.042,'#366a6a',.063,12);
  beam(g,[.201,1.194,0],[.25,1.201,0],.068,brass,.069,12);
  beam(g,[.249,1.201,0],[.255,1.202,0],.052,'#2c5058',.052,12);
}

function surveyStaff(g) {
  for(let i=0;i<9;i++)beam(g,[0,i*.151,0],[0,(i+1)*.151,0],.025,i%2?'#e5daba':'#be4f37',.025,6);
  faces(g,[[0,1.355,0],[.23,1.30,0],[.19,1.23,.045],[0,1.21,0]],[0,1,2,0,2,3],'#e6ad47').userData.surface='canvas';
}

function canoe(g) {
  // Cross sections from keel to gunwale. Rake the stems forward above the waterline.
  const stations=Array.from({length:17},(_,i)=>i/8-1);
  function hull(s,r,side,inside=0){
    const tip=Math.abs(s),rise=.222*tip**2.6;
    const breadth=.005+.305*(1-s*s)**.82;
    const z=breadth*Math.sin(1.27*r)/Math.sin(1.27);
    return [s*(1.080-.17*s*s*(1-r)),.015+rise*.68+(.221+rise*.32)*r+inside*(1-r),
      side*z*(1-inside/.31)];
  }
  function plank(longitudes,levels,side,inside,tone){
    const vertices=[],indices=[];
    for(const s of longitudes)for(const r of levels)vertices.push(hull(s,r,side,inside));
    const width=levels.length;
    for(let i=0;i<longitudes.length-1;i++)for(let j=0;j<width-1;j++){
      const a=i*width+j;
      indices.push(a,a+width,a+1,a+1,a+width,a+width+1);
    }
    if((side<0)!==Boolean(inside))indices.reverse();
    faces(g,vertices,indices,tone);
  }
  for(const side of [-1,1]){
    for(const [a,b,tone] of [[0,.28,'#a1593e'],[.28,.46,'#b56e4b'],[.46,.54,'#ebbb77'],
      [.54,.76,'#427b76'],[.76,.81,'#9ec5ad'],[.81,1,'#39716c']])plank(stations,[a,b],side,0,tone);
    for(const [a,b,tone] of [[0,.31,'#ae784e'],[.31,.62,'#c79763'],[.62,1,'#d5aa76']]){
      plank(stations,[a,b],side,.016,tone);
    }
    for(const s of [-.625,-.375,-.125,.125,.375,.625])plank([s-.014,s+.014],[0,.31,.62,1],side,.029,'#9f6e46');
    const rail=new CatmullRomCurve3(stations.map(s=>new Vector3(...hull(s,1,side))));
    part(g,new TubeGeometry(rail,24,.024,6,false),'#dbad6e');
    for(const end of [-1,1]){
      const sections=[end*.70,end*.86,end];
      const points=sections.flatMap(s=>{
        const [x,y,z]=hull(s,1,side);
        return [[x,y-.011,z*.94],[x,y-.016,0]];
      });
      faces(g,points,side*end>0?[0,2,1,1,2,3,2,4,3,3,4,5]:[0,1,2,1,3,2,2,3,4,3,5,4],side>0?'#b88250':'#cc985e');
    }
  }
  for(const end of [-1,1]){
    const points=[0,.46,.81,1].flatMap(r=>[hull(end,r,-1),hull(end,r,1)]);
    const indices=[0,2,3,2,4,5,2,5,3,4,6,7,4,7,5];
    faces(g,points,end>0?indices:indices.reverse(),'#b48250');
  }
  // Woven cane stretches between two cedar rails at each thwart.
  for(const x of [-.40,.40]){
    for(const dx of [-.092,.092])block(g,[x+dx,.218,0],[.032,.030,.48],wood,.005);
    for(const z of [-.135,.135])block(g,[x,.218,z],[.164,.029,.027],wood,.005);
    for(let i=-3;i<=3;i++)block(g,[x+i*.024,.219,0],[.012,.008,.251],'#e5c58b',0);
    for(let i=-4;i<=4;i++)block(g,[x,.222,i*.027],[.162,.008,.014],'#cda267',0);
  }
  const paddle=(length,across,y)=>[-.66+.90*length-.436*across,y,-.27+.436*length+.90*across];
  beam(g,paddle(0,0,.247),paddle(1.21,0,.299),.016,'#cc995a',.014,8);
  beam(g,paddle(0,-.035,.247),paddle(0,.035,.247),.015,honey,.015,8);
  const shoulders=[[1.11,.014],[1.21,.049],[1.36,.078],[1.455,.065],[1.49,.035]];
  for(const side of [-1,1]){
    const blade=[],indices=[];
    for(const [length,width] of shoulders){
      blade.push(paddle(length,0,.313),paddle(length,side*width,.299),paddle(length,0,.291));
      const a=blade.length-6;
      if(a>=0)indices.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);
    }
    const end=blade.length;
    blade.push(paddle(1.515,0,.300));
    indices.push(end-3,end-2,end,end-2,end-1,end);
    faces(g,blade,side>0?indices:indices.reverse(),side>0?'#e7b674':'#c79053');
  }
  for(let i=0;i<3;i++)beam(g,paddle(1.08+i*.023,0,.293),paddle(1.095+i*.023,0,.294),.018,'#618e84',.018,8);
}

const scene=new Scene();
for(const [name,make] of Object.entries({trailhead,flysheet,transit,survey_staff:surveyStaff,canoe}))scene.add(bake(name,make));
await writeFile(new URL('../../src/assets/3d/field-stations.glb',import.meta.url),await exportGlb(scene));
