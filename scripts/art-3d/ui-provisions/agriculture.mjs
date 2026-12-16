import {p,group,box,oval,rock,cyl,rod,tube,hoop,turned,grown,plaque,leaf,sprig,sack} from './sculpt.mjs';
import * as T from 'three';
export const agriculture=[];
function item(id,name,use,material,draw){agriculture.push({id,name,use,material,draw});}
const tau=Math.PI*2;
function stem(g,origin,tip,r=.04){
  const [x,y,z]=origin,[xx,yy,zz]=tip;
  tube(g,[origin,[(x+xx)/2-.025,(y+yy)/2,(z+zz)/2],tip],r,p.bark);
}
item('wheat-sheaf','金麦穗','收割谷物与面粉配料','麦秆',g=>{
  for(const [x,a] of [[-.19,.30],[0,.08],[.20,-.18]]){
    const s=group(g,[x,0,0],[.03,x,a]);rod(s,[0,-.58,0],[0,.71,0],.039,p.sack,.022);
    for(let i=0;i<5;i++)for(const d of [-1,1]){oval(s,[d*.085,.02+i*.126,.015],[.069,.132,.064],i%2?p.butter:p.cut,[0,0,-d*.48]);rod(s,[d*.11,.08+i*.126,0],[d*.18,.22+i*.126,0],.012,p.cream,.005);}
  }tube(g,[[-.22,-.33,.03],[0,-.36,.10],[.22,-.31,.03]],.04,p.teal);
});
item('sweet-corn','甜玉米','鲜食、饲料与干粮原料','玉米与苞叶',g=>{
  const s=group(g,[0,0,0],[0,0,-.30]);oval(s,[0,.04,0],[.27,.61,.26],'#d7973e');
  for(let j=0;j<12;j++){const y=-.515+j*.102,r=.302*Math.sqrt(Math.max(.02,1-((y-.035)/.64)**2));
    for(let i=0;i<13;i++){const a=i*tau/13+j*.045;box(s,[r*Math.cos(a),y,r*Math.sin(a)],[r*.51,.116,.089],(i+j)%7===0?'#f1c25d':'#e8a737',.044,[0,Math.PI/2-a,0]);}}
  for(const x of [-.05,.05])box(s,[x,.642,.012],[.095,.068,.12],p.butter,.033);
  leaf(s,[0,-.63,.05],[-.38,.24,.20],.18,p.pine,.28);leaf(s,[0,-.64,.10],[.41,.02,.25],.20,p.leaf,.26);
});
item('plump-carrot','甜胡萝卜','汤料、菜园收成与订单','根菜与羽叶',g=>{
  const s=group(g,[0,0,0],[.09,0,-.37]);grown(s,[0,0,0],[[0,-.78],[.07,-.62],[.19,-.20],[.28,.19],[.27,.31],[.18,.39],[0,.4]],p.orange);
  for(const [y,r] of [[-.35,.15],[-.13,.211],[.10,.263]])tube(s,[[-r*.8,y,r*.60],[-r*.2,y+.018,r],[r*.38,y+.01,r*.95]],.011,'#af6637');
  for(const a of [-.74,-.12,.62]){const b=group(s,[0,.36,0],[.1,a*.4,a]);rod(b,[0,0,0],[0,.48,0],.018,p.pine,.008);
    for(let i=0;i<3;i++)for(const d of [-1,1])leaf(b,[0,.085+i*.11,0],[d*(.20-i*.030),.25+i*.12,.018],.048,i%2?p.pine:p.leaf);}
});
item('turnip-bulb','紫肩芜菁','冷地菜园与炖菜','根茎与绿叶',g=>{
  turned(g,[0,0,0],[[.01,-.57],[.08,-.35],[.21,-.21],[.42,-.05],[.49,.12],[.46,.23],[0,.23]],p.milk);
  turned(g,[0,0,0],[[.46,.21],[.45,.28],[.32,.38],[.15,.40],[0,.39]],'#ab7396');sprig(g,[0,.37,0],1,6);
});
item('beetroot','甜菜根','糖浆原料与冷季作物','甜菜与叶脉',g=>{
  grown(g,[0,0,0],[[0,-.65],[.08,-.43],[.30,-.21],[.43,.04],[.39,.26],[.22,.36],[0,.36]],'#9d4163');
  for(const [x,y,z] of [[-.49,.87,.05],[.20,1,.02],[.49,.70,.14]]){rod(g,[0,.31,0],[x*.48,.58,z*.5],.036,'#9d4163');leaf(g,[x*.38,.53,z*.44],[x,y,z],.17,p.moss);}
});
item('new-potatoes','山地土豆','耐储藏的主食与种薯','带土块茎',g=>{
  for(const [x,y,z,a,s] of [[-.3,0,0,.28,.48],[.38,.00,.11,-.37,.37],[-.03,.19,-.25,-.12,.39]]){
    const q=group(g,[x,y,z],[0,.2,a]);oval(q,[0,0,0],[s,s*.73,s*.7],p.sack);
    for(const [dx,dy,k] of [[-.36,.22,.8],[.25,-.22,1],[.09,.54,.72]])oval(q,[dx*s,dy*s,s*.68*Math.sqrt(1-dx*dx-(dy/.73)**2)],[.047*k,.026*k,.016],p.wood);
  }
});
item('vine-tomato','藤上番茄','酱汁加工与新鲜蔬菜','果皮与宿萼',g=>{
  for(let i=0;i<6;i++){const a=i*tau/6;oval(g,[.18*Math.cos(a),0,.18*Math.sin(a)],[.36,.46,.36],p.tomato);}
  for(let i=0;i<5;i++){const a=i*tau/5;leaf(g,[0,.45,0],[.38*Math.cos(a),.37,.38*Math.sin(a)],.082,p.pine);}
  tube(g,[[0,.41,0],[.02,.59,-.02],[.20,.68,-.05]],.045,p.pine);
});
item('garden-peas','开荚青豌豆','豆类加工与蔬菜拼盘','豆荚与种仁',g=>{
  const s=group(g,[0,0,0],[0,0,.29]);tube(s,[[-.79,.09,0],[-.56,-.11,-.03],[0,-.22,-.07],[.55,-.11,-.03],[.79,.12,0]],.111,p.pine);
  tube(s,[[-.76,.10,-.06],[-.46,.13,-.15],[.08,.13,-.17],[.57,.13,-.12],[.78,.12,-.05]],.075,p.leaf);
  for(const [x,r] of [[-.53,.13],[-.28,.18],[.02,.19],[.32,.16],[.55,.12]])oval(s,[x,-.004+Math.abs(x)*.10,.035],[r,r,r],p.leaf);
});
item('field-pumpkin','橙皮南瓜','秋收订单与庆典食材','南瓜与木质蒂',g=>{
  for(let i=0;i<10;i++){const a=i*tau/10;oval(g,[.36*Math.cos(a),0,.36*Math.sin(a)],[.29,.48,.29],p.orange,[0,a,0]);}
  rod(g,[0,.31,0],[.13,.68,-.04],.135,p.olive,.07,9);leaf(g,[.02,.39,0],[-.50,.49,.21],.17,p.pine);
});
item('red-cabbage','紫甘蓝','凉菜与耐寒菜圃','卷叶',g=>{
  oval(g,[0,0,0],[.44,.46,.43],p.plum);for(let i=0;i<7;i++){const a=i*tau/7;const q=group(g,[.24*Math.sin(a),-.03,.24*Math.cos(a)],[.16,a,0]);oval(q,[0,0,0],[.35,.41,.19],i%2?'#996890':'#815479');
    tube(q,[[0,-.31,.13],[.03,-.05,.19],[-.03,.22,.15]],.017,'#b78ca7');}
});
item('onion-braid','金皮洋葱','炉灶配料与冬储','洋葱皮与须根',g=>{
  turned(g,[0,0,0],[[.02,-.36],[.24,-.30],[.43,-.13],[.47,.10],[.38,.28],[.19,.43],[.09,.57],[.04,.73],[0,.74]],'#ce914e');
  for(const a of [-1,-.4,.4,1.1])tube(g,[[.22*Math.sin(a),-.28,.22*Math.cos(a)],[.465*Math.sin(a),.05,.465*Math.cos(a)],[.19*Math.sin(a),.42,.19*Math.cos(a)],[.055*Math.sin(a),.65,.055*Math.cos(a)]],.012,p.cut);
  for(let i=-2;i<=2;i++)tube(g,[[0,-.32,0],[i*.05,-.41,.02],[i*.074,-.46,.05]],.013,p.twine);
});
item('garlic-head','白皮蒜','调味、腌制与餐食补给','蒜瓣与干茎',g=>{
  for(let i=0;i<7;i++){const a=i*tau/7;oval(g,[.23*Math.cos(a),0,.23*Math.sin(a)],[.21,.34,.22],i%2?p.milk:'#e6cfbc');}
  turned(g,[0,0,0],[[.2,.19],[.12,.39],[.061,.50],[.047,.72],[.01,.76]],p.paper);
});
item('eggplant','紫皮茄子','夏季蔬菜与煎烤配料','亮面果皮',g=>{
  const q=group(g,[0,0,0],[.05,0,-.47]);
  turned(q,[0,0,0],[[0,-.63],[.19,-.58],[.31,-.39],[.33,-.17],[.27,.10],[.15,.38],[.13,.52],[.01,.53]],p.plum);
  sprig(q,[0,.42,0],.53,5);stem(q,[0,.45,0],[.11,.70,0],.045);
});
item('forest-apple','林场苹果','果园收获与苹果派配料','苹果与果叶',g=>{
  grown(g,[0,0,0],[[0,-.40],[.21,-.45],[.34,-.29],[.49,.03],[.51,.20],[.41,.38],[.23,.45],[.11,.40],[0,.34]],'#c85138');
  stem(g,[0,.33,0],[.10,.66,-.035]);leaf(g,[.05,.50,0],[.45,.64,.04],.13,p.leaf);
});
item('golden-pear','蜜梨','秋果订单与果干制作','梨皮与叶',g=>{
  grown(g,[0,0,0],[[0,-.45],[.18,-.46],[.39,-.37],[.48,-.18],[.47,.03],[.33,.25],[.20,.43],[.14,.62],[.075,.65],[0,.62]],'#b0a839');
  stem(g,[0,.60,0],[-.085,.85,0],.035);leaf(g,[-.04,.72,0],[-.36,.77,.03],.10,p.pine);
  for(let i=0;i<12;i++){const a=i*2.4,y=(i%3)*.07-.24;oval(g,[.45*Math.cos(a),y,.45*Math.sin(a)],[.016,.019,.014],p.olive);}
});
item('ridge-cherries','双生樱桃','甜点与果园小额订单','樱桃果皮',g=>{
  oval(g,[-.28,-.15,.05],[.28,.28,.27],p.tomato);oval(g,[.29,-.07,-.05],[.31,.30,.29],'#b23e43');
  tube(g,[[-.28,.09,.03],[-.23,.37,0],[.08,.72,0]],.031,p.bark);tube(g,[[.29,.21,-.05],[.29,.45,-.06],[.08,.72,0]],.031,p.bark);
  leaf(g,[.08,.70,0],[.55,.63,0],.11,p.leaf);
});
item('wild-berries','高山蓝莓','采集果实与果酱配方','蜡粉果皮',g=>{
  for(const [x,y,z,r] of [[-.31,.07,.03,.28],[.14,.23,-.06,.32],[.27,-.07,.20,.25],[-.10,-.13,.27,.23]]){
    oval(g,[x,y,z],[r,r*.92,r],p.blue);hoop(g,[x,y+r*.90,z],r*.29,.022,p.iron);
  }leaf(g,[0,.37,-.14],[-.43,.55,-.08],.14,p.pine);
});
item('wine-grapes','紫葡萄串','鲜果交易与发酵加工','葡萄与藤叶',g=>{
  for(const [y,n] of [[.24,5],[-.06,4],[-.31,3],[-.52,1]])for(let i=0;i<n;i++){const a=i*tau/n+.2;const r=n===1?0:n*.054;oval(g,[r*Math.cos(a),y,r*Math.sin(a)],[.217,.22,.214],i%3?p.plum:'#955a85');}
  stem(g,[0,.34,0],[.16,.67,0]);leaf(g,[.07,.49,0],[-.42,.48,.02],.20,p.pine);
});
item('strawberry','山野草莓','采集、果酱与甜食','草莓与花托',g=>{
  const profile=[[0,-.55],[.12,-.44],[.29,-.20],[.41,.07],[.43,.26],[.36,.37],[.17,.40],[0,.37]];
  turned(g,[0,0,0],profile,p.tomato);for(let j=0;j<4;j++){const y=-.31+j*.17,r=[.216,.32,.40,.426][j];for(let i=0;i<10;i++){const a=i*tau/10+j*.31;oval(g,[r*Math.cos(a),y,r*Math.sin(a)],[.017,.034,.017],p.butter);}}
  sprig(g,[0,.36,0],.67);
});
item('grove-lemon','溪谷柠檬','饮料与酸味调料','柠檬皮',g=>{
  const s=group(g,[0,0,0],[0,0,1.11]);turned(s,[0,0,0],[[0,-.65],[.09,-.61],[.13,-.50],[.28,-.36],[.40,-.14],[.42,.11],[.31,.34],[.15,.46],[.10,.58],[0,.62]],p.butter);
  leaf(s,[0,.54,0],[.30,.80,.02],.10,p.pine);
});
item('melon-wedge','西瓜角','夏季活动与恢复点心','瓜瓤与瓜皮',g=>{
  const outline=[[-.72,.30],[.72,.30],[.56,-.13],[.32,-.36],[0,-.44],[-.32,-.36],[-.56,-.13]];
  plaque(g,[0,0,0],outline,.44,p.pine,.03);const q=group(g,[0,.031,.47],[0,0,0],[.94,.89,1]);plaque(q,[0,0,0],outline,.015,p.milk,.012);
  const f=group(q,[0,.04,.043],[0,0,0],[.94,.85,1]);plaque(f,[0,0,0],outline,.013,p.rose);for(const [x,y] of [[-.38,.13],[-.16,-.13],[.15,.08],[.37,-.02]])oval(f,[x,y,.05],[.026,.044,.013],p.bark,[0,0,x]);
});
item('chanterelle','金黄鸡油菌','林下采集与野炊汤料','菌褶与菌柄',g=>{
  for(const [x,z,s,a] of [[-.28,.02,.85,.18],[.29,-.04,1.05,-.15]]){const q=group(g,[x,0,z],[0,0,a],[s,s,s]);turned(q,[0,0,0],[[.02,0],[.10,.01],[.11,.24],[.14,.38],[.23,.45],[.35,.50],[.39,.56],[.30,.58],[.17,.55],[.08,.46],[0,.44]],p.butter);
    for(let i=0;i<10;i++){const a=i*tau/10;tube(q,[[.10*Math.cos(a),.21,.10*Math.sin(a)],[.14*Math.cos(a),.37,.14*Math.sin(a)],[.34*Math.cos(a+.08),.51,.34*Math.sin(a+.08)]],.012,p.sack);}}
});
item('fresh-egg','林地鸡蛋','烘焙与蛋类订单','有斑点蛋壳',g=>{
  const egg=grown(g,[0,0,0],[[0,-.48],[.20,-.42],[.34,-.23],[.37,.01],[.32,.23],[.19,.45],[.07,.52],[0,.53]],'#e4c299');
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,384,192);
  for(let i=1;i<210;i++){
    const x=((i*151.77+Math.sin(i)*23)%384+384)%384,y=16+(i*47.43+i*i*.31)%158,r=.6+1.3*Math.cos(i)**2;
    ctx.fillStyle=i%3?'#cda987':'#e5c9a7';ctx.beginPath();ctx.ellipse(x,y,r*1.2,r,i,0,tau);ctx.fill();
  }
  egg.material=egg.material.clone();egg.material.map=new T.CanvasTexture(canvas);egg.material.map.colorSpace=T.SRGBColorSpace;
});
item('fresh-milk','奶场鲜奶','乳制品生产原料','白搪瓷与金属',g=>{
  turned(g,[0,0,0],[[.02,0],[.43,.035],[.46,.13],[.45,.72],[.33,.86],[.28,.91],[.27,1.02],[.01,1.02]],p.milk);
  for(const y of [.13,.68])hoop(g,[0,y,0],.45,.037,p.blue);cyl(g,[0,1.04,0],.31,.30,.08,p.blue);
  tube(g,[[-.34,.78,0],[-.47,1.14,-.02],[0,1.29,-.03],[.47,1.14,-.02],[.34,.78,0]],.035,p.steel);
});
item('honeycomb','野花蜂巢蜜','蜂场收成与糖料','蜂蜡与花蜜',g=>{
  const q=group(g,[0,0,0],[0,0,-.12]);
  for(const [x,y] of [[0,0],[-.45,0],[.45,0],[-.23,.39],[.23,.39],[-.23,-.39],[.23,-.39]]){
    cyl(q,[x,y,0],.263,.263,.25,p.butter,6,[Math.PI/2,0,0]);
    cyl(q,[x,y,.132],.185,.19,.014,'#ce872b',6,[Math.PI/2,0,0]);oval(q,[x-.03,y-.035,.149],[.10,.06,.022],p.gold);
  }
});
item('aged-cheese','熟成奶酪','乳品加工与野餐配给','成熟奶酪',g=>{
  const face=new T.Shape();face.moveTo(-.61,-.22);face.lineTo(.61,-.22);face.lineTo(.61,.23);face.lineTo(-.61,.23);face.closePath();
  for(const [x,y,r] of [[-.34,.05,.072],[-.12,-.075,.043],[.10,.104,.048],[.34,-.035,.092]]){
    const hole=new T.Path();hole.absellipse(x,y,r,r*.92,0,tau,true,0);face.holes.push(hole);
  }
  const geometry=new T.ExtrudeGeometry(face,{depth:.78,bevelSize:.025,bevelThickness:.024,bevelSegments:3});
  const verts=geometry.attributes.position;
  for(let i=0;i<verts.count;i++){
    const t=Math.max(0,Math.min(1,verts.getZ(i)/.78));verts.setX(i,verts.getX(i)*(.24+.76*t)+.12*(1-t));
  }
  geometry.computeVertexNormals();const wedge=new T.Mesh(geometry,new T.MeshStandardMaterial({color:p.butter,roughness:.65}));
  wedge.position.z=-.39;wedge.castShadow=wedge.receiveShadow=true;g.add(wedge);
});
item('camp-loaf','柴炉面包','烘焙产出与长途干粮','烤面包',g=>{
  oval(g,[0,0,0],[.78,.38,.41],'#ce8744');
  for(const x of [-.37,.02,.39])tube(g,[[x-.12,.20,.24],[x-.04,.33,.15],[x+.08,.34,-.01],[x+.12,.27,-.12]],.042,p.paper);
});
item('butter-pat','黄油块','烘焙配料与乳品库存','黄油与油纸',g=>{
  const q=group(g,[0,0,0],[-Math.PI/2,0,0]);plaque(q,[0,0,0],[[-.76,-.5],[-.38,-.66],[.67,-.40],[.81,.04],[.52,.51],[-.64,.44]],.02,p.paper);
  box(g,[0,.22,0],[1.02,.41,.56],p.butter,.09);tube(g,[[-.42,.42,.14],[-.13,.435,.13],[.19,.42,.12]],.017,p.cream);
});
item('berry-preserve','蓝莓果酱','采集加工与冬储罐藏','玻璃罐与布罩',g=>{
  turned(g,[0,0,0],[[.01,0],[.36,.02],[.43,.12],[.43,.63],[.36,.72],[.36,.82],[.01,.82]],p.plum);
  cyl(g,[0,.84,0],.45,.36,.17,p.mint,12);hoop(g,[0,.77,0],.40,.031,p.twine);
  box(g,[0,.39,.42],[.48,.32,.038],p.paper);for(const [x,y] of [[-.07,.42],[.075,.41],[.01,.32]])oval(g,[x,y,.46],[.079,.077,.027],p.blue);
});
item('preserved-fish','熏湖鱼','熏制加工与远征口粮','烟熏鱼肉',g=>{
  oval(g,[-.06,0,0],[.64,.29,.16],p.sack);
  plaque(g,[0,0,0],[[.40,.02],[.82,.30],[.73,.02],[.83,-.26]],.09,p.wood);
  oval(g,[-.47,.08,.116],[.055,.057,.023],p.iron);for(const x of [-.18,.04,.24])tube(g,[[x-.10,.17,.115],[x,.04,.159],[x+.035,-.11,.14]],.019,p.wood);
});
item('trail-pretzel','炉烤绳结饼','行囊点心与集市烘焙品','烘焙面团',g=>{
  tube(g,[[-.39,-.24,.10],[.22,.16,.16],[.53,.45,-.01],[.68,.19,-.05],[.56,-.16,-.05],[0,-.38,-.04],[-.55,-.16,-.05],[-.68,.17,-.04],[-.51,.44,.0],[-.22,.25,.03],[.35,-.24,.15]],.116,'#b87538');
  for(const [x,y] of [[-.50,.35],[-.55,-.14],[.47,.39],[.45,-.18],[-.03,-.35]])rock(g,[x,y,.09],[.035,.026,.026],p.milk,.2);
});
item('sage-bundle','营地鼠尾草','草本茶与野外采集','草叶与麻线',g=>{
  for(const a of [-.31,0,.28]){const q=group(g,[a*.3,0,0],[0,a,a]);rod(q,[0,-.54,0],[0,.55,0],.028,p.olive,.015);
    for(let i=0;i<4;i++)for(const d of [-1,1]){const x=d*(.20-i*.021),y=-.13+i*.15;oval(q,[x*.54,y+.05,.035],[.095,.17,.046],i%2?p.mint:p.moss,[0,0,-d*.59]);}}
  for(const y of [-.30,-.23])hoop(g,[0,y,0],.12,.028,p.twine);
});
item('sunflower-head','向日葵','油料、种子与花圃收成','花瓣与籽盘',g=>{
  rod(g,[0,-.86,-.04],[0,0,-.04],.055,p.pine);leaf(g,[0,-.59,0],[-.39,-.28,0],.14,p.moss);
  for(let i=0;i<17;i++){const a=i*tau/17;oval(g,[.36*Math.sin(a),.21+.36*Math.cos(a),0],[.085,.20,.057],i%2?p.butter:p.gold,[0,0,-a]);}
  oval(g,[0,.21,.045],[.28,.28,.108],p.bark);
  for(let i=0;i<24;i++){const a=i*2.399,r=.23*Math.sqrt(i/24);oval(g,[r*Math.cos(a),.21+r*Math.sin(a),.15-r*.14],[.018,.020,.01],p.sack);}
});
item('seed-envelope','育苗种袋','播种物品与种子库存','牛皮纸与种子',g=>{
  const q=group(g,[0,0,0],[-.11,0,-.20]);box(q,[0,0,0],[.85,1.03,.21],p.paper);
  plaque(q,[0,0,.12],[[-.39,.45],[.39,.45],[.26,.21],[-.25,.21]],.02,p.sack);
  rod(q,[0,-.32,.132],[0,.09,.132],.018,p.pine);leaf(q,[0,-.13,.14],[-.23,.04,.15],.09,p.moss);leaf(q,[0,-.08,.14],[.23,.12,.15],.09,p.leaf);
});
item('compost-mix','腐殖肥','菜园施肥与土壤改良','麻袋与腐殖土',g=>{
  sack(g,[0,0,0],p.sack,true);oval(g,[0,1.016,0],[.40,.15,.39],p.bark);
  for(let i=0;i<13;i++){const r=.32*Math.sqrt(i/13),a=i*2.4;rock(g,[r*Math.cos(a),1.12-r*.11,r*Math.sin(a)],[.054,.035,.048],i%4?p.wood:p.leaf,i);}
  leaf(g,[0,1.11,0],[.32,1.34,.04],.09,p.pine);
});
item('pressed-hay','牧草捆','动物饲料与草场库存','晒干牧草',g=>{
  box(g,[0,0,0],[1.36,.68,.76],p.sack,.11);
  for(let i=0;i<13;i++){const y=-.27+i*.044;tube(g,[[-.59,y,.37],[-.31,y+.01,.39],[.1,y-.014,.39],[.64,y+.008,.36]],.012,i%3?p.cut:p.cream);}
  for(const x of [-.40,.40])tube(g,[[x,-.29,.34],[x,-.13,.41],[x,.26,.38],[x,.36,.23],[x,.36,-.26],[x,.25,-.38]],.033,p.twine);
});
