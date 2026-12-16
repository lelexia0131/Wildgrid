import {at, bevel, cap, capSet, edge, gem, group, leaf, light, line, oval, path, rect, rivet, specimen, star, stitch, tile} from './studio.mjs';
import {relief} from './controls.mjs';
const items=[];
function entry(id,name,use,material,box,body,options={}) {
  items.push(specimen(id,name,'inventory',use,material,box,()=>body,options));
}
entry('pack-slot','背包衬格','承托单件物品或空置背包格','鞍革与粗帆布',[128,128],
  group('pocket',tile(12,12,104,98,14,'leather','hidegrain',5)+rect(19,19,90,83,9,'ink',edge,1.8)+rect(23,23,82,75,6,'weave'))+
  group('stitching',rect(16,16,96,90,10,'none','#e9bf8e',1.25,stitch)+cap(15,15)+cap(113,15,-1)));
entry('stall-plinth','摊位展示台','托起商店、奖励或收藏物品','榉木、黄铜与湖绿漆',[224,112],
  bevel('M20 57 42 39H182L204 56V72L191 79H33L20 72Z','fir','',4)+
  bevel('M11 47 34 27H190L213 47V57L203 63H21L11 57Z','bark','timber',3)+
  path('M13 47 36 29H189L211 47Z','amberwood','#b18350',.9)+
  line('M18 50H206','#ffdfa0',1.6)+rivet(34,69,2.2)+rivet(190,69,2.2),{display:[168,84]});
entry('price-ticket','穿绳价格签','显示动态价格，保留绳眼和商品侧朝向','厚纸与棉绳',[208,80],
  path('M23 36Q8 12 13 11Q21 7 38 31','none','#7e6b4b',3.4)+line('M23 34Q10 11 14 12Q20 11 34 29','#e4ca90',1.6)+
  bevel('M25 39 49 14H193V60H49Z','paper','',3)+oval(42,38,5.3,5.3,'brass','#9a8257',.9)+oval(42,38,2.5,2.5,'ink')+
  line('M57 21H185m-128 32H185','#ccb18a',.9,stitch),{display:[130,50]});
entry('quantity-pouch','叠放数量贴','叠在格子一角显示物品数量','黑茶色皮革',[160,80],
  bevel('M21 19Q25 14 33 14H131Q141 14 142 23L146 50Q147 59 137 61L30 64Q18 63 17 54Z','walnut','hidegrain',3)+
  line('M24 28Q24 22 32 22H133m6 24 1 7-9 2H36','#e1b582',1.2,stitch)+rivet(27,40,2),{display:[68,34]});
entry('discount-pennant','折扣垂旗','承载折扣或促销文字','朱红帆布',[128,144],
  bevel('M23 13H105V121L63 103 23 122Z','clay','weave',3)+
  line('M30 21v90l33-15 33 14V21','#f6d3a1',1.3,stitch)+tile(15,12,98,10,4,'brass','',2)+rivet(24,17,1.8)+rivet(103,17,1.8),{display:[64,72]});
entry('free-sample','试用品挂牌','免费试用或赠品提示，左侧叶徽','竹片与棉线',[184,80],
  bevel('M14 23 29 13H153L171 36 154 58H29L14 50Z','sage','weave',3)+
  leaf(38,37,.69,41,'cream')+line('M59 21v31','#dee4a7',1.3,stitch)+rivet(158,36,2.5),{display:[115,50]});
entry('stock-limiter','限购计数封条','显示剩余购买次数或限购提醒','铅封与牛皮纸',[208,80],
  bevel('M14 19H166L190 36 168 57H14L20 47 14 39 20 31Z','paper','',3)+
  line('M35 24v27','#bb9572',1,stitch)+oval(175,38,14,13,'steel',edge,1.15)+
  line('M170 34v8m5-8v8m5-8v8','#e6ebd5',1.6),{display:[130,50]});
entry('equip-clasp','已装备扣章','装备中的格子角标','黄铜、墨绿珐琅',[128,128],
  bevel('M29 22H99L92 75 64 101 36 75Z','brass','',4)+path('M36 29H92L85 70 64 90 42 70Z','fir',edge,1.15)+
  relief('confirm',64,55,.98)+rivet(46,33,1.8)+rivet(82,33,1.8));
entry('favorite-rivet','收藏星钉','收藏物品或常用配方的格角记号','珐琅、黄铜',[128,128],
  at(63,63,1,path('M-38-27 13-34 37-14 33 24-3 33-34 12Z','leather',edge,1.8))+
  oval(64,61,27,26,'brass',edge,1.6)+oval(64,60,21,20,'berry','#8c6f5e',1.2)+star(64,59,15)+rivet(37,40,2.4));
entry('slot-corners','选中夹角','在任意物品图上叠加选中边角','抛光黄铜',[128,128],
  [ [16,16,1,1],[112,16,-1,1],[16,112,1,-1],[112,112,-1,-1] ].map(([x,y,sx,sy])=>
    `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">`+
    path('M0 9Q0 0 9 0H27L22 7H12L7 12V22L0 28Z','amber',edge,1.4)+line('M2 8Q3 2 10 2H22',light,1.4)+rivet(6,7,1.6)+'</g>').join(''));
entry('recipe-folio','合成配方页','打开合成公式或查看配方成分','纸与藏蓝亚麻',[128,128],
  bevel('M25 23 88 13 105 25 103 93 37 109 22 97Z','lake','weave',4)+
  path('M32 25 89 17 99 25 39 38Z','cream',edge,1.15)+path('M39 38 99 26 98 88 39 102Z','paper',edge,1.15)+
  line('M48 80 85 71m-37 15 28-7','#bda481',1.4)+gem(68,57,.78,'fir')+rivet(30,33,2.1));
entry('dismantle-bin','分解零件盘','分解预览和回收材料入口','铆钉钢盘与木柄',[128,128],
  bevel('M16 55 37 38 112 49 106 90 85 103 24 90Z','steel','',3)+
  path('M18 55 37 40 109 50 87 65Z','ink',edge,1.2)+path('M29 58 39 47 97 52 86 61Z','walnut',edge,1)+
  at(61,45,.65,path('M-17-12-6-6 4-16 12-11 9-4 3 0-7 12-15 8-5-3Z','silver',edge,2))+
  rivet(29,65,2.5)+rivet(82,74,2.5)+line('M27 83 81 94','#b6c5b7',1.3));
entry('merchant-awning','商品棚檐','商品分类顶部与摊位卡片上沿','染色帆布与木杆',[224,88],
  [0,1,2,3,4,5].map(i=>{
    const x=16+i*32;
    return path(`M${x+9} 15h24l8 27v12q-15 17-32 0V42Z`,i%2?'linen':'clay',edge,1.2)+
      line(`M${x+2} 43h28`,'#f8d3a1',1.1);
  }).join('')+tile(21,10,182,9,3,'bark','timber',2),{display:[168,66]});
entry('delivery-wrap','打包封带','标志待寄出或订单锁定的一组物品','皮条、麻绳与蜜蜡',[128,128],
  bevel('M23 41 69 25 104 45 59 65Z','paper','',1)+bevel('M23 41 59 65V102L23 79Z','bark','',1)+
  path('M59 65 104 45V81L59 102Z','amberwood',edge,1.4)+path('M39 36 46 34 86 52V89L78 92V56Z','leather',edge,.9)+
  line('M23 59 59 82 104 62','#8e7750',3)+line('M23 58 59 81 104 61','#e6ce92',1.4)+gem(79,73,.45,'clay'));
const qualities=[
  ['common','普通','bark',0],['rare','稀有','lake',1],['epic','史诗','berry',2],['legendary','传说','amber',3],
];
for(const [key,name,material,tier] of qualities) {
  const rim=rect(19,18,90,90,11,'none',edge,11)+rect(19,17,90,90,11,'none',material,8)+rect(23,21,82,82,8,'none','#fff0be',1.4);
  const corners=tier===0?[rivet(22,20,2),rivet(106,104,2)].join(''):capSet(16,15,96,96);
  const trim=tier>=1?gem(64,17,tier===1?.42:.63,material):'';
  const wings=tier>=2?at(20,80,.75,path('M0 15-11 4-8-10-3-4-1-15 3-6 7-11 5 5Z','brass',edge,1.3))+
    at(107,80,.75,path('M0 15 11 4 8-10 3-4 1-15-3-6-7-11-5 5Z','brass',edge,1.3)):'';
  const crown=tier===3?path('M40 17 36 6 50 12 56 3 64 10 72 3 78 12 92 6 88 17 78 21H51Z','brass',edge,1.1)+gem(64,14,.42,'clay'):'';
  entry('quality-'+key,name+'道具边框',name+'品质的透明叠加边框','木作与珐琅',[128,128],rim+corners+trim+wings+crown,
    {display:[64,64],quality:name,...(tier?{variantOf:'quality-common'}:{})});
}
export default items;
