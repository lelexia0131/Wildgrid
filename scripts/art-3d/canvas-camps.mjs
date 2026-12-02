import { ball, beam, brass, cord, faces, honey, lantern, rope, tau, wood } from './geometry.mjs';
import { assembly, hewnBlock as block, profile } from './joinery.mjs';

const canvas='#f1b644', cream='#ffda8a', hem='#a75236', inner='#334d50';

// The bell tent is sewn in broad lobed gores gathered at the mast. A cut-away sector
// reveals the groundsheet, door lining and the rolled-back flaps.
function bellTent(g) {
  const sections=12,rings=[[.304,.029],[.332,.092],[.343,.246],[.286,.384],[.177,.496],[.077,.624],[.018,.726]];
  const point=(section,t,r,h)=>{
    const angle=(section+t-.5)*tau/sections;
    const radius=r*(1+.062*Math.sin(t*Math.PI));
    return [Math.sin(angle)*radius,h,Math.cos(angle)*radius];
  };
  for(let i=0;i<sections;i++)for(let row=0;row<rings.length-1;row++){
    if((i===0||i===1)&&row<3)continue;
    const points=[],ix=[];
    for(const [r,h] of rings.slice(row,row+2))for(let col=0;col<=5;col++)points.push(point(i,col/5,r,h));
    for(let col=0;col<5;col++)ix.push(col,col+1,col+6,col+1,col+7,col+6);
    const color=row===0?hem:row===2?cream:i%2?'#ecae41':canvas;
    faces(g,points,ix,color).userData.surface='canvas';
    if(i%2===0&&row===2){
      const tie=point(i,0,.345,.245),peg=point(i,0,.444,.023);
      cord(g,[tie,point(i,0,.393,.117),peg],.006,rope);
      beam(g,peg,[peg[0]*1.016,.057,peg[2]*1.016],.013,wood);
    }
  }
  beam(g,[0,.018,0],[0,.047,0],.311,inner,.31,28);
  beam(g,[0,.034,0],[0,.746,0],.016,wood,.013,8);
  const door=assembly(g,0,0,tau/24);
  profile(door,[[-.155,.047],[.155,.047],[.145,.195],[0,.367],[-.145,.195]],.145,.015,inner);
  for(const s of [-1,1]){
    cord(door,[[s*.165,.053,.308],[s*.155,.19,.312],[s*.095,.29,.302],[0,.392,.274]],.019,cream);
    beam(door,[s*.169,.056,.31],[s*.176,.179,.315],.025,canvas,.017,9);
  }
  block(door,[0,.029,.321],[.22,.038,.132],'#bd895a',.01);
  ball(g,[0,.754,0],[.035,.032,.035],brass);
  lantern(door,.227,.07,.269,.68);
}

// A freestanding safari tent section. The curved fly, wall below the eave and
// end panels follow the same cross sections, including the high points over the poles.
function pavilion(g,length,height,bays,color,trim) {
  const half=.343,wall=.226,columns=8,marquee=bays===3;
  const pos=(x,v,lift=0)=>{
    const u=(x/length+.5)*bays, arch=Math.sqrt(Math.max(0,1-v*v));
    const sag=.082*Math.sin(u*Math.PI)**2;
    const slope=marquee?1-Math.abs(v)*.72-v*v*.28:arch;
    const peak=marquee?.145*Math.max(0,1-Math.abs(Math.abs(x)-length/6)/.37):0;
    return [x,wall+slope*(height-wall-sag+peak)+lift,v*(half+.026*Math.sin(u*Math.PI)**2)];
  };
  block(g,[0,.035,0],[length,.065,2*half],hem,.016);
  for(const s of [-1,1]){
    block(g,[0,.132,s*(half-.01)],[length,.192,.027],cream,.009);
    block(g,[0,.074,s*half],[length+.015,.043,.034],trim,.009);
  }
  for(let b=0;b<bays;b++){
    const from=-length/2+length*b/bays,to=from+length/bays;
    for(let panel=0;panel<columns;panel++){
      const vertices=[],indices=[];
      for(let ix=0;ix<=5;ix++)for(let k=0;k<=3;k++){
        const v=Math.sin(((panel+k/3)/columns-.5)*Math.PI);
        vertices.push(pos(from+(to-from)*ix/5,v));
        if(ix<5&&k<3){const j=ix*4+k;indices.push(j,j+1,j+4,j+1,j+5,j+4);}
      }
      faces(g,vertices,indices,panel===0||panel===columns-1?trim:panel%2?color:canvas).userData.surface='canvas';
    }
    // Piped ventilator window stands proud of the straight sidewall.
    const center=(from+to)/2;
    for(const s of [-1,1]){
      block(g,[center,.148,s*(half+.013)],[Math.min(.29,(to-from)*.53),.10,.018],inner,.015);
      for(const dx of [-.063,.063])block(g,[center+dx,.148,s*(half+.026)],[.013,.094,.014],honey,.003);
      block(g,[center,.206,s*(half+.024)],[Math.min(.32,(to-from)*.57),.040,.050],trim,.012);
    }
  }
  for(let b=0;b<=bays;b++){
    const x=-length/2+length*b/bays;
    const rib=[];
    for(let i=0;i<=12;i++)rib.push(pos(x,Math.sin((i/12-.5)*Math.PI),.005));
    cord(g,rib,.010,'#fff0b3');
    for(const s of [-1,1]){
      beam(g,[x,.035,s*half],[x,wall,s*half],.012,wood);
      cord(g,[[x,wall,s*half],[x,.11,s*.386],[x,.019,s*.435]],.006,rope);
      beam(g,[x,.014,s*.435],[x,.056,s*.441],.011,honey);
    }
  }
  for(const side of [-1,1]){
    const end=assembly(g,side*length/2,0,side*Math.PI/2);
    const outline=[[-half,.04],[half,.04]];
    for(let j=0;j<=12;j++){
      const a=j*Math.PI/12;
      outline.push([half*Math.cos(a),pos(length/2,Math.cos(a))[1]]);
    }
    profile(end,outline,-.016,.014,color);
    profile(end,[[-.147,.041],[.147,.041],[.143,.236],[.105,.305],[0,.355],[-.105,.305],[-.143,.236]],0,.008,inner);
    for(const s of [-1,1]){
      cord(end,[[s*.16,.045,.017],[s*.15,.237,.018],[s*.097,.305,.019],[0,.358,.016]],.016,cream);
      beam(end,[s*.159,.044,.021],[s*.17,.179,.022],.025,trim,.02,8);
    }
  }
  if(marquee)for(const x of [-length/6,length/6]){
    beam(g,[x,height+.134,0],[x,height+.206,0],.017,wood,.011,8);
    ball(g,[x,height+.205,0],[.022,.021,.022],brass);
    const crest=[[x,height+.199,0],[x+.139,height+.173,.018],[x+.094,height+.15,.024],[x+.145,height+.129,.028],[x,height+.138,0]];
    faces(g,crest,[0,1,2,0,2,4,2,3,4],trim).userData.surface='canvas';
  }
}
export function tent(g,shape){
  if(shape==='single'){bellTent(g);return;}
  if(shape==='el'){
    pavilion(assembly(g,-.50,-.04,Math.PI/2),1.70,.664,2,'#e6ac48','#438c86');
    pavilion(assembly(g,.32,.50),1.13,.503,1,'#ebae42','#438c86');
    lantern(g,.836,.067,.773,.73);
    return;
  }
  const long=shape==='long';
  pavilion(g,long?2.77:1.75,long?.736:.617,long?3:2,long?'#e99c42':'#f1ba55',long?'#b85039':'#408884');
  lantern(g,long?1.35:.855,.059,.275,.8);
}
