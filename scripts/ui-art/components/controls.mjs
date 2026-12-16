import {at, bevel, cap, edge, gem, group, light, line, oval, path, rect, rivet, specimen, star, stitch, tile} from './studio.mjs';

// Each stamp is drawn around (0,0) on a 40-unit die. Open cuts in a stamp reveal its enamel seat.
export const dies = {
  confirm: 'M-18 0-13-6-4 2 12-17 18-12-3 15Z',
  close: 'M-15-10-9-16 0-6 10-16 16-10 6 0 16 10 10 16 0 6-10 16-16 10-6 0Z',
  back: 'M-19-2-4-16 1-10-5-5Q14-6 18 11Q8 2-5 4L1 10-4 15Z',
  build: 'M-17 11 1-8-4-13 0-18 10-15 17-9 12-3 7-6-9 16Q-12 18-15 15Z',
  upgrade: 'M-17-2 0-18 17-2 11 3 5-3V9H-5V-3L-11 3ZM-11 13H11V17H-11Z',
  collect: 'M-18 1-13-2-8 5H6L12-2 18 1 12 13-12 13ZM-3-17H3V-10H9L0 0-9-10H-3Z',
  trade: 'M-17-9H5V-16L18-6 5 3V-3H-17ZM17 10H-5V17L-18 6-5-2V4H17Z',
  refresh: 'M12-10 17-15 18-1 4-3 8-7C0-13-11-7-11 2L-17 4C-18-10-2-21 12-10ZM-12 10-17 15-18 1-4 3-8 7C0 13 11 7 11-2L17-4C18 10 2 21-12 10Z',
  skip: 'M-16-15 4 0-16 15ZM6-14H14V14H6Z',
  sprint: 'M-15-14 1 0-15 14-11 0ZM0-14 16 0 0 14 4 0Z',
  play: 'M-10-17Q-11-19-7-17L16-2Q19 0 16 2L-8 17Q-10 18-10 15Z',
  relocate: 'M-3-13H-8L0-21 8-13H3V-3H13V-8L21 0 13 8V3H3V13H8L0 21-8 13H-3V3H-13V8L-21 0-13-8V-3H-3Z',
  rotate: 'M-15-2C-14-17 7-23 16-9L20-13 19 1 5-2 10-6C4-14-7-12-9-2ZM-10 3 1-3 11 3 0 10ZM-10 5-1 12V19L-10 12ZM2 12 11 5V12L2 19Z',
  survey: 'M-15-7-11-14-4-14-3-6H3L4-14H11L15-7 19 9Q18 16 10 16Q3 16 2 9V4H-2V9Q-3 16-10 16Q-18 16-19 9ZM-14 8A4 4 0 1 0-6 8 4 4 0 1 0-14 8ZM6 8A4 4 0 1 0 14 8 4 4 0 1 0 6 8Z',
  lock: 'M-14-2H-10V-7C-10-22 10-22 10-7V-2H14V16H-14ZM-5-2H5V-7Q5-14 0-14Q-5-14-5-7ZM-3 5V8H-1V12H2V8H3V5Z',
  unfold: 'M-15-10H15V-6H-15ZM-15-2H15V2H-15ZM-11 7H11L0 16Z',
  sell: 'M-18-2-4-16 11-15 15-1 1 14ZM5-9A3 3 0 1 0 11-9 3 3 0 1 0 5-9Z',
  purchase: 'M-20-13H-13L-10-6H17L12 6H-8L-14-8H-20ZM-9 9H11V12H-9ZM-8 17A3 3 0 1 0-2 17 3 3 0 1 0-8 17ZM6 17A3 3 0 1 0 12 17 3 3 0 1 0 6 17Z',
  gift: 'M-17-5H-3V0H-17ZM3-5H17V0H3ZM-14 2H-3V16H-14ZM3 2H14V16H3ZM-2-6Q-19-5-12-15Q-7-21 0-9Q6-21 13-15Q18-7 2-6ZM-4-9Q-9-15-10-12Q-11-9-4-9ZM4-9Q11-9 10-12Q8-16 4-9Z',
};
export function relief(key,x,y,scale=1,mat='cream') {
  const stamp = dies[key] ?? key;
  return at(x,y+1.5,scale,path(stamp,'#5b5542','#575643',2.3,'fill-rule="evenodd"')) +
    at(x,y,scale,path(stamp,mat,'#756549',1.2,'fill-rule="evenodd"'));
}
const actionData = [
  ['camp-confirm','营地确认','确认当前选择','confirm','fir','round'],
  ['camp-close','绳扣关闭','关闭弹窗','close','clay','round'],
  ['trail-return','回径路牌','返回上一级','back','amberwood','direction'],
  ['joiner-build','木工建造','开始建造设施','build','amber','plate'],
  ['lift-upgrade','提升棘轮','升级设施或技能','upgrade','fir','hex'],
  ['basket-collect','收货篮扣','收集产出物资','collect','lake','plate'],
  ['counter-trade','柜台兑换','交换持有物资','trade','amberwood','hex'],
  ['wheel-refresh','循环轮钮','刷新订单或列表','refresh','lake','round'],
  ['trail-skip','越站按钮','跳过本次演示','skip','steel','plate'],
  ['courier-sprint','快行插牌','加速生产或旅程','sprint','amber','direction'],
  ['resume-camp','启程按钮','继续已保存的进度','play','fir','round'],
  ['stake-relocate','定位移桩','移动已选设施','relocate','lake','hex'],
  ['base-rotate','转台按钮','旋转选中的建筑','rotate','steel','round'],
  ['scout-survey','视野调节','切换勘察视野','survey','sage','plate'],
  ['gate-lock','门闩锁扣','提示未解锁操作','lock','walnut','plate'],
  ['drawer-expand','折页拉扣','展开更多选项','unfold','leather','direction'],
  ['broker-sell','挂牌出售','出售背包物资','sell','clay','hex'],
  ['market-buy','集市采购','购入选中的商品','purchase','fir','plate'],
  ['parcel-claim','礼物领取','领取已达成奖励','gift','berry','round'],
];
function housing(shape,mat,state) {
  const selected = state === 'selected' || state === 'active';
  let shell, face;
  if (shape === 'round') {
    shell = oval(64,68,47,46,'walnut',edge,1.8) + oval(64,62,47,45,'brass',edge,1.8);
    face = oval(64,62,38,36,mat,'#796b4e',1.7) + line('M32 54Q39 31 60 30',light,2) + line('M37 83Q62 105 87 85','#554f40',1.2,'opacity=".45"');
  } else {
    const forms = {
      hex:['M39 18H89L110 45V79L88 106H40L18 80V45Z','M42 26H86L102 48V76L84 98H44L26 76V49Z'],
      plate:['M31 19Q24 19 21 28L15 77Q14 89 25 96L36 104H92L103 96Q113 88 112 78L108 31Q107 20 96 19Z','M35 27H92Q99 27 100 34L104 77Q105 84 97 90L89 96H39L30 89Q23 84 24 78L29 35Q30 27 35 27Z'],
      direction:['M12 58 37 25Q40 22 46 22H97Q106 22 107 32L113 88Q113 97 104 98H45Q39 98 36 95L13 69Q9 64 12 58Z','M21 61 43 31H96Q99 31 100 35L105 86Q105 90 100 90H45L21 66Z'],
    };
    const [outer,inner] = forms[shape];
    shell = bevel(outer,'brass','',5);
    face = path(inner,mat,'#74674e',1.4) + (mat === 'amberwood'?path(inner,'timber'):'') + line(shape==='direction'?'M25 60 45 34H78':'M34 39 41 29H74',light,1.8);
  }
  const engraving = shape==='round'
    ? line('M26 48q3-8 9-14m1-1 3-3M93 89l-3 3m-2 1-4 3','#e8cf97',1.15)
    : line(shape==='direction'?'M34 45l6-8m46 49h7l4-4':'M33 49l2-6m51 45 6-5','#e8cf97',1.15);
  const indicator = selected ? gem(64,89,.55,'amber') : '';
  const glint = state==='active' ? path('M87 28Q88 35 94 36Q88 37 87 44Q86 37 80 36Q86 35 87 28Z','#fff5ce') : '';
  return group('casting',shell+face) + group('fastenings',engraving+rivet(64,23,1.8)+rivet(64,101,1.8)) +
    group('indicator',indicator+glint);
}
const controls = actionData.map(([id,name,use,key,mat,shape])=>
  specimen(id,name,'controls',use,'珐琅与黄铜',[128,128],state=> housing(shape,mat,state)+group('stamped-symbol',relief(key,64,60,1.36)),{interactive:true}));
function control(id,name,use,box,draw,more={}) {
  controls.push(specimen(id,name,'controls',use,'营地木作与五金',box,draw,{interactive:true,...more}));
}
const selected = state=>['selected','active'].includes(state);
control('trail-primary','巡林主按钮','承载主操作的动态文字',[240,80],s=>
  group('base',tile(7,10,226,56,19,'brass','',5)+tile(12,13,216,47,15,'fir','',2))+
  group('carved-endcaps',cap(15,16)+cap(225,16,-1)+line('M23 51Q24 56 29 56H207','#b0ca9d',1)+rivet(23,36,2)+rivet(217,36,2))+
  (selected(s)?gem(120,58,.28,'amber'):''),
{display:[156,52],slice:[28,30,25,30]});
control('ledger-secondary','账册副按钮','承载次操作的动态文字',[240,80],s=>
  group('leather',tile(9,11,222,54,10,'leather','hidegrain',4))+
  group('sewn-label',tile(19,15,202,44,7,'linen','weave',2)+rect(23,19,194,36,4,'none','#aa885c',1,stitch)+rivet(16,39,2)+rivet(224,39,2))+
  (selected(s)?star(216,20,4):''),{display:[144,48],slice:[24,29,25,29]});
control('switch-lantern','提灯拨杆','切换二元设置；旋钮位置表示开关',[168,88],s=>{
  const x=selected(s)?112:56;
  return group('housing',tile(13,15,142,55,27,'brass','',4)+rect(21,22,126,39,20,'ink',edge,1.4)+line('M35 54H129','#b9c4a6',1.5))+
    group('slider',oval(x,44,25,24,'#6e624b')+oval(x,40,24,23,selected(s)?'amber':'silver',edge,1.4)+oval(x,39,18,17,'none','#fff0c5',1.3)+relief('M0-9 6 4Q7 10 0 12Q-9 10-7 5Z',x,39,.7));
},{display:[76,40]});
control('check-stitch','缝线勾选框','标记可多选的选项',[128,128],s=>
  tile(24,23,80,77,15,'leather','hidegrain',4)+rect(30,29,68,65,10,'none','#ffde99',1.6,stitch)+
  tile(38,37,52,48,8,selected(s)?'fir':'linen','weave',2)+(selected(s)?relief('confirm',64,60,1):''),{display:[40,40]});
control('radio-dial','罗盘单选孔','选择互斥的方案',[128,128],s=>
  oval(64,68,40,39,'#72553c',edge,2)+oval(64,63,40,39,'brass',edge,2)+oval(64,63,31,30,'walnut','#ffe3a0',1.5)+
  oval(64,64,23,22,'linen','#6e5945',1.8)+(selected(s)?oval(64,63,15,14,'fir','#666a4b',1.2):''),{display:[40,40]});
control('range-track','刻度滑轨','连续值滑块的底轨，配合独立滑钮',[240,60],()=>
  tile(8,13,224,28,12,'brass','',3)+rect(19,20,202,11,5,'ink','#826d4e',1.2)+
  line('M26 34v3m23-3v2m23-2v2m24-2v2m24-2v3m24-3v2m24-2v2m24-2v2m22-2v3','#90794f',1.4),
{display:[160,40],interactive:false});
control('range-knob','黄铜调节滑钮','连续值控制的拖动头',[128,128],()=>
  bevel('M37 37Q37 27 47 27H80Q91 27 91 38V68L67 96Q64 100 61 96L37 69Z','brass','',4)+
  tile(43,33,42,34,8,'fir','',2)+line('M55 42v15m9-15v15m9-15v15','#e2d7ae',2.8)+rivet(64,78,3),{display:[36,36]});
control('abacus-stepper','双向计数拨珠','数量步进器两端减量和增量的命中区',[240,80],()=>
  tile(7,12,226,53,15,'walnut','timber',4)+tile(49,18,142,39,7,'paper','',1)+
  tile(15,18,34,39,10,'steel','',2)+tile(191,18,34,39,10,'fir','',2)+
  line('M23 37h17m159 0h18m-9-8v16',light,3.3),{display:[144,48]});
control('list-pocket','选项口袋','显示下拉字段与展开指示',[240,80],s=>
  tile(8,12,224,53,9,'leather','hidegrain',4)+tile(14,16,177,41,5,'paper','weave',2)+
  line('M199 18v38','#f1c493',1,stitch)+at(211,38,1,path(selected(s)?'M-10 5 0-6 10 5Z':'M-10-5 0 6 10-5Z','cream',edge,1.1)),
{display:[168,56]});
control('file-tab','索引页耳','可点击的章节页签',[190,80],s=>
  bevel('M11 61 24 25Q26 17 36 16L147 12Q157 12 161 20L177 58 180 65H11Z',selected(s)?'amber':'linen','weave',3)+
  line('M20 57 30 27Q32 22 39 22L148 18','#ae8e65',1.2,stitch)+rivet(154,38,2.5),{display:[108,46]});
control('page-pebbles','页码石子','三页浏览时的当前页提示',[180,76],s=>
  tile(12,19,156,35,17,'walnut','timber',4)+[48,90,132].map((x,i)=>oval(x,36,11,10,'ink','#d4b381',1)+oval(x,35,i===(selected(s)?1:0)?8:5,i===(selected(s)?1:0)?7:4,i===(selected(s)?1:0)?'amber':'silver')).join(''),{display:[90,38]});
export default controls;
