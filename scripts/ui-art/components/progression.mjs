import {at, bevel, cap, crest, edge, gem, group, leaf, line, oval, path, rect, rivet, specimen, star, stitch, tile} from './studio.mjs';
const items=[];
function entry(id,name,use,material,box,body,options={}) {
  items.push(specimen(id,name,'progression',use,material,box,()=>body,options));
}
function tail(x,y,angle,mat='clay') {
  return at(x,y,1,path('M-11 0H11V31L1 26-10 32Z',mat,edge,1.4)+line('M-7 2v24M7 2v23','#f4d6a7',.85),angle);
}
function coin(x,y,r,mat='fir') {
  return oval(x,y+2,r,r,'#796043',edge,1.6)+oval(x,y,r,r,'brass',edge,1.6)+oval(x,y,r-4,r-4,mat,'#886d4e',1.3)+oval(x,y,r-7,r-7,'none','#f4dc9b',.9);
}
entry('summit-medal','登顶勋章','成就解锁与章节通关','铜章、珐琅与缎带',[128,128],
  group('ribbons',tail(53,78,16)+tail(76,77,-13))+
  group('medal',coin(64,54,38,'lake')+
  path('M34 69 50 48 58 55 72 33 94 66Q67 86 34 69Z','cream','#66766c',1.2)+
  path('M47 54 50 48 58 55 72 33 79 46 73 43 68 50 65 49 57 62Z','#fff4d7')+
  path('M37 68 55 56 60 63 73 50 91 68Q65 83 37 68Z','fir')+star(44,42,4)));
entry('pathfinder-patch','寻径臂章','记录在平面规划中完成的探路成就','染色帆布与绣线',[128,128],
  bevel('M26 25Q64 6 102 25L98 76Q90 95 64 109Q37 96 29 77Z','fir','weave',3)+
  path('M32 30Q64 15 96 30L92 75Q85 91 64 102Q43 91 35 75Z','none','#e7d9aa',1.6,stitch)+
  path('M41 75Q52 64 66 63Q84 61 75 53Q68 45 80 35Q75 45 83 51Q98 66 71 71Q58 74 54 83Z','amber')+
  at(51,56,1,path('M0-22 10-6 6-6 14 6 4 5 4 15-3 15-3 5-14 6-6-6-10-5Z','cream','#677f62',1)));
entry('camp-level-pin','营地等级底章','承载动态等级数字的独立徽记','琥珀珐琅与黄铜',[128,128],
  tail(45,77,22,'fir')+tail(84,77,-22,'fir')+
  bevel('M64 12 77 22 94 24 98 42 108 55 100 71 98 88 79 92 64 104 49 93 32 89 29 73 19 56 29 41 32 25 50 21Z','brass','',3)+
  coin(64,57,31,'amber')+rivet(64,20,2.4)+rivet(64,95,2.4));
entry('rank-laurel','荣誉月桂环','排行榜名次或赛季奖章的叠加环','染色叶片与黄铜',[128,128],
  line('M63 103Q22 93 22 45M65 103Q105 91 106 45','#907345',3.5)+
  [[27,51,.61,-8],[30,65,.64,-28],[37,78,.67,-47],[47,90,.67,-65],[61,97,.64,-85],
   [100,49,.62,62],[98,64,.66,80],[90,78,.66,105],[80,88,.66,124],[66,98,.64,148]].map(a=>leaf(...a,'amber')).join('')+
  gem(64,99,.53,'fir'));
entry('profile-braid','编绳头像框','叠在头像上，圆心透明','麻绳、黄铜与绿漆',[128,128],
  oval(64,63,48,48,'none',edge,11)+oval(64,62,48,48,'none','amberwood',9)+oval(64,62,48,48,'none','#e8d29b',4)+
  `<circle cx="64" cy="62" r="48" fill="none" stroke="#a67d50" stroke-width="6.6" stroke-dasharray="2.5 5" transform="rotate(-22 64 62)"/>`+
  crest(64,102,.65)+cap(23,23)+cap(105,23,-1));
entry('title-scroll','称号卷轴','显示短称号或玩家头衔','棉纸与铜轴',[224,80],
  bevel('M22 18Q65 10 111 15Q157 20 201 13L200 56Q159 64 111 59Q63 54 21 62Z','paper','',3)+
  [17,196].map(x=>tile(x,12,15,52,7,'amberwood','timber',2)+oval(x+7.5,15,6,3,'brass',edge,.8)+oval(x+7.5,61,6,3,'brass',edge,.8)).join(''),
  {display:[168,60]});
entry('skill-socket','技能刻印底框','嵌入方形技能图标，四角固定','磨砂铁与黄铜',[128,128],
  tile(17,15,94,92,14,'steel','',5)+tile(23,20,82,79,10,'brass','',2)+rect(29,26,70,67,7,'ink',edge,1.6)+
  cap(19,18)+cap(109,18,-1)+cap(19,102,1,-1)+cap(109,102,-1,-1));
entry('talent-knot','天赋枝结','天赋树中连接已选择的节点','山毛榉木与琥珀',[128,128],
  line('M28 93Q36 71 62 66Q81 59 88 36M61 66Q55 46 41 34','#70523d',10)+
  line('M28 91Q36 71 62 64Q80 58 87 35M61 64Q54 45 41 33','bark',7)+
  leaf(37,32,.67,-18)+leaf(87,34,.7,49)+leaf(38,84,.56,66)+coin(62,64,16,'fir')+star(62,63,9));
entry('research-tablet','研究经纬章','研究树节点与勘测科技入口','湖绿珐琅与黄铜',[128,128],
  bevel('M64 11 76 21 104 26 99 64 64 105 28 66 23 26 52 21Z','brass','',4)+
  path('M64 20 77 29 95 32 91 62 64 93 37 63 32 32 52 29Z','lake','#58736a',1.1)+
  oval(64,52,21,21,'none','cream',2)+oval(64,52,10,21,'none','cream',1.4)+line('M44 52h40m-37-10q17 6 34 0m-34 20q17-6 34 0','cream',1.5)+
  gem(64,82,.32,'amber'));
entry('star-rating-rail','三星评定托盘','将独立星形奖励放入对应位置','深色皮革和黄铜',[224,76],
  tile(8,13,208,44,20,'leather','hidegrain',4)+rect(13,18,198,34,15,'none','#edcf9a',1,stitch)+
  [64,112,160].map(x=>at(x,35,.88,path('M0-13 4-4 14-3 7 3 8 13 0 8-8 13-7 3-14-3-4-4Z','walnut','#76593f',1.2))).join(''),
  {display:[146,50]});
entry('merit-star','评定金星','与评分托盘组合显示已获得的星','拉丝黄铜',[128,128],
  at(64,61,2.9,path('M0-14 4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z','#866841',edge,1.1))+star(64,58,41));
entry('xp-compass-track','经验刻度槽','承载动态裁切的经验条填充','木、黄铜与皮革',[256,56],
  tile(5,9,246,33,15,'amberwood','timber',4)+rect(15,15,226,20,10,'ink',edge,1.6)+
  [28,68,108,148,188,228].map(x=>line(`M${x} 37v2`,'#fff0bd',1.2)).join('')+rivet(12,25,2)+rivet(244,25,2),
  {display:[192,42],slice:[23,25,23,25],originalPath:'src/assets/progress/xp-frame.svg'});
entry('xp-amber-fill','琥珀经验液','从左向右裁切以表示经验获取','琥珀漆',[256,40],
  rect(3,7,250,25,12,'amber','#976c3e',1.1)+rect(8,10,239,6,3,'#ffedac')+line('M18 27h218','#e5bd70',1),
  {display:[160,25],slice:[13,18,14,18]});
entry('health-reed','生命红绳槽','生命量表与恢复提示','红色药漆与桦木',[240,56],
  tile(8,13,224,27,11,'bark','timber',3)+rect(32,18,190,14,6,'ink',edge,1.2)+
  coin(24,25,17,'clay')+path('M24 33Q8 23 17 18Q21 16 24 21Q29 15 33 20Q36 25 24 33Z','cream','#a7644f',.8),
  {display:[171,40]});
entry('ward-meter','护盾量表','分段护盾显示，中央槽供填充','银钢与蓝绿珐琅',[240,56],
  bevel('M23 13H220L233 26 220 39H22L11 26Z','silver','',3)+path('M31 19H216L223 26 215 33H31Z','ink',edge,1.15)+
  [86,138,190].map(x=>line(`M${x} 20l-5 12`,'#a1b4aa',1.5)).join('')+crest(26,25,.69,'lake'),{display:[171,40]});
entry('cooldown-bezel','计时刻度环','叠加动态扇形、冷却时间或技能图标','黄铜仪表',[128,128],
  oval(64,64,44,44,'none',edge,9)+oval(64,63,44,44,'none','brass',7)+
  Array.from({length:12},(_,i)=>at(64,63,1,line(i%3?'M0-42v4':'M0-46v10',i%3?'#e7d5a3':'cream',i%3?1.5:2.7),i*30)).join('')+
  path('M58 12h12l-6 11Z','clay',edge,1.2));
entry('chapter-keyhole','章节解封窗','未解锁章节的锁孔叠加标志','青钢与黄铜',[128,128],
  bevel('M64 15 94 30 103 57 91 85 64 104 36 86 25 58 35 31Z','steel','',4)+
  coin(64,57,28,'amber')+path('M61 58C48 51 59 39 66 43Q78 47 69 58L73 73H56Z','ink','#efd493',1.2)+rivet(64,22,2)+rivet(64,96,2));
export default items;
