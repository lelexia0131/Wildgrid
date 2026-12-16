# 野格 · 护林营地

[三维资产总清单](inventory.md)覆盖游戏模型、储备、材质、派生图和可编辑源。新增物件的尺度、命名及验证命令见[资产制作与接入](asset-workflow.md)。[精修前后同镜位实拍](previews/field-stations-comparison.webp) · [山地测候站四件套](highland-station/README.md)

建筑、地貌、渲染和复拍标准见[护林营地美术规范](art-direction.md)。[关卡全景](previews/ranger-clearing.webp) · [木屋近景](previews/ranger-details.webp) · [转向观察](previews/ranger-reverse.webp)

环境模型库提供 27 件可独立摆放的 GLB。进入「开始冒险」可看到带山林招牌的补给屋、货车与悬灯。地面关卡的草径旁有金心雏菊，林下可见斑点红菇，部分关卡外围设有补给点。[环境模型与使用说明](environment/README.md) · [模式选择实景](previews/environment-trailhead.webp) · [第 15 关棋盘外景](previews/environment-board.webp)

每次进入关卡默认打开实景营地。点“平面规划”可切换到方便数格和摆放的棋盘，两种视图共享对局。第一关在玩家实际棋盘上先示范、再引导手动切换。图纸使用平面图案。

首页、模式选择、沙盒各步骤、本地地图、荒野求生和日记各章都有实时三维镜位。模式页的路标、沙盒的测绘站、导入页的小舟和求生页的营火各自标记一处营地。菜单镜头缓慢移动，云、水面和部分道具有独立运动。开启系统“减少动态效果”后画面静止，切到后台会停绘。[两处营地的动态实录](previews/menu-vistas-motion.webp) · [模式选择实拍](previews/menu-trailhead.webp) · [沙盒测绘站实拍](previews/menu-survey.webp)

游戏外景从近岸树林延伸到两道山脊。山腰分布云杉和落叶松，幼冷杉沿等高线生长，较高处留有矮桧与岩壁。[第 30 关山地实拍](previews/highland-horizon.webp)

## 改模型与美术

| 内容 | 维护位置 |
| --- | --- |
| 四种营帐、L 形木屋与地面设施 | [帐布和支架](../../scripts/art-3d/canvas-camps.mjs)，[护林站](../../scripts/art-3d/ranger-lodge.mjs)，[其他地面设施](../../scripts/art-3d/trail-facilities.mjs) |
| 气球、飞艇、螺旋桨与风筝 | [天空设施](../../scripts/art-3d/sky-facilities.mjs) |
| 针阔叶树、果树、白桦、垂柳、花草与林下装饰 | [自然物建模](../../scripts/art-3d/nature.mjs)，[枝干与冠团](../../scripts/art-3d/broadleaf.mjs) |
| 长椅、背包、果筐、柴捆、蕨丛和风铃草 | [营地物件](../../scripts/art-3d/camp-props.mjs)，[鸟种与物件近景](previews/camp-birds-and-props.webp) |
| 燕子、喜鹊、加拿大雁和大蓝鹭 | [燕子体型](../../scripts/art-3d/nature.mjs)，[鸟体与翼形](../../scripts/art-3d/birds.mjs)，[飞行与出场时间](../../src/ui/board3d/birds.ts) |
| 六组原创岩体、坡脚和矿物纹理 | [岩体生成器](../../scripts/art-3d/build-rocks.mjs) |
| 高山树种、矮桧与节理岩壁 | [山地模型](../../scripts/art-3d/build-highlands.mjs) |
| 路标、遮阳篷、独木舟、水准仪、测量杆与制图工具 | [野外测绘站](../../scripts/art-3d/build-field-stations.mjs)，[测绘桌、地图与罗盘](../../scripts/art-3d/trail-kit.mjs) |
| 各菜单的布景、镜头与动态 | [分镜和道具摆位](../../src/ui/board3d/menuShots.ts)，[实时渲染](../../src/ui/board3d/menuVistaScene.ts) |
| 各关的外景地貌、配色、植被、水岸和山坡 | [关卡外景](../../src/ui/board3d/countryside.ts)，[景观生成](../../src/ui/board3d/landscape.ts)，[地表网格](../../src/ui/board3d/terrainMesh.ts) |
| 光照、材质、镜头、动效与 GPU 生命周期 | [渲染层](../../src/ui/board3d) |
| 实际随游戏分发的模型、材质及渲染图 | [游戏资源](../../src/assets/3d) |
| 构图参考与原始 ZIP | [参考包](references)，两张参考图片只供内部比对 |

每格边长为 1，Y 向上，列向 +X，行向 +Z。设施原点是未旋转占格外接矩形的水平中心，地面在 Y=0。顺时针旋转对应绕 Y 转 −90°。足迹和旋转的唯一来源是 Engine 的 `offsets`。木屋的正厅和侧翼分别沿 L 形的两边设置，空出的第四格可有其他地形。野餐桌的长凳和桌体覆盖双格中的一部分，两格都参与原来的规则判定。

用 Node.js 22+ 和本地安装的 Chrome，在项目根目录执行以下命令。也可设置 `WILDGRID_BROWSER_CHANNEL=msedge` 选用 Edge。素材处理读取本地源文件。

```powershell
npm ci
npm run art:3d
npm run dev
```

`art:3d` 导出本地 GLB、烘焙材质并在真实 WebGL 中渲染 68 张透明设施及地形视图、沙盒场景和首页全景。手册中的多格示例使用同一模型的正俯视图。实景营地的设施卡片使用斜俯视角。平面规划的设施卡片和地形画笔使用与棋盘一致的平面图案。通关图纸沿用平面符号。发布包从 `dist/` 取材。可编辑源、研究记录、原始参考图和验收图片都位于发行资源树以外。

改动制图工具后，用 `node scripts/art-3d/build-trail-kit.mjs` 同步导出 GLB 和六枚透明菜单图标。调整分镜后，运行 `node scripts/art-3d/build-menu-posters.mjs` 更新模式、沙盒、本地地图、营地日记及四个关卡篇章的横竖屏静帧。篇章翻页时使用目标三维场景的首帧淡入，随后接上实时画面。首页后备全景仍可用 `node scripts/art-3d/build-art.mjs --cover` 单独重烘。菜单实拍与动静帧回归可在 `npm run build` 后执行 `node tests/ui/menu-vistas.mjs`。[美术与实物参考](sources.md)

果筐出现在苹果树附近，长椅、背包和柴捆落在小径旁的干燥平地。地面和云海都可能遇到 1～6 只鸟，部分飞行由两个鸟种错开高度和队形经过。首次出现以及相邻两次开场的间隔分别随机取 30～120 秒，只累计可见且允许动态效果的游玩时间。飞鸟与装饰共用真实地形高度，飞行前采样树冠，飞行中在预先计算的航线上插值。[模型对照](previews/camp-style-comparison.webp) · [混合鸟群实录](previews/mixed-flight.mp4)

外景小径从棋盘边缘的空地出发。溪流两侧有足够干岸才架桥，桥头与末块木板共用标高。湖湾小径沿岸转向观景点，树木、倒木与路标在铺好的通道外落地。路面、地形找坡和装饰避让使用[同一条路径](../../src/ui/board3d/footpath.ts)。[桥头和沿岸小径俯视实拍](previews/camp-paths.webp)。

## 状态与操作

React 继续拥有选择、库存、放置预览、撤销历史和当前层。Three.js 消费只读的关卡、设施位置和规则反馈。DOM 格子与 WebGL 共用一台固定 39° 镜头的透视相机，通过含齐次 w 的平面投影对齐，输入继续使用原有控件和 Engine 命令。行列边牌在屏幕空间保持正立。镜头没有存档字段，装饰物没有逻辑格。

普通拖动可从俯视连续降到地平线。缩放比例在环绕时保持稳定。鼠标缩放与双指手势用地面射线锁定指针或手指中点。森林、河床、步道、桥与云层都是场景对象，地形延伸至雾中的远方。相邻水格共享边不绘格线，水深由外岸决定。实景设施栏可贴边收起，隐藏滚动条后仍可通过滚轮、滑动和键盘浏览。选中标记是做深度测试的地面轮廓，多格屋顶保留完整几何。

布旗、桨叶与火苗是独立模型。火焰的五束火舌沿各自高度传播热浪并横向卷曲，余烬从火堆逸出。泳池有镶边池壁、入水台阶、扶梯、救生圈和独立水面。电塔从基础到顶帽连续收尖，绝缘子悬挂在桁架横担上。烟从经过设施旋转变换的烟囱与火堆位置生成。开启减少动态效果或把页面切到后台，可停下环境动画。低画质降低像素密度和外围装饰，关闭方向光阴影及烟雾。WebGL 或资源加载失败会切回经典棋盘。

Windows 的 `wildgrid://` 页面通过本地 `blob:` 读取 GLB 内嵌纹理。`electron/main.cjs` 的连接策略允许同源和这些内存对象。Windows 成品启动测试会检查实际纹理解码和首帧绘制。

按本次要求，地形 ID 统一改为 `rock`。旧外部 WG1 和含旧地形代码的求生挑战可能无法打开。存档写入保护继续保留原始记录。历史测试样本使用独立的比较代码复核改名前后的玩法，客户端只识别当前 ID。

素材许可与工具选型见[来源和研究](sources.md)，验证命令、实测数据和截图见[验收记录](validation.md)。
