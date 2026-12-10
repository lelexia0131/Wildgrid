import { writeFile } from 'node:fs/promises';
import { Scene } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { bake, ball, beam, block, brass, cord, faces, honey, rope, tau, wood } from './geometry.mjs';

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
  // Two ridge posts, staked guy lines and alternating ochre canvas gores.
  g.scale.y=1.18;
  for(const x of [-.93,.93]) {
    beam(g,[x,0,-.08],[x,1.57,-.08],.036,wood,.022);
    for(const z of [-.82,.74]) {
      const end=[x*1.28,.055,z*1.42];
      cord(g,[[x,1.14,z],[x*1.12,.56,z*1.2],end],.008,rope);
      beam(g,[end[0]-.014,0,end[2]],[end[0]+.014,.12,end[2]],.015,wood);
    }
  }
  beam(g,[-1.01,1.51,-.08],[1.01,1.51,-.08],.023,honey);
  for(let i=0;i<6;i++)for(const side of [-1,1]) {
    const x0=-.99+i*.33,x1=x0+.33;
    const edge=x=>1.12-.07*Math.cos(x*1.5),mid=x=>1.30-.055*Math.cos(x*1.5);
    const endz=side<0?-.82:.74;
    faces(g,[[x0,1.53,-.08],[x1,1.53,-.08],[x1,mid(x1),(-.08+endz)/2],[x0,mid(x0),(-.08+endz)/2],
      [x0,edge(x0),endz],[x1,edge(x1),endz]],[0,1,2,0,2,3,3,2,5,3,5,4],
      i%3===1?'#f3d58b':'#ce8653').userData.surface='canvas';
    faces(g,[[x0,edge(x0),endz],[x1,edge(x1),endz],[(x0+x1)/2,edge((x0+x1)/2)-.09,endz]],[0,1,2],'#924f39');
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
  const sections=[[-1.08,.005,.22],[-.82,.19,.075],[-.42,.29,.006],[0,.31,0],[.42,.29,.006],[.82,.19,.075],[1.08,.005,.22]];
  for(const side of [-1,1]){
    const v=sections.flatMap(([x,w,rise])=>[[x,.015+rise*.49,0],[x,rise+.105,side*w*.75],[x,rise+.235,side*w]]);
    for(let i=0;i<sections.length-1;i++)for(let band=0;band<2;band++){
      const j=i*3+band;
      faces(g,[v[j],v[j+3],v[j+4],v[j+1]],[0,1,2,0,2,3],band?'#2b7777':'#974933');
    }
    cord(g,sections.map(([x,w,rise])=>[x,rise+.235,side*w]),.024,honey);
    cord(g,sections.map(([x,w,rise])=>[x,rise+.144,side*w*.83]),.009,'#efc878');
  }
  for(const x of [-.43,.38])block(g,[x,.196,0],[.13,.029,.51],wood,.008);
  for(const x of [-.65,-.26,0,.64]){
    const w=.31-.17*x*x;
    cord(g,[[x,.232,-w+.023],[x,.116,-w*.71],[x,.048,0],[x,.116,w*.71],[x,.232,w-.023]],.013,honey);
  }
  block(g,[0,.07,0],[1.31,.022,.105],'#bd854f',.009);
  beam(g,[-.58,.232,-.24],[.38,.284,.265],.014,honey,.016);
  ball(g,[.49,.29,.32],[.18,.018,.066],honey,1).rotation.y=-.49;
}

globalThis.FileReader=class { async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();} };
const scene=new Scene();
for(const [name,make] of Object.entries({trailhead,flysheet,transit,survey_staff:surveyStaff,canoe}))scene.add(bake(name,make));
const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile(new URL('../../src/assets/3d/field-stations.glb',import.meta.url),new Uint8Array(glb));
