import { TorusGeometry } from 'three';
import { ball, bark, beam, brass, cord, faces, honey, lantern, part, ring, tau, wood } from './geometry.mjs';
import { assembly, hewnBlock as block, profile } from './joinery.mjs';

const cream='#f7e3bf',teal='#358a8c',blue='#4c8096',steel='#49636c',copper='#c57942';
const masonry=['#c5b99f','#d0c8ae','#b1ae99','#ccc2aa'];
const polar=(angle,radius,y)=>[radius*Math.sin(angle),y,radius*Math.cos(angle)];

// One cut segment of a coping, pier or fire ring, with bevelled shoulders and end faces.
function voussoir(g,point,a,b,inner,outer,base,top,color){
  const levels=[[outer-.014,base],[outer,base+.016],[outer,top-.011],[outer-.009,top],[inner+.007,top],[inner,top-.01],[inner,base]];
  const vertices=[],indices=[];
  for(const [radius,y] of levels)for(const angle of [a,(a+b)/2,b])vertices.push(point(angle,radius,y));
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<2;i++){
    const k=j*3+i;indices.push(k,k+1,k+3,k+1,k+4,k+3);
  }
  for(let j=1;j<levels.length-1;j++)indices.push(0,(j+1)*3,j*3,2,j*3+2,(j+1)*3+2);
  faces(g,vertices,indices,color).userData.surface='stone';
}
export function lookout(g){
  for(let row=0;row<3;row++)for(let i=0;i<8;i++){
    const a=(i+row*.5)*tau/8, r=.26-row*.013;
    voussoir(g,polar,a+.008,a+tau/8-.008,r-.061,r,.006+row*.071,.075+row*.071,masonry[(row+i)%4]);
  }
  beam(g,[0,.024,0],[0,.214,0],.234,'#99978a',.211,12);
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,b=a+tau/8;
    beam(g,polar(a,.204,.195),polar(a,.176,.58),.033,wood,.026,6);
    beam(g,polar(a,.201,.21),polar(b,.181,.50),.023,honey,.019,4);
    beam(g,polar(a,.176,.47),polar(a,.323,.58),.027,wood,.032,4);
    const lower=polar(a,.326,.584),upper=polar(a,.326,.734);
    beam(g,lower,upper,.019,wood,.017,6);
    if(i!==7){
      beam(g,upper,polar(b,.326,.734),.021,honey,.021,6);
      beam(g,polar(a,.326,.663),polar(b,.326,.663),.009,cream,.009,6);
    }
  }
  beam(g,[0,.524,0],[0,.587,0],.309,bark,.351,8);
  beam(g,[0,.581,0],[0,.605,0],.35,honey,.35,8);
  for(const x of [-.09,.09])beam(g,[x,.018,.422],[x,.59,.301],.018,wood);
  for(let j=0;j<7;j++)beam(g,[-.089,.06+j*.079,.407-j*.016],[.089,.06+j*.079,.407-j*.016],.013,honey);
  beam(g,[0,.601,0],[0,.718,0],.211,cream,.222,8);
  beam(g,[0,.718,0],[0,.934,0],.220,'#72adba',.220,8);
  beam(g,[0,.933,0],[0,.966,0],.241,wood,.247,8);
  for(let i=0;i<8;i++){
    const a=i*tau/8,b=(i+1)*tau/8;
    beam(g,polar(a,.223,.70),polar(a,.223,.95),.018,bark,.021,6);
    beam(g,polar(a,.223,.748),polar(b,.223,.748),.013,cream,.013,6);
    const rings=[[.026,1.182],[.116,1.116],[.232,1.024],[.333,.985],[.349,.987],[.349,.959]];
    const vertices=[],ix=[];
    for(const [r,y] of rings)for(const u of [0,.5,1])vertices.push(polar(a+(b-a)*u,r*(1-.065*Math.sin(u*Math.PI)),y));
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<2;k++){const n=j*3+k;ix.push(n,n+3,n+1,n+3,n+4,n+1);}
    faces(g,vertices,ix,i%2?'#39888d':'#469392');
    cord(g,rings.slice(0,5).map(([r,y])=>polar(a,r,y+.007)),.008,'#7ab6ab');
  }
  ball(g,[0,1.184,0],[.035,.039,.035],brass);
  beam(g,[.20,.999,0],[.20,1.312,0],.013,honey,.010);
  lantern(g,-.222,.627,.153,.75);
}
export function picnic(g){
  for(const x of [-.446,.446]){
    for(const s of [-1,1])beam(g,[x,.022,s*.265],[x,.296,-s*.110],.033,wood,.029,5);
    block(g,[x,.134,0],[.083,.060,.616],honey,.011);
  }
  for(let i=0;i<5;i++)block(g,[0,.303,-.158+i*.079],[1.28,.048,.078],i%2?wood:honey,.009);
  for(const z of [-.286,.286])block(g,[0,.190,z],[1.25,.05,.113],honey,.011);
  block(g,[.246,.334,0],[.375,.014,.402],cream,.005);
  for(const x of [.112,.134,.362,.385])block(g,[x,.343,0],[.014,.005,.401],'#be624e',.001);
  const shade=assembly(g,-.226,-.052);
  beam(shade,[0,.028,0],[0,.833,0],.016,wood,.012,8);
  for(let i=0;i<10;i++){
    const a=i*tau/10,b=(i+1)*tau/10,vertices=[],ix=[];
    for(const [r,y] of [[.01,.81],[.17,.772],[.303,.689],[.356,.637],[.357,.606]])for(let k=0;k<=4;k++){
      const u=k/4,fullness=Math.sin(Math.PI*u);
      vertices.push(polar(a+(b-a)*u,r*(1-.034*fullness),y+.013*fullness*(r/.357)*(y>.62?1:-1)));
    }
    for(let row=0;row<4;row++)for(let j=0;j<4;j++){const n=row*5+j;ix.push(n,n+5,n+1,n+5,n+6,n+1);}
    faces(shade,vertices,ix,i%2?'#e87850':'#ffe2a3').userData.surface='canvas';
    beam(shade,[0,.621,0],polar(a,.35,.633),.005,wood,.005);
  }
  ball(shade,[0,.829,0],[.023,.026,.023],brass);
  block(g,[.36,.394,.006],[.192,.108,.145],'#d29b56',.015);
  for(const y of [.368,.414])block(g,[.36,y,.006],[.199,.017,.15],wood,.004);
  cord(g,[[.284,.444,.006],[.300,.502,.006],[.36,.518,.006],[.419,.502,.006],[.437,.444,.006]],.009,wood);
  beam(g,[.1,.342,.037],[.1,.400,.037],.026,teal,.030,14);
  ring(g,[.135,.378,.038],.015,.005,teal,[0,0,0]);
}
export function fire(g){
  beam(g,[0,.008,0],[0,.042,0],.349,'#8e8371',.354,24);
  beam(g,[0,.043,0],[0,.062,0],.271,'#55463c',.263,24);
  for(let i=0;i<10;i++){
    const a=i*tau/10,h=.132+.018*Math.sin(a*3);
    voussoir(g,polar,a+.014,a+tau/10-.014,.244,.347,.036,h,masonry[(i*3)%4]);
  }
  for(let j=0;j<4;j++){
    const a=.26+j*Math.PI/3,dy=j*.019;
    const start=polar(a,.243,.089+dy),end=polar(a+Math.PI,.230,.07+dy);
    beam(g,start,end,.044,bark,.044,10);
    const cap=polar(a,.247,.089+dy);
    beam(g,start,cap,.037,'#dab47f',.037,12);
    beam(g,cap,polar(a,.251,.089+dy),.020,'#a27651',.020,12);
  }
  for(let i=0;i<9;i++)ball(g,polar(i*2.4,.17,.077),[.025,.016,.019],i%2?'#ffd083':'#c15b37',1);
}
export function truck(g){
  const body=[[-.424,.173],[-.421,.386],[-.393,.477],[-.327,.503],[.129,.504],[.221,.473],[.314,.348],[.393,.329],[.429,.267],[.424,.173]];
  profile(g,body,-.212,.424,cream,.022);
  const lower=[[-.429,.159],[-.430,.271],[-.398,.306],[.390,.306],[.434,.267],[.432,.16]];
  profile(g,lower,-.219,.438,teal,.014);
  for(const s of [-1,1]){
    const side=assembly(g,0,.234*s,s<0?Math.PI:0);
    block(side,[0,.281,.006],[.79,.021,.018],'#f1bd69',.005);
    for(const x of [-.268,.261]){
      const cx=x*s;
      beam(side,[cx,.113,-.042],[cx,.113,.024],.101,'#354548',.101,20);
      beam(side,[cx,.113,.024],[cx,.113,.031],.069,cream,.067,20);
      beam(side,[cx,.113,.031],[cx,.113,.036],.048,steel,.034,16);
      const arch=part(side,new TorusGeometry(.111,.016,7,24,Math.PI),cream,[cx,.109,.018]);
      arch.scale.y=.96;
    }
    const driver=s*.181;
    profile(side,[[driver-.092,.338],[driver+.080,.338],[driver+.056,.424],[driver-.037,.455],[driver-.092,.453]],-.008,.014,blue,.008);
    block(side,[driver,.319,.014],[.055,.012,.01],steel,.003);
  }
  // Recessed counter inside the serving hatch and a scalloped fabric canopy.
  block(g,[-.158,.383,.238],[.355,.143,.019],'#384e50',.012);
  block(g,[-.158,.311,.267],[.404,.026,.136],honey,.008);
  for(let i=0;i<6;i++){
    const x=-.349+i*.065;
    profile(g,[[x,.456],[x+.065,.456],[x+.065,.431],[x+.053,.417],[x+.032,.411],[x+.01,.418],[x,.431]],.334,.013,i%2?cream:'#d46047',.003);
    block(g,[x+.033,.463,.280],[.067,.023,.135],i%2?cream:'#d46047',.006,[.07,0,0]);
  }
  for(const x of [-.302,-.245])beam(g,[x,.326,.252],[x,.357,.252],.018,cream,.022,12);
  // Swept windscreen, split grille, bumpers and the coffee cup roof sign.
  profile(g,[[.275,.454],[.348,.358],[.321,.358],[.249,.454]],-.175,.35,blue,.004);
  for(const z of [-.181,0,.181])beam(g,[.278,.456,z],[.351,.354,z],.008,cream,.01,6);
  for(const z of [-.152,.152]){
    beam(g,[.431,.260,z],[.453,.260,z],.037,steel,.036,16);
    beam(g,[.453,.260,z],[.459,.260,z],.030,'#fff1b5',.026,16);
  }
  for(let j=0;j<3;j++)block(g,[.456,.185+j*.021,0],[.012,.012,.183],steel,.003);
  block(g,[.435,.153,0],[.043,.040,.435],'#aab9b5',.010);
  block(g,[-.435,.151,0],[.042,.036,.421],'#aab9b5',.009);
  block(g,[-.175,.528,0],[.265,.033,.192],wood,.011);
  beam(g,[-.177,.544,-.007],[-.177,.640,-.007],.064,'#cf664b',.088,20);
  ring(g,[-.177,.642,-.007],.080,.009,cream);
  beam(g,[-.177,.638,-.007],[-.177,.641,-.007],.072,'#77523e',.072,20);
  ring(g,[-.078,.601,-.009],.036,.011,'#d97855',[0,0,0]);
}
export function pylon(g){
  const legs=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<4;i++){
    const [x,z]=legs[i],[u,v]=legs[(i+1)%4];
    block(g,[x*.203,.055,z*.179],[.122,.104,.127],masonry[i],.016).userData.surface='stone';
    const foot=[x*.203,.104,z*.179],waist=[x*.104,.518,z*.084],head=[x*.085,.866,z*.069];
    beam(g,foot,waist,.029,'#345d75',.019,4);beam(g,waist,head,.021,steel,.016,4);
    beam(g,foot,[u*.104,.518,v*.084],.012,'#80a2a8',.012,4);
    beam(g,[x*.16,.29,z*.135],[u*.16,.29,v*.135],.015,blue,.015,4);
    beam(g,waist,[u*.085,.866,v*.069],.012,'#7196a1',.012,4);
  }
  block(g,[0,.531,0],[.283,.094,.244],'#cc8b4b',.013);
  beam(g,[0,.576,0],[0,.846,0],.062,steel,.060,12);
  for(const y of [.618,.67,.722,.774])beam(g,[0,y,0],[0,y+.018,0],.082,blue,.079,16);
  for(const [level,width] of [[.789,.414],[.996,.339]])for(const sign of [-1,1]){
    const tip=sign*width;
    beam(g,[0,level+.025,0],[tip,level,0],.032,steel,.024,4);
    beam(g,[sign*.067,level-.137,0],[tip,level,0],.020,blue,.014,4);
    beam(g,[tip,level-.016,0],[tip,level+.132,0],.012,copper,.009,8);
    for(let j=0;j<3;j++)beam(g,[tip,level+.031+j*.035,0],[tip,level+.055+j*.035,0],.038,'#80bfb1',.024,16);
    ring(g,[tip,level+.141,0],.018,.007,copper,[0,0,0]);
  }
  beam(g,[0,.829,0],[0,1.139,0],.052,steel,.031,6);
  beam(g,[0,1.13,0],[0,1.227,0],.038,copper,.007,8);
}
const poolPoint=(a,r,y)=>[-.027+Math.cos(a)*r,y,-.019+Math.sin(a)*r*(.76-.095*Math.cos(a)+.041*Math.sin(2*a))];
export function pool(g){
  const count=18;
  for(let i=0;i<count;i++){
    const a=tau*i/count,b=tau*(i+1)/count;
    voussoir(g,poolPoint,a+.007,b-.007,.335,.416,.021,.124,masonry[(i+1)%4]);
    voussoir(g,poolPoint,a+.012,b-.012,.329,.423,.119,.162,['#eed9b3','#e0c99f','#f4e1bb'][i%3]);
    faces(g,[[-.027,.04,-.019],poolPoint(a,.358,.044),poolPoint(b,.358,.044)],[0,2,1],'#67b8b6');
  }
  const source=assembly(g,-.172,-.223);
  for(let row=0;row<3;row++){
    const span=.31-.054*row;
    block(source,[0,.166+row*.066,-.012],[span,.081,.113],masonry[row],.017).userData.surface='stone';
  }
  beam(source,[0,.262,.04],[0,.262,.101],.032,copper,.039,16);
  cord(source,[[0,.260,.101],[0,.252,.127],[0,.216,.146],[0,.135,.148]],.012,'#9ee0d9');
  for(let i=0;i<5;i++)block(g,[.12+i*.05,.058,.310-i*.014],[.047,.093,.172],'#bd925c',.007,[0,.12,0]);
  for(let j=0;j<3;j++)block(g,[.046,.067+.018*j,.147+.030*j],[.156,.036,.069],'#a1d3c8',.009);
  for(const x of [-.047,.142])cord(g,[[x,.072,.146],[x,.229,.204],[x,.258,.236],[x,.233,.263],[x,.142,.266]],.0095,steel);
  for(const y of [.098,.146])beam(g,[-.046,y,.164],[.141,y,.164],.008,'#b8c7c3');
  beam(g,[.276,.083,.254],[.276,.306,.254],.015,wood);
  for(let i=0;i<8;i++){
    const life=part(g,new TorusGeometry(.064,.020,7,6,tau/8),i%2?cream:'#dc6247',[.276,.246,.269]);
    life.rotation.z=i*tau/8;
  }
}
export function poolSurface(g){
  const vertices=[[-.027,.122,-.019]],indices=[];
  for(let i=0;i<54;i++)vertices.push(poolPoint(tau*i/54,.336,.122));
  for(let i=0;i<54;i++)indices.push(0,(i+1)%54+1,i+1);
  faces(g,vertices,indices,'#64cdd2');
}
