import { Box3, Color, Float32BufferAttribute, Group, SphereGeometry, Vector3 } from 'three';
import { ball, beam, cord, faces, part, tau } from './geometry.mjs';
import { branchCrown } from './broadleaf.mjs';

// Vertices follow the centre line of each root, fork or break. Keep the caps
// even on small limbs; these props may be seen from either bank of the stream.
function limb(g, path, bark, cut = bark, sides = 8, phase = 0) {
  const vertices=[], triangles=[], colors=[];
  const shade=new Color(bark), lit=new Color(bark).multiplyScalar(1.17);
  for (const [i,[x,y,z,r]] of path.entries()) {
    const before=path[Math.max(0,i-1)], after=path[Math.min(path.length-1,i+1)];
    const axis=new Vector3(after[0]-before[0],after[1]-before[1],after[2]-before[2]).normalize();
    const u=new Vector3(0,0,1).cross(axis).normalize(), v=u.clone().cross(axis);
    for (let j=0;j<sides;j++) {
      const a=tau*j/sides+phase, radius=r*(1+.07*Math.sin(3*a+phase));
      vertices.push(new Vector3(x,y,z).addScaledVector(u,Math.cos(a)*radius).addScaledVector(v,Math.sin(a)*radius).toArray());
      colors.push(...shade.clone().lerp(lit,.48+.43*Math.sin(a*3+.5)).toArray());
      if(i>0) {
        const p=i*sides+j,q=i*sides+(j+1)%sides;
        triangles.push(p-sides,p,q,q,q-sides,p-sides);
      }
    }
  }
  const side=faces(g,vertices,triangles,'#ffffff');
  side.geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  side.userData.surface='wood';
  for(const [i,color] of [[0,bark],[path.length-1,cut]]) {
    const cap=vertices.slice(i*sides,(i+1)*sides), indices=[];
    for(let j=1;j<sides-1;j++)indices.push(0,i?j+1:j,i?j:j+1);
    faces(g,cap,indices,color);
  }
}

// Faces fold along a thick midrib. The three stations also serve broad
// sword leaves and the upright and falling petals of the iris.
function blade(g,base,bend,tip,width,angle,color,camber) {
  const dx=-Math.sin(angle)*width,dz=Math.cos(angle)*width;
  const [x,y,z]=bend;
  const ridge=[x,y+camber,z];
  const left=[x+dx,y,z+dz],right=[x-dx,y,z-dz];
  const under=[x,y-Math.abs(camber)*.48,z];
  faces(g,[base,left,ridge,right,tip,under],
    [0,1,2,0,2,3,2,1,4,2,4,3,0,5,1,0,3,5,5,4,1,5,3,4],color);
}

function alder(g) {
  limb(g,[[-.23,0,.05,.135],[-.16,.58,.02,.095],[.04,1.11,-.07,.078],[.23,1.56,-.09,.041],[.28,1.81,-.09,.019]],'#73583e');
  limb(g,[[-.11,.65,0,.065],[-.42,1.02,.08,.045],[-.52,1.32,.20,.022]],'#7d6248');
  limb(g,[[.04,1.09,-.07,.054],[.35,1.21,.16,.038],[.52,1.43,.28,.018]],'#85674a');
  limb(g,[[-.07,.92,0,.046],[.12,1.06,-.34,.032],[.19,1.40,-.55,.022]],'#6f5944');
  for(const [x,z] of [[-.62,.23],[-.43,-.28],[.23,.21],[.07,-.25]])
    limb(g,[[-.22,.24,.05,.072],[x*.63,.059,z*.64,.047],[x,.014,z,.008]],'#705440');
  const palette=['#305e4e','#689a65','#b0c776'];
  for(const [x,y,z,w,h,d,a] of [[-.47,1.36,.19,.48,.36,.41,.8],[-.61,1.24,.20,.24,.16,.23,1.25],
    [-.25,1.53,.13,.32,.22,.26,2.7],[.45,1.46,.25,.50,.34,.41,1.9],[.66,1.36,.29,.24,.19,.22,.7],
    [.18,1.43,-.42,.47,.39,.42,3.1],[.22,1.77,-.06,.52,.42,.47,4.4],[.11,1.97,-.06,.29,.19,.25,2.7]]) {
    branchCrown(g,x,y,z,w,h,d,palette,a);
  }
  for(const [x,y,z] of [[-.48,1.14,.28],[.49,1.22,.34],[.38,1.50,-.25]]) {
    const a=[x-.042,y+.08,z-.02],b=[x,y,z];
    beam(g,a,b,.008,'#71634a',.005,5);
    ball(g,[x,y-.033,z],[.021,.050,.023],'#9c794e',0);
    ball(g,[x+.028,y-.018,z-.016],[.016,.037,.017],'#806146',0);
  }
}

function snag(g) {
  limb(g,[[-.12,0,.01,.152],[-.10,.31,.025,.130],[-.02,.77,0,.100],[.055,1.28,.035,.075],[.048,1.47,.038,.061]],'#e6dcc1','#a87843',10);
  limb(g,[[-.072,.52,.008,.077],[-.24,.77,.04,.055],[-.39,1.06,.07,.033],[-.39,1.19,.08,.022]],'#d2c7ac','#967141');
  limb(g,[[.015,.94,.020,.065],[.24,1.10,.14,.038],[.3,1.24,.21,.016]],'#c6bba2','#85633f');
  for(const [x,y,z,r] of [[.018,1.55,.045,.024],[.094,1.51,.028,.025],[.042,1.60,.073,.019]]) {
    limb(g,[[x,1.44,z,r],[x-.004,y,z+.007,.002]],'#b48a58','#dab77e',5);
  }
  for(let i=0;i<16;i++) {
    const t=(i+.5)/17,y=.115+1.23*t,x=-.122+.17*t,r=.141-.074*t,a=i*2.4+.3;
    const mark=ball(g,[x+r*Math.cos(a),y,.025+r*Math.sin(a)],[.043*(1.1-.45*t),.014+(i%3)*.003,.015],'#716556',0);
    mark.rotation.y=Math.PI/2-a;mark.rotation.z=.13*Math.sin(i);
  }
  for(const [i,a] of [0,.9,2.7,4.4].entries()){
    const c=Math.cos(a),s=Math.sin(a);
    limb(g,[[-.11,.16,.01,.078],[-.11+.15*c,.055,.01+.15*s,.052],[-.11+.31*c,.01,.01+.31*s,.011]],'#a38a6c');
    if(i<3){
      const y=.27+i*.12;
      ball(g,[-.08+c*.13,y,.01+s*.13],[.085,.028,.075],'#976247',1);
      ball(g,[-.08+c*.135,y-.011,.012+s*.14],[.077,.016,.067],'#dfbe81',0);
    }
  }
}

function mossLog(g) {
  const shape=[[-.76,.18,.07,.154],[-.41,.19,.024,.188],[.12,.163,-.045,.17],[.70,.18,-.01,.135]];
  limb(g,shape,'#674c39','#be9a67',12,.3);
  // Broken cambium, heartwood and offset pith on the exposed end grain.
  for(const [start,end,r,color] of [[.696,.704,.111,'#775137'],[.703,.708,.089,'#ceaa76'],[.707,.711,.064,'#926d48'],[.710,.715,.043,'#b88e5f']])
    beam(g,[start,.181,-.009],[end,.181,-.009],r,color,r,12);
  limb(g,[[-.22,.24,-.047,.092],[-.30,.34,-.22,.056],[-.39,.48,-.27,.044]],'#765741','#caa474');
  limb(g,[[.32,.245,-.008,.067],[.37,.37,.075,.038],[.45,.404,.115,.018]],'#765741','#bd985f');
  // A continuous sheet of moss follows the dorsal curve of the log. Ragged
  // edges reveal furrows beneath, rather than reading as lines of loose stones.
  const vertices=[],triangles=[],mossColors=[];
  for(let i=0;i<=12;i++)for(let j=0;j<5;j++){
    const t=i/12,x=-.67+t*1.04,y=.183+.009*Math.sin(t*5),z=.058-.104*t;
    const w=.21+.70*Math.sin(Math.PI*t)**.49;
    const a=.40+(j-2)*w*.47+.20*Math.sin(i*.74+j*.83);
    const r=.179+.022*Math.sin(t*Math.PI)+.005*Math.sin(i+j);
    vertices.push([x,y+r*Math.cos(a),z+r*Math.sin(a)]);
    mossColors.push(...new Color(['#859b56','#9ca75e','#819153','#697f4d'][(j+(i%4===0?1:0))%4]).toArray());
    if(i&&j){const k=i*5+j;triangles.push(k-6,k-5,k,k-6,k,k-1);}
  }
  faces(g,vertices,triangles,'#ffffff').geometry.setAttribute('color',new Float32BufferAttribute(mossColors,3));
  for(const [x,z,s] of [[-.55,.108,.077],[-.35,.09,.088],[-.25,.07,.06],[.07,.104,.064],[.17,.071,.057]]){
    ball(g,[x,.344,z],[s,.029,s*.66],'#93a65e',0);
  }
  for(const angle of [1.37,1.73,3.9,4.5]){
    const ridge=shape.map(([x,y,z,r])=>[x,y+Math.cos(angle)*r*.96,z+Math.sin(angle)*r*.96]);
    cord(g,ridge,.009,angle<2?'#8b6746':'#574435');
  }
  for(const [y,z,l] of [[.24,.17,.11],[.29,.005,.068],[.15,-.063,.08]]){
    limb(g,[[-.72,y,z,.036],[-.76-l,y+.019,z+.003,.002]],'#8d6a48','#bd9a64',5);
  }
  for(const [x,y,z] of [[-.43,.21,.163],[-.34,.17,.174],[-.22,.20,.143],[.11,.17,.125]]){
    ball(g,[x,y,z],[.074,.025,.055],'#bb8561',1);
    ball(g,[x,y-.012,z+.003],[.073,.012,.051],'#e2c593',0);
  }
}

// Shelves follow a bevelled, slightly irregular outline with a tilted top
// and a narrow sediment seam. Separate cap faces keep their creases clean.
function slab(g,x,y,z,rx,h,rz,phase,tones) {
  const n=9;
  const ring=(s,level)=>Array.from({length:n},(_,j)=>{
    const a=j*tau/n+phase, k=1+.105*Math.sin(3*a+.8)+.06*Math.cos(4*a-.3);
    const shear=(level-.48)*.17,chip=.07*Math.sin(3*a+level*2.7);
    return [x+rx*(s*(k+chip)*Math.cos(a)+shear),y+h*level*(1+.14*Math.sin(a-.5)+.045*Math.cos(3*a)),z+s*(k-chip)*rz*Math.sin(a)];
  });
  const bands=[[.88,0],[1,.14],[.98,.58],[.967,.64],[.958,.79],[.82,1]];
  const rings=bands.map(([s,l])=>ring(s,l));
  const sides=[tones[0],tones[1],tones[2],tones[1],tones[3]];
  for(let k=0;k<sides.length;k++) {
    const vertices=[...rings[k],...rings[k+1]],ix=[];
    for(let j=0;j<n;j++){const q=(j+1)%n;ix.push(j,j+n,q+n,q+n,q,j);}
    faces(g,vertices,ix,sides[k]).userData.surface='stone';
  }
  for(const [points,color,upper] of [[rings[0],tones[0],false],[rings.at(-1),tones[3],true]]){
    const fan=[];for(let j=1;j<n-1;j++)fan.push(0,upper?j+1:j,upper?j:j+1);
    faces(g,points,fan,color).userData.surface='stone';
  }
}
const shale=['#626c66','#89918a','#b0ac91','#a4aa98'];
const wetShale=['#516966','#758c86','#94a399','#94a59a'];
function ledge(g) {
  slab(g,-.16,0,-.02,.76,.29,.47,.52,shale);
  slab(g,-.25,.23,-.02,.60,.18,.41,.61,['#7e8679','#989e8b','#b7b398','#b5b59a']);
  slab(g,.49,0,.14,.36,.184,.33,.04,wetShale);
  for(const [x,y,z,s] of [[-.51,.397,-.13,.13],[-.44,.396,-.21,.157],[-.32,.406,-.20,.10],[.38,.183,.30,.085]]){
    ball(g,[x,y,z],[s,s*.23,s*.72],'#87975d',1);
  }
  slab(g,.19,.003,.40,.16,.115,.091,1.16,shale);
  slab(g,-.61,.003,.34,.22,.132,.13,.48,wetShale);
}
function steppingStones(g) {
  for(const [x,z,rx,h,rz,phase] of [[-.65,.17,.27,.13,.22,.51],[-.19,-.01,.21,.17,.27,.96],[.28,.103,.27,.15,.22,.11],[.68,-.12,.19,.10,.16,.72]])
    slab(g,x,0,z,rx,h,rz,phase,wetShale);
  slab(g,.48,.003,-.30,.11,.074,.071,1.3,shale);
}

function fern(g) {
  for(let i=0;i<8;i++) {
    const a=i*2.40+.4,reach=.34+.10*Math.sin(i*1.7),height=.23+.054*Math.cos(i*2);
    const c=Math.cos(a),s=Math.sin(a);
    const point=t=>[reach*t*c,.016+height*Math.sin(t*2.36),reach*t*s];
    const tone=['#557a4d','#7c9d54','#4b835e','#88a85c'][i%4];
    const p0=point(0),p1=point(.4),p2=point(.73),p3=point(1.03);
    beam(g,p0,p1,.008,'#819050',.006,5);beam(g,p1,p2,.006,'#9ca364',.004,5);beam(g,p2,p3,.004,'#a2b264',.002,5);
    for(let j=0;j<6;j++)for(const side of [-1,1]){
      const t=.18+j*.144,base=point(t),len=.175*(1-.68*t**1.2);
      const aa=a+side*(1.16-.31*t),u=Math.cos(aa),v=Math.sin(aa);
      blade(g,base,[base[0]+.52*len*u,base[1]+.012,base[2]+.52*len*v],
        [base[0]+len*u,base[1]+.005+.030*(1-t),base[2]+len*v],len*.21,aa,tone,.007);
    }
  }
  for(const [x,z,h] of [[-.034,.019,.205],[.017,-.019,.257]]){
    cord(g,[[x,0,z],[x-.014,.10,z],[x+.009,h-.048,z],[x+.040,h-.011,z],[x+.070,h-.023,z],[x+.070,h-.056,z],[x+.042,h-.062,z],[x+.040,h-.042,z]],.009,'#9ba660');
  }
}

function reeds(g) {
  for(let i=0;i<8;i++){
    const a=.7+i*2.399,c=Math.cos(a),s=Math.sin(a),r=.07+.075*(i%3);
    const x=c*r,z=s*r,h=.50+.17*Math.cos(i*2.21),tip=[x+.073*c,h,z+.073*s];
    const foot=[x,.008,z];
    beam(g,foot,tip,.011,'#7c904b',.008,6);
    if(i%3!==1){
      const top=[tip[0]+.018*c,h+.144,tip[2]+.018*s];
      beam(g,tip,top,.030,'#885b38',.025,9);
      ball(g,top,[.025,.021,.025],'#967248',0);
      beam(g,top,[top[0]+.005*c,h+.202,top[2]+.005*s],.006,'#a4814d',.003,5);
    }
    for(const off of [-.62,1.45]){
      const aa=a+off,u=Math.cos(aa),v=Math.sin(aa),l=.14+.07*Math.sin(i+aa);
      blade(g,foot,[x+l*.33*u,h*.61,z+l*.33*v],[x+l*u,h*.77,z+l*v],
        .016+.006*(i%2),aa,i%2?'#9ca758':'#688650',.009);
    }
  }
}

function iris(g) {
  function petal(x,y,z,angle,stations,color) {
    const verts=[],ix=[],c=Math.cos(angle),s=Math.sin(angle);
    for(const [i,[r,h,w]] of stations.entries()){
      for(const k of [-1,0,1])verts.push([x+c*r-k*s*w,y+h+(k===0?.004:-.002),z+s*r+k*c*w]);
      if(i){const b=i*3;ix.push(b-3,b,b+1,b-3,b+1,b-2,b-2,b+1,b+2,b-2,b+2,b-1);}
    }
    faces(g,verts,ix,color);
  }
  for(let i=0;i<11;i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),h=.31+.11*Math.cos(i*1.8),l=.11+.10*(1+Math.cos(i));
    blade(g,[.045*c,0,.045*s],[.076*c,h*.61,.076*s],[l*c,h,l*s],.018+.007*(i%3),a,i%2?'#497d69':'#82a46f',.011);
  }
  for(const [x,y,z,a] of [[-.13,.49,.04,.4],[.135,.405,-.05,.92],[.015,.53,-.12,.08]]){
    beam(g,[x*.45,0,z*.52],[x,y,z],.009,'#71875c',.005,6);
    for(let j=0;j<3;j++){
      const t=a+j*tau/3,c=Math.cos(t),s=Math.sin(t);
      petal(x,y,z,t,[[0,0,.006],[.027,.022,.014],[.055,.016,.038],[.089,-.006,.043],[.103,-.029,.025],[.110,-.034,.005]],'#8b7bb9');
      blade(g,[x,y+.005,z],[x+.029*c,y+.027,z+.029*s],[x+.070*c,y+.006,z+.070*s],.010,t,'#f5be58',.004);
      petal(x,y,z,t+.69,[[0,0,.004],[.022,.033,.014],[.032,.055,.025],[.029,.073,.022],[.021,.084,.006]],'#b7a3d4');
    }
  }
}

function groundLeaf(g,a,root,reach,h,width,tone) {
  const c=Math.cos(a),s=Math.sin(a),r=root+(reach-root)*.53;
  const point=(d,y,w)=>[d*c-w*s,y,d*s+w*c];
  faces(g,[point(root,0,0),point(r,h*.86,width),point(r,h*.86+.012,0),point(r,h*.86,-width),point(reach,h,0)],
    [0,1,2,0,2,3,2,1,4,2,4,3],tone);
}

// Tiny raised centres and spots can share smooth vertices around two rings.
function dot(g,pos,r,h,tone){
  const mesh=part(g,new SphereGeometry(1,6,3),tone,pos);
  mesh.scale.set(r,h,r);
  return mesh;
}

function daisies(g) {
  for(let i=0;i<21;i++){
    const a=i*2.4,grass=i%3===0;
    const reach=grass?.14:.21+.075*Math.cos(i*1.7),h=(grass?.22:.11)+.055*Math.sin(i*1.4);
    groundLeaf(g,a,.038,reach,h,grass?.011:.035,['#a9ba57','#588343','#75a04e','#426d4b'][i%4]);
  }
  // Tilt the flowers outwards to keep the gold centres visible as the camera turns.
  for(const [x,h,z,size,pitch,roll] of [[-.04,.329,-.046,1,.58,.29],[.13,.257,.051,.93,.83,-.51],
    [-.182,.205,.047,.84,.58,.42],[-.025,.173,.157,.72,.94,.12],[.12,.213,-.16,.76,-.53,-.48]]){
    const root=[x*.34,0,z*.34];
    beam(g,root,[x,h,z],.008,'#618342',.005,5);
    const head=new Group();g.add(head);
    head.position.set(x,h,z);head.scale.setScalar(size);head.rotation.set(pitch,0,roll);
    for(let i=0;i<9;i++){
      const a=i*tau/9+h,c=Math.cos(a),s=Math.sin(a),tip=.092+.006*Math.sin(i*4);
      const petal=(r,y,w)=>[r*c-w*s,y,r*s+w*c];
      faces(head,[petal(.014,0,0),petal(.057,.013,.020),petal(tip-.011,.007,.017),petal(tip,.003,0),
        petal(tip-.011,.007,-.017),petal(.057,.013,-.020),petal(.061,.008,0)],
        [0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6],i%3?'#fff9df':'#fff1c7');
    }
    dot(head,[0,.005,0],.043,.016,'#e79126');
    dot(head,[0,.015,0],.035,.019,'#ffcb37');
  }
}

function toadstools(g) {
  for(const [x,z,r] of [[-.049,-.05,.179],[.14,.053,.132],[-.176,.079,.109],[.012,.128,.106]]){
    ball(g,[x,.029,z],[r,.051,r*.88],x>0?'#95ab50':'#6c9149',0);
  }
  for(let i=0;i<13;i++)groundLeaf(g,i*2.4,.083,.28,.136+.051*Math.cos(i*2),.023,i%2?'#518150':'#a5b75e');
  for(const [x,z,size,lean,tone] of [[-.052,-.066,1,.11,'#ce3e25'],[.14,.065,.75,-.21,'#ed6526'],[-.173,.104,.59,.25,'#d85222']]){
    const stem=new Group();g.add(stem);
    stem.position.set(x,.019,z);stem.scale.setScalar(size);stem.rotation.z=lean;
    beam(stem,[0,0,0],[0,.19,0],.046,'#ffe6b5',.026,7);
    // Pleated skirt, ivory gills and a rolled lip around the cap.
    const ring=(r,y,fold=0)=>Array.from({length:10},(_,j)=>{
      const a=j*tau/10;
      return [r*Math.cos(a),y+(j%2?fold:-fold),r*Math.sin(a)];
    });
    const strip=[];
    for(let j=0;j<10;j++){
      const k=(j+1)%10;
      strip.push(j,j+10,k+10,j,k+10,k);
    }
    faces(stem,[...ring(.059,.112,.009),...ring(.029,.146)],strip,'#fff0cd');
    const rim=ring(.12,.184,.004);
    faces(stem,[...ring(.021,.171),...rim],strip,'#f0cb91');
    const vertices=[...rim,...ring(.125,.199),...ring(.102,.245),...ring(.061,.282),[0,.299,0]];
    const triangles=[...strip,...strip.map(n=>n+10),...strip.map(n=>n+20)];
    for(let j=0;j<10;j++)triangles.push(j+30,40,(j+1)%10+30);
    const colors=vertices.flatMap((_,j)=>new Color(j<10?'#ffae55':j<30?tone:'#f7652f').toArray());
    faces(stem,vertices,triangles,'#ffffff').geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    for(const j of [0,2,4,6,8]){
      const a=j*tau/10,outer=j%4===0,r=outer?.017:.024;
      const spot=dot(stem,vertices[(outer?20:30)+j],r*1.12,.009,'#fff1cf');
      spot.rotation.set(0,-a,outer?-.92:-.54,'YXZ');
    }
    dot(stem,[0,.298,0],.022,.009,'#fff2d3');
  }
}

function rootBank(g) {
  slab(g,-.08,0,-.04,.63,.25,.37,.2,['#675344','#8e7752','#aa916a','#7a8555']);
  slab(g,.25,.01,.19,.36,.13,.25,-.17,['#625245','#927b59','#aa8e66','#9a8c68']);
  limb(g,[[-.19,.21,-.14,.16],[-.21,.39,-.12,.126],[-.20,.46,-.11,.103]],'#79573f','#b89060',9);
  for(const [i,a] of [-.19,.48,1.07,1.78,2.42,3.24,4.24,5.11].entries()) {
    const c=Math.cos(a),s=Math.sin(a),reach=.47+.16*Math.cos(i*2.1);
    const x=-.18,z=-.13;
    limb(g,[[x,.31,z,.081],[x+c*.17,.27,z+s*.17,.061],
      [x+c*.32,.23,z+s*.32,.041],[x+c*reach,.072,z+s*reach,.027],
      [x+c*(reach+.10)-s*.028,.014,z+s*(reach+.10)+c*.028,.010]],i%2?'#78563d':'#8c6747');
  }
  for(const [i,a] of [.7,2.7,3.9].entries()){
    const x=-.2+.27*Math.cos(a),z=-.13+.19*Math.sin(a);
    for(const b of [a,a+2.3,a+4.1]){
      const c=Math.cos(b),s=Math.sin(b);
      blade(g,[x,.23,z],[x+.042*c,.30+.02*i,z+.042*s],[x+.078*c,.32,z+.078*s],.028,b,'#98a46a',.011);
    }
  }
}

export const habitat=[
  ['env_alder','临水赤杨','溪畔侧景，向水面探出的树冠',alder],
  ['env_birch_snag','剥皮白桦枯木','林间空隙的立木、菌架与破裂木芯',snag],
  ['env_moss_log','苔藓倒木','林下横木、断枝与层孔菌',mossLog],
  ['env_creek_ledge','层理溪岩','水边露出的岩棚，适合岸线转折',ledge],
  ['env_stepping_stones','浅溪汀步','交错踏石与低矮碎石，横跨浅流',steppingStones],
  ['env_fern','林下蕨丛','阴湿坡脚的羽状复叶',fern],
  ['env_reeds','香蒲水丛','浅水岸缘、结穗湿地植物',reeds],
  ['env_iris','溪岸鸢尾','野径或湿地边缘的紫花与剑形叶',iris],
  ['env_root_bank','裸露根岸','低坡剥蚀后裸露的木根、土层与幼苗',rootBank],
  ['env_daisies','金心雏菊','草坡和路边的白花与芒草',daisies],
  ['env_toadstools','斑点红菇','林下苔藓间错落的朱红色菌伞',toadstools],
].map(([id,name,use,author])=>({id,name,use,group:'habitat',make(g){
  const plant=new Group();author(plant);
  const box=new Box3().setFromObject(plant,true);
  plant.position.y=-box.min.y;g.add(plant);
}}));
