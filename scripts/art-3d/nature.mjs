import { ball, bark, beam, block, brass, cord, faces, honey, part, ring, rope, sage, tau, wood } from './geometry.mjs';
import { Color, Float32BufferAttribute, Group, IcosahedronGeometry, LatheGeometry, Vector2 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { branchCrown, broadleaf } from './broadleaf.mjs';
import springs from '../../src/assets/3d/spring-profiles.json' with {type:'json'};

function rockGeometry(detail){
  const sphere=new IcosahedronGeometry(1,detail);
  sphere.deleteAttribute('uv');sphere.deleteAttribute('normal');
  return mergeVertices(sphere);
}

// Cedar boughs grow in uneven fans. Individual, overlapping needle pads
// expose the inner timber, particularly when looking up from the ground.
function cedar(g,x,z,scale,phase){
  const tree=new Group();g.add(tree);tree.position.set(x,0,z);tree.scale.setScalar(scale);
  beam(tree,[0,-.014,0],[.018,1.00,-.014],.068,'#835841',.016,9);
  const needles=['#255a4d','#428968','#82b96b'];
  for(let i=0;i<10;i++){
    const t=i/9, a=phase+i*2.40, reach=.23*(1-t)+.018, y=.32+.62*t;
    const u=Math.cos(a),v=Math.sin(a);
    beam(tree,[.01,y-.08,0],[u*reach,y+.027,v*reach],.026*(1-.5*t),wood,.009);
    branchCrown(tree,u*reach,y+.067,v*reach,.193-.075*t,.091+.014*t,.164-.055*t,needles,a);
  }
}
export function grove(g,v){
  cedar(g,-.13,.05,1.02,v*1.1);cedar(g,.17,-.16,v?.68:.78,v+.73);
}
export function forest(g,variant){
  const clusters=[
    [[-.10,-.07,1.00,.45,false],[.22,.19,.54,2.4,true]],
    [[-.17,.07,.92,-.7,true],[.17,-.14,.77,1.8,true]],
    [[.09,-.10,.91,1.7,false],[-.24,.18,.49,-.4,false]],
    [[-.15,-.13,.89,-1.9,true],[.17,.14,.69,.9,false]]
  ];
  clusters[variant].forEach(([x,z,s,a,tall],i)=>broadleaf(g,x,z,s,a,tall,i===0?20:16));
}
export function roundGrove(g){
  broadleaf(g,-.12,.065,.98,.23,false,14);broadleaf(g,.19,-.16,.71,1.9,true,14);
}

export function fruitTree(g,pear=false){
  const trunk=pear?1.08:.85,spread=pear?.23:.33;
  beam(g,[0,0,0],[.05,.32,0],.085,bark,.055,9);
  beam(g,[.05,.30,0],[-.035,trunk,0],.061,wood,.024,8);
  const profile=(pear?[[0,-.077],[.048,-.062],[.069,-.025],[.064,.009],[.035,.052],[.020,.087],[0,.089]]:
    [[0,-.054],[.045,-.054],[.071,-.022],[.074,.016],[.056,.051],[.027,.059],[0,.043]]).map(p=>new Vector2(...p));
  const leaves=pear?['#557746','#8cad51','#c5d875']:['#305d4e','#589751','#9cc667'];
  for(let i=0;i<5;i++){
    const a=i*2.4+.4,r=i===4?0:spread, x=Math.cos(a)*r,z=Math.sin(a)*r;
    const y=trunk-.24+(i%3)*.09+(i===4?.30:0);
    beam(g,[.025,.29+i*.033,0],[x*.67,y-.19,z*.67],.034,wood,.024);
    beam(g,[x*.67,y-.19,z*.67],[x,y,z],.025,wood,.013);
    branchCrown(g,x,y+.08,z,pear?.221:.265,pear?.30:.242,.238,leaves,a);
    if(i===4)continue;
    for(const side of [-.64,.60]){
      const fx=x+.188*Math.cos(a+side),fz=z+.193*Math.sin(a+side),fy=y-.066+.041*side;
      const fruit=part(g,new LatheGeometry(profile,12),pear?(i%2?'#eabb45':'#d5b54c'):(i%2?'#e85a36':'#c84236'),[fx,fy,fz]);
      fruit.rotation.z=side*.23;
      ball(g,[fx+.030,fy+.026,fz+.048],[.013,.016,.005],pear?'#ffe6a0':'#fca372',0);
      const twig=[fx+.015,fy+.117,fz];
      beam(g,[fx,fy+(pear?.081:.047),fz],twig,.006,bark,.004,5);
      beam(g,twig,[x,y+.087,z],.007,bark,.012,6);
      faces(g,[[fx,fy+.10,fz],[fx+.037,fy+.125,fz+.014],[fx+.074,fy+.128,fz],[fx+.031,fy+.115,fz-.014]],[0,1,2,0,2,3],'#547d40');
    }
  }
}

export function birch(g){
  for(const [x,z,s] of [[-.14,0,1],[.16,.11,.77]]){
    const top=x+.12*s;
    beam(g,[x,0,z],[top,1.12*s,z],.050*s,'#e7dec5',.019*s,9);
    for(let j=0;j<7;j++){
      const t=(j+1)/10,a=j*2.4;
      ball(g,[x+t*(top-x)+Math.cos(a)*.034*s,t*1.12*s,z+Math.sin(a)*.034*s],[.024*s,.010*s,.021*s],'#685f4e',0);
    }
    for(let j=0;j<4;j++){
      const a=j*2.4,r=(3-j)*.066*s,bx=top+Math.cos(a)*r,bz=z+Math.sin(a)*r,y=(.70+j*.12)*s;
      beam(g,[x+.07*s,y-.22*s,z],[bx,y,bz],.018*s,'#c2b293',.009*s);
      branchCrown(g,bx,y+.08*s,bz,.172*s,.218*s,.146*s,['#778e4b','#a6bd57','#d5d974'],a);
    }
  }
}

export function willow(g){
  beam(g,[0,0,0],[.09,.54,0],.083,bark,.049,9);
  for(const [x,y,z,w] of [[-.14,.85,-.04,.28],[.18,.92,.03,.27],[.03,1.04,-.06,.25]])
    branchCrown(g,x,y,z,w,.17,w*.88,['#436f59','#75a66e','#a3c58a'],x*11);
  const tones=['#2c6756','#64a478','#a0c987'];
  for(let j=0;j<8;j++){
    const a=j*2.4,u=Math.cos(a),v=Math.sin(a),y=.84+(j%3)*.066;
    beam(g,[.08,.40,0],[u*.22,y,v*.22],.032,wood,.015);
    const end=y-.22-.057*(j%3);
    cord(g,[[u*.20,y,v*.20],[u*.32,y+.015,v*.32],[u*.39,y-.13,v*.39],[u*.41,end,v*.41]],.009,'#739660');
    branchCrown(g,u*.31,y-.023,v*.31,.13,.13,.12,tones,a+.5);
    branchCrown(g,u*.383,y-.165,v*.383,.104,.20,.081,tones,a+.8);
    branchCrown(g,u*.41,end-.044,v*.41,.069,.132,.059,tones,a-.45);
  }
}

export function woodlandMushrooms(g){
  for(const [x,z,s,color] of [[-.13,0,1,'#bd6944'],[.08,.045,.78,'#c8834a'],[.18,-.09,.55,'#b6593f']]){
    const y=.15*s;
    beam(g,[x,0,z],[x+.01*s,y,z],.027*s,'#ecdfbd',.020*s);
    beam(g,[x,y-.007*s,z],[x,y+.014*s,z],.083*s,'#f3d2a1',.095*s,10);
    const cap=[[.095,0],[.088,.030],[.063,.059],[.029,.075],[0,.078]].map(([r,h])=>new Vector2(r*s,h*s));
    part(g,new LatheGeometry(cap,11),color,[x,y+.012*s,z]);
    for(let j=0;j<3;j++)ball(g,[x+.049*s*Math.cos(j*2.4),y+.073*s,z+.048*s*Math.sin(j*2.4)],[.014*s,.007*s,.012*s],'#f4dfaf',0);
  }
}
export function fallenLog(g){
  beam(g,[-.38,.12,-.09],[.35,.14,.07],.13,bark,.102,10);
  beam(g,[.348,.14,.07],[.36,.14,.073],.090,honey,.086,10);
  beam(g,[.358,.14,.073],[.364,.14,.075],.05,wood,.048,9);
  beam(g,[-.07,.17,-.03],[-.17,.31,-.13],.043,bark,.024);
  for(let i=0;i<6;i++){
    const a=i*tau/6+.25,cy=Math.cos(a),sz=Math.sin(a),begin=-.34+i%2*.055,end=.30-i%3*.037;
    const ridge=x=>[x,.128+.119*cy+.025*x,.119*sz+x*.21];
    const a0=ridge(begin),a1=ridge(begin+.14),a2=ridge(end);
    faces(g,[a0,a1,a2,[end-.026,a2[1]+sz*.015,a2[2]-cy*.015],[begin+.10,a1[1]+sz*.018,a1[2]-cy*.018]],[0,1,4,1,2,3,1,3,4],i%2?'#a77646':'#694731');
  }
  for(const [x,z,w] of [[-.23,-.04,.105],[-.095,-.018,.080],[.116,.033,.057]]){
    faces(g,[[x-w,.235,z],[x-.03,.255,z-.041],[x+w,.246,z-.018],[x+w*.57,.246,z+.036],[x-.044,.245,z+.058]],
      [0,1,4,1,2,3,1,3,4],'#84a15a');
  }
}
export function treeStump(g){
  beam(g,[0,0,0],[.018,.24,0],.155,bark,.117,10);
  beam(g,[.018,.239,0],[.018,.25,0],.109,honey,.11,10);
  ring(g,[.018,.252,0],.064,.005,wood);
  ring(g,[.010,.253,-.003],.034,.003,'#a57045');
  for(let j=0;j<4;j++){const a=j*1.62;beam(g,[.009,.12,0],[(.18+.026*(j%2))*Math.cos(a),.012,.21*Math.sin(a)],.055,bark,.018);}
  beam(g,[-.09,.105,.063],[-.14,.255,.091],.009,'#628853',.004,5);
  faces(g,[[-.13,.225,.083],[-.182,.248,.099],[-.205,.267,.089],[-.154,.249,.075]],[0,1,2,0,2,3],'#90b454');
}
export function cairn(g){
  for(const [x,y,w,h,color] of [[0,.064,.18,.079,'#898e82'],[.018,.168,.13,.061,'#b8ac91'],[-.004,.245,.084,.047,'#8d9991'],[.012,.295,.049,.032,'#d2c29d']]){
    const vertices=[],ix=[],n=8;
    for(const [r,dy] of [[.64,-.78],[1,-.18],[.86,.54],[.57,.75]])for(let j=0;j<n;j++){
      const a=j*tau/n+y*8,rad=r*w*(.93+.09*Math.sin(a*3.1));
      vertices.push([x+rad*Math.cos(a),y+h*(dy+.07*Math.sin(2*a)),rad*.77*Math.sin(a)]);
    }
    for(let k=0;k<3;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
    for(let j=1;j<n-1;j++)ix.push(n*3,n*3+j+1,n*3+j);
    faces(g,vertices,ix,color).userData.surface='stone';
  }
}
export function waymark(g){
  beam(g,[0,0,0],[.02,.54,0],.038,bark,.031,7);
  block(g,[.035,.432,0],[.35,.102,.051],wood,.012,[0,0,.06]);
  const v=[[.15,.497,-.026],[.227,.45,-.026],[.15,.391,-.026],[.15,.497,.026],[.227,.45,.026],[.15,.391,.026]];
  faces(g,v,[0,1,2,3,5,4,0,3,1,1,3,4,1,4,2,2,4,5],wood);
  for(const z of [-.029,.029])ball(g,[-.067,.435,z],[.010,.010,.005],'#60544b',0);
  for(const z of [-.028,.028])faces(g,[[.021,.458,z],[.092,.436,z],[.026,.411,z],[.048,.436,z]],[0,1,3,1,2,3],'#f2d596');
}

// The wing meshes pivot at the shoulder. +Z is the direction of flight.
export function swallowBody(g){
  ball(g,[0,0,-.014],[.056,.055,.151],'#344a55',1);
  ball(g,[0,-.025,.018],[.049,.041,.111],'#e3d6b6',1);
  ball(g,[0,.023,.108],[.052,.052,.061],'#293f4d',1);
  ball(g,[0,.004,.145],[.037,.029,.028],'#b77149',1);
  faces(g,[[-.020,.023,.155],[.020,.023,.155],[0,.012,.201],[0,.031,.159]],[0,1,2,1,3,2,3,0,2],'#454035');
  for(const s of [-1,1]){
    ball(g,[s*.042,.038,.135],[.008,.008,.009],'#201f21',0);
    faces(g,[[s*.008,.004,-.104],[s*.041,.008,-.109],[s*.086,.009,-.280],[s*.023,-.002,-.173]],[0,1,3,1,2,3],'#354755');
  }
}
export function stone(g,x,z,rx,rz,h,phase,moss=false) {
  const geo=rockGeometry(rx>.17?3:2), pos=geo.getAttribute('position'),colors=[];
  const stoneColor=new Color('#c3b8a2'), mossColor=new Color('#829452'),tint=new Color();
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
    const stratum=Math.sin(u*5+w*4+v*3+phase), fissure=Math.cos(w*6-v*4+phase);
    const bulge=1+.10*stratum+.052*fissure;
    const high=Math.max(0,(v+.63)/1.63);
    pos.setXYZ(i, Math.sign(u)*Math.pow(Math.abs(u),.78)*rx*bulge+rx*.16*high,
      Math.max(0,high*h*(.96+.09*stratum)),Math.sign(w)*Math.pow(Math.abs(w),.85)*rz*bulge-rz*.12*high);
    const patch=moss?Math.max(0,Math.min(1,(-v*.8+w*.46+stratum*.36-.13)*2.4)):0;
    tint.copy(stoneColor).lerp(mossColor,patch).multiplyScalar(.89+.12*stratum+.08*high);
    colors.push(tint.r,tint.g,tint.b);
  }
  geo.computeVertexNormals();geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  const rock=part(g,geo,'#ffffff',[x,0,z]);rock.userData.surface='stone';
  if(moss)for(let i=0;i<6;i++){
    const a=.5+i*.30+phase*.18,s=.12+.045*(i%3);
    ball(g,[x+rx*.81*Math.cos(a),.12*h+.024*Math.sin(i),z+rz*.83*Math.sin(a)],
      [rx*s,h*.07,rz*s],i%2?'#8e9e55':'#71904d',1);
  }
}
export function meadow(g,variant){
  for(let i=0;i<8;i++){
    const a=i*2.4, r=.046*Math.sqrt(i),x=r*Math.cos(a),z=r*Math.sin(a),y=.08+.055*(i%3);
    const tx=x+.065*Math.cos(a),tz=z+.065*Math.sin(a);
    faces(g,[[x-.014,0,z],[x+.014,0,z],[tx-.024,y*.60,tz],[tx+.024,y*.60,tz],[tx+.045*Math.cos(a),y,tz+.045*Math.sin(a)]],[0,1,2,1,3,2,2,3,4],i%2?'#759339':'#a8af4b');
    if(variant && i%3===0){
      const top=y+.065+.025*Math.sin(a);
      beam(g,[x,0,z],[tx,top,tz],.006,sage,.004);
      for(let j=0;j<7;j++){
        const b=j*tau/7+a, petal=ball(g,[tx+.027*Math.cos(b),top+.006*Math.sin(b),tz+.027*Math.sin(b)],[.028,.011,.014],variant===1?'#fff1cf':'#f4b74f',0);
        petal.rotation.y=-b;
      }
      ball(g,[tx,top+.008,tz],[.017,.014,.017],'#edb039',0);
    }
  }
}
export function reeds(g){
  for(let i=0;i<6;i++){
    const a=i*2.4,x=.09*Math.cos(a),z=.09*Math.sin(a),y=.16+.045*(i%3);
    beam(g,[x,0,z],[x*1.2,y,z*1.2],.009,'#7c8e48',.005);
    if(i%2===0) beam(g,[x*1.2,y-.02,z*1.2],[x*1.21,y+.05,z*1.21],.014,'#977247');
  }
}
export function post(g) {
  stone(g,0,0,.25,.21,.1,.5);
  beam(g,[0,.02,0],[.025,.57,0],.095,wood,.077,10);
  beam(g,[.025,.565,0],[.025,.58,0],.078,honey,.078,10);
  for(let j=0;j<3;j++) ring(g,[.02,.38+j*.029,0],.081,.017,rope);
  ring(g,[0,.48,.095],.058,.014,brass,[0,0,0]);
  cord(g,[[.02,.41,.09],[.18,.19,.13],[.14,.055,.21],[.06,.042,.23]],.014,rope);
}
export function cloud(g,v) {
  const lobes=[[-.27,-.012,.19,.15,.17],[-.11,.036,.235,.221,.334+v*.030],[.035,-.044,.22,.216,.44-v*.058],
    [.196,.042,.196,.18,.262],[.32,-.005,.145,.128,.13]];
  const vertices=[],ix=[],colors=[],rim=[],cols=24,rows=12;
  const shade=new Color('#b7cdd2'),light=new Color('#fff7e1'),tint=new Color();
  // Sample the envelope of overlapping billows. The lobes share a single underside.
  for(let i=0;i<=cols;i++){
    const x=-.459+i*.923/cols;let near=1,far=-1;
    for(const [cx,cz,rx,rz] of lobes){
      const section=1-((x-cx)/rx)**2;if(section<=0)continue;
      const extent=rz*Math.sqrt(section);near=Math.min(near,cz-extent);far=Math.max(far,cz+extent);
    }
    for(let j=0;j<=rows;j++){
      const z=near+(far-near)*j/rows;
      const billow=Math.max(...lobes.map(([cx,cz,rx,rz,h])=>h*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2-((z-cz)/rz)**2))));
      vertices.push([x,.085+billow,z]);tint.copy(shade).lerp(light,Math.min(1,.29+billow*2.4));colors.push(tint.r,tint.g,tint.b);
      if(i<cols&&j<rows){const k=i*(rows+1)+j;ix.push(k,k+1,k+rows+1,k+1,k+rows+2,k+rows+1);}
    }
    rim.push(i*(rows+1));
  }
  for(let j=1;j<=rows;j++)rim.push(cols*(rows+1)+j);
  for(let i=cols-1;i>=0;i--)rim.push(i*(rows+1)+rows);
  for(let j=rows-1;j>0;j--)rim.push(j);
  const underside=vertices.length;vertices.push([0,.045,0]);colors.push(shade.r,shade.g,shade.b);
  for(let j=0;j<rim.length;j++)ix.push(underside,rim[j],rim[(j+1)%rim.length]);
  faces(g,vertices,ix,'#ffffff').geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
}
export function pondIcon(g) {
  const vertices=[],colors=[],ix=[],outline=springs.bean,n=outline.length*2;
  const rings=[[1.12,.006,'#a5956e'],[1.06,.046,'#ddc894'],[.96,.051,'#e8d39c'],
    [.89,.032,'#98dcc2'],[.77,.034,'#67ccbf'],[.40,.034,'#2cabb9'],[.03,.034,'#258da9']];
  for(const [i,[scale,y,hex]] of rings.entries()){
    const tone=new Color(hex);
    for(let j=0;j<n;j++){
      const a=j*tau/n,k=Math.floor(j/2),r=(j%2?(outline[k]+outline[(k+1)%outline.length])/2:outline[k])*scale;
      vertices.push([r*Math.cos(a),y+(i<3?.009*Math.cos(3*a):0),r*Math.sin(a)]);
      colors.push(tone.r,tone.g,tone.b);
      if(i){
        const p=i*n+j,q=i*n+(j+1)%n;
        ix.push(p-n,p,q-n,q-n,p,q);
      }
    }
  }
  const cap=(rings.length-1)*n;
  for(let i=1;i<n-1;i++)ix.push(cap,cap+i+1,cap+i);
  faces(g,vertices,ix,'#ffffff').geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  stone(g,-.30,.18,.105,.072,.102,.8,true);stone(g,-.22,.21,.053,.04,.055,1);
  const clump=new Group();g.add(clump);clump.position.set(.26,.019,-.22);clump.scale.setScalar(.75);reeds(clump);
  for(const [x,z,len] of [[-.13,-.04,.16],[.05,-.12,.105],[.15,.074,.08]]){
    cord(g,[[x,.038,z],[x+len*.43,.038,z+.012],[x+len,.038,z+.004]],.005,'#b7ede0');
  }
}
