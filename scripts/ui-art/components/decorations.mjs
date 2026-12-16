import {at, bevel, cap, edge, gem, group, leaf, light, line, oval, path, rect, rivet, specimen, tile} from './studio.mjs';
const items=[];
function entry(id,name,use,material,box,body,options={}) {
  items.push(specimen(id,name,'decorations',use,material,box,()=>body,options));
}
entry('signal-ribbon','信号丝带','面板标题或章节页上缘，可叠加文字','织物与丝线',[240,88],
  group('tails',bevel('M11 39 57 32 68 59 18 71 23 54Z','clay','weave',2)+bevel('M228 39 182 32 172 59 221 71 216 55Z','clay','weave',2))+
  group('folds',path('M42 49 65 62 61 37ZM198 49 176 62 180 37Z','walnut',edge,1.2))+
  group('front',bevel('M36 26Q120 5 204 26L198 51Q119 32 42 51Z','clay','weave',2)+line('M43 29Q119 11 197 29m-150 16q73-16 145 0','#ffd8a1',1)),
  {display:[180,66],originalPath:'src/assets/decorations/ribbon.svg'});
const needles = (x,y,a,s=1) => at(x,y,s,
  line('M0 20Q-2 4 0-20','#6b724c',2.1)+
  [-11,-4,4,11].map((n,i)=>path(`M0 ${n+8}Q-8 ${n+4} ${-8-i} ${n-5}Q-3 ${n-2} 0 ${n+5}Q3 ${n-3} ${8+i} ${n-7}Q8 ${n+2} 0 ${n+8}Z`,'fir','#52705c',.65)).join(''),a);
entry('pine-corner','松针角花','笔记、标题或章末面板的左上角装饰','松针与木枝',[128,128],
  line('M18 106Q26 58 64 37Q88 24 111 20','#795c42',5)+line('M19 105Q28 59 66 37Q84 27 109 21','#c19664',1.7)+
  needles(34,79,-26,.99)+needles(42,65,17,1)+needles(55,48,-20,1.03)+needles(69,39,43,.97)+needles(80,31,22,.83)+needles(94,30,65,.82)+
  [ [46,63],[54,69],[44,74] ].map(([x,y])=>oval(x,y,5.4,5.7,'clay','#996b4d',.7)+oval(x-1.6,y-2,1.5,.9,'#ffe6b9')).join(''));
entry('oak-pair','橡果双结','秋季活动、采集提示与仓库角饰','橡果与木质果托',[128,128],
  line('M55 57Q65 36 69 23m-4 18q6 7 17 15','#73543d',4)+leaf(77,36,.78,75)+
  [[49,66,-19],[78,73,20]].map(([x,y,a])=>at(x,y,1,
    path('M-13-6Q-17 13 0 25Q18 13 15-6Z','amberwood',edge,1.3)+path('M-17-4Q-15-18 0-19Q16-17 19-5Q19 1 13 2H-10Q-18 1-17-4Z','walnut',edge,1.4)+line('m-11-6 3-3m2 4 4-4m1 5 4-4m2 2 4-4','#d8a56e',1.3)+line('M-9 5q0 9 5 13','#f6d59b',1.4),a)).join(''));
function blossom(x,y,s) {
  return at(x,y,s,[0,72,144,216,288].map(a=>at(0,0,1,path('M-3 3C-15 1-15-11-9-16Q-3-20 1-14Q8-18 12-12C16-4 8 2 3 4Z','cream','#bfa57b',.9),a)).join('')+
    oval(0,0,7,6,'amber','#9c794e',1)+oval(-2,-1,1.4,1,'#fff4bf'));
}
entry('meadow-blossoms','草甸花簇','野花节、农场或任务卡的装饰','花瓣、嫩叶与木茎',[128,128],
  line('M29 104Q45 82 65 43m-23 40q18 2 41-13','#68835a',3)+leaf(44,81,.87,-43)+leaf(62,76,.76,58)+leaf(41,96,.62,76)+
  blossom(65,44,1.18)+blossom(86,69,.85)+blossom(45,64,.62));
entry('quill-flourish','羽笔饰件','日志、档案或留言顶部插画','羽毛与黄铜笔尖',[128,128],
  bevel('M27 103Q34 83 38 65Q44 32 92 18Q99 35 88 48L76 51 81 54Q73 71 61 77L50 77 53 81Q44 87 34 89Z','lake','',2)+
  path('M89 23Q63 46 36 86Q37 48 89 23Z','cream','none',0,'opacity=".65"')+
  line('M26 105Q52 59 89 25','#786b51',2.4)+path('M25 107 30 91 38 85 34 96Z','brass',edge,.9));
entry('brass-elbow','锻铜包角','保护窗口四角，可翻转使用','锻造黄铜',[128,128],
  at(22,21,4,cap(0,0))+rivet(64,32,3.2)+rivet(33,66,3.2)+line('M36 50 46 40','#ffe3a1',1.3));
entry('gem-pin','嵌绿石铆钉','固定边框、华丽按钮和徽章','黄铜与绿石',[128,128],
  bevel('M31 49 46 30 79 24 99 43 105 68 85 91 51 99 27 78Z','brass','',3)+
  gem(65,60,2.03,'fir')+rivet(39,52,2)+rivet(90,74,2));
entry('wax-seal','林务局火漆','封印奖励、订单或野外信件','朱红封蜡',[128,128],
  bevel('M24 54Q18 42 31 37Q28 23 43 26Q53 17 62 23Q77 14 85 26Q100 24 100 39Q112 48 104 59Q112 73 100 81Q96 97 82 93Q68 104 58 96Q42 105 34 91Q19 90 24 77Q14 65 24 54Z','clay','',4)+
  oval(64,60,31,31,'clay','#a26049',2)+oval(64,60,26,26,'none','#f2ae81',1.5)+
  path('M63 39 74 55 69 55 79 69 67 67 67 76 60 76 60 67 49 69 57 55 53 55Z','#b66b50','#f3b184',1.4));
entry('trail-pennon','山径队旗','地图章节、营地或队伍标识','湖绿帆布与木杆',[128,128],
  line('M36 106V18','#79543b',6.2)+line('M35 104V20','#d7ac73',2.5)+
  bevel('M39 24Q55 15 72 23Q87 31 105 23L94 41 104 53Q89 63 72 55Q55 47 39 56Z','fir','weave',2)+
  path('M63 36 70 29 78 39 72 38 69 44Z','cream')+oval(36,16,5,5,'brass',edge,1));
entry('field-nameplate','铜边铭牌','地图图例与陈列物名称','拉丝黄铜和奶油珐琅',[224,64],
  bevel('M24 10H200Q200 18 211 20V40Q201 43 200 50H24Q23 43 13 40V20Q22 17 24 10Z','brass','',3)+
  rect(27,16,170,28,5,'linen','#a88d60',1.1)+rivet(20,30,2.2)+rivet(204,30,2.2),{display:[168,48],slice:[23,34,21,34]});
entry('scroll-cap','卷轴轴头','可重复安装在长卷两端的独立饰件','黄铜、木纹与皮革',[128,128],
  tile(48,19,32,89,10,'bark','timber',2)+tile(40,25,48,13,4,'brass','',2)+tile(42,88,44,12,4,'brass','',2)+
  rect(47,41,34,43,5,'leather',edge,1)+line('M51 49l26 10m-26 0 26 10m-26 0 24 10','#e0b789',1.5));
entry('camp-cloud','层云卷','地图与活动页前后景云层','暖白色云絮',[224,112],
  path('M19 75Q14 62 27 55Q37 50 46 53Q48 34 65 30Q83 25 93 37Q103 15 126 19Q144 19 152 39Q170 32 181 43Q186 48 187 54Q207 52 212 68Q217 82 198 88Q181 94 160 88Q142 100 113 91Q85 101 64 87Q37 95 19 81Z','silver','#98afa7',1.2)+
  path('M21 71Q17 54 45 55Q49 31 66 30Q83 28 92 42Q99 22 119 21Q141 19 150 46Q167 34 180 45Q185 49 186 59Q206 54 211 70Q187 84 163 76Q142 89 117 81Q89 89 67 78Q42 87 21 71Z','cream')+
  line('M55 48Q65 32 80 39m23-3q12-15 27-9','#fff9dd',2.7),{display:[168,84]});
const shine=(x,y,r,mat='cream')=>at(x,y,r/12,path('M0-12Q1-2 10 0Q1 2 0 13Q-1 2-10 0Q-1-2 0-12Z',mat));
entry('firefly-spray','萤光微粒','奖励和完成状态的前景粒子层','暖金发光粒子',[128,128],
  [[25,78,3],[42,53,7],[58,73,3],[73,40,5],[87,65,8],[72,91,4],[101,30,3],[103,83,2],[38,98,2],[52,27,3]].map(([x,y,r])=>
    oval(x,y,r*1.65,r*1.65,'#f5c369','none',0).replace('/>',' opacity=".12"/>')+shine(x,y,r,'amber')+oval(x,y,r*.25,r*.25,'#fff3b4')).join(''));
const glow = '<defs><radialGradient id="sun-glow"><stop stop-color="#fff2b6" stop-opacity=".91"/><stop offset=".38" stop-color="#ffd87a" stop-opacity=".46"/><stop offset="1" stop-color="#fac066" stop-opacity="0"/></radialGradient></defs>';
entry('reward-rays','奖励日晕光束','在奖励物体背后低速旋转的底层','暖金透光层',[256,256],
  glow+'<defs><linearGradient id="sunbeam" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffdf8e" stop-opacity="0"/><stop offset=".32" stop-color="#fff0aa" stop-opacity=".62"/><stop offset=".86" stop-color="#ffcb60" stop-opacity=".87"/><stop offset="1" stop-color="#fff2bd" stop-opacity=".47"/></linearGradient></defs>'+
  oval(128,128,120,120,'url(#sun-glow)')+
  Array.from({length:16},(_,i)=>at(128,128,1,path(`M-2-9 -${i%2?7:11}-${i%2?76:108} Q0-${i%2?85:117} ${i%2?3:7}-${i%2?87:110} L3-9Z`,'url(#sunbeam)'),i*22.5)).join(''),{display:[192,192]});
entry('select-orbit','选中流光弧','叠在圆形物品或头像框边缘','清澈湖绿辉光',[128,128],
  line('M19 69A46 46 0 0 1 75 18m35 41a46 46 0 0 1-57 50','#9ed9ba',5,'opacity=".3"')+
  line('M21 62A43 43 0 0 1 69 20m39 47a43 43 0 0 1-39 39','#a9e8cd',2.5)+shine(28,38,8)+shine(101,88,5));
entry('celebration-curls','庆祝卷纸屑','关卡完成和领奖时的前景抛洒层','彩色纸带',[176,144],
  [[29,45,-25,'clay'],[117,29,36,'lake'],[84,92,-14,'amber'],[146,93,60,'fir'],[44,119,30,'berry']].map(([x,y,a,c])=>
    at(x,y,.85,path('M-5-14Q8-16 8-7Q10-3 3 3Q-2 8 4 13L-3 17Q-12 7-5 0Q5-7 0-9L-5-8Z',c,edge,.65)+line('M-3-12Q7-14 6-8',light,1),a)).join('')+
  [[57,31],[151,42],[23,83],[112,117],[91,62],[63,72]].map(([x,y],i)=>at(x,y,1,path('M-2-4 4-3 1 4-4 3Z',i%2?'amber':'clay'),i*34)).join(''),{display:[132,108]});
entry('sunburst-glint','四芒闪光','奖励、宝石与新内容的短时点亮层','半透明琥珀光',[128,128],
  glow+oval(64,65,48,48,'url(#sun-glow)')+at(64,65,1.85,path('M0-22Q2-4 17 0Q2 2 0 25Q-2 2-17 0Q-2-3 0-22Z','#fff0b0'))+shine(93,40,7)+shine(34,87,4));
entry('notebook-lacing','装订穿线','笔记、通行证与收集册的单个装订环','复股麻绳与铜眼',[128,128],
  [39,87].map(x=>oval(x,77,12,14,'brass',edge,1.4)+oval(x,77,6,8,'ink',edge,1.2)).join('')+
  line('M39 76C30 22 90 15 87 76','#765e46',8)+line('M39 74C33 26 87 23 87 74','amberwood',5)+line('M38 62Q39 37 59 36','#ffe1a0',1.5));
entry('rope-knot','绳结结饰','面板接缝、地图边缘或背包扣饰','多股黄麻绳',[144,100],
  line('M13 67Q47 56 67 33Q87 18 97 35Q107 58 82 66Q62 71 57 56Q51 38 65 33Q81 26 90 49Q101 70 133 67','#6c5139',10)+
  line('M13 65Q47 54 67 31Q87 16 97 33Q107 56 82 64Q62 69 57 54Q51 36 65 31Q81 24 90 47Q101 68 133 65','amberwood',7.4)+
  line('M15 64Q48 53 68 30Q86 18 96 33M59 51Q53 36 66 31Q80 26 88 47','#f8deb0',1.8),{display:[86,60]});
entry('trail-cairn','石堆路记','活动里程碑与路径章节装饰','河石与苔藓',[128,128],
  bevel('M18 84Q21 73 39 72L78 69Q104 70 112 88L101 96 51 99 22 94Z','steel','',2)+
  bevel('M28 64Q34 55 46 54L77 52Q94 52 102 64L91 75 53 78 30 73Z','silver','',2)+
  bevel('M42 48Q44 38 55 35L74 32Q85 34 91 45L85 53 53 57 43 53Z','sage','',2)+
  bevel('M57 28Q60 19 71 21L80 28 76 34 58 34Z','cream','',1)+leaf(28,83,.43,-35));
entry('camp-lantern-glow','提灯光罩','可叠在灯光或角色肖像后面的局部暖光','漫射灯光',[128,128],
  glow+oval(64,64,61,61,'url(#sun-glow)')+oval(64,64,34,34,'url(#sun-glow)')+shine(65,64,11));
entry('contour-wash','营地等高线衬底','手册、地图与规划页面的大面积淡色底图','素纸与勘测油墨',[256,176],
  rect(2,2,252,172,9,'paper','#bba17b',1.2)+
  '<g opacity=".37">'+
  Array.from({length:9},(_,i)=>line(`M4 ${25+i*11}Q30 ${7+i*10} 52 ${25+i*9}T103 ${17+i*10}Q131 ${2+i*10} 157 ${22+i*12}T208 ${17+i*13}Q234 ${4+i*12} 252 ${12+i*11}`,'#a0a384',i%3?.65:1.4)).join('')+'</g>'+
  line('M10 138Q45 128 62 133T112 117Q135 105 163 120T246 100','#b1cdb8',4)+line('M11 137Q45 127 62 132T112 116Q135 104 163 119T246 99','#d2d9bd',1.6),
  {display:[384,264],scale:4});
export default items;
