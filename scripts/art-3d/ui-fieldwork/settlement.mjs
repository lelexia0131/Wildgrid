import {block,beam,cord,ring,group,sphere,cylinder,turned,silhouette,frontDisc,stud,treeMark,chevron,cross,plank,roof,pole,pineTree,oak,end,bark,leather,teal,pine,mint,gold,brass,iron,steel,cream,red,ink,sky,indigo,green,half,tau} from './workshop.mjs';

export const models = [
  ['spring-well','泉眼井亭','供水建筑分类','石材', g=>{
    cylinder(g,[0,.34,0],.75,.8,.61,'#a59c83',12);
    for(let i=0;i<12;i++){const a=i*tau/12;block(g,[.66*Math.sin(a),.69,.66*Math.cos(a)],[.38,.19,.24],i%2?cream:'#d7c39f',.035,[0,a,0]);}
    cylinder(g,[0,.65,0],.57,.57,.04,sky,32);
    for(const x of [-.56,.56])pole(g,x,0,.97,oak,.68);
    beam(g,[-.6,1.44,0],[.69,1.44,0],.095,brass);cord(g,[[.1,1.45,.03],[.08,1.03,.05],[.05,.78,.09]],.025,cream);
    roof(group(g,[0,0,0]),1.69,1.22,1.60,.43,teal);
  }],
  ['trail-gate','林道拱门','营地入口或区域通行','木材',g=>{
    for(const x of [-.75,.75]){plank(g,[x,.72,0],[.29,1.44,.37]);block(g,[x,.20,0],[.39,.40,.44],iron,.07);block(g,[x,1.46,0],[.40,.19,.43],end,.055);}
    silhouette(g,[[-1.01,1.44],[-.93,1.72],[0,1.96],[.93,1.72],[1.01,1.44],[0,1.61]],.27,pine,[0,0,-.12]);
    for(const x of [-.59,.59])beam(g,[x,.91,0],[x*.58,1.53,0],.075,oak);
    treeMark(g,[0,1.70,.17],.48,gold);
  }],
  ['stake-fence','松木围栏','划分营地边界','木材',g=>{
    for(const x of [-.75,-.24,.27,.80]){
      silhouette(g,[[-.14,0],[.14,0],[.14,.94],[0,1.14],[-.14,.94]],.20,x>0?oak:end,[x,0,-.05]);
    }
    for(const y of [.27,.72]){plank(g,[0,y,.20],[2.02,.18,.13],leather);for(const x of [-.76,.79])stud(g,x,y,.28);}
  }],
  ['ridge-cairn','峰顶石标','定位已勘测山顶','石材',g=>{
    const stones=[[0,.15,0,.83,.23,.60],[-.09,.43,0,.64,.22,.46],[.11,.72,-.03,.45,.20,.33],[.05,.98,0,.23,.15,.19]];
    for(const [i,[x,y,z,a,b,c]] of stones.entries()){const m=sphere(g,[x,y,z],[a,b,c],['#81938a','#a6ae91','#a5937c','#c3b499'][i]);m.rotation.z=i*.09;}
    beam(g,[.25,.77,0],[.25,1.56,0],.032,bark);
    silhouette(g,[[0,0],[.44,-.055],[.27,-.16],[.4,-.22],[0,-.25]],.026,red,[.25,1.54,0]);
  }],
  ['camp-clinic','救护小屋','营地医疗站建筑卡','帆布',g=>{
    block(g,[0,.5,0],[1.68,1.0,1.10],cream,.095);
    roof(g,1.95,1.37,.96,.50,teal);block(g,[-.34,.39,.59],[.48,.78,.09],pine,.10);
    cross(g,[.40,.63,.59],.69,red);
    for(const x of [-.8,.80])plank(g,[x,.47,.55],[.10,.88,.11]);
    block(g,[-.33,.05,.75],[.69,.12,.36],steel,.05);
    for(const z of [-.27,.12]){block(g,[.84,.55,z],[.061,.38,.28],oak,.017);block(g,[.881,.56,z],[.027,.265,.172],pine,.015);}
    block(g,[-.34,.79,.68],[.55,.092,.18],oak,.026);stud(g,-.19,.41,.655,.037);
  }],
  ['glasshouse','育苗温室','农业设施入口','玻璃',g=>{
    block(g,[0,.13,0],[1.80,.26,1.26],oak,.055);
    block(g,[0,.61,-.50],[1.50,.73,.07],pine,.023);
    for(const x of [-.71,-.26,.24,.69])for(const z of [-.23,.18]){
      cylinder(g,[x,.35,z],.122,.084,.20,leather,12);
      for(const side of [-1,1]){const leaf=sphere(g,[x+side*.047,.50,z],[.064,.13,.051],side>0?green:mint);leaf.rotation.z=-side*.4;}
    }
    for(const x of [-.79,-.27,.27,.79]){
      block(g,[x,.65,.56],[.072,.92,.085],end,.015);
      if(x<.65)block(g,[x+.26,.68,.55],[.46,.70,.038],'#77bcae',.008).userData.finish='glass';
    }
    for(const z of [-.52,0,.52])block(g,[.80,.66,z],[.08,.91,.067],end,.013);
    for(const z of [-.25,.25])block(g,[.80,.68,z],[.04,.71,.46],'#77bcae',.007).userData.finish='glass';
    for(const y of [.37,1.02])block(g,[0,y,.57],[1.67,.067,.084],teal,.016);
    for(const side of [-1,1]){
      const slope=group(g,[side*.405,1.29,0],1,[0,0,-side*.54]);
      block(slope,[0,0,0],[.98,.052,1.22],'#89cdb9',.012).userData.finish='glass';
      for(const z of [-.58,0,.58])block(slope,[0,.029,z],[1.02,.074,.07],teal,.012);
      for(const xx of [-.43,.43])block(slope,[xx,.033,0],[.06,.064,1.27],teal,.010);
    }
    block(g,[0,1.57,0],[.13,.10,1.31],end,.026);
    cord(g,[[-.67,.82,.59],[-.62,.89,.59],[-.56,.94,.59]],.016,'#d2e9cf');
  }],
  ['waterwheel','溪流水车','水力工坊分类','木材',g=>{
    const rotor=group(g,[0,.92,0]);frontDisc(rotor,[0,0,0],.82,.23,bark);
    for(let i=0;i<10;i++){const a=i*tau/10;const t=group(rotor,[0,0,0],1,[0,0,a]);plank(t,[0,.45,.145],[.105,.83,.085],end);block(t,[0,.84,0],[.36,.12,.47],oak,.028);}
    ring(rotor,[0,0,.17],.68,.055,leather,[0,0,0]);frontDisc(rotor,[0,0,.22],.19,.13,brass);
    for(const x of [-.57,.57])beam(g,[x,.025,.26],[0,.88,.26],.066,iron);
  }],
  ['windmill','山口风磨','风力加工建筑','木材',g=>{
    cylinder(g,[0,.70,0],.38,.61,1.28,cream,12);cylinder(g,[0,1.44,0],.04,.52,.50,teal,12);
    block(g,[0,.26,.54],[.33,.45,.08],oak,.07);
    for(let i=0;i<4;i++){const q=group(g,[0,1.29,.48],1,[0,0,.42+i*half]);block(q,[0,.51,0],[.068,1.01,.09],oak,.016);block(q,[.095,.68,0],[.20,.63,.06],end,.028);for(const y of [.50,.68,.86])block(q,[.095,y,.05],[.23,.037,.036],cream,.006);}
    frontDisc(g,[0,1.29,.55],.13,.13,brass);
  }],
  ['canopy-stall','条纹集市摊','商业建筑分类','帆布',g=>{
    block(g,[0,.49,0],[1.64,.81,.88],teal,.08);plank(g,[0,.91,0],[1.86,.12,1.0],end);
    for(const x of [-.74,.74])pole(g,x,-.27,.84,oak,.91);
    for(let i=0;i<5;i++){const x=(i-2)*.357;block(g,[x,1.78,0],[.364,.16,1.10],i%2?cream:red,.027,[.16,0,0]);sphere(g,[x,1.60,.53],[.178,.14,.077],i%2?cream:red);}
    for(let i=0;i<3;i++)sphere(g,[(i-1)*.23,1.05,.16],[.14,.13,.12],i%2?gold:green);
  }],
  ['brick-kiln','陶砖窑','窑业建筑分类','陶土',g=>{
    turned(g,[0,0,0],[[.72,0],[.78,.13],[.72,.52],[.53,.85],[.25,.99],[.24,1.35],[.31,1.38],[.31,1.52],[.2,1.54]],red);
    block(g,[0,.27,.59],[.77,.56,.32],bark,.16);block(g,[0,.24,.78],[.53,.35,.07],ink,.10);
    for(const [x,y] of [[-.15,.17],[.04,.20],[.16,.14]])sphere(g,[x,y,.83],[.095,.12,.045],gold);
    ring(g,[0,.54,0],.70,.04,leather);
  }],
  ['cargo-platform','山线货站','铁路建筑分类','木材',g=>{
    for(const z of [-.42,.41]){plank(g,[0,.16,z],[2.05,.15,.18],bark);block(g,[0,.28,z],[2.15,.065,.10],steel,.015);}
    for(let i=0;i<6;i++)plank(g,[(i-2.5)*.34,.07,0],[.18,.12,1.20]);
    block(g,[-.08,.52,-.03],[1.36,.19,.84],end,.055);
    for(const x of [-.66,.50])for(const z of [-.37,.36])frontDisc(g,[x,.39,z],.18,.115,iron);
    for(const x of [-.33,.34]){block(g,[x,.85,-.06],[.52,.53,.55],oak,.05);block(g,[x,.86,.23],[.077,.54,.055],gold,.012);}
  }],
  ['ridge-gondola','山脊缆车','山地运输节点','金属',g=>{
    block(g,[0,.59,0],[1.20,.95,.82],red,.17);block(g,[0,.80,.41],[.95,.39,.076],sky,.07);
    block(g,[0,.80,.46],[.065,.39,.04],cream,.013);block(g,[.61,.76,0],[.044,.40,.56],pine,.045);
    block(g,[0,1.10,0],[1.29,.13,.90],cream,.065);
    cord(g,[[-.38,1.14,0],[-.25,1.48,0],[.14,1.69,0],[.24,1.76,0]],.065,iron);
    frontDisc(g,[.20,1.73,0],.16,.16,brass);beam(g,[-.91,1.62,0],[.90,1.85,0],.032,bark);
  }],
  ['cloud-beacon','云层航标','标出天空航道位置','金属',g=>{
    for(const [x,y,z,s] of [[-.41,.28,.04,.42],[.08,.34,-.15,.54],[.49,.24,.04,.37],[0,.19,.2,.49]])sphere(g,[x,y,z],[s,s*.68,s*.8],'#c9e4de');
    cylinder(g,[0,.83,0],.16,.26,.74,red,12);
    for(const y of [.62,.87])cylinder(g,[0,y,0],.22,.235,.095,cream,12);
    cylinder(g,[0,1.32,0],.25,.26,.36,gold,12);cylinder(g,[0,1.59,0],.055,.34,.21,teal,12);
    for(const x of [-.20,.20])pole(g,x,0,.36,iron,1.16);
  }],
  ['survey-dock','飞艇泊位','标出补给飞艇停靠点','木材',g=>{
    for(let i=0;i<6;i++)plank(g,[(i-2.5)*.29,.27,0],[.278,.15,.98],i%2?oak:end);
    for(const x of [-.75,.75])for(const z of [-.37,.38])pole(g,x,z,.52,bark);
    pole(g,-.59,-.26,1.47,oak);cylinder(g,[-.59,1.10,-.26],.14,.14,.17,brass);
    cord(g,[[-.59,1.42,-.26],[-.68,.87,.10],[-.43,.48,.22],[.05,.42,.31]],.045,cream);
    ring(g,[.32,.39,.20],.22,.05,leather);
  }],
  ['distance-stone','里程碑石','显示探索路段里程','石材',g=>{
    block(g,[0,.10,0],[1.24,.20,.81],'#7b8d89',.09);
    silhouette(g,[[-.46,0],[.46,0],[.40,1.05],[.16,1.34],[-.21,1.29],[-.42,1.07]],.41,'#b5b299',[0,.13,-.23],.075);
    chevron(g,[0,1.20,.25],.62,teal);for(const [y,w] of [[.84,.51],[.66,.31],[.44,.41]])block(g,[0,y,.255],[w,.063,.048],cream,.018);
  }],
  ['rope-footbridge','悬索栈桥','跨越溪谷的道路类型','绳索',g=>{
    for(let i=0;i<7;i++)plank(g,[(i-3)*.27,.30+Math.abs(i-3)**2*.024,0],[.25,.14,.88],i%2?oak:end);
    for(const z of [-.36,.36]){for(const x of [-.87,.87])pole(g,x,z,1.10,bark);
      cord(g,[[-.87,1.02,z],[-.43,.77,z],[0,.70,z],[.43,.77,z],[.87,1.02,z]],.053,cream);
      for(const x of [-.48,0,.48])beam(g,[x,.38,z],[x,.71+Math.abs(x)*.14,z],.026,end);}
  }],
  ['switchback-road','盘山小径','地形道路分类','草土',g=>{
    block(g,[0,.14,0],[1.69,.28,1.52],leather,.19);block(g,[0,.31,0],[1.70,.17,1.54],green,.17);
    cord(g,[[-.73,.39,.54],[-.22,.41,.38],[.37,.41,.33],[.48,.41,.03],[.18,.41,-.14],[-.41,.41,-.23],[-.50,.41,-.62]],.12,end);
    pineTree(g,[-.55,.37,.05],.53);pineTree(g,[.53,.37,-.48],.36);
  }],
  ['survey-bob','测绘铅锤','地块坐标定位','黄铜',g=>{
    turned(g,[0,.04,0],[[.015,0],[.43,.61],[.41,.72],[.28,.81],[.14,.83],[.13,1.0],[.052,1.03]],gold);
    ring(g,[0,1.15,0],.14,.053,iron,[0,0,0]);cord(g,[[0,1.26,0],[-.19,1.43,0],[-.04,1.65,0],[.31,1.65,0]],.043,cream);
    ring(g,[0,.74,0],.39,.03,brass);
  }],
  ['swivel-platform','旋转台座','调整建筑朝向','金属',g=>{
    cylinder(g,[0,.17,0],.85,.76,.27,iron);cylinder(g,[0,.35,0],.87,.87,.13,brass);
    cylinder(g,[0,.45,0],.76,.77,.11,teal);
    for(let i=0;i<9;i++){const a=i*.51;beam(g,[.55*Math.sin(a),.54,.55*Math.cos(a)],[.55*Math.sin(a+.51),.54,.55*Math.cos(a+.51)],.054,cream);}
    const arrow=group(g,[-.55,.55,-.15],1,[-half,0,.48]);silhouette(arrow,[[-.16,-.12],[.17,-.12],[0,.25]],.04,gold);
  }],
  ['site-barricade','施工路障','提示地块施工或不可建造','木材',g=>{
    for(const x of [-.60,.60])for(const z of [-.31,.31])beam(g,[x,.02,z],[x,.92,0],.071,bark);
    plank(g,[0,.66,.02],[1.77,.38,.17],gold);
    for(const x of [-.55,-.04,.47])block(g,[x,.66,.118],[.15,.39,.032],ink,.009,[0,0,-.31]);
    for(const x of [-.70,.70]){frontDisc(g,[x,.90,.05],.12,.10,red);stud(g,x,.92,.11,.045);}
  }],
  ['architect-roll','施工蓝图卷','进入建筑规划图','纸张',g=>{
    const paper=group(g,[0,.46,0],1,[-.84,0,-.07]);
    block(paper,[0,0,0],[1.36,1.18,.07],indigo,.039);
    for(const x of [-.68,.68]){cylinder(paper,[x,0,.062],.12,.12,1.31,sky);cylinder(paper,[x,.68,.062],.075,.075,.03,cream);}
    for(const x of [-.30,.30])block(paper,[x,.05,.05],[.038,.57,.025],cream,.004);
    for(const y of [-.24,.34])block(paper,[0,y,.05],[.64,.037,.025],cream,.004);
    block(paper,[.03,.12,.05],[.038,.42,.025],cream,.004);block(paper,[.17,.04,.05],[.29,.038,.025],cream,.004);
  }],
  ['joinery-bench','木作维修台','建筑修理入口','木材',g=>{
    for(const x of [-.63,.63])for(const z of [-.30,.30])plank(g,[x,.41,z],[.16,.82,.16],leather);
    plank(g,[0,.83,0],[1.76,.20,.92],end);plank(g,[0,.32,-.10],[1.42,.10,.51]);
    block(g,[.43,1.04,.15],[.42,.29,.48],teal,.055);block(g,[.43,1.21,.15],[.45,.07,.55],steel,.025);
    beam(g,[-.69,.98,-.19],[-.21,.98,.17],.06,bark);block(g,[-.66,1.02,-.17],[.31,.16,.21],iron,.05);
  }],
  ['rock-tunnel','山石隧道','山地通道标识','石材',g=>{
    for(let i=0;i<9;i++){const a=i*Math.PI/8;block(g,[.74*Math.cos(a),.27+.82*Math.sin(a),0],[.40,.47,.82],i%2?'#acac99':'#879893',.09,[0,0,a-half]);}
    for(const x of [-.38,.38])beam(g,[x,.055,-.52],[x,.055,.82],.047,steel);
    for(const z of [-.47,-.12,.23,.59])plank(g,[0,.025,z],[1.05,.075,.15],bark);
  }],
  ['wilderness-flag','勘探队营旗','选定地区或据点','帆布',g=>{
    cylinder(g,[0,.09,0],.43,.53,.18,iron,8);pole(g,0,0,1.84);
    sphere(g,[0,1.9,0],[.115,.14,.115],gold);
    silhouette(g,[[0,0],[.46,.035],[1,.14],[.80,-.12],[1,-.29],[.48,-.42],[0,-.40]],.055,teal,[.085,1.66,0]);
    treeMark(g,[.47,1.51,.068],.44,cream);
  }],
  ['block-quarry','采石场','矿业建筑卡','石材',g=>{
    for(const [i,[x,y,z,w,h,d]] of [[-.38,.22,.2,.85,.44,.69],[.42,.21,.08,.67,.42,.72],[-.28,.64,-.13,.84,.42,.70],[.39,.59,-.37,.52,.33,.46]].entries())block(g,[x,y,z],[w,h,d],['#94a6a3','#aebbb2','#c6c5ad','#839997'][i],.06);
    beam(g,[-.73,.53,.46],[-.09,1.10,.13],.065,oak);block(g,[-.11,1.13,.13],[.47,.15,.17],iron,.06,[0,0,-.4]);
  }],
  ['cistern-tower','高架储水桶','储水容量建筑','木材',g=>{
    for(const x of [-.45,.45])for(const z of [-.32,.32])beam(g,[x,.01,z],[x*.76,.83,z*.8],.087,bark);
    cylinder(g,[0,1.09,0],.66,.56,.75,oak,16);
    for(let i=0;i<16;i++){const a=i*tau/16,x=Math.sin(a),z=Math.cos(a);
      beam(g,[x*.558,.75,z*.558],[x*.651,1.43,z*.651],.012,leather);}
    for(const y of [.82,1.33])ring(g,[0,y,0],y>1?.65:.58,.047,iron);
    cylinder(g,[0,1.53,0],.10,.72,.28,teal,16);
    cord(g,[[.56,1.0,.08],[.79,.98,.08],[.81,.63,.08],[.96,.60,.08]],.07,brass);
  }],
  ['terrace-plot','梯田地块','可开垦区域分类','草土',g=>{
    for(let i=0;i<3;i++){const z=(i-1)*.46,y=.12+(2-i)*.13;block(g,[0,y,z],[1.53,y*2,.52],leather,.06);block(g,[0,y*2,z],[1.55,.09,.53],green,.055);for(const x of [-.48,0,.48]){sphere(g,[x-.04,y*2+.12,z],[.08,.13,.07],teal);sphere(g,[x+.06,y*2+.10,z],[.09,.10,.08],mint);}}
  }],
  ['windsock-mast','风向袋桅杆','天空区域风向提示','帆布',g=>{
    cylinder(g,[0,.095,0],.34,.42,.19,iron,8);pole(g,0,0,1.52,oak);
    for(let i=0;i<5;i++){const a=[.03+i*.19,1.43+i*.055,.045*i],b=[.03+(i+1)*.19,1.485+i*.055,.045*(i+1)];beam(g,a,b,.32-i*.041,i%2?cream:red,.279-i*.041,20);}
    ring(g,[.02,1.43,0],.31,.035,brass,[0,half,0]);
  }],
];
