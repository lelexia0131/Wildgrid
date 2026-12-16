import { ball, bark, beam, block, brass, cord, faces, honey, lantern, ring, rope, tau, wood } from './geometry.mjs';
import { assembly, hewnBlock as plank, profile } from './joinery.mjs';
import { tiledRoof } from './ranger-lodge.mjs';

const teal='#477d77', paleTeal='#78a397', pine='#405c53', cream='#fbe6b6';
const slate=['#949e91','#a9ac94','#858f84','#c0b69a'];
const boards=[wood,'#a9734b',honey,'#ae7e51'];

// The painted peaks and pines are raised above the enamel, readable without lettering.
function ridgeSign(g) {
  for(const x of [-.22,.22]){
    beam(g,[x,1.236,.31],[x,1.35,.56],.026,bark,.026,5);
    block(g,[x,1.21,.54],[.047,.26,.052],wood,0);
  }
  const sign=assembly(g,0,.56);sign.position.y=1.279;
  const crest=[[-.37,-.10],[-.37,.086],[-.19,.122],[-.10,.186],[0,.207],[.10,.186],[.19,.122],[.37,.086],[.37,-.10],[0,-.158]];
  profile(sign,crest,0,.056,bark,.013);
  profile(sign,crest,.056,.014,'#eaba68',.003);
  profile(sign,crest.map(([x,y])=>[x*.94,y*.87]),.070,.008,'#246865',0);
  beam(sign,[.086,.064,.078],[.086,.064,.091],.051,'#ffbe53',.051,16);
  profile(sign,[[-.21,-.066],[-.036,.114],[.040,.024],[.097,.052],[.207,-.066]],.079,.016,'#95c4ac',0);
  profile(sign,[[-.121,.026],[-.036,.114],[.031,.034],[-.013,.050],[-.044,.018],[-.073,.046]],.095,.006,cream,0);
  for(const s of [-1,1]){
    const tree=assembly(sign,s*.234,.080);
    profile(tree,[[-.069,-.063],[-.031,-.006],[-.053,-.006],[0,.070],[.053,-.006],[.031,-.006],[.069,-.063]],0,.016,cream,0);
    ball(sign,[s*.317,0,.081],[.012,.012,.009],brass,0);
  }
}

function shopAwning(g) {
  for(const x of [-.73,.73])beam(g,[x,.816,.482],[x,.941,.754],.018,wood,.014,6);
  beam(g,[-.814,.941,.754],[.814,.941,.754],.016,brass,.016,8);
  for(let i=0;i<7;i++){
    const vertices=[],ix=[];
    // Tension at the seams, a soft dip between rails and a scalloped bound hem.
    for(const [z,y,dip] of [[.49,1.063,0],[.62,.989,.012],[.78,.967,.006],[.794,.919,.047],[.795,.908,.047]]){
      for(let j=0;j<=6;j++){
        const bow=Math.sin(j*Math.PI/6);
        vertices.push([(i+j/6-3.5)*.226,y-bow*dip,z+.009*bow]);
      }
    }
    for(let row=0;row<3;row++)for(let j=0;j<6;j++){
      const n=row*7+j;
      ix.push(n,n+7,n+8,n,n+8,n+1);
    }
    faces(g,vertices.slice(0,28),ix,i%2?cream:'#398e88').userData.surface='canvas';
    faces(g,vertices.slice(21),ix.slice(0,36),'#ffcd75').userData.surface='canvas';
  }
}

// Small split-plank bins stay open, with actual produce showing above the rims.
function produceBin(g,x,y,z,tone) {
  plank(g,[x,y+.02,z],[.32,.04,.22],wood,.006);
  for(const side of [-1,1]){
    plank(g,[x+side*.147,y+.081,z],[.026,.13,.22],honey,.004);
    for(const h of [.048,.101])plank(g,[x,y+h,z+side*.109],[.27,.041,.020],honey,.003);
  }
  for(let i=0;i<5;i++){
    const px=x+(i%3-1)*.085+(i>2?.038:0), pz=z+(i>2?.038:-.035),py=y+.143+(i===1?.028:0);
    ball(g,[px,py,pz],[.050,.052,.048],tone,1);
    if(i===0||i===2)continue;
    beam(g,[px,py+.043,pz],[px+.008,py+.069,pz],.005,bark,.004,4);
    faces(g,[[px+.004,py+.054,pz],[px-.024,py+.076,pz-.012],[px-.058,py+.076,pz],[px-.023,py+.062,pz+.018]],
      [0,1,2,0,2,3],'#78ad52');
  }
}

function supplyShed(g) {
  const w=1.57,d=.95,eave=1.04;
  // Footings, facing boards and side gables form a complete shell with an open hatch.
  plank(g,[0,.07,-.01],[w,.14,d],'#a39d83',.028).userData.surface='stone';
  plank(g,[0,.15,0],[w+.025,.07,d+.03],bark,.014);
  for(let j=0;j<6;j++){
    const y=.237+j*.14;
    plank(g,[0,y,-.462],[w,.139,.062],boards[j%4],.008);
    for(const s of [-1,1])plank(g,[s*.75,y,0],[.067,.139,.875],boards[(j+1)%4],.008);
    if(j<2)plank(g,[0,y,.458],[w,.139,.063],teal,.008);
  }
  for(const s of [-1,1]){
    const gable=assembly(g,s*.737,0,s*Math.PI/2);
    profile(gable,[[-.465,.995],[0,1.34],[.465,.995]],-.032,.064,cream,.002);
    beam(gable,[0,1.005,0],[0,1.32,0],.027,bark,.025,4);
    for(const z of [-.439,.439])plank(g,[s*.747,.607,z],[.091,.873,.093],honey,.010);
    beam(g,[s*.733,.81,.441],[s*.54,.997,.441],.039,honey,.032,4);
    beam(g,[s*.744,.247,.48],[s*.744,.443,.609],.034,wood,.034,4);
    for(const y of [.204,.404])block(g,[s*.746,y,.492],[.11,.029,.054],brass,0);
  }
  plank(g,[0,1.005,.445],[w,.076,.10],honey,.007);
  plank(g,[0,.467,.504],[w+.10,.065,.29],honey,.015);
  plank(g,[0,.57,-.29],[1.42,.052,.24],bark,.008);
  for(const [x,h,tone] of [[-.37,.14,teal],[-.16,.18,'#bc754e'],[.08,.13,paleTeal],[.36,.16,'#d3b479']]){
    beam(g,[x,.598,-.30],[x,.598+h,-.30],.063,tone,.077,10);
    beam(g,[x,.634,-.30],[x,.685,-.30],.071,cream,.076,10);
    beam(g,[x,.598+h,-.30],[x,.619+h,-.30],.077,cream,.067,10);
  }
  produceBin(g,-.37,.500,.49,'#ef5440');
  produceBin(g,.03,.500,.49,'#ffbf46');
  lantern(g,.52,.500,.53,1.25);
  // Rear delivery door and side shutter remain legible when the camera turns around.
  plank(g,[.245,.51,-.51],[.46,.72,.043],pine,.012);
  for(let i=0;i<4;i++)plank(g,[.082+i*.109,.51,-.541],[.103,.68,.024],teal,.004);
  for(const y of [.30,.72])plank(g,[.245,y,-.558],[.42,.047,.027],honey,.005);
  beam(g,[.09,.302,-.562],[.40,.722,-.562],.021,wood,.021,4);
  ball(g,[.39,.51,-.574],[.023,.024,.015],brass,1);
  const side=assembly(g,-.79,0,-Math.PI/2);
  plank(side,[0,.651,.015],[.47,.35,.04],honey,.014);
  plank(side,[0,.656,.043],[.37,.26,.026],pine,.004);
  for(let i=0;i<4;i++)plank(side,[0,.565+i*.061,.070],[.351,.035,.046],paleTeal,.004,[.28,0,0]);
  // Firewood sits on bearers alongside the solid wall, with the split ends facing the counter.
  for(const z of [-.24,.22])plank(g,[.89,.025,z],[.26,.05,.055],bark,.006);
  for(const [i,[x,y]] of [[.827,.104],[.935,.104],[.878,.196]].entries()){
    const end=.308-i*.034;
    beam(g,[x,y,-.32-i*.012],[x,y,end],.061,bark,.057,9);
    beam(g,[x,y,end],[x,y,end+.006],.049,honey,.048,9);
  }
  tiledRoof(assembly(g,0,0,-Math.PI/2),.595,.915,eave,eave+.36,4,9);
  shopAwning(g);
  ridgeSign(g);
}

function footbridge(g) {
  const elevation=x=>.235+.105*(1-x*x);
  for(const side of [-1,1]){
    const z=side*.292;
    for(const x of [-.90,.90]){
      plank(g,[x,.062,z],[.23,.124,.193],slate[side+1],.022);
      beam(g,[x,.107,z],[x,.702,z],.043,bark,.037,8);
      beam(g,[x,.678,z],[x,.711,z],.044,honey,.042,8);
    }
    for(let i=0;i<6;i++){
      const a=-.99+i*.33,b=a+.33;
      beam(g,[a,elevation(a)-.067,z],[b,elevation(b)-.067,z],.05,wood,.05,6);
    }
    cord(g,[[-.9,.653,z],[-.45,.545,z],[0,.529,z],[.45,.545,z],[.9,.653,z]],.019,rope);
    for(const x of [-.46,0,.46])beam(g,[x,elevation(x),z],[x,.537+.028*Math.abs(x),z],.020,honey,.015,6);
  }
  for(let i=0;i<13;i++){
    const x=(i-6)*.153;
    plank(g,[x,elevation(x),0],[.151,.074,.704+(i%3)*.012],boards[i%4],.009,[0,0,Math.atan(-.21*x)]);
  }
}

// Hollow masonry ring with a separate water surface and coping stones.
function well(g) {
  const polar=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=(i+(j%2)*.5)*tau/10+.012,b=a+tau/10-.024;
    const low=j*.112,high=low+.108,outer=j===2?.393:.369,inner=.272;
    const v=[];
    for(const [r,y] of [[outer-.012,low],[outer,low+.015],[outer,high-.01],[outer-.01,high],[inner,high],[inner,low]])
      for(const angle of [a,(a+b)*.5,b])v.push(polar(angle,r,y));
    const ix=[];
    for(let level=0;level<5;level++)for(let k=0;k<2;k++){
      const n=level*3+k;ix.push(n,n+1,n+4,n,n+4,n+3);
    }
    for(let k=1;k<5;k++)ix.push(0,3*k,3*(k+1),2,3*(k+1)+2,3*k+2);
    faces(g,v,ix,slate[(i+2*j)%4]).userData.surface='stone';
  }
  beam(g,[0,.042,0],[0,.056,0],.274,'#478b89',.274,24);
  for(const x of [-.394,.394]){
    plank(g,[x,.552,0],[.070,1.104,.084],wood,.009);
    for(const sign of [-1,1])beam(g,[x,.768,0],[x,.971,sign*.22],.023,honey,.021,5);
  }
  beam(g,[-.435,.623,0],[.466,.623,0],.039,bark,.039,12);
  beam(g,[-.094,.623,0],[.095,.623,0],.066,rope,.066,12);
  cord(g,[[0,.627,.056],[.006,.48,.058],[.015,.421,.056]],.009,rope);
  beam(g,[.015,.259,.056],[.015,.352,.056],.052,'#a56b44',.071,12);
  beam(g,[.015,.351,.056],[.015,.353,.056],.061,'#675843',.061,12);
  ring(g,[.015,.344,.056],.067,.007,darkMetal);
  cord(g,[[-.051,.346,.056],[-.037,.395,.056],[.015,.425,.056],[.066,.395,.056],[.082,.346,.056]],.007,darkMetal);
  beam(g,[.448,.623,0],[.451,.525,.063],.015,brass,.015,8);
  beam(g,[.446,.525,.063],[.527,.525,.063],.022,honey,.018,8);
  tiledRoof(assembly(g,0,0,-Math.PI/2),.365,.495,.91,1.132,3,6);
}

const darkMetal='#4c6060';
function workAwning(g) {
  const width=1.53;
  for(const x of [-.67,.67])for(const z of [-.40,.43]){
    const top=z<0?1.12:.93;
    plank(g,[x,.048,z],[.14,.096,.145],slate[2],.018);
    beam(g,[x,.081,z],[x,top,z],.040,wood,.031,7);
    beam(g,[x,top-.21,z],[x-Math.sign(x)*.19,top-.025,z],.021,honey,.017,5);
  }
  for(const [z,h] of [[-.4,1.11],[.43,.924]])beam(g,[-width/2,h,z],[width/2,h,z],.034,honey,.034,8);
  for(let i=0;i<6;i++){
    const x0=-width/2+i*width/6,x1=x0+width/6;
    const v=[],ix=[];
    for(const [z,y] of [[-.52,1.12],[-.31,1.072],[.05,.955],[.45,.94],[.54,.92],[.55,.865]])
      for(const u of [0,.5,1])v.push([x0+(x1-x0)*u,y+(u===.5?-.012:0),z]);
    for(let j=0;j<5;j++)for(let k=0;k<2;k++){const n=j*3+k;ix.push(n,n+3,n+4,n,n+4,n+1);}
    faces(g,v,ix,i===0||i===5?'#b6814e':i%2?'#dfbd7b':'#eed39a').userData.surface='canvas';
  }
  for(const x of [-.51,.51])for(const z of [-.265,.085])plank(g,[x,.219,z],[.069,.438,.075],wood,.008);
  for(const z of [-.26,.075])plank(g,[0,.34,z],[1.09,.063,.055],bark,.007);
  for(let i=0;i<4;i++)plank(g,[0,.463,-.309+i*.143],[1.24,.072,.137],boards[i],.008);
  plank(g,[0,.769,-.397],[1.30,.075,.055],teal,.009);
  for(const x of [-.47,-.30,-.13]){
    beam(g,[x,.76,-.341],[x,.576,-.334],.013,honey,.016,7);
    plank(g,[x,.57,-.333],[x<-.4?.109:.049,.056,.025],darkMetal,.006);
  }
  plank(g,[.39,.536,-.10],[.14,.076,.145],teal,.009);
  plank(g,[.39,.59,-.096],[.237,.055,.125],darkMetal,.009);
  beam(g,[.30,.532,.011],[.46,.532,.011],.011,brass,.011,8);
  for(const x of [-.53,-.36])beam(g,[x,.042,-.30],[x,.042,.20],.041,bark,.039,8);
  plank(g,[.049,.113,-.30],[.20,.226,.196],wood,.009);
  for(const y of [.066,.164])plank(g,[.049,y,-.30],[.209,.025,.206],darkMetal,.004);
}

function waterwheel(g) {
  const cy=.63,r=.52,n=12;
  for(const z of [-.279,.279]){
    for(const x of [-.40,.40]){
      plank(g,[x,.047,z],[.162,.094,.146],slate[2],.02);
      beam(g,[x,.083,z],[0,cy+.011,z],.037,wood,.045,5);
    }
    plank(g,[0,.30,z],[.51,.048,.052],honey,.006);
    plank(g,[0,cy-.012,z],[.16,.128,.114],teal,.014);
  }
  for(let i=0;i<n;i++){
    const a=i*tau/n+.09,b=a+tau/n;
    for(const z of [-.135,.135]){
      const x=Math.sin(a),y=Math.cos(a),u=Math.sin(b),v=Math.cos(b);
      beam(g,[r*.84*x,cy+r*.84*y,z],[r*.84*u,cy+r*.84*v,z],.035,wood,.035,5);
      if(i%2===0)beam(g,[x*.06,cy+y*.06,z],[x*r*.86,cy+y*r*.86,z],.023,honey,.028,5);
    }
    plank(g,[Math.sin(a)*r*.91,cy+Math.cos(a)*r*.91,0],[.143,.092,.352],boards[i%4],.009,[0,0,-a-.30]);
  }
  beam(g,[0,cy,-.345],[0,cy,.354],.072,bark,.072,12);
  for(const s of [-1,1])beam(g,[0,cy,s*.311],[0,cy,s*.360],.092,darkMetal,.063,12);
}

function nursery(g) {
  const w=1.30,d=.75;
  plank(g,[0,.07,0],[w-.05,.14,d-.03],'#69543b',.018);
  for(const s of [-1,1]){
    for(const y of [.052,.15])plank(g,[0,y,s*d/2],[w+.035,.092,.052],s===1?honey:wood,.009);
    plank(g,[s*w/2,.10,0],[.054,.20,d],wood,.008);
    for(const z of [-d/2,d/2])plank(g,[s*w/2,.119,z],[.066,.238,.073],teal,.009);
  }
  // The open shade frame rests on a pair of prop sticks above the rows of seedlings.
  const lid=assembly(g,0,-.368);
  lid.position.y=.205;lid.rotation.x=-.75;
  for(const x of [-.61,-.205,.205,.61])plank(lid,[x,0,.35],[.045,.034,.735],teal,.006);
  for(const z of [0,.35,.70])plank(lid,[0,0,z],[1.26,.033,.044],paleTeal,.005);
  for(const x of [-.50,-.39,-.28])plank(lid,[x,.022,.35],[.075,.018,.70],honey,.004);
  for(const x of [-.576,.576])beam(g,[x,.185,.318],[x,.675,.126],.013,honey,.013,6);
  for(let ix=0;ix<5;ix++)for(let iz=0;iz<2;iz++){
    const x=(ix-2)*.228,z=(iz-.5)*.277,y=.137,h=.13+.035*Math.sin(ix*2+iz);
    beam(g,[x,y,z],[x+.011,y+h,z],.012,'#62854e',.007,5);
    for(let k=0;k<3;k++){
      const a=k*tau/3+ix+iz, ux=Math.cos(a),uz=Math.sin(a);
      const v=[[x,y+h*.44,z],[x+.045*ux-.031*uz,y+h*.81,z+.045*uz+.031*ux],
        [x+.089*ux,y+h*1.17,z+.089*uz],[x+.045*ux+.031*uz,y+h*.81,z+.045*uz-.031*ux],
        [x+.046*ux,y+h*.96,z+.046*uz]];
      faces(g,v,[0,1,4,1,2,4,2,3,4,3,0,4],k%2?'#709752':'#88a650');
    }
  }
}

function landing(g) {
  for(const x of [-.68,.68])for(const z of [-.38,.38]){
    const h=x<0?.44:.34;
    beam(g,[x,0,z],[x,h,z],.064,bark,.059,9);
    beam(g,[x,h-.04,z],[x,h+.006,z],.064,honey,.063,9);
  }
  for(const z of [-.34,.34])plank(g,[0,.151,z],[1.55,.11,.093],wood,.011);
  for(let i=0;i<11;i++)plank(g,[(i-5)*.137,.226,0],[.133,.068,.92],boards[(i+1)%4],.010);
  // Braced jib and a hanging pulley give the platform its own profile from the water.
  const x=-.49,z=-.22;
  plank(g,[x,.698,z],[.089,.88,.09],wood,.012);
  plank(g,[x+.23,1.075,z],[.59,.084,.079],honey,.009,[0,0,.045]);
  beam(g,[x,.783,z],[x+.382,1.08,z],.027,wood,.027,6);
  beam(g,[x+.468,1.015,z-.039],[x+.468,1.015,z+.039],.061,darkMetal,.061,12);
  cord(g,[[x,.529,z+.054],[x,.969,z+.054],[x+.16,1.09,z+.046],[x+.47,1.068,z],[x+.51,1.01,z],[x+.51,.674,z]],.009,rope);
  cord(g,[[x+.51,.674,z],[x+.485,.646,z],[x+.502,.611,z],[x+.54,.622,z],[x+.545,.646,z]],.012,darkMetal);
  beam(g,[x-.09,.538,z+.067],[x+.093,.538,z+.067],.050,rope,.050,12);
  for(let i=0;i<3;i++)ring(g,[.446,.268+i*.015,.176],.110-i*.009,.009,rope);
  cord(g,[[.534,.273,.215],[.610,.277,.25],[.670,.315,.34],[.68,.32,.38]],.009,rope);
}

export const structures = [
  {id:'env_supply_shed',name:'松溪补给屋',group:'structures',use:'林间驿站与营地市集的补给窗口',make:supplyShed},
  {id:'env_footbridge',name:'溪谷木步桥',group:'structures',use:'沿 X 方向跨越溪床或浅沟，桥头安放在两岸',make:footbridge},
  {id:'env_well',name:'石砌汲水井',group:'structures',use:'井台与绞盘组成的取水点',make:well},
  {id:'env_work_awning',name:'帆布修理棚',group:'structures',use:'营具维护区与林道工坊',make:workAwning},
  {id:'env_waterwheel',name:'溪岸水车',group:'structures',use:'将支架安放于浅溪边，轴线朝 Z',make:waterwheel},
  {id:'env_nursery',name:'林圃育苗床',group:'structures',use:'苗圃或温室旁的开框苗床',make:nursery},
  {id:'env_landing',name:'卸货栈台',group:'structures',use:'临水木桩码头与吊装点',make:landing},
];
