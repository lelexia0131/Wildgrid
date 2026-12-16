import {block,beam,cord,ring,group,sphere,cylinder,turned,silhouette,frontDisc,stud,treeMark,chevron,plank,medalFace,ribbon,star,oak,end,bark,leather,teal,pine,mint,gold,brass,iron,steel,cream,red,wine,ink,sky,indigo,lilac,violet,green,half,tau} from './workshop.mjs';

function paperRoll(g,x,y,z,w,r=.105){
  cylinder(g,[x,y,z],r,r,w,cream,24,[0,0,half]);
  for(const side of [-1,1])ring(g,[x+side*(w/2+.004),y,z],r*.55,.013,end,[0,half,0]);
}
function bow(g,x,y,z,s=1){
  const t=group(g,[x,y,z],s);
  for(const sign of [-1,1]){
    cord(t,[[0,0,0],[sign*.21,.20,0],[sign*.38,.14,-.02],[sign*.36,.01,0],[sign*.08,-.02,0]],.055,red);
    ribbon(t,sign*.12,-.015,.01,.105,.22,wine).rotation.z=sign*.52;
  }
  sphere(t,[0,0,.025],[.10,.093,.087],red);
}
function cache(g,body=oak,lidColor=leather,metal=brass){
  block(g,[0,.38,0],[1.43,.68,.89],body,.08);
  const pts=[[-.46,0],[.46,0],[.46,.15],[.40,.33],[.25,.48],[0,.53],[-.25,.48],[-.41,.32],[-.46,.14]];
  const lid=silhouette(g,pts,1.39,lidColor,[-.69,.73,0],.045);lid.rotation.y=half;
  block(g,[0,.71,.46],[1.45,.12,.09],body===oak?bark:metal,.023);
  for(const y of [.23,.45])block(g,[0,y,.451],[1.29,.021,.019],body===oak?leather:lidColor,.005);
  for(const x of [-.48,.48]){
    block(g,[x,.41,.47],[.14,.63,.075],metal,.025);
    cord(g,[[x,.75,-.46],[x,1.04,-.39],[x,1.24,-.15],[x,1.25,.15],[x,1.07,.39],[x,.75,.46]],.066,metal);
    for(const y of [.20,.57])stud(g,x,y,.52,.032);
  }
  block(g,[0,.73,.53],[.29,.27,.10],gold,.045);frontDisc(g,[0,.75,.59],.052,.02,bark);
}
export const models=[
  ['cedar-cache','雪松补给箱','常规任务宝箱','木材',g=>cache(g)],
  ['silver-cache','白银补给箱','稀有补给奖励','金属',g=>{
    cache(g,indigo,iron,steel);for(const x of [-.67,.67])for(const y of [.18,.57])stud(g,x,y,.46,.044);
    treeMark(g,[0,.39,.48],.33,steel);
  },'cedar-cache'],
  ['gilded-cache','黄金补给箱','高阶补给奖励','黄铜',g=>{
    cache(g,leather,red,gold);chevron(g,[0,.41,.49],.48,gold);
    for(const x of [-.67,.67])block(g,[x,.20,.43],[.13,.22,.13],brass,.022);
  },'cedar-cache'],
  ['crystal-cache','水晶补给箱','史诗品质补给奖励','宝石',g=>{
    cache(g,violet,indigo,steel);for(const [x,h] of [[-.14,.19],[0,.29],[.14,.14]]){
      cylinder(g,[x,1.21+h/2,0],.077,.12,h,sky,5);cylinder(g,[x,1.21+h+.04,0],.002,.077,.08,mint,5);}
    star(g,[0,.42,.48],.12,sky,4);
  },'cedar-cache'],
  ['celestial-vault','星图珍藏箱','星图活动特殊箱型','黄铜',g=>{
    cache(g,indigo,teal,gold);star(g,[0,.42,.48],.17,gold,4);const gem=sphere(g,[0,1.34,0],[.19,.19,.14],sky);gem.rotation.z=.5;
    for(const x of [-.73,.73])block(g,[x,.24,0],[.12,.32,.77],gold,.032);
  },'cedar-cache'],
  ['summit-cup','峰顶奖杯','赛季成就或竞赛冠军','黄铜',g=>{
    block(g,[0,.12,0],[.85,.24,.68],pine,.075);turned(g,[0,0,0],[[.35,.21],[.36,.28],[.13,.33],[.10,.52],[.22,.61],[.42,.80],[.50,1.09],[.52,1.18],[.45,1.18],[.41,1.05],[.27,.82],[.06,.69]],gold);
    for(const sign of [-1,1])cord(g,[[sign*.43,1.09,0],[sign*.70,1.10,0],[sign*.75,.96,0],[sign*.65,.80,0],[sign*.37,.70,0]],.061,brass);
    star(g,[0,.89,.43],.14,cream);block(g,[0,.13,.355],[.46,.10,.029],gold,.016);
  }],
  ['ranger-commission','护林委托书','主线任务与委托入口','纸张',g=>{
    const t=group(g,[0,.85,0],1,[-.16,0,-.08]);block(t,[0,0,0],[1.12,1.31,.07],cream,.035);
    paperRoll(t,0,.64,0,1.24);paperRoll(t,0,-.63,0,1.18,.09);
    treeMark(t,[-.25,.29,.061],.49,teal);
    for(const [x,y,w] of [[.20,.32,.35],[.20,.20,.26],[-.04,-.01,.79],[-.16,-.17,.55]])block(t,[x,y,.048],[w,.035,.025],oak,.006);
    ribbon(t,.30,-.32,.058,.18,.37,red);frontDisc(t,[.29,-.32,.11],.17,.065,red);star(t,[.29,-.32,.157],.10,gold,4);
  }],
  ['trail-postcard','支线风景明信片','支线见闻与旅行任务','纸张',g=>{
    const t=group(g,[0,.71,0],1,[-.12,0,-.13]);
    block(t,[0,0,0],[1.68,1.03,.10],cream,.06);block(t,[-.14,0,.068],[1.16,.78,.035],sky,.019);
    silhouette(t,[[-.55,-.33],[-.24,.19],[-.07,.02],[.2,.31],[.56,-.33]],.03,teal,[-.14,0,.10]);
    frontDisc(t,[-.49,.18,.11],.087,.025,gold);
    block(t,[.57,.27,.073],[.23,.25,.03],leather,.015);star(t,[.57,.27,.096],.068,cream,4);
  }],
  ['daily-tearoff','营地日签','每日签到与日常任务','纸张',g=>{
    const t=group(g,[0,.72,0],1,[-.08,0,-.045]);
    block(t,[0,0,0],[1.22,1.30,.18],oak,.075);block(t,[0,-.09,.11],[1.10,1.00,.12],cream,.042);block(t,[0,.39,.13],[1.22,.30,.14],red,.045);
    for(const x of [-.34,.34])ring(t,[x,.59,.07],.12,.039,brass,[0,half,0]);
    frontDisc(t,[0,-.08,.19],.20,.035,gold);
    for(let i=0;i<8;i++){const a=i*tau/8;beam(t,[.25*Math.sin(a),-.08+.25*Math.cos(a),.21],[.34*Math.sin(a),-.08+.34*Math.cos(a),.21],.025,brass);}
  }],
  ['week-tally','每周巡林记分牌','七日任务追踪','木材',g=>{
    block(g,[0,.54,0],[1.49,1.04,.19],teal,.09);plank(g,[0,1.00,.01],[1.57,.15,.23],end);
    for(let i=0;i<7;i++){const col=i%4,row=Math.floor(i/4);frontDisc(g,[-.50+col*.33,.69-row*.35,.115],.111,.054,i<4?gold:mint);}
    cord(g,[[-.55,1.06,0],[0,1.37,0],[.55,1.06,0]],.031,leather);
  }],
  ['sand-timer','限时沙漏','限时任务剩余时间','玻璃',g=>{
    for(const y of [.10,1.36]){cylinder(g,[0,y,0],.54,.54,.15,oak,12);ring(g,[0,y+.062,0],.47,.025,gold);}
    for(let i=0;i<3;i++){const a=i*tau/3;beam(g,[.42*Math.cos(a),.15,.42*Math.sin(a)],[.42*Math.cos(a),1.33,.42*Math.sin(a)],.045,brass);}
    turned(g,[0,0,0],[[.33,.18],[.34,.35],[.24,.53],[.064,.71],[.066,.80],[.27,1.03],[.32,1.22],[.30,1.29]],sky).userData.finish='glass';
    turned(g,[0,0,0],[[.29,.20],[.305,.29],[.18,.37],[.030,.48]],gold);
    turned(g,[0,0,0],[[.027,.78],[.101,.88],[.213,1.02],[.23,1.06],[0,1.06]],end);
    beam(g,[0,.44,0],[0,.78,0],.009,gold);ring(g,[0,.75,0],.082,.017,cream);
  }],
  ['festival-lamp','秋夜节花灯','季节活动入口','纸张',g=>{
    turned(g,[0,0,0],[[.20,.26],[.42,.35],[.57,.58],[.56,.89],[.40,1.10],[.21,1.16]],red);
    for(const y of [.30,1.14])cylinder(g,[0,y,0],.27,.28,.12,gold,16);
    for(let i=0;i<8;i++){const a=i*tau/8,x=Math.cos(a),z=Math.sin(a);cord(g,[[x*.24,.31,z*.24],[x*.548,.51,z*.548],[x*.58,.80,z*.58],[x*.465,1.02,z*.465],[x*.23,1.14,z*.23]],.019,end);}
    star(g,[0,.76,.569],.12,gold,4);
    ring(g,[0,1.36,0],.17,.035,brass,[0,0,0]);for(const x of [-.06,0,.06])beam(g,[x,.27,0],[x*1.4,.015,0],.024,gold);
  }],
  ['milestone-pennon','里程奖励燕尾旗','达到路线里程碑','帆布',g=>{
    const t=group(g,[0,.10,0],1,[0,0,-.15]);beam(t,[-.63,1.38,0],[.60,1.38,0],.064,oak);
    silhouette(t,[[-.49,1.35],[.49,1.35],[.47,.18],[0,.43],[-.47,.18]],.073,indigo);
    treeMark(t,[0,.91,.087],.62,cream);chevron(t,[0,.63,.09],.54,gold);
    cord(t,[[-.54,1.41,0],[0,1.75,0],[.55,1.41,0]],.031,cream);
  }],
  ['expedition-pass','探险通行册','活动通行证与奖励路线','皮革',g=>{
    const t=group(g,[0,.75,0],1,[-.12,0,-.12]);block(t,[0,0,0],[1.04,1.35,.24],leather,.068);block(t,[.006,0,.14],[.98,1.25,.08],teal,.055);
    block(t,[-.42,0,.187],[.093,1.24,.045],oak,.018);medalFace(t,[.06,.13,.196],.29,indigo);star(t,[.06,.13,.39],.16,cream,4);
    for(const x of [-.23,.00,.23])stud(t,x,-.36,.205,.039);
  }],
  ['parcel-gift','包裹礼盒','可领取礼物','纸张',g=>{
    block(g,[0,.46,0],[1.15,.86,.91],teal,.10);block(g,[0,.89,0],[1.24,.22,.99],mint,.065);
    block(g,[0,.51,.48],[.16,.96,.045],red,.019);block(g,[0,1.013,0],[.17,.035,.99],red,.009);
    block(g,[0,1.020,0],[1.21,.038,.16],red,.008);bow(g,0,1.03,0,1.25);
  }],
  ['drawstring-purse','束口奖励袋','汇总零散奖励','帆布',g=>{
    turned(g,[0,0,0],[[.27,.03],[.52,.12],[.61,.47],[.48,.74],[.22,.92],[.19,1.04],[.35,1.20],[.26,1.27],[.09,1.11]],end);
    ring(g,[0,.97,0],.21,.041,leather);cord(g,[[.18,.97,.06],[.43,.90,.19],[.45,.72,.26]],.034,leather);
    frontDisc(g,[0,.45,.574],.195,.042,teal);star(g,[0,.45,.607],.11,gold,4);
  }],
  ['reward-plinth','奖励展示台','结算物品陈列底座','黄铜',g=>{
    for(const [y,a,b,h,c] of [[.09,.77,.84,.18,iron],[.21,.75,.77,.09,brass],[.37,.65,.72,.24,teal],[.55,.78,.65,.12,gold],[.62,.71,.71,.05,cream]])cylinder(g,[0,y,0],a,b,h,c,12);
    for(let i=0;i<6;i++){const a=i*tau/6;sphere(g,[.69*Math.sin(a),.37,.69*Math.cos(a)],[.045,.046,.044],gold);}
  }],
  ['firework-fountain','庆典礼花筒','活动庆祝或奖励演出','纸张',g=>{
    const t=group(g,[0,.61,0],1,[0,0,-.37]);cylinder(t,[0,0,0],.39,.22,.9,red,24);
    for(const [y,r] of [[-.29,.26],[.06,.32],[.43,.39]])ring(t,[0,y,0],r,.043,gold);
    for(const [x,y,z,c] of [[-.27,.82,0,teal],[.18,.99,0,gold],[.33,.71,-.15,mint],[-.05,1.20,.08,red]])star(t,[x,y,z],.11,c,4);
    cord(t,[[0,.44,.05],[-.1,.64,.05],[.09,.76,.05],[-.015,.92,.05]],.022,cream);
  }],
  ['finish-rosette','完赛花结','赛季完赛奖励','织带',g=>{
    for(const x of [-.24,.24])ribbon(g,x,.64,0,.36,.60,red).rotation.z=x;
    for(let i=0;i<12;i++){const a=i*tau/12;const p=sphere(g,[.39*Math.sin(a),.92+.39*Math.cos(a),0],[.145,.23,.11],i%2?gold:end);p.rotation.z=-a;}
    medalFace(g,[0,.92,.09],.30,teal);treeMark(g,[0,.92,.295],.49,cream);
  }],
  ['laurel-wreath','林叶桂冠','个人荣誉与冠军称号','树叶',g=>{
    for(const side of [-1,1]){cord(g,[[0,.21,0],[side*.37,.3,0],[side*.63,.75,0],[side*.64,1.16,0]],.033,brass);
      for(let i=0;i<6;i++){const a=.20+i*.249,x=Math.sin(a)*.66,y=1.04-Math.cos(a)*.80;
        for(const flip of [-1,1]){const p=sphere(g,[side*(x+flip*.062),y+.07,0],[.10,.20,.05],i%2?mint:green);p.rotation.z=side*(flip*.6-.2-i*.065);}}}
    bow(g,0,.26,.05,.73);
  }],
  ['summit-key','峰门纪念钥匙','未知区域解锁奖励','黄铜',g=>{
    const t=group(g,[0,.71,0],1,[.02,0,-.57]);ring(t,[0,.41,0],.33,.093,gold,[0,0,0]);
    treeMark(t,[0,.44,.010],.52,teal);cylinder(t,[0,-.24,0],.075,.093,.92,brass);
    for(const [y,w] of [[-.46,.20],[-.64,.30]])block(t,[w*.46,y,0],[w,.112,.14],gold,.022);ring(t,[0,.07,0],.103,.03,end);
  }],
  ['festival-cake','营地周年蛋糕','周年签到奖励','糖霜',g=>{
    cylinder(g,[0,.10,0],.75,.67,.12,teal);cylinder(g,[0,.36,0],.60,.61,.41,end);
    cylinder(g,[0,.57,0],.61,.61,.11,cream);
    for(let i=0;i<8;i++){const a=i*tau/8;sphere(g,[.54*Math.cos(a),.53,.54*Math.sin(a)],[.10,.13,.10],cream);}
    for(const [x,z,c] of [[-.22,.03,teal],[.13,-.17,red],[.16,.21,sky]]){cylinder(g,[x,.83,z],.058,.058,.44,c,12);sphere(g,[x,1.12,z],[.06,.13,.055],gold);}
  }],
  ['camp-kite','春风庆典风筝','春季飞行活动徽标','帆布',g=>{
    const t=group(g,[0,.92,0],1,[.03,0,-.17]);silhouette(t,[[0,.68],[.58,.09],[0,-.72],[-.58,.09]],.06,teal);
    silhouette(t,[[0,.61],[.49,.10],[0,.10]],.03,cream,[0,0,.074]);silhouette(t,[[0,-.61],[-.50,.07],[0,.07]],.03,gold,[0,0,.075]);
    beam(t,[0,-.68,.106],[0,.65,.106],.024,oak);beam(t,[-.54,.08,.11],[.54,.08,.11],.024,oak);
    cord(t,[[0,-.66,0],[-.19,-.87,0],[.17,-1.07,0],[.35,-1.04,0]],.025,cream);bow(t,.34,-1.04,.02,.34);
  }],
  ['race-chequer','竞速终点旗','挑战结算与完成提示','帆布',g=>{
    const t=group(g,[0,.09,0],1,[0,0,-.23]);beam(t,[-.48,0,0],[-.48,1.68,0],.050,oak);
    for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=-.38+c*.21,y=1.53-r*.18+.035*Math.sin(c);block(t,[x,y,.038*Math.sin(c*.9)],[.218,.19,.062],(r+c)%2?cream:pine,.013);}
    sphere(t,[-.48,1.70,0],[.073,.075,.073],gold);
  }],
  ['campfire-story','营火故事卡','剧情回顾与故事活动','纸张',g=>{
    const t=group(g,[0,.67,0],1,[-.13,0,-.075]);
    for(const side of [-1,1]){const leaf=group(t,[side*.41,0,-.08],1,[0,side*.20,0]);
      block(leaf,[0,0,0],[.84,1.05,.14],leather,.055);block(leaf,[0,0,.082],[.78,.94,.055],cream,.025);
      if(side<0){treeMark(leaf,[0,.08,.13],.66,teal);}else{for(const [y,w] of [[.24,.52],[.10,.43],[-.04,.51],[-.18,.32]])block(leaf,[0,y,.122],[w,.040,.024],oak,.008);}}
    ribbon(t,.25,-.39,.058,.10,.24,red);
  }],
  ['mystery-egg','春日彩蛋','季节收集物','陶土',g=>{
    turned(g,[0,0,0],[[.15,.03],[.36,.11],[.48,.38],[.48,.63],[.39,.89],[.21,1.16],[.065,1.24],[0,1.25]],sky);
    for(const [y,r,c] of [[.39,.476,gold],[.48,.485,cream],[.66,.47,teal]])ring(g,[0,y,0],r,.032,c);
    star(g,[0,.76,.45],.114,cream,4);for(const x of [-.25,.25])stud(g,x,.76,.38,.048);
  }],
  ['pressed-flower','野花采集册页','花卉收集活动','纸张',g=>{
    const t=group(g,[0,.77,0],1,[-.14,0,.10]);block(t,[0,0,0],[1.02,1.36,.09],cream,.06);
    beam(t,[-.18,-.43,.07],[.12,.28,.07],.031,pine);
    for(const [x,y,a] of [[-.14,-.21,-.9],[.02,-.08,.80]]){const leaf=sphere(t,[x,y,.085],[.095,.18,.036],green);leaf.rotation.z=a;}
    for(let i=0;i<6;i++){const a=i*tau/6;const petal=sphere(t,[.10+.145*Math.cos(a),.26+.145*Math.sin(a),.09],[.14,.081,.045],lilac);petal.rotation.z=a;}
    sphere(t,[.10,.26,.139],[.095,.091,.040],gold);block(t,[-.14,-.32,.135],[.34,.10,.048],end,.018,[0,0,.15]);
  }],
  ['golden-acorn','金橡果奖章','隐藏挑战收藏奖励','黄铜',g=>{
    turned(g,[0,.09,0],[[.035,0],[.19,.08],[.34,.30],[.40,.57],[.35,.69]],gold);
    sphere(g,[0,.81,0],[.48,.24,.46],oak);
    for(let i=0;i<12;i++){const a=i*tau/12;sphere(g,[.39*Math.cos(a),.77,.38*Math.sin(a)],[.083,.082,.072],i%2?end:leather);}
    cord(g,[[0,.96,0],[.04,1.16,0],[.17,1.26,0]],.06,bark);const leaf=sphere(g,[-.12,1.12,0],[.21,.084,.07],teal);leaf.rotation.z=-.44;
  }],
  ['votive-candle','守夜烛台','守夜活动计时标记','蜂蜡',g=>{
    turned(g,[0,0,0],[[.27,.02],[.48,.09],[.54,.19],[.45,.21],[.23,.15],[.18,.23]],brass);
    cylinder(g,[0,.54,0],.20,.21,.64,cream);for(const [x,y] of [[-.14,.73],[.075,.69]])sphere(g,[x,y,.135],[.049,.16,.045],end);
    sphere(g,[0,1.02,0],[.104,.22,.09],gold);sphere(g,[-.023,.96,.065],[.05,.13,.038],cream);
    ring(g,[.46,.26,0],.19,.046,brass,[0,0,0]);
  }],
  ['fishing-derby','溪钓锦标挂饰','溪流钓鱼竞赛入口','木材',g=>{
    const t=group(g,[0,.77,0],1,[0,0,-.11]);
    silhouette(t,[[-.73,.21],[-.45,.06],[-.18,.27],[.26,.30],[.63,.14],[.78,-.01],[.45,-.22],[.06,-.30],[-.28,-.19],[-.44,-.07],[-.74,-.24]],.22,teal,[0,0,-.09],.06);
    frontDisc(t,[.47,.08,.17],.069,.04,gold);frontDisc(t,[.48,.083,.195],.031,.018,ink);
    for(const x of [-.18,.02,.22])cord(t,[[x,.12,.17],[x+.05,0,.18],[x,-.12,.17]],.017,mint);
    cord(t,[[-.32,.27,0],[0,.66,0],[.39,.27,0]],.028,cream);
  }],
];
