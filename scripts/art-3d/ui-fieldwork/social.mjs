import {block,beam,cord,ring,group,sphere,cylinder,turned,silhouette,frontDisc,stud,treeMark,chevron,plank,medalFace,ribbon,star,oak,end,leather,teal,pine,mint,gold,brass,iron,steel,cream,red,ink,sky,indigo,half,tau} from './workshop.mjs';

function peg(g,x,y,z,s,c) {
  const t=group(g,[x,y,z],s);turned(t,[0,0,0],[[.24,0],[.30,.065],[.25,.24],[.16,.37],[.12,.43]],c);
  sphere(t,[0,.55,0],[.20,.21,.17],end);sphere(t,[0,.64,-.025],[.218,.15,.17],leather);
  block(t,[0,.40,.13],[.28,.09,.11],cream,.03);stud(t,0,.25,.21,.031);
  for(const side of [-1,1]){
    sphere(t,[side*.078,.566,.152],[.021,.025,.016],ink);
    sphere(t,[side*.186,.55,.017],[.047,.064,.045],end);
  }
  sphere(t,[.006,.522,.165],[.034,.026,.020],oak);
  if(c===teal){
    const brim=sphere(t,[0,.682,.015],[.25,.045,.211],teal);brim.rotation.z=-.11;
    const cap=sphere(t,[-.018,.715,-.022],[.183,.076,.156],teal);cap.rotation.z=-.13;
    stud(t,0,.717,.133,.029);
  }else {
    ribbon(t,.075,.386,.176,.076,.14,teal).rotation.z=.34;
    sphere(t,[.13,.72,-.10],[.093,.089,.083],leather);
  }
}
export const models=[
  ['trail-companions','结伴巡林','好友或队伍列表','木材',g=>{
    peg(g,-.27,.1,.10,1.29,teal);peg(g,.32,.09,-.11,1.08,red);
    cylinder(g,[0,.055,.015],.60,.56,.09,oak,24);
  }],
  ['camp-conversation','营地对话牌','聊天与未读会话','搪瓷',g=>{
    const t=group(g,[-.17,.66,-.13],1,[0,0,.14]);block(t,[0,0,0],[1.08,.77,.17],gold,.18);
    silhouette(t,[[-.38,-.29],[-.41,-.53],[-.12,-.31]],.13,gold,[0,0,-.04]);
    const q=group(g,[.22,.52,.12],1,[0,0,-.065]);block(q,[0,0,0],[1.22,.87,.23],teal,.20);
    silhouette(q,[[.08,-.37],[.47,-.61],[.39,-.35]],.16,teal,[0,0,-.02]);for(const x of [-.30,0,.30])frontDisc(q,[x,.03,.128],.079,.035,cream);
  }],
  ['dispatch-envelope','火漆信封','邮件收件箱与私信','纸张',g=>{
    const t=group(g,[0,.58,0],1,[-.09,0,-.06]);block(t,[0,0,0],[1.53,1.02,.16],cream,.065);
    for(const side of [-1,1])beam(t,[side*.69,-.43,.094],[side*.10,.02,.094],.015,end);
    silhouette(t,[[-.70,.42],[.70,.42],[.05,-.05],[-.04,-.05]],.041,end,[0,0,.10],.02);
    frontDisc(t,[0,-.075,.17],.169,.070,red,13);treeMark(t,[0,-.075,.22],.26,gold);
  }],
  ['pigeon-post','驿站信鸽','已发出消息或寄送状态','羽毛',g=>{
    sphere(g,[0,.53,0],[.42,.34,.54],steel);sphere(g,[.05,.84,.29],[.28,.29,.25],sky);
    for(const side of [-1,1]){const w=sphere(g,[side*.27,.57,-.04],[.20,.22,.48],indigo);w.rotation.x=-.19;}
    beam(g,[.06,.81,.47],[.06,.78,.68],.094,gold,.012,8);sphere(g,[.248,.89,.42],[.046,.051,.032],ink);
    const tail=sphere(g,[0,.55,-.50],[.24,.10,.39],pine);tail.rotation.x=.23;
    for(const x of [-.15,.15]){beam(g,[x,.14,.09],[x,.31,.08],.037,red);beam(g,[x,.11,-.02],[x,.11,.23],.043,red);}
    cylinder(g,[.02,.21,.18],.092,.092,.43,cream,20,[0,0,half]);ring(g,[.01,.21,.18],.092,.020,red,[0,half,0]);
  }],
  ['guild-totem','护林公会图腾','公会大厅或队伍身份','木材',g=>{
    cylinder(g,[0,.11,0],.58,.64,.20,iron,8);plank(g,[0,.87,0],[.52,1.43,.40],oak);
    for(const side of [-1,1]){const wing=silhouette(g,[[0,.01],[.43,.16],[.80,.34],[.71,.01],[.49,-.13],[.22,-.21],[0,-.20]],.18,teal,[side*.06,1.30,-.04]);wing.scale.x=side;}
    medalFace(g,[0,1.25,.20],.31,teal);treeMark(g,[0,1.25,.402],.47,gold);
    for(const y of [.38,.61])chevron(g,[0,y,.23],.46,cream);
  }],
  ['invitation-stubs','结伴邀请票','邀请好友或组队','纸张',g=>{
    for(const [i,x,y,z,a] of [[0,-.16,.57,-.10,-.22],[1,.13,.62,.08,.12]]){
      const t=group(g,[x,y,z],1,[0,0,a]);silhouette(t,[[-.65,-.27],[-.65,-.13],[-.54,-.04],[-.65,.06],[-.65,.29],[.65,.29],[.65,.08],[.55,0],[.65,-.10],[.65,-.27]],.086,i?cream:end);
      for(const sx of [-.41,.38])for(const sy of [-.16,0,.16])block(t,[sx,sy,.101],[.025,.063,.02],leather,.004);
      if(i)treeMark(t,[0,.015,.111],.45,teal);}
  }],
  ['paper-glider','纸飞机分享','分享蓝图或发送邀请','纸张',g=>{
    const t=group(g,[0,.58,0],1,[-.53,0,-.20]);
    silhouette(t,[[0,.85],[-.73,-.65],[-.12,-.41]],.054,cream,[0,0,0]);
    silhouette(t,[[0,.85],[-.12,-.40],[.01,-.61],[.17,-.35]],.063,end,[0,0,.014]);
    silhouette(t,[[0,.85],[.17,-.36],[.79,-.57]],.056,sky,[0,0,.033]);treeMark(t,[.36,-.23,.111],.26,teal);
  }],
  ['field-sliders','设置拨杆','游戏偏好与控制设置','木材',g=>{
    const t=group(g,[0,.68,0],1,[-.18,0,0]);block(t,[0,0,0],[1.28,1.24,.23],teal,.12);
    for(const [x,y,c] of [[-.37,.14,gold],[0,-.19,cream],[.37,.23,gold]]){block(t,[x,0,.133],[.094,.87,.05],pine,.037);block(t,[x,y,.20],[.24,.18,.11],c,.046);block(t,[x,y,.262],[.117,.035,.016],brass,.006);}
    for(const x of [-.51,.51])for(const y of [-.47,.47])stud(t,x,y,.13,.035);
  }],
  ['rescue-ring','救生圈帮助','帮助说明与支持入口','帆布',g=>{
    const t=group(g,[0,.72,0],1,[.14,0,-.12]);ring(t,[0,0,0],.52,.18,cream,[0,0,0]);
    for(let i=0;i<4;i++){const a=.52+i*half;
      const q=group(t,[0,0,0],1,[0,0,a]);for(const u of [-.11,-.055,0,.055,.11]){
        const m=ring(q,[.515*Math.sin(u),.515*Math.cos(u),0],.181,.037,red);m.rotation.set(0,half,-u);}}
    const circle=[];for(let i=0;i<=16;i++){const a=i*tau/16;circle.push([.77*Math.cos(a),.77*Math.sin(a),-.01]);}cord(t,circle,.030,end);
  }],
  ['notice-bell','公告铃','公告、新消息与提醒','黄铜',g=>{
    turned(g,[0,0,0],[[.55,.27],[.63,.33],[.62,.40],[.49,.49],[.39,.75],[.33,.99],[.18,1.12],[.06,1.14]],gold);
    sphere(g,[0,.26,0],[.129,.14,.13],leather);ring(g,[0,1.27,0],.13,.044,iron,[0,0,0]);
    ring(g,[0,.45,0],.51,.027,brass);
    for(const x of [-.15,.15])ribbon(g,x,1.15,0,.13,.28,teal).rotation.z=x*2;
  }],
  ['trail-gramophone','手摇留声机','音乐设置入口','黄铜',g=>{
    block(g,[0,.20,0],[1.22,.32,1.03],leather,.085);plank(g,[0,.39,0],[1.25,.10,1.08],end);
    cylinder(g,[.08,.47,.1],.42,.42,.075,ink);cylinder(g,[.08,.51,.1],.135,.135,.02,red);
    cord(g,[[-.40,.44,-.28],[-.45,.89,-.23],[-.22,1.03,-.12]],.076,brass);
    const horn=group(g,[-.26,.98,-.10],1,[.86,0,-.21]);turned(horn,[0,0,0],[[.10,0],[.12,.18],[.22,.39],[.43,.57],[.50,.62],[.45,.62],[.37,.54],[.16,.37],[.083,.17]],gold);
    ring(horn,[0,.618,0],.48,.032,end);
  }],
  ['camp-microphone','播音话筒','语音输入与广播','金属',g=>{
    cylinder(g,[0,.10,0],.41,.49,.16,iron);cylinder(g,[0,.42,0],.061,.085,.55,brass);
    const t=group(g,[0,.96,0],1,[-.15,0,0]);block(t,[0,0,0],[.57,.89,.44],steel,.17);
    for(let i=0;i<5;i++)block(t,[0,.26-i*.125,.226],[.39,.047,.032],iron,.018);
    cord(t,[[-.41,.09,0],[-.39,-.40,0],[0,-.57,0],[.39,-.40,0],[.41,.09,0]],.056,brass);
    frontDisc(t,[0,-.66,.02],.09,.10,teal);
  }],
  ['vinyl-side','唱片曲库','背景音乐曲目列表','树脂',g=>{
    const t=group(g,[0,.72,0],1,[.08,0,-.1]);frontDisc(t,[0,0,0],.69,.10,ink);
    for(const r of [.34,.42,.50,.58,.64])ring(t,[0,0,.055],r,.009,iron,[0,0,0]);
    frontDisc(t,[0,0,.073],.25,.045,red);frontDisc(t,[0,0,.104],.04,.018,cream);star(t,[0,.11,.103],.057,gold,4);
  }],
  ['signal-horn','传声喇叭','音效音量或号角通知','黄铜',g=>{
    const t=group(g,[-.23,.53,0],1,[.49,0,-1.1]);turned(t,[0,0,0],[[.14,-.38],[.15,-.30],[.12,-.26],[.15,.02],[.27,.36],[.46,.63],[.51,.67],[.45,.67],[.34,.53],[.19,.28],[.10,.02]],gold);
    ring(t,[0,.67,0],.49,.041,red);cylinder(t,[0,-.10,0],.161,.143,.21,teal);
    cord(t,[[-.12,-.18,0],[-.33,-.17,0],[-.38,-.04,0],[-.17,.09,0]],.045,leather);
  }],
  ['render-projector','营地放映机','画质或画面预览设置','金属',g=>{
    block(g,[0,.54,0],[1.05,.64,.62],teal,.11);cylinder(g,[.63,.58,0],.19,.25,.31,brass,24,[0,0,half]);
    sphere(g,[.796,.58,0],[.051,.15,.15],indigo);sphere(g,[.835,.62,.045],[.009,.038,.028],sky);
    for(const x of [-.29,.27]){frontDisc(g,[x,1.02,0],.27,.14,iron);for(let i=0;i<4;i++){const a=i*half;frontDisc(g,[x+.145*Math.cos(a),1.02+.145*Math.sin(a),.083],.064,.02,cream);}}
    for(const x of [-.38,.37])for(const z of [-.18,.18])block(g,[x,.16,z],[.13,.18,.14],leather,.026);
    for(const x of [-.26,-.08,.10])block(g,[x,.54,.33],[.047,.27,.028],pine,.009);
  }],
  ['archive-loupe','档案放大镜','搜索地图或物品名','玻璃',g=>{
    const t=group(g,[0,.84,0],1,[.15,0,-.57]);cylinder(t,[0,-.64,0],.077,.12,.62,oak,18);
    cylinder(t,[0,-.38,0],.11,.11,.12,brass);frontDisc(t,[0,.11,0],.46,.09,sky);
    ring(t,[0,.11,.059],.46,.057,gold,[0,0,0]);
    cord(t,[[-.30,.17,.070],[-.25,.34,.078],[-.09,.43,.079]],.031,cream);
  }],
  ['sorting-funnel','黄铜筛斗','筛选资源类型','黄铜',g=>{
    turned(g,[0,0,0],[[.095,.05],[.14,.11],[.14,.38],[.22,.46],[.62,.88],[.66,1.01],[.60,1.03],[.55,.88],[.16,.47]],gold);
    ring(g,[0,1.03,0],.62,.047,brass);ring(g,[0,.17,0],.15,.024,teal);
    ring(g,[.59,.85,0],.17,.034,iron,[0,0,0]);for(const x of [-.23,.02,.26])sphere(g,[x,.91,-.04],[.074,.066,.070],teal);
  }],
  ['card-collator','目录索引盒','排序与归档','木材',g=>{
    block(g,[0,.41,0],[1.24,.68,.91],oak,.065);
    for(let i=0;i<4;i++){const y=.65+i*.105,z=.25-i*.18;block(g,[0,y,z],[1.03,.53,.067],i%2?cream:end,.025);block(g,[.30-i*.19,y+.26,z],[.22,.12,.065],i%2?mint:teal,.022);}
    block(g,[0,.42,.48],[.50,.22,.055],brass,.025);block(g,[0,.42,.515],[.37,.12,.033],cream,.013);
  }],
  ['radio-mast','营地信号塔','联网状态与信号强度','金属',g=>{
    for(const [x,z] of [[-.49,.23],[.49,.23],[0,-.48]])beam(g,[x,.04,z],[x*.12,1.49,z*.12],.061,steel,.035,10);
    for(const y of [.44,.81,1.19]){const w=.48*(1-y/1.6);beam(g,[-w,y,w*.47],[w,y,w*.47],.035,iron);}
    for(const y of [.27,.67]){const w=.50*(1-y/1.68);beam(g,[-w,y,w*.46],[w*.60,y+.36,w*.26],.029,teal);}
    sphere(g,[0,1.53,0],[.125,.13,.125],red);cylinder(g,[0,1.76,0],.025,.032,.32,brass);
  }],
  ['cloud-archive','云端档案匣','云存档展示入口','金属',g=>{
    block(g,[0,.24,0],[1.29,.38,.65],teal,.084);block(g,[0,.25,.34],[.86,.09,.042],ink,.024);
    for(const [x,y,z,s] of [[-.43,.55,-.07,.29],[-.14,.69,-.06,.39],[.17,.73,-.09,.37],[.43,.54,-.06,.28]])sphere(g,[x,y,z],[s,s*.85,s*.73],'#cce4db');
    stud(g,.50,.29,.35,.045);chevron(g,[0,.66,.255],.54,teal);
  }],
  ['sync-crank','同步双向轮','同步进度或重试入口','金属',g=>{
    const t=group(g,[0,.72,0],1,[.02,0,0]);
    for(const [i,c] of [[0,teal],[1,gold]]){const side=group(t,[0,0,0],1,[0,0,i*Math.PI]);
      const curve=[];for(let j=0;j<=9;j++){const a=-.12+j*.265;curve.push([.54*Math.cos(a),.54*Math.sin(a),0]);}
      cord(side,curve,.09,c);silhouette(side,[[-.54,.58],[-.56,.20],[-.19,.35]],.097,c,[0,0,-.03]);}
    frontDisc(t,[0,0,0],.20,.13,iron);frontDisc(t,[0,0,.08],.105,.072,steel);
  }],
  ['watch-timer','发条怀表','加载时间或倒计时','黄铜',g=>{
    medalFace(g,[0,.64,0],.56,cream);
    for(let i=0;i<8;i++){const a=i*tau/8;stud(g,.34*Math.cos(a),.64+.34*Math.sin(a),.197,.027);}
    beam(g,[0,.64,.225],[.18,.87,.225],.034,teal,.018);beam(g,[0,.64,.234],[-.19,.70,.234],.037,red,.021);
    stud(g,0,.64,.256,.048);cylinder(g,[0,1.22,0],.128,.12,.13,brass,12);ring(g,[0,1.39,0],.145,.037,brass,[0,0,0]);
  }],
  ['ranger-license','护林员证','账号或玩家身份','皮革',g=>{
    const t=group(g,[0,.68,0],1,[-.13,0,-.11]);block(t,[0,0,0],[1.40,.94,.14],leather,.082);
    block(t,[0,0,.083],[1.24,.79,.055],cream,.042);block(t,[-.30,.03,.126],[.42,.50,.03],mint,.035);
    frontDisc(t,[-.30,.12,.151],.10,.031,teal);sphere(t,[-.30,-.11,.155],[.15,.093,.042],teal);
    for(const [y,w] of [[.18,.43],[.01,.35],[-.15,.38]])block(t,[.25,y,.124],[w,.044,.025],oak,.009);
    cord(t,[[-.13,.45,0],[-.10,.66,0],[.08,.74,0],[.13,.45,0]],.038,teal);
  }],
  ['caution-sign','警示路牌','需要处理的警告','木材',g=>{
    plank(g,[0,.37,0],[.14,.74,.18],oak);
    const t=group(g,[0,.96,0],1,[0,0,-.05]);silhouette(t,[[-.63,-.40],[.62,-.40],[.04,.64],[-.05,.64]],.15,gold,[0,0,-.06],.07);
    block(t,[0,.12,.146],[.105,.34,.05],ink,.03);frontDisc(t,[0,-.19,.146],.064,.035,ink);
    for(const x of [-.46,.46])stud(t,x,-.26,.147,.036);
  }],
  ['approval-stamp','核准印章','操作成功与审核完成','木材',g=>{
    turned(g,[0,0,0],[[.46,.06],[.52,.11],[.51,.22],[.43,.30],[.25,.33],[.14,.44],[.15,.58],[.26,.72],[.23,.88],[.12,.94],[0,.95]],oak);
    cylinder(g,[0,.065,0],.50,.49,.10,teal,24);ring(g,[0,.34,0],.21,.033,brass);
    const tag=group(g,[.45,.09,.35],1,[-half,0,-.25]);block(tag,[0,0,0],[.67,.56,.043],cream,.035);
    cord(tag,[[-.19,.01,.04],[-.065,-.13,.04],[.20,.14,.04]],.044,teal);
  }],
  ['winners-podium','林地排名台','排行榜入口与名次','木材',g=>{
    for(const [x,h,c,symbol] of [[-.53,.53,steel,2],[0,.81,gold,1],[.53,.37,oak,3]]){
      block(g,[x,h*.50,0],[.53,h,.65],teal,.038);block(g,[x,h,0],[.55,.09,.67],c,.025);
      if(symbol===1)star(g,[x,.49,.345],.14,gold);else for(let i=0;i<symbol;i++)block(g,[x+(i-(symbol-1)/2)*.08,h*.48,.345],[.043,h*.35,.03],cream,.009);}
  }],
  ['field-memory','档案存储卡','本地存档槽位','金属',g=>{
    const t=group(g,[0,.64,0],1,[-.16,0,.06]);silhouette(t,[[-.50,-.59],[.50,-.59],[.50,.36],[.28,.62],[-.50,.62]],.16,teal,[0,0,-.06],.055);
    block(t,[-.07,.27,.139],[.66,.42,.059],steel,.04);
    for(const x of [-.27,-.09,.09])block(t,[x,.28,.174],[.065,.23,.022],ink,.009);
    block(t,[0,-.27,.14],[.73,.36,.055],cream,.035);treeMark(t,[.02,-.25,.18],.35,pine);
  }],
];
