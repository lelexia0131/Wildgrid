# 三维资产的制作、接入与保护

[全库文件、稳定 ID、用途、包围盒、面数、材质和源稿摘要](inventory.md) · [造型与配色](art-direction.md) · [营地环境库](environment/README.md) · [山地测候站](highland-station/README.md)

## 从可编辑源到游戏

| 内容 | 修改入口 | 游戏中的使用方式 |
| --- | --- | --- |
| 帐篷、木屋、地面和天空设施、常驻植被、飞鸟 | [模型装配表](../../scripts/art-3d/build-models.mjs)引用各类建模函数。[材质原画](material-source.png)和[林冠笔触](painted-foliage.png)烘入营地图集 | [棋盘加载器](../../src/ui/board3d/models.ts)按节点 ID 建立实例批次。设施附属件由[设施摆放](../../src/ui/board3d/landscape.ts)展开 |
| 独立环境物件及储备 | [环境库构建器](../../scripts/art-3d/build-environment.mjs)、[测候站构建器](../../scripts/art-3d/highland-station/build.mjs) | 单件 GLB 可直接导入查看器。棋盘与菜单中的环境摆位决定精简包内容，使用时复用营地材质 |
| 岩石、远山、测绘建筑和工具 | [岩体](../../scripts/art-3d/build-rocks.mjs)、[高地](../../scripts/art-3d/build-highlands.mjs)、[测绘站](../../scripts/art-3d/build-field-stations.mjs)、[制图工具](../../scripts/art-3d/build-trail-kit.mjs) | 棋盘加载山体和岩石，菜单另加载测绘站和工具。[分镜](../../src/ui/board3d/menuShots.ts)决定摆位与朝向 |
| 地形、水、步道、接触阴影与灯光 | [地形网格](../../src/ui/board3d/terrainMesh.ts)、[室外地貌](../../src/ui/board3d/countryside.ts)、[棋盘场景](../../src/ui/board3d/scene.ts)、[日光与反射](../../src/ui/board3d/models.ts) | 按关卡、图层和画质生成。菜单在[自己的场景](../../src/ui/board3d/menuVistaScene.ts)内调整太阳位置、色温、雾和镜头 |
| 动画与派生图片 | [鸟群](../../src/ui/board3d/birds.ts)、[烟羽](../../src/ui/board3d/smoke.ts)、[营火和水](../../src/ui/board3d/campEffects.ts)、[图标摄影棚](../../scripts/art-3d/studio.ts) | 鸟的身躯和左右翼分别实例化，螺旋桨和旗帜按稳定节点名运动。动态首页与横竖静帧用于后备显示 |

一格边长为 1，Y 向上，+X 为列、+Z 为行。环境件的地面接触点在 Y=0。保留细长件的长轴、建筑正面和对接端高度，在分类图册记录摆放方向。设施沿用 `kind_shape` 和未旋转占格的包围矩形中心。格子碰撞与旋转由 [Engine 几何](../../src/engine/boardGeometry.ts)维护，程序化装饰的避让与高度由场景处理。

环境件使用 `env_用途名` 的稳定小写节点名，单件文件名与 ID 相同。在通常游戏视距检查轮廓，再从背面检查结构与接地。制作索引网格，保留法线、顶点色和 UV。可独立分发的模型内嵌所用贴图；加入实例批次的模型使用已烘焙的变换和一个材质图元。单件图册记录类别、用途、源稿、三轴尺寸、三角面和字节数。摆入棋盘前比较场景绘制调用，另外检查低画质和图标尺寸下的辨识度。

## 变更验证

1. 从清单找到源稿、运行消费者和旧版摘要。修改已有未提交的原件前保留独立副本。已有 Git 原件的重大改模记录提交和文件摘要，复拍时固定相机、光照和视口。
2. 运行对应的定向生成器。用 `npm run test:3d-assets` 检查旧清单与新产物的差异。审阅资产增减与尺寸、材质、摆位变化后，执行 `npm run art:inventory` 更新清单，再执行 `npm run test:3d-assets`。该命令校验 GLB 顶点、索引、材质、解码后的图片、单件图册以及实际场景引用，并报告字节完全相同的文件。
3. 执行 `npm run build` 和 `npm run test:3d-assets -- --dist`。后者按内容摘要核对游戏图片与 GLB，同时检查独立储备是否进入发行资源。JSON 参数通过应用模块打包。实景验收运行 `npm run test:3d`，菜单改动另运行 `node tests/ui/menu-vistas.mjs`。

## 保留用途

- 完整环境包、各单件和精简运行包覆盖不同的导入方式。重复的几何和内嵌纹理支持单件独立使用；正式游戏按场景加载。
- 冒险、沙盒测绘站、地图导入和日记首章在原路径保留八张旧海报。新旧文件名的对应关系在[菜单海报映射](../../src/ui/board3d/menuPosters.json)。沙盒样张 `scenes/chapter-1.webp` 来自摄影棚。制图工具中部分模型用于烘焙菜单图标。
- UI 工作台的[田野道具源稿](../../scripts/art-3d/ui-fieldwork)和[补给道具源稿](../../scripts/art-3d/ui-provisions)生成二维图集。其成品由[工作台索引](../ui-library/README.md)和 `npm run test:ui-art` 单独维护。
- 原始参考 ZIP、可编辑源、历史验证图和安装恢复资料均有溯源用途。SDK、依赖、原生构建缓存及发行副本归对应工具维护。
