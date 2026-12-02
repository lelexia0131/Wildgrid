import { Group } from 'three';
import { ball, bark, beam, block, brass, cord, dark, faces, honey, lantern, ring, rope, tau, wood } from './geometry.mjs';

const coral='#e46043', cream='#ffe4ac', teal='#288b89', navy='#355c70';

// Each sewn gore swells between two meridians. The section table controls the silhouette.
function envelope(g,profile,panels,paint,point,reverse){
  for(let panel=0;panel<panels;panel++){
    const vertices=[],triangles=[];
    for(const [axis,radius] of profile){
      for(let j=0;j<=5;j++){
        const u=j/5,angle=tau*(panel+u)/panels;
        vertices.push(point(axis,radius*(.945+.055*Math.sin(Math.PI*u)),angle));
      }
    }
    for(let row=0;row<profile.length-1;row++)for(let j=0;j<5;j++){
      const a=row*6+j;
      if(reverse)triangles.push(a,a+6,a+1,a+1,a+6,a+7);
      else triangles.push(a,a+1,a+6,a+1,a+7,a+6);
    }
    faces(g,vertices,triangles,paint(panel)).userData.surface='canvas';
  }
}

export function balloon(g){
  const profile=[[.43,.072],[.49,.105],[.57,.173],[.69,.262],[.81,.331],[.92,.363],[1.02,.353],[1.11,.313],[1.19,.243],[1.24,.149],[1.266,.060],[1.27,.004]];
  const point=(y,r,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
  envelope(g,profile,12,i=>[coral,'#f19248',cream,cream][i%4],point,true);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    cord(g,profile.slice(0,-1).map(([y,r])=>point(y,r*.946,a)),.0038,'#e2bb7c');
  }
  ring(g,[0,1.248,0],.112,.009,teal);
  ball(g,[0,1.262,0],[.081,.022,.081],teal,2);
  ring(g,[0,.438,0],.075,.013,teal);
  beam(g,[0,.074,0],[0,.203,0],.112,wood,.135,12);
  for(let i=0;i<5;i++)ring(g,[0,.083+i*.026,0],.115+i*.0046,.009,i%2?honey:'#ba8249');
  ring(g,[0,.211,0],.136,.017,bark);
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,co=Math.cos(a),si=Math.sin(a);
    beam(g,[co*.114,.069,si*.114],[co*.133,.207,si*.133],.008,rope,.009);
    if(i%2===0){
      beam(g,[co*.128,.219,si*.128],[co*.072,.437,si*.072],.008,bark);
      ball(g,[co*.14,.153,si*.14],[.038,.045,.034],'#c6a270',1);
    }
  }
  lantern(g,0,.216,0,.85);
}

// Fabric wraps fully around the curved cross section, with a narrow trailing seam.
function foil(g,from,to,color){
  const vertices=[],indices=[];
  const rim=[[0,0],[.12,.75],[.36,1],[.70,.66],[1,.07],[1,-.07],[.60,-.32],[.21,-.53]];
  for(const [x,y,z,chord,height] of [from,to])for(const [v,h] of rim)
    vertices.push([x,y+h*height,z+v*chord]);
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length,a=i+rim.length,b=j+rim.length;
    indices.push(i,j,a,a,j,b);
    if(i>0 && j!==0)indices.push(0,j,i,rim.length,a,b);
  }
  if(to[0]<from[0])for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
  return faces(g,vertices,indices,color);
}

export function airship(g){
  const profile=[[-.77,.016],[-.70,.12],[-.59,.207],[-.41,.272],[-.17,.304],[.14,.305],[.39,.28],[.60,.227],[.74,.158],[.81,.083],[.837,.009]];
  const point=(x,r,a)=>[x,.666+r*Math.cos(a),r*1.04*Math.sin(a)];
  envelope(g,profile,16,i=>[teal,'#4ca6a1','#7cbcb2',cream,'#e9c88d',coral,'#b95b3b',navy,navy,'#b95b3b',coral,'#e9c88d',cream,'#7cbcb2','#4ca6a1',teal][i],point,false);
  for(const j of [2,3,6,8]){
    const [x,r]=profile[j];
    const hoop=ring(g,[x,.666,0],r*.986,.0085,j===2||j===8?brass:rope,[0,Math.PI/2,0]);
    hoop.scale.x=1.04;
  }
  ball(g,[.83,.666,0],[.025,.047,.047],brass,2);
  for(const tilt of [0,Math.PI/2,Math.PI]){
    const fin=new Group();
    fin.position.set(-.63,.666,0);
    fin.rotation.order='XYZ';fin.rotation.x=tilt;fin.rotation.y=Math.PI/2;
    foil(fin,[.04,.0,-.09,.39,.039],[.23,.0,-.14,.30,.03],teal);
    foil(fin,[.23,.0,-.14,.30,.030],[.29,.0,-.17,.24,.022],cream);
    foil(fin,[.29,.0,-.17,.24,.022],[.395,.0,-.21,.15,.012],coral);
    g.add(fin);
  }
  const hull=ball(g,[-.025,.203,0],[.354,.140,.145],wood,2);hull.userData.surface='wood';
  block(g,[0,.277,0],[.49,.141,.235],cream,.044);
  block(g,[0,.350,0],[.52,.048,.260],teal,.022);
  for(const side of [-1,1]){
    for(const x of [-.156,0,.156]){
      beam(g,[x,.275,side*.111],[x,.275,side*.132],.049,brass,.047,14);
      beam(g,[x,.275,side*.133],[x,.275,side*.139],.035,'#365e71',.034,14);
    }
    for(const x of [-.24,.24])beam(g,[x,.331,side*.096],[x*1.33,.552,side*.258],.010,rope);
    beam(g,[-.244,.216,side*.124],[.225,.216,side*.124],.012,honey);
  }
  beam(g,[-.447,.18,0],[-.304,.18,0],.026,brass,.042,12);
  block(g,[.14,.387,0],[.091,.056,.095],navy,.013);
}

export function propeller(g){
  for(let i=0;i<3;i++){
    const blade=new Group();blade.rotation.x=tau*i/3;
    const vertices=[];
    for(const [r,w,skew,twist] of [[.018,.011,0,.007],[.071,.018,.008,.009],[.126,.029,.017,.006],[.146,.015,.023,.003],[.15,.002,.023,.001]])
      vertices.push([-twist,r,skew-w],[.006,r,skew],[twist,r,skew+w],[-.006,r,skew]);
    const ix=[];
    for(let row=0;row<4;row++)for(let k=0;k<4;k++){
      const a=row*4+k,b=row*4+(k+1)%4;ix.push(a,b,a+4,a+4,b,b+4);
    }
    faces(blade,vertices,ix,honey).userData.surface='wood';
    g.add(blade);
  }
  beam(g,[-.032,0,0],[.022,0,0],.029,brass,.032,12);
}

export function kite(g){
  // An albatross-shaped survey kite spans three cells. The longerons and instrument hang below its sail.
  const sections=[[0,.51,-.37,.68,.093],[.29,.60,-.34,.64,.080],[.60,.58,-.28,.60,.071],
    [.91,.47,-.22,.46,.064],[1.07,.414,-.16,.35,.043],[1.33,.358,.003,.20,.025],[1.42,.352,.158,.048,.009]];
  for(const side of [-1,1]){
    const wing=sections.map(([x,...rest])=>[side*x,...rest]);
    for(let i=1;i<wing.length;i++)
      foil(g,wing[i-1],wing[i],[teal,'#4aa5a2',cream,coral,'#e9814e',navy][i-1]).userData.surface='canvas';
    cord(g,wing.map(([x,y,z])=>[x,y,z]),.011,honey);
    cord(g,wing.map(([x,y,z,w])=>[x,y-.003,z+w]),.006,rope);
    for(const idx of [1,3]){
      const [x,y,z,w]=wing[idx];
      cord(g,[[x,y,z],[x,y+.053,z+w*.35],[x,y,z+w]],.008,cream);
    }
    cord(g,[[side*.70,.53,-.19],[side*.31,.286,.029],[0,.249,.044]],.006,rope);
  }
  beam(g,[0,.532,-.446],[0,.48,.413],.025,honey,.015,10);
  ball(g,[0,.525,-.38],[.067,.066,.089],coral,2);
  beam(g,[0,.241,.04],[0,.476,.11],.013,bark);
  block(g,[0,.22,.04],[.144,.095,.107],navy,.016);
  ring(g,[0,.222,.102],.032,.007,brass,[0,0,0]);
  for(const side of [-1,1])beam(g,[0,.477,.400],[side*.15,.40,.347],.010,rope);
}
