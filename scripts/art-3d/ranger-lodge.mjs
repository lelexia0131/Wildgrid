import { ball, beam, brass, faces, honey, lantern, ring, wood } from './geometry.mjs';
import { assembly, hewnBlock as block, profile } from './joinery.mjs';

const timber='#784734', plaster='#f6deab', teal='#317e83', shadow='#354749';
const tiles=['#cc6347','#d26949','#d97551','#cf6647','#db7451'];
const stones=['#a29c88','#c0b69c','#aeb0a0','#c4bca5'];

function window(g,x,y,z,width,height) {
  const glass='#80b8c2';
  block(g,[x,y,z],[width+.042,height+.046,.038],timber,.012);
  block(g,[x,y,z+.022],[width,height,.018],glass,.006).userData.surface='glass';
  block(g,[x,y,z+.034],[.018,height,.012],plaster,.003);
  block(g,[x,y+.012,z+.034],[width,.014,.012],plaster,.003);
  for(const side of [-1,1]){
    const sx=x+side*(width*.52+.042);
    block(g,[sx,y,z+.006],[.073,height+.018,.032],teal,.009,[0,side*.12,0]);
    for(const offset of [-.30,.30])block(g,[sx,y+height*offset,z+.026],[.066,.019,.012],'#64a39a',.003);
  }
  block(g,[x,y-height/2-.027,z+.012],[width+.075,.034,.078],honey,.009);
}
export function tiledRoof(g,halfWidth,halfLength,eave,peak,rows,columns,palette=tiles) {
  profile(g,[[-halfWidth,eave-.035],[-halfWidth,eave],[0,peak],[halfWidth,eave],[halfWidth,eave-.035],[0,peak-.04]],-halfLength,halfLength*2,timber);
  for(const side of [-1,1])for(let row=0;row<rows;row++){
    const high=row/rows,low=Math.min(1.01,(row+1.12)/rows);
    const shift=row%2*.5,step=2*halfLength/columns;
    for(let i=-1;i<columns;i++){
      const left=Math.max(-halfLength,(i+shift)*step-halfLength);
      const right=Math.min(halfLength,(i+1+shift)*step-halfLength)-.002;
      if(right-left<.02)continue;
      const vertices=[];
      // Each overlapping tile has a crown, two shoulders and a thick, scalloped lower edge.
      for(const course of [high,low])for(const u of [0,.22,.5,.78,1]){
        const arc=Math.sin(Math.PI*u),end=course===low;
        const x=course*halfWidth+(end?.014*arc:0);
        const y=peak+(eave-peak)*course+.008+.022*arc+(end?.008:0);
        vertices.push([side*x,y,left+(right-left)*u]);
      }
      for(const [x,y,z] of vertices.slice(5,10))vertices.push([x,y-.022,z]);
      const ix=[];
      for(let k=0;k<4;k++)ix.push(k,k+1,k+6,k,k+6,k+5,k+5,k+6,k+11,k+5,k+11,k+10);
      if(side<0)ix.reverse();
      faces(g,vertices,ix,palette[(i+columns+row*2+Math.abs(i*row)%3)%palette.length]).userData.surface='clay';
    }
  }
  // Convex ceramic ridge caps overlap, exposing a cuff at the end of each segment.
  for(let i=0;i<columns;i++){
    const z=-halfLength+2*halfLength*i/columns;
    beam(g,[0,peak+.011,z],[0,peak+.011,z+2*halfLength/columns+.008],.038,palette[(i+1)%palette.length],.045,10);
  }
}
function bay(g,w,l,eave,peak,wing=false) {
  profile(g,[[-w,.09],[w,.09],[w,eave],[0,peak-.045],[-w,eave]],-l,l*2,plaster);
  block(g,[0,.083,0],[2*w+.016,.164,2*l+.016],'#847e71',.016).userData.surface='stone';
  // Staggered foundation courses return around all four corners.
  for(const [sideLength,offset,angle] of [[2*w,l,0],[2*l,w,Math.PI/2]]){
    for(const side of [-1,1]){
      const wall=assembly(g,Math.sin(angle)*offset*side,Math.cos(angle)*offset*side,angle+(side<0?Math.PI:0));
      const count=Math.ceil(sideLength/.21),span=sideLength/count;
      for(let row=0;row<2;row++)for(let i=-row;i<count;i++){
        const start=Math.max(-sideLength/2,(i+row*.5)*span-sideLength/2);
        const end=Math.min(sideLength/2,(i+1+row*.5)*span-sideLength/2);
        if(end-start<.035)continue;
        block(wall,[(start+end)/2,.044+row*.078,.006],[end-start-.006,.076,.043],stones[(count+i+2*row)%4],.013).userData.surface='stone';
      }
      block(wall,[0,.177,.012],[sideLength+.04,.046,.046],wood,.007);
      block(wall,[0,eave-.023,.014],[sideLength+.057,.063,.063],timber,.008);
    }
  }
  for(const x of [-w,w])for(const z of [-l,l]){
    block(g,[x,(eave+.14)/2,z],[.068,eave-.13,.068],timber,.009);
    block(g,[x,eave-.09,z],[.083,.058,.082],honey,.008);
  }
  for(const side of [-1,1]){
    const end=assembly(g,0,side*l,side<0?Math.PI:0);
    for(const d of [-1,1]){
      beam(end,[0,peak-.047,.015],[d*(w+.018),eave-.026,.015],.026,wood,.036,4);
      beam(end,[d*w*.93,eave-.048,.02],[d*w*.58,eave-.18,.02],.022,timber,.024,4);
    }
    block(end,[0,(eave+peak)/2-.025,.02],[.039,peak-eave-.015,.048],wood,.006);
  }
  tiledRoof(g,w+.067,l+.056,eave-.01,peak,wing?3:4,wing?5:9);
}
export function cabin(g){
  const hall=assembly(g,-.48,-.025), w=.365,l=.791;
  bay(hall,w,l,.565,.975);
  for(const side of [-1,1]){
    const facade=assembly(hall,0,l*side,side<0?Math.PI:0);
    window(facade,0,.365,.018,.248,.205);
    // Cream compass medallion inset in the gable remains visible from across the board.
    beam(facade,[0,.702,.01],[0,.702,.044],.082,teal,.080,18);
    ring(facade,[0,.702,.048],.077,.009,honey,[0,0,0]);
    profile(facade,[[-.046,.688],[0,.753],[.045,.688],[0,.706]],.05,.007,'#ffe4a3',.001);
  }
  for(const [side,positions] of [[-1,[-.42,.32]],[1,[.41]]]){
    const facade=assembly(hall,w*side,0,side*Math.PI/2);
    for(const x of positions)window(facade,x,.366,.015,.206,.19);
  }
  const annex=assembly(g,.354,.48,Math.PI/2);
  bay(annex,.302,.514,.448,.719,true);
  window(annex,0,.307,.526,.177,.13);
  const porch=assembly(g,.39,.784);
  profile(porch,[[-.13,.107],[.13,.107],[.13,.329],[.101,.379],[0,.408],[-.101,.379],[-.13,.329]],0,.033,timber);
  profile(porch,[[-.099,.116],[.099,.116],[.099,.322],[.075,.351],[0,.377],[-.075,.351],[-.099,.322]],.033,.012,teal);
  for(const x of [-.063,0,.063])block(porch,[x,.238,.049],[.008,.20,.010],'#559795',.002);
  block(porch,[0,.295,.055],[.182,.027,.013],'#679e93',.004);
  ball(porch,[.065,.222,.064],[.014,.014,.016],brass);
  for(const [i,width] of [.39,.35,.30].entries())
    block(porch,[0,.021+i*.037,.130-i*.051],[width,.046,.087],stones[i],.012).userData.surface='stone';
  for(const side of [-1,1])block(porch,[side*.175,.248,.109],[.045,.447,.045],honey,.006);
  block(porch,[0,.454,.115],[.405,.049,.047],honey,.007);
  const awning=assembly(porch,0,.056);
  tiledRoof(awning,.209,.122,.473,.58,2,2,['#3e8a87','#49958e','#529a8f']);
  lantern(porch,.239,.274,.041,.83);
  const rear=assembly(annex,.303,0,Math.PI/2);
  window(rear,0,.306,.012,.221,.141);
  // Built from four masonry courses and an open flue. Runtime smoke uses this outlet.
  const stack=assembly(g,-.55,-.44);
  block(stack,[0,.945,0],[.161,.45,.15],'#a88c73',.013).userData.surface='stone';
  for(let j=0;j<4;j++){
    block(stack,[j%2?.023:-.024,.973+j*.055,.072],[.105,.045,.018],stones[(j+1)%4],.007);
    block(stack,[.077,.96+j*.056,j%2?.023:-.025],[.019,.047,.095],stones[j],.006);
  }
  block(stack,[0,1.167,0],[.209,.052,.196],'#bb7452',.013);
  block(stack,[0,1.193,0],[.127,.012,.119],shadow,.004);
  for(const side of [-1,1]){
    block(stack,[side*.087,1.202,0],[.038,.037,.19],'#de9060',.007);
    block(stack,[0,1.202,side*.079],[.143,.037,.035],'#d4845a',.007);
  }
}
