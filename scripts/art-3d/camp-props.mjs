import {ball,bark,beam,block,brass,cord,faces,honey,linen,ring,tau,wood} from './geometry.mjs';

export function trailBench(g){
  for(const x of [-.23,.23]){
    for(const z of [-.11,.11])beam(g,[x,.012,z*1.25],[x,.25,z],.030,wood,.024,6);
    block(g,[x,.206,0],[.073,.058,.32],bark,.006);
    beam(g,[x,.18,-.111],[x,.460,-.155],.026,wood,.021,6);
  }
  for(const z of [-.082,.064])block(g,[0,.245,z],[.66,.045,.135],honey,.008);
  block(g,[0,.384,-.149],[.68,.095,.035],'#44847b',.009,[-.12,0,0]);
  for(const x of [-.23,.23])ball(g,[x,.389,-.126],[.011,.011,.006],brass,0);
  beam(g,[.212,.271,.044],[.212,.365,.044],.031,'#c46b42',.03,9);
  beam(g,[.212,.36,.044],[.212,.386,.044],.030,linen,.027,9);
}
export function campPack(g){
  const rows=[[.012,.114,.078],[.069,.15,.105],[.273,.138,.10],[.337,.089,.071]],v=[],ix=[];
  for(const [y,w,d] of rows)for(const [x,z] of [[-.68,-1],[.68,-1],[1,-.55],[1,.56],[.68,1],[-.68,1],[-1,.52],[-1,-.52]])
    v.push([w*x,y,d*z-.032*y]);
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<8;k++){const a=j*8+k,b=j*8+(k+1)%8;ix.push(a,a+8,b,b,a+8,b+8);}
  faces(g,v,ix,'#377c78').userData.surface='canvas';
  block(g,[0,.157,.099],[.20,.107,.055],'#d9a34f',.012);
  block(g,[0,.216,.121],[.213,.035,.041],'#a2673e',.006);
  beam(g,[-.178,.314,-.006],[.178,.314,-.006],.061,'#c76f46',.062,12);
  for(const x of [-.090,.090]){
    block(g,[x,.172,.111],[.022,.225,.019],bark,.003);
    block(g,[x,.156,.127],[.032,.029,.012],brass,.003);
    ring(g,[x,.314,-.006],.063,.008,bark,[0,Math.PI/2,0]);
  }
  ring(g,[.180,.314,-.006],.039,.006,linen,[0,Math.PI/2,0]);
  cord(g,[[-.042,.328,-.068],[-.029,.382,-.069],[.036,.377,-.069],[.054,.32,-.069]],.009,honey);
}
export function appleCrate(g){
  for(const x of [-.214,.214])for(const z of [-.128,.128])block(g,[x,.117,z],[.039,.226,.039],wood,.004);
  block(g,[0,.035,0],[.47,.043,.30],wood,.005);
  for(const y of [.079,.158]){
    for(const z of [-.15,.15])block(g,[0,y,z],[.48,.060,.021],y>.1?honey:'#b77c46',.003);
    for(const x of [-.229,.229])block(g,[x,y,0],[.021,.061,.28],honey,.003);
  }
  for(let i=0;i<6;i++){
    const x=(i%3-1)*.122,z=(i<3?-.054:.063),y=.184+.012*Math.cos(i);
    ball(g,[x,y,z],[.067,.060,.064],i%3?'#d95139':'#ed8750',1);
    beam(g,[x,y+.048,z],[x+.008,y+.079,z],.005,bark,.003,4);
    faces(g,[[x,y+.068,z],[x-.018,y+.083,z+.017],[x-.054,y+.090,z+.008],[x-.022,y+.071,z-.003]],[0,1,2,0,2,3],'#548346');
  }
}
export function firewood(g){
  for(const [y,z,r] of [[.072,-.098,.082],[.073,.070,.089],[.198,-.013,.080]]){
    beam(g,[-.208,y,z],[.188,y+.006,z+.014],r,bark,r*.94,8);
    for(const x of [-.211,.191]){
      beam(g,[x-.004,y+.004,z+.008],[x+.004,y+.004,z+.008],r*.83,honey,r*.82,8);
      beam(g,[x-.006,y+.001,z+.005],[x+.006,y+.001,z+.005],r*.37,wood,r*.37,7);
    }
  }
  for(const x of [-.095,.095])cord(g,[[x,.035,-.153],[x,.143,-.131],[x,.267,-.020],[x,.236,.072],[x,.080,.158],[x,.026,.134]],.010,'#e7c487');
}
export function fern(g){
  for(let j=0;j<7;j++){
    const a=j*2.4,u=Math.cos(a),v=Math.sin(a),len=.21+.044*(j%3);
    const at=t=>[u*len*t,.027+(.18+.02*(j%3))*Math.sin(t*2.63),v*len*t];
    let prev=at(0);
    for(let k=1;k<=5;k++){
      const t=k/5,p=at(t),w=.055*Math.sin(t*2.68);
      beam(g,prev,p,.005,'#719a52',.003,4);prev=p;
      for(const side of [-1,1])faces(g,[p,[p[0]-v*side*w*.52,p[1]+.013,p[2]+u*side*w*.52],
        [p[0]+u*.037-v*side*w,p[1]+.018,p[2]+v*.037+u*side*w],[p[0]+u*.032,p[1]+.005,p[2]+v*.032]],
        [0,1,2,0,2,3],k%2?'#5c9965':'#83b774');
    }
  }
}
export function bluebells(g){
  for(const [x,z,h] of [[-.055,.036,.212],[.048,-.018,.281],[.105,.081,.18]]){
    cord(g,[[x,0,z],[x-.018,h*.64,z],[x+.016,h,z],[x+.052,h-.025,z]],.006,'#68904e');
    for(let j=0;j<6;j++){
      const a=tau*j/6,b=tau*(j+1)/6;
      const p=(angle,r,y)=>[x+.052+r*Math.cos(angle),h+y,z+r*Math.sin(angle)];
      faces(g,[p(a,.010,-.02),p(b,.010,-.02),p(b,.035,-.060),p((a+b)/2,.038,-.076),p(a,.035,-.060)],
        [0,1,2,0,2,4,2,3,4],j%2?'#748ac0':'#a797cb');
    }
    faces(g,[[x,.026,z],[x-.059,.086,z+.012],[x-.088,.14,z],[x-.025,.084,z-.012]],[0,1,2,0,2,3],'#6da05b');
  }
}
