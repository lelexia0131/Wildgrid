// Text, figures and selection belong to these isolated design examples.
// Element tuples are [asset ID, label, displayed value].
export const examples = [
  { id:'home', name:'营地主界面', scene:'supply-outpost', title:'松溪营地', subtitle:'溪岸营地  ·  晴',
    rows:[['sky-journal','继续冒险','第 18 天'],['architect-roll','规划营地','沙盒'],['canvas-bedroll','荒野求生','出发']], parts:['trail-primary'] },
  { id:'build', name:'建筑选择', scene:'supply-outpost', title:'建造手册', subtitle:'溪岸设施',
    rows:[['spring-well','山泉井','水源'],['trail-gate','营地门楼','入口'],['glasshouse','玻璃温室','农事'],['windmill','林地风车','生产']], parts:['ranger-window','pack-slot'] },
  { id:'upgrade', name:'建筑升级', scene:'lakeside-garden', title:'温室扩建', subtitle:'湖畔苗圃  ·  设施改良',
    rows:[['glasshouse','玻璃温室','II → III'],['cedar-log','杉木','24 / 18'],['river-stone','河石','16 / 12'],['bronze-cog','铜齿轮','4 / 3']], parts:['journal-dialog','trail-primary'] },
  { id:'resources', name:'资源管理', scene:'supply-outpost', title:'物资账簿', subtitle:'松溪仓储处',
    rows:[['ranger-crown','营地金币','1,280'],['cedar-log','杉木','64'],['river-stone','河石','38'],['wheat-sheaf','麦捆','26']], parts:['supply-strip','ledger-secondary'] },
  { id:'pack', name:'仓库与背包', scene:'supply-outpost', title:'巡护行囊', subtitle:'随身物品  ·  6 / 12',
    rows:[['botanical-press','林地标本压夹','1'],['camp-loaf','营地面包','3'],['trail-water','水壶','2'],['storm-lantern','巡夜提灯','1'],['bush-hat','巡护帽','1'],['field-glasses','野外双筒镜','1']], parts:['pack-slot','quality-common','quality-rare'] },
  { id:'market', name:'营地商城', scene:'lakeside-garden', title:'溪岸集市', subtitle:'今日摊位  ·  农产品',
    rows:[['berry-preserve','莓果蜜酱','48'],['camp-loaf','刚烤好的面包','16'],['fresh-milk','牧场鲜奶','24']], parts:['stall-plinth','ranger-crown','price-ticket'] },
  { id:'quests', name:'任务手册', scene:'lakeside-garden', title:'巡护委托', subtitle:'湖畔育苗圃  ·  今日清单',
    rows:[['ranger-commission','领取温室图纸','已完成'],['plump-carrot','采收新鲜胡萝卜','4 / 6'],['wild-berries','寻找林间莓果','0 / 3']], parts:['dispatch-card','xp-compass-track','xp-amber-fill'] },
  { id:'honors', name:'成就陈列', scene:'cloud-observatory', title:'山径荣誉室', subtitle:'巡护队成就',
    rows:[['summit-medal','山脊行者','勘测三条山径'],['summit-cup','林地之巅','完成山顶观测'],['cloud-route-dial','云海测绘师','发现天空航线']], parts:['stall-plinth','profile-braid'] },
  { id:'event', name:'活动中心', scene:'cloud-observatory', title:'云海观测季', subtitle:'云海营地  ·  季节活动',
    rows:[['cloud-beacon','点亮信标','3 / 5'],['field-glasses','完成远眺','2 / 4'],['cedar-cache','观测物资箱','终点奖励']], parts:['xp-compass-track','xp-amber-fill','signal-ribbon'] },
  { id:'reward', name:'奖励结算', scene:'cloud-observatory', title:'山巅观测完成', subtitle:'远征归来  ·  本次收获',
    rows:[['firefly-vial','萤火采光瓶','1'],['ranger-crown','营地金币','120'],['supply-key','仓库钥匙','1']], parts:['reward-rays','trail-primary'] },
  { id:'profile', name:'玩家档案', scene:'supply-outpost', title:'护林员档案', subtitle:'松溪营地  ·  勘测队',
    rows:[['bush-hat','巡护领队','Lv. 12'],['pocket-compass','勘测山径','18'],['summit-medal','获得勋章','7']], parts:['profile-braid','xp-compass-track','xp-amber-fill'] },
  { id:'settings', name:'设置面板', scene:'supply-outpost', title:'营地设置', subtitle:'声音与显示',
    rows:[['trail-gramophone','音乐音量','65'],['storm-lantern','营地光效','开启'],['field-sliders','界面细节','精细']], parts:['journal-dialog','switch-lantern','range-track','range-knob'] },
];
export const exampleAssetIds = e => [e.scene, ...e.parts, ...e.rows.map(row => row[0])];
