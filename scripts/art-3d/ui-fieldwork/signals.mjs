import { block,beam,cord,ring,group,sphere,cylinder,turned,silhouette,frontDisc,stud,chevron,cross,plank,medalFace,star,oak,end,bark,leather,teal,pine,mint,gold,brass,iron,steel,cream,red,wine,ink,indigo,green,half,tau } from './workshop.mjs';

function tile(g,position,width,cap) {
  block(g,position,[width,.18,width],bark,.057);
  block(g,[position[0],position[1]+.11,position[2]],[width*.98,.10,width*.98],cap,.041);
}
function pinTip(g,x,y,z){
  cylinder(g,[x,y,z],.056,.006,.37,steel,12);
}
function lozenge(g,p,w,h,d,c){
  return silhouette(g,[[0,h/2],[w/2,0],[0,-h/2],[-w/2,0]],d,c,p,.032);
}
function mapPawn(g,x,y,z,h,c){
  const t=group(g,[x,y,z],h);
  turned(t,[0,0,0],[[.20,0],[.24,.05],[.22,.12],[.13,.22],[.09,.38],[.12,.40]],c);
  sphere(t,[0,.49,0],[.15,.16,.15],c);ring(t,[0,.16,0],.168,.022,gold);
}
function shieldPlate(g,p,s,base,face) {
  const t=group(g,p,s);
  const shape=[[-.56,.52],[-.19,.62],[0,.72],[.19,.62],[.56,.52],[.50,-.10],[.31,-.40],[0,-.66],[-.31,-.40],[-.50,-.10]];
  silhouette(t,shape,.155,base,[0,0,-.07],.047);
  const enamel=group(t,[0,0,.114],.84);silhouette(enamel,shape,.067,face,[0,0,0],.034);return t;
}
export const models=[
  ['strike-blades','交锋短剑','攻击属性或战斗行动','金属',g=>{
    for(const sign of [-1,1]){
      const t=group(g,[0,.77,sign*.075],1,[0,0,sign*.65]);
      silhouette(t,[[-.07,-.12],[-.11,.15],[-.075,.73],[0,.93],[.085,.74],[.115,.12],[.065,-.12]],.088,steel,[0,0,-.04],.016);
      silhouette(t,[[0,-.08],[0,.84],[.076,.72],[.106,.13],[.062,-.08]],.025,'#8399a2',[0,0,.062],.004);
      block(t,[0,-.16,0],[.47,.11,.16],brass,.04);cylinder(t,[0,-.38,0],.076,.068,.36,leather,12);
      for(const y of [-.28,-.38,-.48])ring(t,[0,y,0],.071,.014,end);
      sphere(t,[0,-.59,0],[.11,.091,.095],gold);
    }
  }],
  ['guard-crest','铁壁纹章','防御属性或抗性加成','金属',g=>{
    const t=shieldPlate(g,[0,.71,0],1.03,brass,indigo);
    silhouette(t,[[-.23,-.25],[.24,-.25],[.24,.08],[.30,.11],[.30,.32],[.16,.32],[.16,.21],[.07,.21],[.07,.35],[-.06,.35],[-.06,.21],[-.15,.21],[-.15,.32],[-.29,.32],[-.29,.10],[-.23,.08]],.051,cream,[0,0,.218],.017);
    block(t,[0,-.16,.286],[.13,.18,.023],indigo,.042);
    for(const x of [-.42,.42])stud(t,x,.39,.14,.035);
  }],
  ['heart-stone','红玉心石','生命值与治疗目标','宝石',g=>{
    const t=group(g,[0,.65,0],1,[.06,0,-.11]);
    const outline=[[-.63,.08],[-.62,.31],[-.46,.51],[-.26,.54],[-.10,.43],[0,.32],[.16,.48],[.34,.52],[.53,.40],[.63,.20],[.58,-.02],[.42,-.20],[.02,-.58],[-.40,-.26]];
    silhouette(t,outline,.21,wine,[0,0,-.10],.066);
    const top=group(t,[0,0,.17],.94);silhouette(top,outline,.036,red,[0,0,0],.029);
    cord(t,[[-.45,.28,.26],[-.40,.36,.26],[-.30,.41,.26]],.032,cream);
    cord(t,[[-.34,-.04,.261],[-.17,-.04,.261],[-.07,.09,.261],[.03,-.16,.261],[.13,0,.261],[.33,0,.261]],.026,gold);
  }],
  ['swift-wings','疾行飞翼','速度属性或行动优先级','金属',g=>{
    const t=group(g,[0,.64,0],1,[.10,0,-.14]);
    for(const [i,[x,y,len,c]] of [[-.05,.15,.93,cream],[.025,-.045,.77,end],[.07,-.22,.58,gold]].entries()){
      const feather=group(t,[x,y,-.035*i],1,[0,0,.19+i*.08]);
      silhouette(feather,[[0,.10],[len*.64,.22],[len,.37],[len*.82,.09],[len*.57,-.02],[.10,-.12]],.10,c);
      beam(feather,[.07,.0,.144],[len*.70,.16,.144],.017,brass,.008);
    }
    medalFace(t,[-.13,-.03,.05],.28,teal);chevron(t,[-.13,.02,.26],.38,cream);
  }],
  ['rally-sprout','生长祝福','正面状态或持续增益','树叶',g=>{
    const t=group(g,[0,.10,0],1,[0,0,-.07]);
    turned(t,[0,0,0],[[.30,0],[.36,.07],[.35,.18],[.29,.25],[.13,.27]],brass);
    cord(t,[[0,.24,0],[.015,.54,0],[-.05,.81,0],[.06,1.12,0]],.056,pine);
    for(const [x,y,a,c] of [[-.24,.65,.79,green],[.25,.83,-.90,teal]]){
      const leaf=group(t,[x,y,0],1,[0,0,a]);
      silhouette(leaf,[[0,-.31],[.16,-.12],[.16,.085],[.03,.34],[-.14,.20],[-.19,.02],[-.13,-.17]],.095,c);
      beam(leaf,[0,-.24,.128],[.012,.24,.128],.017,mint,.007);
    }
    cross(t,[.12,1.26,.07],.46,gold);
  }],
  ['snapped-chain','断裂链环','负面状态或行动受阻','金属',g=>{
    for(const sign of [-1,1]){const t=group(g,[sign*.29,.70,sign*.02],1,[.08,sign*.22,sign*-.49]);
      cord(t,[[sign*-.10,.23,0],[sign*.04,.44,0],[sign*.22,.39,0],[sign*.26,.18,0],[sign*.24,-.23,0],[sign*.13,-.41,0],[sign*-.08,-.36,0],[sign*-.11,-.17,0]],.095,sign<0?iron:steel);}
    for(const [x,y,a] of [[-.14,1.23,.58],[.12,1.30,-.40],[.30,1.13,-.94]])block(g,[x,y,0],[.050,.22,.077],red,.016,[0,0,a]);
  }],
  ['party-formation','三人行阵','编队位置与队伍配置','木材',g=>{
    cylinder(g,[0,.095,0],.75,.67,.16,oak,6);cylinder(g,[0,.20,0],.69,.73,.065,teal,6);
    for(const [x,z,s,c] of [[0,.31,1.12,gold],[-.35,-.16,.83,mint],[.35,-.16,.83,cream]])mapPawn(g,x,.24,z,s,c);
    stud(g,0,.20,.64,.035);
  }],
  ['focus-bullseye','林场木靶','当前目标或命中属性','木材',g=>{
    for(const x of [-.30,.30])beam(g,[x,.01,.09],[x*.70,.67,0],.076,oak);
    frontDisc(g,[0,.72,0],.59,.19,oak,24);
    for(const [z,r,c] of [[.11,.53,cream],[.14,.407,red],[.17,.277,cream],[.20,.135,red]])frontDisc(g,[0,.72,z],r,.038,c);
    beam(g,[.013,.73,.24],[.62,1.16,.54],.033,end);
    for(const dz of [-.036,.036])silhouette(g,[[0,0],[.19,.13],[.33,.12],[.13,-.015]],.045,teal,[.44,1.04,.48+dz],.014);
  }],
  ['victory-standard','胜利双旌','胜利结算装饰','帆布',g=>{
    for(const sign of [-1,1]){
      const t=group(g,[0,.20,sign*.035],1,[0,0,sign*-.40]);beam(t,[0,-.09,0],[0,1.35,0],.045,oak);
      const pennon=silhouette(t,[[0,0],[.26,.02],[.52,-.04],[.59,-.21],[.43,-.17],[.51,-.35],[.24,-.28],[0,-.30]],.043,sign<0?teal:red,[0,1.27,0]);
      pennon.scale.x=sign;sphere(t,[0,1.39,0],[.074,.082,.074],gold);
    }
    medalFace(g,[0,.45,.11],.255,teal);star(g,[0,.45,.326],.14,cream);
  }],
  ['broken-standard','折旗撤营','失败或中止结算装饰','帆布',g=>{
    beam(g,[-.32,.06,0],[-.29,.79,0],.076,bark,.061);beam(g,[-.24,.70,0],[.46,1.07,0],.061,oak);
    silhouette(g,[[.02,.0],[.62,.31],[.62,-.09],[.52,-.19],[.46,-.09],[.36,-.32],[.21,-.17],[.07,-.28]],.068,indigo,[-.19,.76,0],.026);
    for(const [x,y,angle] of [[-.28,.74,-.20],[-.21,.73,-.85]])block(g,[x,y,.04],[.045,.18,.07],end,.01,[0,0,angle]);
    for(const [x,z,w] of [[-.32,0,.39],[.04,.05,.26],[-.06,-.19,.24]])sphere(g,[x,.09,z],[w,.14,w*.6],iron);
  }],
  ['danger-beacon','分级警戒灯','危险等级与高危区域','金属',g=>{
    block(g,[0,.13,0],[.74,.25,.66],iron,.08);cylinder(g,[0,.33,0],.28,.34,.18,brass,20);
    for(const [i,c] of [gold,'#dc8843',red].entries()){
      cylinder(g,[0,.55+i*.25,0],.27,.27,.19,c,24);ring(g,[0,.65+i*.25,0],.27,.032,iron);}
    cylinder(g,[0,1.23,0],.19,.30,.11,iron);sphere(g,[-.095,.80,.246],[.026,.074,.02],cream);
  }],
  ['ready-plot','就绪地块','可建造位置反馈','草土',g=>{
    tile(g,[0,.14,0],1.34,green);
    for(const sign of [-1,1])for(const z of [-.53,.53]){
      block(g,[sign*.45,.33,z],[.27,.054,.066],cream,.013);block(g,[sign*.55,.33,z*.82],[.067,.054,.25],cream,.014);}
    const t=group(g,[0,.345,0],1,[-half,0,0]);cross(t,[0,0,0],.78,cream);
  }],
  ['blocked-plot','封闭地块','占用、碰撞或禁建位置','石材',g=>{
    tile(g,[0,.14,0],1.33,'#9c9b86');
    for(const x of [-.39,.39]){cylinder(g,[x,.52,0],.075,.103,.53,iron,12);cylinder(g,[x,.75,0],.091,.087,.06,gold,12);}
    cord(g,[[-.40,.69,.005],[-.20,.58,.015],[.07,.56,.018],[.39,.69,0]],.035,brass);
    frontDisc(g,[0,.57,.068],.25,.075,red,8);block(g,[0,.57,.122],[.31,.085,.035],cream,.012);
  }],
  ['build-queue','营造工序架','建造与升级等候队列','木材',g=>{
    plank(g,[0,.13,0],[1.40,.23,.61],oak);block(g,[0,.24,0],[1.45,.09,.65],end,.044);
    for(const [i,c] of [teal,'#8da49a',steel].entries()){
      const x=(i-1)*.43;block(g,[x,.51,0],[.36,.54,.17],c,.05);frontDisc(g,[x,.58,.10],.095,.045,i===0?gold:cream);
      for(const dx of [-.069,.069])block(g,[x+dx,.40,.096],[.054,.04,.026],pine,.007);
    }
    chevron(g,[-.43,.88,.045],.36,gold);
  }],
  ['demolition-hook','拆除吊钩','建筑拆除与回收','金属',g=>{
    block(g,[0,1.28,0],[.68,.32,.36],gold,.065);for(const x of [-.16,.15])block(g,[x,1.28,.194],[.093,.26,.035],ink,.008,[0,0,-.42]);
    for(const x of [-.19,.19])beam(g,[x,1.42,0],[x,1.72,0],.035,steel);
    cord(g,[[0,1.13,0],[0,.98,0],[-.21,.80,0],[-.29,.57,0],[-.17,.37,0],[.09,.33,0],[.29,.48,0],[.31,.66,0]],.105,iron);
    beam(g,[.31,.59,0],[.30,.76,0],.084,steel,.025);ring(g,[0,.99,0],.113,.034,brass,[0,0,0]);
  }],
  ['unread-pin','未读朱砂钉','未读提示与导航红点','搪瓷',g=>{
    const t=group(g,[0,.43,0],1,[-.08,0,-.27]);pinTip(t,0,-.12,0);
    cylinder(t,[0,.10,0],.19,.075,.12,brass);sphere(t,[0,.27,0],[.30,.255,.30],red);
    sphere(t,[-.10,.39,.19],[.063,.026,.032],cream);
  }],
  ['new-leaf-tag','新芽挂牌','新开放内容或新物品','木材',g=>{
    const t=group(g,[0,.67,0],1,[0,0,-.17]);silhouette(t,[[-.40,.31],[-.22,.49],[.34,.49],[.41,.38],[.40,-.47],[-.40,-.47]],.122,oak,[0,0,-.06],.04);
    frontDisc(t,[-.21,.32,.096],.065,.036,brass);cord(t,[[-.21,.33,.13],[-.36,.49,.14],[-.46,.68,.08],[-.29,.73,.01],[-.21,.39,-.03]],.031,cream);
    cord(t,[[-.18,-.29,.11],[-.03,-.10,.112],[.13,.16,.112]],.026,pine);
    for(const [x,y,a,c] of [[-.12,-.10,.84,teal],[.10,.035,-.76,green]]){
      const leaf=sphere(t,[x,y,.13],[.082,.16,.044],c);leaf.rotation.z=a;}
  }],
  ['attention-marker','琥珀叹号','须处理事项与提醒','搪瓷',g=>{
    const t=group(g,[0,.72,0],1,[0,0,-.07]);
    lozenge(t,[0,0,-.03],1.19,1.40,.15,brass);lozenge(t,[0,0,.139],.94,1.12,.045,gold);
    silhouette(t,[[-.09,.31],[.09,.31],[.060,-.053],[-.055,-.053]],.048,pine,[0,0,.225],.013);
    frontDisc(t,[0,-.228,.23],.078,.043,pine);
  }],
  ['row-tally','行营位标尺','行目标与横向已占格数','木材',g=>{
    plank(g,[0,.27,0],[1.62,.39,.29],oak);
    for(let i=0;i<4;i++){const x=(i-1.5)*.35;
      block(g,[x,.27,.16],[.23,.20,.058],i<2?teal:cream,.026);block(g,[x,.51,0],[.048,.111,.19],brass,.014);}
    for(const x of [-.71,.71])stud(g,x,.26,.161,.034);
  }],
  ['column-tally','列营位算盘','列目标与纵向已占格数','木材',g=>{
    for(const x of [-.31,.31]){plank(g,[x,.69,0],[.11,1.31,.16],oak);for(const y of [.04,1.34])sphere(g,[x,y,0],[.082,.075,.096],brass);}
    for(const [i,c] of [teal,teal,end,cream].entries()){
      const y=.20+i*.32;beam(g,[-.31,y,0],[.31,y,0],.032,steel);
      for(const x of [i<2?-.15:.03,i<2?-.03:.16])sphere(g,[x,y,0],[.077,.112,.112],c);}
  }],
  ['sky-ground-link','云地投影','天空设施与地面关系提示','草土',g=>{
    tile(g,[0,.12,0],1.23,green);frontDisc(g,[0,.27,.24],.081,.04,teal);
    for(const y of [.40,.56,.72])sphere(g,[0,y,0],[.045,.048,.045],gold);
    for(const [x,y,z,s] of [[-.28,.96,0,.28],[0,1.09,-.03,.36],[.28,.98,.04,.25]])sphere(g,[x,y,z],[s,s*.72,s*.73],'#d1e5db');
    for(const x of [-.45,.45])for(const z of [-.45,.45])sphere(g,[x,.30,z],[.046,.028,.046],cream);
  }],
  ['cardinal-neighbours','正交相邻','上下左右相邻地块提示','草土',g=>{
    tile(g,[0,.115,0],.49,teal);
    for(const [x,z] of [[-.47,0],[.47,0],[0,-.47],[0,.47]])tile(g,[x,.086,z],.42,green);
    cylinder(g,[0,.345,0],.093,.10,.16,brass,12);
    for(const [x,z] of [[-.47,0],[.47,0],[0,-.47],[0,.47]])sphere(g,[x,.273,z],[.059,.032,.059],cream);
  }],
  ['lookout-radius','瞭望塔警戒圈','八向间距与瞭望塔规则','木材',g=>{
    cylinder(g,[0,.09,0],.76,.70,.16,teal,12);ring(g,[0,.20,0],.62,.024,end);
    for(let i=0;i<8;i++){const a=i*tau/8; sphere(g,[.62*Math.cos(a),.215,.62*Math.sin(a)],[.075,.037,.075],gold);}
    for(const x of [-.17,.17])for(const z of [-.15,.15])beam(g,[x,.20,z],[x*.72,.68,z*.72],.042,oak);
    block(g,[0,.69,0],[.41,.10,.38],end,.026);block(g,[0,.83,0],[.32,.23,.29],cream,.028);
    cylinder(g,[0,1.02,0],.02,.35,.24,red,4,[0,Math.PI/4,0]);
  }],
  ['cloud-ceiling','低云遮挡','天空地块被低云遮挡','金属',g=>{
    for(const [x,y,z,s] of [[-.44,.63,.01,.35],[-.13,.79,-.08,.42],[.18,.77,-.06,.40],[.43,.60,.04,.31]])sphere(g,[x,y,z],[s,s*.76,s*.75],'#a4bfca');
    for(const x of [-.38,0,.38]){beam(g,[x,.48,.13],[x,.29,.13],.023,steel);
      cylinder(g,[x,.22,.13],.073,.015,.10,gold,6);}
  }],
];
