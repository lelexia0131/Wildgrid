import { Group, LatheGeometry, TorusGeometry, Vector2 } from 'three';
import { ball, bark, beam, block, brass, cord, dark, faces, honey, lantern, part, rope, tau, wood } from './geometry.mjs';
import { appleCrate, bluebells } from './camp-props.mjs';
import { foldedMap } from './trail-kit.mjs';

const spruce = '#346c60', canvas = '#d9bd81', vermilion = '#b96543', iron = '#48545a';

function at(parent, x, y, z, angle = 0) {
  const group = new Group();
  group.position.set(x, y, z); group.rotation.y = angle; parent.add(group);
  return group;
}
function band(group, pos, r, wire, color, rot = [Math.PI / 2, 0, 0], sides = 16) {
  return part(group, new TorusGeometry(r, wire, 4, sides), color, pos, rot);
}
function turned(group, profile, color, sides = 14) {
  const geometry=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),sides);
  // At the axis each quad closes with one triangle. Drop its collapsed half before baking normals.
  const index=geometry.index.array,triangles=[];
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2];
    if(profile[a%profile.length][0]!==0)triangles.push(a,b,c);
  }
  geometry.setIndex(triangles);
  return part(group,geometry,color);
}

// The same enamel pine seal marks the delivery cart and its cargo.
function pineSeal(g) {
  beam(g,[0,0,0],[0,0,.014],.093,brass,.088,10);
  beam(g,[0,0,.014],[0,0,.018],.075,spruce,.075,10);
  faces(g,[[0,.058,.020],[-.034,.005,.020],[.034,.005,.020],
    [-.018,.005,.020],[.018,.005,.020],[-.049,-.035,.020],[.049,-.035,.020]],[0,1,2,3,5,6,3,6,4],'#fff1bd');
  block(g,[0,-.042,.019],[.017,.022,.003],'#fff1bd',0);
}

// Construction rails and nail strips wrap all four sides so empty crates also work in open stacks.
function crate(g, w, h, d, lid = false) {
  block(g, [0,.021,0], [w,.042,d], wood, .005);
  for (const x of [-1,1]) for (const z of [-1,1]) {
    block(g,[x*(w/2-.027),h/2,z*(d/2-.027)],[.038,h,.038],bark,0);
  }
  for (let row=0; row<3; row++) {
    const y=(row+.5)*h/3, color=row===1?'#ba8053':honey;
    for (const z of [-1,1]) block(g,[0,y,z*d/2],[w,h/3-.009,.018],color,0);
    for (const x of [-1,1]) block(g,[x*w/2,y,0],[.018,h/3-.009,d+.017],color,0);
  }
  for (const z of [-1,1]) for (const x of [-1,1]) {
    block(g,[x*(w/2-.033),h/2,z*(d/2+.012)],[.043,h,.015],wood,0);
    for(const y of [h*.15,h*.85]) ball(g,[x*(w/2-.033),y,z*(d/2+.023)],[.007,.007,.004],dark,0);
  }
  if (lid) {
    for (let i=0;i<4;i++) block(g,[(i-1.5)*w/4,h+.01,0],[w/4-.005,.025,d],honey,0);
    for (const side of [-1,1]) {
      block(g,[side*w*.3,h+.031,0],[.043,.017,d+.04],spruce,0);
      for(const end of [-1,1]) {
        block(g,[side*w*.3,h/2+.012,end*(d/2+.014)],[.043,h+.024,.012],spruce,0);
        block(g,[side*w*.3,h-.044,end*(d/2+.021)],[.052,.032,.009],brass,0);
        // Fold the sheet around the corner, leaving the nail heads exposed.
        const x=side*(w/2+.011),z=end*(d/2+.022);
        const ix=side===end?[0,1,2,0,2,3]:[0,2,1,0,3,2];
        for(const y of [h*.15,h*.85]){
          const l=x-side*.064,r=z-end*.08;
          faces(g,[[l,y-.026,z],[x,y-.026,z],[x,y+.026,z],[l,y+.026,z]],ix,brass);
          faces(g,[[x,y-.026,z],[x,y-.026,r],[x,y+.026,r],[x,y+.026,z]],ix,brass);
        }
      }
    }
  }
}

function sack(g, size, color = canvas) {
  const s=at(g,0,0,0); s.scale.set(size,size,size*.86);
  const lo=[.411,.19],hi=[.421,.265];
  for(const bag of [
    turned(s,[[0,0],[.28,0],[.40,.11],lo],color),
    turned(s,[lo,hi],vermilion),
    turned(s,[hi,[.43,.33],[.35,.57],[.17,.71],[.12,.78],[.20,.87],[.14,.91],[0,.87]],color),
  ]){
    bag.userData.surface='canvas';
    const points=bag.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
      const x=points.getX(i), y=points.getY(i), z=points.getZ(i), a=Math.atan2(z,x);
      const pinch=1-.10*Math.cos(5*a+.7)*Math.sin(y*2.7)*y;
      points.setXYZ(i,x*pinch+.043*y*y,y,z*pinch);
    }
    bag.geometry.computeVertexNormals();
  }
  band(s,[.025,.748,0],.154,.023,bark);
  cord(s,[[.15,.75,.04],[.23,.71,.09],[.245,.61,.115]],.019,rope);
}

function barrel(g, size, color) {
  const b=at(g,0,0,0); b.scale.setScalar(size);
  const barrelRings=[[.27,0],[.29,.05],[.32,.20],[.331,.35],[.32,.51],[.282,.67]];
  turned(b,[[0,0],...barrelRings,[0,.67]],color,14);
  for (const [height,radius] of [[.095,.305],[.32,.333],[.575,.311]]) {
    turned(b,[[radius-.006,height-.022],[radius+.006,height-.018],[radius+.006,height+.014],[radius-.006,height+.019]],iron,14);
  }
  for (const x of [-.16,-.054,.059,.171]) {
    const len=Math.sqrt(.258**2-x*x);
    beam(b,[x,.673,-len],[x,.673,len],.003,bark,.003,4);
  }
  band(b,[0,.676,0],.268,.013,honey);
  beam(b,[.117,.675,.063],[.117,.691,.063],.032,bark,.03,8);
  // A narrow seam follows each stave, disappearing under the steel hoops.
  for(let i=0;i<14;i++) {
    const a=tau*i/14,c=Math.cos(a),s=Math.sin(a),vertices=[],ix=[];
    for(const [j,[r,y]] of barrelRings.entries()){
      for(const w of [-.003,.003])vertices.push([(r+.001)*s+w*c,y,(r+.001)*c-w*s]);
      const n=j*2;
      if(j)ix.push(n-2,n-1,n,n,n-1,n+1);
    }
    faces(b,vertices,ix,bark);
  }
}

function cargoCart(g) {
  const axleZ=-.085, r=.227, hubY=r+.018;
  beam(g,[-.338,hubY,axleZ],[.338,hubY,axleZ],.029,iron,.029,8);
  for(const side of [-1,1]){
    const x=side*.31;
    band(g,[x,hubY,axleZ],r,.018,iron,[0,Math.PI/2,0],20);
    band(g,[x,hubY,axleZ],r-.025,.019,honey,[0,Math.PI/2,0],20);
    for(let i=0;i<8;i++) {
      const angle=tau*i/8;
      beam(g,[x,hubY,axleZ],[x,hubY+(r-.025)*Math.cos(angle),axleZ+(r-.025)*Math.sin(angle)],.014,wood,.011,5);
    }
    block(g,[side*.178,.27,axleZ],[.069,.065,.091],iron,0);
    beam(g,[side*.278,hubY,axleZ],[side*.342,hubY,axleZ],.058,spruce,.050,10);
    beam(g,[side*.342,hubY,axleZ],[side*.350,hubY,axleZ],.037,brass,.031,8);
    const shaft=t=>[side*(.175+.060*t),.285+.119*t,-.48+1.09*t];
    beam(g,shaft(0),shaft(.83),.026,wood,.023,6);
    beam(g,shaft(.83),shaft(.86),.034,brass,.034,8);
    beam(g,shaft(.86),shaft(.98),.031,bark,.033,8);
    beam(g,shaft(.98),shaft(1),.034,brass,.026,8);
  }
  block(g,[0,.316,-.145],[.48,.062,.66],wood,.008);
  for(const side of [-1,1]) {
    for(const z of [-.438,.145]) {
      block(g,[side*.225,.427,z],[.032,.195,.032],bark,0);
      block(g,[side*.25,.425,z],[.015,.184,.047],bark,0);
      for(const y of [.379,.471])beam(g,[side*.257,y,z],[side*.264,y,z],.013,brass,.011,6);
    }
    for(const y of [.378,.473]) block(g,[side*.233,y,-.145],[.026,.068,.63],spruce,0);
    block(g,[side*.233,.517,-.145],[.053,.021,.643],honey,0);
    const badge=at(g,side*.244,.431,-.317,side*Math.PI/2);
    badge.scale.setScalar(.79);
    pineSeal(badge);
  }
  block(g,[0,.412,-.45],[.47,.145,.029],spruce,.006);
  beam(g,[0,.01,.261],[0,.34,.18],.026,iron,.024,6);
  block(g,[0,.013,.263],[.12,.026,.065],wood,0);
  sack(at(g,-.075,.347,-.21),.33);
  const parcel=at(g,.083,.347,-.018,-.18);
  block(parcel,[0,.066,0],[.184,.132,.17],vermilion,.013).userData.surface='canvas';
  block(parcel,[0,.068,0],[.022,.139,.173],rope,0);
  block(parcel,[0,.069,0],[.187,.14,.022],rope,0);
}

function provisionStack(g) {
  const base=at(g,-.125,0,-.055,.04);
  crate(base,.52,.285,.365,true);
  pineSeal(at(base,0,.143,.191));
  crate(at(g,-.132,.3245,-.065,-.08),.39,.22,.275,true);
  sack(at(g,.235,0,.072,-.47),.49);
  sack(at(g,.21,0,-.153,.58),.34,'#b99259');
}

function lanternPost(g) {
  block(g,[-.10,.075,0],[.225,.15,.225],'#848476',.024);
  block(g,[-.10,.161,0],[.166,.038,.166],'#b8b19a',.007);
  const flowers=at(g,.132,.001,-.028);
  flowers.scale.setScalar(.85);
  bluebells(flowers);
  block(g,[-.10,.575,0],[.104,1.0,.11],wood,.008);
  for(const y of [.208,.915]){
    block(g,[-.10,y,0],[.12,.055,.126],spruce,.004);
    beam(g,[-.10,y,-.071],[-.10,y,.071],.016,brass,.016,6);
  }
  block(g,[.056,1.01,0],[.439,.077,.104],honey,.008,[0,0,.045]);
  beam(g,[-.088,.76,0],[.160,1.005,0],.027,wood,.025,6);
  turned(at(g,-.10,1.04,0),[[.092,0],[.092,.019],[.065,.035],[.028,.069],[0,.08]],spruce,8);
  beam(g,[-.10,1.045,0],[-.10,1.058,0],.096,brass,.096,8);
  beam(g,[.237,1.018,-.06],[.237,1.018,.06],.016,brass,.016,6);
  // The iron eye passes through the lantern bail.
  band(g,[.237,.955,0],.044,.009,iron,[0,Math.PI/2,0],12);
  lantern(g,.237,.613,0,1.85);
  beam(g,[.237,.618,0],[.237,.645,0],.084,spruce,.077,10);
  beam(g,[.237,.80,0],[.237,.865,0],.092,spruce,.043,10);
  for(const y of [.639,.799])beam(g,[.237,y,0],[.237,y+.012,0],.087,brass,.087,10);
  for(const side of [-1,1]){
    const z=side*.065;
    beam(g,[.19,.646,z],[.284,.803,z],.006,iron,.006,5);
    beam(g,[.284,.646,z],[.19,.803,z],.006,iron,.006,5);
  }
}

function timberStack(g) {
  for (const x of [-.305,.305]) {
    block(g,[x,.043,0],[.105,.086,.54],wood,.006);
    for(const side of [-1,1]) beam(g,[x,.055,side*.225],[x,.273,side*.248],.024,bark,.019,6);
  }
  for (const [i,[y,z,r]] of [[.153,-.147,.071],[.155,0,.082],[.157,.146,.074],[.275,-.071,.068],[.278,.072,.073],[.394,.006,.064]].entries()) {
    const lo=-.495+(i%3)*.019, hi=.475+(i%2)*.025;
    beam(g,[lo,y,z],[hi,y,z],r,i%2?'#78513c':bark,r*.95,9);
    for(const [x,sign] of [[lo,-1],[hi,1]]){
      beam(g,[x,y,z],[x+sign*.004,y,z],r*.87,honey,r*.86,9);
      beam(g,[x+sign*.004,y+r*.06,z],[x+sign*.007,y+r*.06,z],r*.38,wood,r*.38,8);
    }
  }
  for(const x of [-.225,.215]) cord(g,[[x,.106,-.208],[x,.229,-.182],[x,.434,-.017],[x,.435,.037],[x,.245,.177],[x,.092,.200]],.012,rope);
}

function waterBarrels(g) {
  barrel(at(g,-.157,0,-.071),.72,wood);
  barrel(at(g,.193,0,.112),.44,honey);
  const tap=at(g,-.157,.14,.143);
  beam(tap,[0,0,-.017],[0,0,.058],.017,brass,.016,9);
  beam(tap,[0,-.024,.061],[0,.013,.052],.014,brass,.018,8);
  beam(tap,[0,.010,.036],[0,.028,.036],.008,brass,.008,6);
  block(tap,[0,.028,.036],[.073,.014,.013],spruce,.002);
}

function canvasRoll(g, length, radius, color) {
  beam(g,[-length/2,radius,0],[length/2,radius,0],radius,color,radius,14).userData.surface='canvas';
  for(const sign of [-1,1]) {
    const x=sign*(length/2+.002);
    const points=[];
    for(let i=0;i<=16;i++) {
      const a=i*Math.PI/4,r=radius*(.14+.68*i/16);
      points.push([x,radius+r*Math.sin(a),r*Math.cos(a)]);
    }
    // The spiral seam is a raised cord on each rolled end.
    for(let i=1;i<points.length;i++)beam(g,points[i-1],points[i],.0045,'#e0c898',.0045,4);
    const strap=sign*length*.27;
    beam(g,[strap-.015,radius,0],[strap+.015,radius,0],radius+.005,bark,radius+.005,14);
    block(g,[strap,radius*1.84,radius*.55],[.043,.022,.036],brass,.002,[-.5,0,0]);
  }
}
function canvasRolls(g) {
  const low=at(g,0,.003,-.059,.08);
  canvasRoll(at(low,0,0,-.087),.57,.092,spruce);
  canvasRoll(at(low,.013,0,.10),.52,.10,'#8c9b71');
  canvasRoll(at(low,-.01,.152,.003),.53,.09,vermilion);
}

function surveyTrestle(g) {
  for(const x of [-.258,.258]) {
    for(const side of [-1,1]) {
      block(g,[x,.018,side*.201],[.062,.036,.078],iron,.005);
      beam(g,[x,.033,side*.201],[x,.49,-side*.143],.028,wood,.023,6);
    }
    beam(g,[x-.035,.247,0],[x+.033,.247,0],.029,brass,.026,8);
  }
  beam(g,[-.27,.229,0],[.27,.229,0],.022,bark,.022,6);
  block(g,[0,.50,0],[.73,.061,.385],spruce,.011);
  const map=at(g,-.082,.533,-.030,-.08);map.scale.setScalar(.50);foldedMap(map);
  const book=at(g,.206,.533,-.03,.14);
  block(book,[0,.023,0],[.132,.045,.181],canvas,.007);
  for(const y of [.004,.046])block(book,[0,y,0],[.145,.011,.19],vermilion,.004);
  block(book,[.035,.051,0],[.018,.007,.192],bark,0);
  beam(g,[.11,.544,.14],[.235,.543,.11],.006,honey,.006,6);
}

function produceCrates(g) {
  appleCrate(at(g,-.135,-.004,-.132,-.10));
  const c=at(g,.115,0,.143,.11);crate(c,.39,.147,.239);
  for(let i=0;i<6;i++){
    const x=(i%3-1)*.112, z=i<3?-.045:.05, y=.144+(i%2)*.008;
    ball(c,[x,y,z],[.058,.078,.056],i%3===1?'#e4af45':'#d6933e',1);
    beam(c,[x,y+.061,z],[x+.01,y+.09,z+.003],.005,bark,.003,5);
  }
}

function ropeReel(g) {
  for(const x of [-.18,.18]) {
    block(g,[x,.02,0],[.086,.04,.38],wood,.005);
    for(const z of [-.142,.142])beam(g,[x,.033,z],[x,.235,0],.027,honey,.025,6);
    beam(g,[x-.038,.223,0],[x+.039,.223,0],.043,iron,.041,9);
  }
  beam(g,[-.223,.223,0],[.234,.223,0],.019,iron,.019,8);
  for(const x of [-.129,.129]){
    beam(g,[x-.014,.223,0],[x+.014,.223,0],.164,spruce,.164,14);
    for(const a of [.7,2.8,4.9]) {
      const end=[x+Math.sign(x)*.021,.223+.128*Math.sin(a),.128*Math.cos(a)];
      beam(g,[end[0],.223,0],end,.011,wood,.010,5);
    }
  }
  beam(g,[-.12,.223,0],[.12,.223,0],.118,'#bc995d',.118,16);
  for(let i=0;i<7;i++)band(g,[(i-3)*.033,.223,0],.121,.015,rope,[0,Math.PI/2-.055,0],14);
  cord(g,[[.092,.194,.12],[.11,.093,.156],[.134,.027,.191],[.226,.015,.189]],.012,rope);
  beam(g,[.222,.223,0],[.222,.271,.053],.014,brass,.014,6);
  beam(g,[.222,.271,.053],[.277,.271,.053],.017,wood,.018,7);
}

export const stores = [
  {id:'env_cargo_cart',name:'林场双轮货车',use:'停靠在工棚或货栈旁的搬运车',make:cargoCart},
  {id:'env_provision_stack',name:'补给箱与粮袋',use:'仓栈入口、装卸场的物资堆',make:provisionStack},
  {id:'env_lantern_post',name:'悬灯步道桩',use:'路口、坡道与营地入口的定点照明器具',make:lanternPost},
  {id:'env_timber_stack',name:'垫木原木垛',use:'伐木场、河岸或木作工棚的木料',make:timberStack},
  {id:'env_water_barrels',name:'营地饮水桶组',use:'补给点或休息区的储水器具',make:waterBarrels},
  {id:'env_canvas_rolls',name:'捆扎帐布卷',use:'帐篷仓库和远征整备区的物资',make:canvasRolls},
  {id:'env_survey_trestle',name:'野外记录架',use:'勘测路线旁的折腿制图桌',make:surveyTrestle},
  {id:'env_produce_crates',name:'林果周转筐',use:'营地集市和果园的采收物资',make:produceCrates},
  {id:'env_rope_reel',name:'手摇缆绳架',use:'码头、桥头与云海系留点的收绳器',make:ropeReel},
].map(item=>({...item,group:'stores'}));
