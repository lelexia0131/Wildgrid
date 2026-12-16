# 山地测候站

四件独立的山地布景供云海驻营和高山步道扩展使用。百叶箱与风速仪组成观测点，栈阶可接既有卸货栈台，矮山松沿步道错落种植。每个 GLB 含一个与文件同名的索引网格、一个材质、顶点色、烘焙遮蔽和三张内嵌的 256 像素图集。完整的尺寸、字节数和来源见[机器可读索引](catalog.json)。

![四件模型在游戏光照下的正反斜视图](preview.webp)

| 模型 | 三角面 | 朝向与装配 |
| --- | ---: | --- |
| [百叶测候箱](../../../src/assets/3d/highland-station/structures/env_weather_screen.glb) | 3,520 | 检修门朝 +Z。双层屋顶下的百叶门半开，可看到记录鼓。给门前留出检修空间。 |
| [三杯风速仪](../../../src/assets/3d/highland-station/instruments/env_cup_anemometer.glb) | 2,165 | 表盘朝 +Z。将三脚架放在开阔地，风杯上方留空，可配合气象风筝的收放区。 |
| [单扶手栈阶](../../../src/assets/3d/highland-station/infrastructure/env_trail_steps.glb) | 1,456 | 从 +Z 向 −Z 上行。顶部连接点为本地 (0, 0.260, −0.370)，与卸货栈台踏面等高。扶手在 −X 一侧。 |
| [风剪矮山松](../../../src/assets/3d/highland-station/habitat/env_dwarf_pine.glb) | 7,260 | 主干由 −X 向 +X 弯折，针簇随枝分叉。可放在观测坪的外围，留出仪器与天际线。 |

## 生成、检查与接入

沿用一格一单位、Y 向上、地面 Y=0 的项目坐标。模型均为静态布景。放入玩法格、碰撞或存档系统时，应另行定义玩法数据。可编辑源稿按四个模型函数组织，共用营地几何、木作和植被工具。[建模源稿](../../../scripts/art-3d/highland-station/models.mjs)

在仓库根目录执行以下命令。第一条从源稿和营地图集生成独立 GLB 与索引。第二条在 Chrome 中用游戏光照加载独立文件，检查接地、尺寸、三角数、纹理解码和两个角度的像素输出，然后更新本页预览。

```powershell
node scripts/art-3d/highland-station/build.mjs
node scripts/art-3d/highland-station/review.mjs
```

游戏扩展时，在 `src/ui/board3d/landscape.ts` 或 `src/ui/board3d/menuShots.ts` 的布景配置中使用索引里的完整 ID，然后运行下面两条命令。构建器直接按引用从可编辑源稿烘焙所需网格，运行时复用 `camp_single` 的材质和高分辨率图集。独立 GLB 用于复核和跨工具导入。完整的 `npm run art:3d` 同时重建单件和场景包。[环境打包入口](../../../scripts/art-3d/build-environment.mjs)

```powershell
node scripts/art-3d/build-environment.mjs
node scripts/art-3d/review-environment.mjs
```

已用隔离的模式选择场景加入百叶测候箱。场景包从九件变为十件，十件运行网格的变换、顶点、法线、UV、颜色和索引均与单件一致。正式加载器将箱体绑定到营地图集并完成实例化绘制。正式场景沿用原九件布景。
