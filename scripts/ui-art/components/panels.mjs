import {at, bevel, cap, capSet, edge, gem, group, leaf, line, oval, path, rect, rivet, specimen, stitch, tile} from './studio.mjs';

const panels = [];
function panel(id,name,use,material,box,body,options={}) {
  panels.push(specimen(id,name,'panels',use,material,box,()=>body,options));
}
panel('ranger-window','护林站木窗','大型营地功能窗口，中央铺底','橡木、黄铜与羊皮纸',[256,176],
  group('joinery',tile(4,4,248,164,11,'walnut','timber',4)+tile(10,10,236,151,7,'amberwood','timber',3))+
  group('inset',rect(17,17,222,137,4,'paper','#775c42',2.1)+rect(20,20,216,131,2,'none','#ffefcc',1.3))+
  group('brasses',capSet(7,7,242,156)),{display:[384,264],slice:[27,27,29,27],scale:4});
panel('journal-dialog','野外札记对话框','放置短说明、标题和确认操作','缝制鞍革与纸',[256,176],
  group('binding',tile(4,5,248,162,13,'leather','hidegrain',4)+rect(9,10,238,152,10,'none','#f2cb9c',1.2,stitch))+
  group('leaves',tile(17,16,222,139,6,'linen','',2)+tile(17,13,222,139,6,'paper','',1)+line('M23 20v124','#d2ac7d',1))+
  group('studs',rivet(11,23,2)+rivet(245,23,2)+rivet(11,149,2)+rivet(245,149,2)),
  {display:[320,220],slice:[26,27,29,27],scale:4,originalPath:'src/assets/panels/identity.svg'});
panel('map-board','绷布地图板','铺设可拖动地图或建筑地块预览','油布、原木与绑绳',[256,176],
  group('canvas',tile(8,11,240,148,6,'linen','weave',3)+rect(14,17,228,136,4,'none','#8a8c6b',1.1,stitch))+
  group('rollers',tile(5,4,246,12,5,'amberwood','timber',2)+tile(5,152,246,12,5,'bark','timber',2)+
    [16,228].map(x=>line(`M${x} 5l5 10m-1-10 5 10m-9 138 5 10m-1-10 5 10`,'#efe2b1',2.2)).join('')),
  {display:[384,264],slice:[24,30,28,30],scale:4});
panel('dispatch-card','邮传任务卡','任务列表单项，顶部可叠加任务类型','纸、麻绳与红漆',[224,148],
  group('folded-paper',tile(10,12,204,123,5,'linen','weave',3)+bevel('M10 8H190L212 30V130H10Z','paper','',2)+path('M190 8v22h22Z','linen','#b99869',1))+
  group('postmark',line('M20 19h30m-30 4h18','#c99578',1.3)+line('M170 116q12-4 24 0m-24 4q12-4 24 0','#c5a67e',1.1)+rivet(19,121,2.2)),
  {display:[224,148],slice:[34,34,35,24]});
panel('steward-portrait-card','队员档案卡','安放头像、名字与小队属性','皮革、珐琅与布',[176,222],
  group('pocket',tile(7,10,162,197,11,'leather','hidegrain',5)+rect(13,16,150,184,7,'none','#e9bf8f',1.2,stitch)+tile(21,25,134,163,6,'linen','weave',2))+
  group('portrait',oval(88,76,42,41,'brass',edge,2)+oval(88,76,34,33,'ink','#ffdfa2',1.4)+cap(23,27)+cap(153,27,-1)+line('M37 135h102','#c4a477',1.1)),
  {display:[140,177]});
panel('workshop-blueprint','设施蓝图卡','显示设施模型、规格与建造成本','蓝绿晒图纸与夹板',[224,160],
  tile(6,7,212,142,6,'walnut','timber',4)+tile(12,12,200,129,4,'lake','',2)+
  rect(18,18,188,117,2,'none','#e5edd2',.9)+line('M22 36V22H38m148 0h14v14m0 80v14h-14m-148 0H22v-14','#d7edda',1.25)+
  tile(84,5,56,13,4,'steel','',2)+rivet(91,11,1.8)+rivet(133,11,1.8),{display:[224,160]});
panel('specimen-card','标本信息笺','道具详情、说明和材料条目','象牙纸与细铜丝',[176,222],
  tile(8,10,160,196,7,'amberwood','timber',4)+tile(14,15,148,183,4,'paper','',2)+
  rect(20,21,136,170,3,'none','#c0a57b',.9)+line('M29 129h118m-112 5h28m57 0h19','#cbb087',1.1)+
  leaf(141,178,.62,49)+leaf(146,178,.44,83)+cap(15,16)+cap(161,16,-1),{display:[122,154]});
panel('fair-banner-card','山谷集会海报','活动入口与剩余时间','宽幅织物与硬木',[224,160],
  bevel('M15 15H209V136L196 133 184 140 169 136 156 140 140 136 124 141 109 136 93 141 77 137 60 141 43 135 29 138 15 134Z','linen','weave',3)+
  path('M17 20H207V45Q196 55 185 45Q174 55 163 45Q152 55 141 45Q130 55 119 45Q108 55 97 45Q86 55 75 45Q64 55 53 45Q42 55 31 45Q22 52 17 45Z','clay','#9c6d4d',1)+
  tile(8,9,208,10,4,'bark','timber',2)+line('M26 59v63m172-63v63','#ad9271',1,stitch),{display:[224,160]});
panel('supply-strip','营地物资横栏','显示顶栏资源、图标和数值','湖绿漆木与黄铜',[272,64],
  tile(6,8,260,44,18,'walnut','timber',4)+tile(11,11,250,36,14,'fir','',2)+
  cap(13,13)+cap(259,13,-1)+rivet(19,31,2)+rivet(253,31,2),{display:[272,64],slice:[21,33,20,33]});
panel('dock-rail','营地导航码头','底部功能导航按钮的承托背景','厚木梁与锻铁',[272,72],
  tile(5,14,262,44,6,'walnut','timber',5)+tile(8,8,256,37,7,'bark','timber',3)+
  [17,244].map(x=>tile(x,9,11,42,3,'steel','',1)+rivet(x+5.5,16,1.7)+rivet(x+5.5,43,1.7)).join(''),
  {display:[272,72],slice:[22,33,27,33]});
panel('tool-belt','侧挂工具带','纵向工具栏与附加操作入口','植鞣革与环扣',[72,240],
  bevel('M26 10H46L59 25V203L36 228 13 203V25Z','leather','hidegrain',3)+
  line('M19 29v170l17 19 17-19V29','#f0c99b',1.1,stitch)+tile(18,13,36,23,6,'brass','',2)+rect(24,18,24,11,3,'ink',edge,1)+
  rivet(36,203,3),{display:[54,180]});
panel('lodge-title','护林站门楣','模块标题底板，中央留给动态标题','松木与黄铜',[256,64],
  bevel('M12 16 40 8H216L244 16 238 30 244 44 216 52H40L12 44 18 30Z','amberwood','timber',4)+
  line('M25 18 43 13H210m-165 34H212l17-5','#f8d29b',1.3)+rivet(30,31,3.4)+rivet(226,31,3.4),
  {display:[224,56],slice:[21,46,21,46]});
panel('notice-bubble','野外提示气泡','短提示与定点指引，底尾指向触发物','纸胎与漆边',[210,108],
  bevel('M21 9H187Q199 9 199 21V70Q199 81 188 81H78L54 98 55 81H22Q10 81 10 70V21Q10 10 21 9Z','paper','',3)+
  line('M17 61V23Q17 16 25 16H149','#fff7dd',1.8)+line('M68 79 59 88 60 78','#d4b98c',1.2),{display:[168,86]});
panel('list-tray','索引抽屉','列表滚动区域与项目托底','磨砂钢和素帆布',[256,176],
  tile(5,5,246,160,10,'steel','',4)+rect(13,13,230,144,5,'linen',edge,2)+rect(16,16,224,138,4,'weave')+
  [17,239].map(x=>rivet(x,17,2)+rivet(x,152,2)).join(''),{display:[320,220],scale:4,slice:[25,25,29,25]});
panel('camp-divider','双羽分隔线','将同一面板内的信息区块隔开','黄铜与木饰',[256,48],
  line('M11 24H245','#9d7f59',2)+line('M14 23H242','#f7dcaa',.8)+at(128,24,.43,gem(0,0,1,'fir'))+
  path('M109 24Q98 14 85 19Q91 26 109 24ZM147 24Q157 15 170 19Q164 25 147 24Z','brass','#947949',.8),{display:[192,36]});
panel('receipt-slip','存根回执','显示交易明细、交付清单或结算小计','棉纸与压纹边',[176,222],
  bevel('M15 9H161V198L152 193 143 199 134 193 125 199 116 193 107 199 98 193 89 199 80 193 71 199 62 193 53 199 44 193 35 199 26 193 15 199Z','paper','',3)+
  line('M26 39h124M26 167h124','#b99e77',1.1,stitch)+line('M26 27h17m-17 3h9','#bd9971',1.2)+gem(143,179,.36,'clay'),{display:[132,166]});
panel('reward-dais-panel','奖章绒盒','陈列奖励或价值较高的收藏物','木匣与松绿绒布',[224,160],
  tile(6,7,212,140,14,'walnut','timber',5)+tile(13,13,198,126,10,'brass','',3)+
  rect(19,19,186,113,8,'fir',edge,1.5)+rect(23,23,178,105,6,'none','#b2c390',1.1,stitch)+capSet(9,10,206,131),
  {display:[224,160],slice:[29,31,33,31],originalPath:'src/assets/panels/reward.svg'});
export default panels;
