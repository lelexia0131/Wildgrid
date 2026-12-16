# 三维资产清单

由 `npm run art:inventory` 生成。模型单位为棋格，尺寸顺序为 X、Y、Z。用途标记来自正式关卡、菜单、设施、鸟群和图标。便携版与运行包中的同一模型共用稳定 ID。

## 文件与制作入口

文本字节数与 SHA-256 统一使用 LF。已替换的菜单海报仍保留原文件，当前游戏分镜使用独立文件名。

| 文件 | 字节 | 内容 | 制作 / 参数使用 | 消费者 / 保留用途 | SHA-256 |
| --- | --- | --- | --- | --- | --- |
| [campsite.glb](../../src/assets/3d/campsite.glb) | 4261452 | 65 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-models.mjs](../../scripts/art-3d/build-models.mjs) | [models.ts](../../src/ui/board3d/models.ts) | 723f80ab3972362c1075e6005d0abfb5b99222b9fbf4ad2c1a0f66d2c1ed7ecf |
| [cedar.webp](../../src/assets/3d/cedar.webp) | 10382 | 480×160 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [board3d.css](../../src/ui/styles/board3d.css) | 1a845f984b2dfb03eed2403ed79602d97e69c069d2db163c4cd46ef794656b48 |
| [environment/env_alder.glb](../../src/assets/3d/environment/env_alder.glb) | 80572 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 8cdc4235a49e6dece0dfe9a600327cc08fda8d7df89335090201dcc9c1eee488 |
| [environment/env_birch_snag.glb](../../src/assets/3d/environment/env_birch_snag.glb) | 88204 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 1f2c8d9dcc662c5825ae77876cd9b72518389a3861c0e38a7b863e92f0ab3a04 |
| [environment/env_canvas_rolls.glb](../../src/assets/3d/environment/env_canvas_rolls.glb) | 122460 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | b311e33e40bee98b3477fbaf01659ecb163045adaf7793fb9101c2d71e6a95ef |
| [environment/env_cargo_cart.glb](../../src/assets/3d/environment/env_cargo_cart.glb) | 126456 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | 2988c8555795c63b072ff72bb38cc8d8f9f9f7a69420042bdd3644f73043d103 |
| [environment/env_creek_ledge.glb](../../src/assets/3d/environment/env_creek_ledge.glb) | 57024 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 0601bc3621b425fd5d4fadf8d97beb70e42502183d7f612a68d95a808ffdee86 |
| [environment/env_daisies.glb](../../src/assets/3d/environment/env_daisies.glb) | 54928 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 121a2d8d8e2aa7eabf5e742390484574a30fd64e1ab57f72a9a12f4ee0788224 |
| [environment/env_fern.glb](../../src/assets/3d/environment/env_fern.glb) | 84784 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 5616fff162c8c7e2df9fca9965cfa385fee183093719fa6c6d0b143ebd47c73d |
| [environment/env_footbridge.glb](../../src/assets/3d/environment/env_footbridge.glb) | 82044 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | a0d588be01a55dc10359442a6ae80ab2084a3aff5680f8c241cfcc84e515c7e8 |
| [environment/env_iris.glb](../../src/assets/3d/environment/env_iris.glb) | 48496 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 0a1a6ea05adc269a8d6b9f866bb7dcda9a88b67fd89f5c13edd606c0e2509948 |
| [environment/env_landing.glb](../../src/assets/3d/environment/env_landing.glb) | 87900 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | 939d7fdbc01bc64dbc4ed959179001df8939098606e0ce48f9dd6967ded2722b |
| [environment/env_lantern_post.glb](../../src/assets/3d/environment/env_lantern_post.glb) | 87048 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | 49c51e948d3f56ba0711fda43404204d433fb6b277165e09f0f0e8fa363ee18d |
| [environment/env_moss_log.glb](../../src/assets/3d/environment/env_moss_log.glb) | 84544 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 7bb35325da515d6d4cbbc04804322929d80de10cfb2052491788e19934bb9c31 |
| [environment/env_nursery.glb](../../src/assets/3d/environment/env_nursery.glb) | 66708 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | 4c578a0165542c74158a17ac34a15a49d837a71e0f7c5876ecbf51345bba1ae9 |
| [environment/env_produce_crates.glb](../../src/assets/3d/environment/env_produce_crates.glb) | 128328 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | 9772b1dc91d81e74ae5fc740aa79c2760ab8e09aaf307f7826e54368dd848bae |
| [environment/env_provision_stack.glb](../../src/assets/3d/environment/env_provision_stack.glb) | 158028 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | 739ba1f2953098578f56f7e8fe84a60443ed27b6dfabf0845c60d2888c9fc754 |
| [environment/env_reeds.glb](../../src/assets/3d/environment/env_reeds.glb) | 62452 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | b418760027d679e171cb2247df199f7705345b2df6d2f6bd6599535ce30e4d5d |
| [environment/env_root_bank.glb](../../src/assets/3d/environment/env_root_bank.glb) | 59368 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 348710859c72b745fd68e66e2874b6d904a7fba20bb4a5a4a43962ec22466586 |
| [environment/env_rope_reel.glb](../../src/assets/3d/environment/env_rope_reel.glb) | 76236 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | 9d46e1c303886f3620992a716dfabb2e4c69c6e66e3bbc1b5582562211b9ae47 |
| [environment/env_stepping_stones.glb](../../src/assets/3d/environment/env_stepping_stones.glb) | 49732 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | 8bf07390507fd5e649a5f5f9709c51687fdc36d8986ecdeecd9e7348d1e21847 |
| [environment/env_supply_shed.glb](../../src/assets/3d/environment/env_supply_shed.glb) | 269620 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | f15291cf36989e5e440cd4668fe5f85986af9cabf99efb3c55e02c9d6209e61c |
| [environment/env_survey_trestle.glb](../../src/assets/3d/environment/env_survey_trestle.glb) | 69672 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | d7b9790b321a56c0d3128886eca49cdcd974179e14c55d9f4e69c0ceba7f9013 |
| [environment/env_timber_stack.glb](../../src/assets/3d/environment/env_timber_stack.glb) | 88376 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | f7616a0601cdea2b115cc7a602100ea9e0e91061b6ea7a23b604ee25b3856a3f |
| [environment/env_toadstools.glb](../../src/assets/3d/environment/env_toadstools.glb) | 63672 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | [catalog.json](environment/catalog.json) | e74f473cc723eea971b9f02acc2c7a5bb4557a2c8cda550f2080751b6ccae357 |
| [environment/env_water_barrels.glb](../../src/assets/3d/environment/env_water_barrels.glb) | 82760 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | [catalog.json](environment/catalog.json) | e32bf30e0415200a013283de552e1a7f2fcf5708b79524c92d1d5ce557910125 |
| [environment/env_waterwheel.glb](../../src/assets/3d/environment/env_waterwheel.glb) | 88596 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | cd895eb29097078b3c179bbb4d4a4148b01d755ddceaf9e2ca4ab82c44e8d648 |
| [environment/env_well.glb](../../src/assets/3d/environment/env_well.glb) | 116568 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | ca50845692dffee00e003caedde1d397a6e9f1bd670bc8c4d4f35528293f8e29 |
| [environment/env_work_awning.glb](../../src/assets/3d/environment/env_work_awning.glb) | 74836 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | [catalog.json](environment/catalog.json) | 7054cbdc26810c2edf17fcfaa185f9322f546f091299ed2a86238e5513182c58 |
| [field-environment-runtime.glb](../../src/assets/3d/field-environment-runtime.glb) | 882364 | 13 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-environment.mjs](../../scripts/art-3d/build-environment.mjs) | [models.ts](../../src/ui/board3d/models.ts) | 9896b879c8057a6ca5b574e9a0e4f7a9a083feea524059b57e8ad0701f489635 |
| [field-environment.glb](../../src/assets/3d/field-environment.glb) | 1717888 | 27 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-environment.mjs](../../scripts/art-3d/build-environment.mjs) | [viewer.mjs](environment/viewer.mjs) | 26158aadc1063947669866fb9b03672119d0aceac5667a052e23b9d57bf1ce63 |
| [field-stations.glb](../../src/assets/3d/field-stations.glb) | 320196 | 5 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-field-stations.mjs](../../scripts/art-3d/build-field-stations.mjs) | [menuVistaScene.ts](../../src/ui/board3d/menuVistaScene.ts) | 9078438150e7f57a7185eed585b73b6c7224e742e10e1bd043e9e2b4c80b0211 |
| [granite.webp](../../src/assets/3d/granite.webp) | 57134 | 512×512 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [models.ts](../../src/ui/board3d/models.ts) | 6d9d104ea4c9aebc78fe41d6c75cf15217b12b707d36f5d3963aceb99297238c |
| [highland-station/habitat/env_dwarf_pine.glb](../../src/assets/3d/highland-station/habitat/env_dwarf_pine.glb) | 218764 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [models.mjs](../../scripts/art-3d/highland-station/models.mjs) | [catalog.json](highland-station/catalog.json) | 4e4e58c1ddfd381855e808a53d58d73b20f28a446fa872ac751dca0dd28a0766 |
| [highland-station/infrastructure/env_trail_steps.glb](../../src/assets/3d/highland-station/infrastructure/env_trail_steps.glb) | 59648 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [models.mjs](../../scripts/art-3d/highland-station/models.mjs) | [catalog.json](highland-station/catalog.json) | f8833888800c60ed35d782a4c46e6fde34e014bc494e24d553fda94223088f78 |
| [highland-station/instruments/env_cup_anemometer.glb](../../src/assets/3d/highland-station/instruments/env_cup_anemometer.glb) | 84068 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [models.mjs](../../scripts/art-3d/highland-station/models.mjs) | [catalog.json](highland-station/catalog.json) | 71f589050e42301d4f65b69da40bd6aa00c1c2e602cc9cb41dd0c63b887c0ee5 |
| [highland-station/structures/env_weather_screen.glb](../../src/assets/3d/highland-station/structures/env_weather_screen.glb) | 110948 | 1 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [models.mjs](../../scripts/art-3d/highland-station/models.mjs) | [catalog.json](highland-station/catalog.json) | 9116e1be3c1fb6a871142477b74f20b5c0ce9220bc243c3d3951cb38622239ac |
| [highlands.glb](../../src/assets/3d/highlands.glb) | 51840 | 5 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-highlands.mjs](../../scripts/art-3d/build-highlands.mjs) | [models.ts](../../src/ui/board3d/models.ts) | d87755f4cf1b740048cb478fac07b6490deb9895ce606d2a06f0e9408fb162a7 |
| [icons/airship_domino-0-plan.webp](../../src/assets/3d/icons/airship_domino-0-plan.webp) | 4718 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 24e73e95a2f8fb2276fa6d02bb8aeee9adc79142817be19c52799b5ffbc7b42d |
| [icons/airship_domino-0.webp](../../src/assets/3d/icons/airship_domino-0.webp) | 7886 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 750c1253a6b915bc66a57f4cb20faebb4453dce5bd093779330a405685eb0b84 |
| [icons/airship_domino-1-plan.webp](../../src/assets/3d/icons/airship_domino-1-plan.webp) | 4860 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 7cb01560462d25b9f225f78f9a06d2e79ced20b74f69bcbbd3ea104b68a7a13d |
| [icons/airship_domino-1.webp](../../src/assets/3d/icons/airship_domino-1.webp) | 6732 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 4c1c849f667aaf64d22a084d1237764335436a77bbd91e6742031ffe17c2583a |
| [icons/airship_domino-2-plan.webp](../../src/assets/3d/icons/airship_domino-2-plan.webp) | 4784 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | a86751ac8e5378411cb1f4ad2d7338f44fd221492f0a0f5da2f460e20988de32 |
| [icons/airship_domino-2.webp](../../src/assets/3d/icons/airship_domino-2.webp) | 7790 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 1a3ea2fc100e3e50071e28a7a2e028510722fabf0aeda67504e7458d1e38a07f |
| [icons/airship_domino-3-plan.webp](../../src/assets/3d/icons/airship_domino-3-plan.webp) | 4782 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 54a650adedeb3acc9766c0bb2be0f95980a798a8c0600af0095918fcff7eeeb7 |
| [icons/airship_domino-3.webp](../../src/assets/3d/icons/airship_domino-3.webp) | 6562 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 8662964b8c09952253b4575fc10888540ed0be0c33a7b67bca6f4d53028cb1c1 |
| [icons/anchor-0.webp](../../src/assets/3d/icons/anchor-0.webp) | 4572 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 1e8d42267056a08d1f0ccb1f9979d9fdbb41d537e880388957092484f5c9146b |
| [icons/balloon_single-0.webp](../../src/assets/3d/icons/balloon_single-0.webp) | 5250 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 56f12e3721065af0b753935082cfcacda04291790f04e64c251fa9357177b26f |
| [icons/cabin_el-0-plan.webp](../../src/assets/3d/icons/cabin_el-0-plan.webp) | 7142 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 20eea18c726b336cbeafe080bae4b8371ca108638873a321a156fe8d5d39c067 |
| [icons/cabin_el-0.webp](../../src/assets/3d/icons/cabin_el-0.webp) | 10660 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | cc49caa318469eb7cd530e882a303f7ae888ecdbd3521395ad087bb18aeaa4b7 |
| [icons/cabin_el-1-plan.webp](../../src/assets/3d/icons/cabin_el-1-plan.webp) | 6936 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | c1610b103b3506276bf3b153aa0059ee6e382dbb801b06e46e98528d4aae2edd |
| [icons/cabin_el-1.webp](../../src/assets/3d/icons/cabin_el-1.webp) | 10860 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | d5e5c1b1b65b9d199943b0090fe3a66878e1892e0c3534bde28ceb23c0a68a12 |
| [icons/cabin_el-2-plan.webp](../../src/assets/3d/icons/cabin_el-2-plan.webp) | 6754 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 88819abe11f5edf1ded97ef01e6cb516c7d97781661247c4b74d4723f8a69e25 |
| [icons/cabin_el-2.webp](../../src/assets/3d/icons/cabin_el-2.webp) | 9854 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | f45c8ea798bd58355b0b00287d4a01c08c04d637223e08202b051c76ae81d8e5 |
| [icons/cabin_el-3-plan.webp](../../src/assets/3d/icons/cabin_el-3-plan.webp) | 6950 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 0c083e483a588fd5f0dbb50291f60d138e5f6b178b51df6f121b7e01dd6bf6c5 |
| [icons/cabin_el-3.webp](../../src/assets/3d/icons/cabin_el-3.webp) | 10528 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | d4f930bd2cc43313dba41d5f55992e6b1998913c827a4c2ad3fc49163c21fa1d |
| [icons/camp_domino-0-plan.webp](../../src/assets/3d/icons/camp_domino-0-plan.webp) | 3724 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 205f2607f50c21d31b9cdf780683263af1ef30cae59ed96214fde8fd0798faa6 |
| [icons/camp_domino-0.webp](../../src/assets/3d/icons/camp_domino-0.webp) | 7318 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 26354aa44300806bfc179eeec1dde40de23fba64f69c9411af4263f9a87c1e00 |
| [icons/camp_domino-1-plan.webp](../../src/assets/3d/icons/camp_domino-1-plan.webp) | 3706 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 96ead168ca8f38ad952a30186cfd7801bc2516628389ea5ce78e8b13f680b429 |
| [icons/camp_domino-1.webp](../../src/assets/3d/icons/camp_domino-1.webp) | 8298 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 48e1a96b6d189f646db6e60d89cb658b46a213cb679a010688e120f976a54719 |
| [icons/camp_domino-2-plan.webp](../../src/assets/3d/icons/camp_domino-2-plan.webp) | 3714 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 6c40838ef8924edcc5149c1b84a4e021f32290f1a02f6a8d220d20940f14bffd |
| [icons/camp_domino-2.webp](../../src/assets/3d/icons/camp_domino-2.webp) | 7380 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 626a0a137ed5de71d103a2f1760152c349b1aca7f43e8eba4e3a62f83946e2fc |
| [icons/camp_domino-3-plan.webp](../../src/assets/3d/icons/camp_domino-3-plan.webp) | 3628 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 256786ed6d867c27527f05d9ed0893796d97a80ccfb7dfa984ad97ab2c7a5389 |
| [icons/camp_domino-3.webp](../../src/assets/3d/icons/camp_domino-3.webp) | 8206 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | a9c3ca98c2c2ddfc3952c76b862916aab429f5e1584235613bfc3581c33bdf5c |
| [icons/camp_el-0-plan.webp](../../src/assets/3d/icons/camp_el-0-plan.webp) | 5040 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 325981cebc9fdc6f09e63d1d991dfed5de98c47c418815825e83400aa2cc21b1 |
| [icons/camp_el-0.webp](../../src/assets/3d/icons/camp_el-0.webp) | 7966 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 7fe5e7c0e6b8e44df46ac080398f2ab0450796464303c03cfbdfae46dd022b4a |
| [icons/camp_el-1-plan.webp](../../src/assets/3d/icons/camp_el-1-plan.webp) | 4900 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | b4d741ffbf7ac04bce0e6b3de798f77ce7ed13521aeb0c518aab6ce5c0bc30ad |
| [icons/camp_el-1.webp](../../src/assets/3d/icons/camp_el-1.webp) | 7962 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 652c83324611b79d7b4f5e22d647a890b3847edea63acc5a0e3b9a931dbcad1b |
| [icons/camp_el-2-plan.webp](../../src/assets/3d/icons/camp_el-2-plan.webp) | 4902 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 0bb54556e65ca4531ac46375d7f65a6a466ee0986a37b3e61ab922071d5c566a |
| [icons/camp_el-2.webp](../../src/assets/3d/icons/camp_el-2.webp) | 7756 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | b16ba967c30fe7bda4f7ab016c58096bd8d11e01bb2553821ed5e487d480a730 |
| [icons/camp_el-3-plan.webp](../../src/assets/3d/icons/camp_el-3-plan.webp) | 5146 | 256×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 0dc63bb85c68883692a174c4be03d0162cd2a366589c38601374a95e1316de71 |
| [icons/camp_el-3.webp](../../src/assets/3d/icons/camp_el-3.webp) | 8116 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 7ce0a54d9eb8cc7df7a375c14341fc6f852425fc8e03ea737ddb56f59b074bef |
| [icons/camp_long-0-plan.webp](../../src/assets/3d/icons/camp_long-0-plan.webp) | 5332 | 384×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | bab38f2b39807c26a7c653faeaaacace91d3445346b4b89cebc82b159c72f1b6 |
| [icons/camp_long-0.webp](../../src/assets/3d/icons/camp_long-0.webp) | 6760 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | cd279e07a65045f72568493efc70b52402b5c7f0aa25763d181f399b4807c7a4 |
| [icons/camp_long-1-plan.webp](../../src/assets/3d/icons/camp_long-1-plan.webp) | 5294 | 128×384 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 1ca5601cc54352393b34a88adcdf1435f0efa5511a30ac6ad483294b60c6d275 |
| [icons/camp_long-1.webp](../../src/assets/3d/icons/camp_long-1.webp) | 7222 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 46ad87ee23a407cab07fda324b299711134007afe4d4de4fa565a521cd22dbc3 |
| [icons/camp_long-2-plan.webp](../../src/assets/3d/icons/camp_long-2-plan.webp) | 5264 | 384×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 01cd3043748459af466b10db73093c9970a982dc12cb53d7f0b03200928d12ca |
| [icons/camp_long-2.webp](../../src/assets/3d/icons/camp_long-2.webp) | 6798 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 5598dd6862a6ec6bedae1517aefccb9f6db50517455c4f98406b9681fd1abcf0 |
| [icons/camp_long-3-plan.webp](../../src/assets/3d/icons/camp_long-3-plan.webp) | 5136 | 128×384 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 488566322d01f578458eeebbc5f05e0a872abeb6c43feb6e1611ce8f85429ade |
| [icons/camp_long-3.webp](../../src/assets/3d/icons/camp_long-3.webp) | 7114 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | df85dac3105f497caa117d06f6b93315751697c7c69e138b413b4282f400b1b1 |
| [icons/camp_single-0.webp](../../src/assets/3d/icons/camp_single-0.webp) | 5810 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 32cbc1c0bd7f29aea148ef11133681b0193bb6ac322e32cf9e9ca74bca96c600 |
| [icons/cloud_0-0.webp](../../src/assets/3d/icons/cloud_0-0.webp) | 2142 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | ce11593025e0da3ca249ecdef3e49ab8ab209849b399197b255a3bdb14ec382d |
| [icons/fire_single-0.webp](../../src/assets/3d/icons/fire_single-0.webp) | 7184 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 282f2d779e4830af2510e2e8ad28ae60957a90e6706ddb3dbbe45c6fd6cba709 |
| [icons/foodTruck_single-0.webp](../../src/assets/3d/icons/foodTruck_single-0.webp) | 10064 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 554834c8a4144f3402de040947520791a526e83f8243e349fd2281f4019ba0be |
| [icons/forest_0-0.webp](../../src/assets/3d/icons/forest_0-0.webp) | 6006 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 69d2142600c0ac63aa581f2084ad40d2042e0c83fe3bfd661efe5e57be057210 |
| [icons/kite_long-0-plan.webp](../../src/assets/3d/icons/kite_long-0-plan.webp) | 5222 | 384×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 87a8c23124f8dba983a83411037f98024acb35bcb234633de269fbf3b8b59577 |
| [icons/kite_long-0.webp](../../src/assets/3d/icons/kite_long-0.webp) | 4686 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | f9e426034ddf09f333e8227048833997386fc93f68ad66d27542d09b43e42f9b |
| [icons/kite_long-1-plan.webp](../../src/assets/3d/icons/kite_long-1-plan.webp) | 5538 | 128×384 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | dd0e75e5a82cef5c73ea0be8c4c0a7d623e768382b7f185e1ef7e74b73da9752 |
| [icons/kite_long-1.webp](../../src/assets/3d/icons/kite_long-1.webp) | 5974 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 5e69b80c4612ac3e952bbea0e76939813a93e2bc1b0ac55ad846bf3b44dc0e8c |
| [icons/kite_long-2-plan.webp](../../src/assets/3d/icons/kite_long-2-plan.webp) | 5260 | 384×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | c99571442f2dea0461767911a02627677acb95fb0e56a000f9c82ea9ba66f9c6 |
| [icons/kite_long-2.webp](../../src/assets/3d/icons/kite_long-2.webp) | 4408 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 8920f313455ff91e105943d70beb87956a6a12af1df5b7a53f02aa20c725787b |
| [icons/kite_long-3-plan.webp](../../src/assets/3d/icons/kite_long-3-plan.webp) | 5448 | 128×384 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 4c6ff19d3ede8c73e93db0868e45784132a77dbfb84dac2ca2df0a2e221f3638 |
| [icons/kite_long-3.webp](../../src/assets/3d/icons/kite_long-3.webp) | 6294 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 8d0970bf099378e9a5abc7a26357a99dcb78e1ad46731046a81d3294af2a744b |
| [icons/picnic_domino-0-plan.webp](../../src/assets/3d/icons/picnic_domino-0-plan.webp) | 3786 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 72c3e7c486e1722b8348585c8cd1e06c9b6c064180fc777a16575e4d83b10f10 |
| [icons/picnic_domino-0.webp](../../src/assets/3d/icons/picnic_domino-0.webp) | 9626 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 0917b82c6851b05a59743836248321bc2e1b6a030353b35d3fa865164a1f01cb |
| [icons/picnic_domino-1-plan.webp](../../src/assets/3d/icons/picnic_domino-1-plan.webp) | 3732 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 8021a120eaf58a7fb52fc9e0446112c756cbbdc2bafc8d1b9d9cc0b01588ae86 |
| [icons/picnic_domino-1.webp](../../src/assets/3d/icons/picnic_domino-1.webp) | 7748 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 5189c077a55f4ffcadc17be87e956183a45285db88be4d89ef015dca6b2a477b |
| [icons/picnic_domino-2-plan.webp](../../src/assets/3d/icons/picnic_domino-2-plan.webp) | 3674 | 256×128 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 6f4b3ee3fab62c864f8d807f92e23050bc6efbaa3b531cc85286806faecd2109 |
| [icons/picnic_domino-2.webp](../../src/assets/3d/icons/picnic_domino-2.webp) | 8648 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 1270d0bb1bf3a87356300621c4158ae8ba4498c2679cbe60a7b840a427c18970 |
| [icons/picnic_domino-3-plan.webp](../../src/assets/3d/icons/picnic_domino-3-plan.webp) | 3848 | 128×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | b7557db8638e471e84e7e5aa4ea09263db8a25227f4e0b6446e9d76db0d6d532 |
| [icons/picnic_domino-3.webp](../../src/assets/3d/icons/picnic_domino-3.webp) | 6508 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 405cccd681030f987f033c3405eb033b67e733b41f82b7daddee9bd0a46e59d4 |
| [icons/pool_single-0.webp](../../src/assets/3d/icons/pool_single-0.webp) | 8168 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 329cdf5c99dd172433f95c13c33f4ff83af9a90f64058993bc1107eb19ade861 |
| [icons/powerTower_single-0.webp](../../src/assets/3d/icons/powerTower_single-0.webp) | 8506 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 7d7db817ec9278560430d9deeb08de48cd1af1615b9cd065087d0efcf4672f44 |
| [icons/rock_0-0.webp](../../src/assets/3d/icons/rock_0-0.webp) | 4408 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 38591210283ba4c083c06f269483f51b2b429b1744c9890df15f58ffb3cb0e26 |
| [icons/tower_single-0.webp](../../src/assets/3d/icons/tower_single-0.webp) | 7042 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 4fae501b8a5e2efbdc411eb60eea5c55877cb7b1c8b168415284c5d28f20ac5d |
| [icons/water-0.webp](../../src/assets/3d/icons/water-0.webp) | 4820 | 288×256 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [art.ts](../../src/assets/art.ts) | 24ffa199d3e34218981b85b794899da49a90ec81bfc68c27d492e73eb4077266 |
| [meadow.webp](../../src/assets/3d/meadow.webp) | 28414 | 512×512 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [models.ts](../../src/ui/board3d/models.ts) | 8411640d6275f592af3155981996af76495ea9e74f8dc010442915f360d0f296 |
| [rocks.glb](../../src/assets/3d/rocks.glb) | 187052 | 6 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-rocks.mjs](../../scripts/art-3d/build-rocks.mjs) | [models.ts](../../src/ui/board3d/models.ts) | 4b158638fe5a4f4394d0a4ef92641200f70b9af44623648d62c760b8ea72889a |
| [scenes/chapter-1.webp](../../src/assets/3d/scenes/chapter-1.webp) | 42366 | 640×440 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | 沙盒出图样本 | 48fe30eca59718cf2289897d488b824afba5004a01f218563a9253e0a0317c86 |
| [scenes/home-motion-portrait.webp](../../src/assets/3d/scenes/home-motion-portrait.webp) | 1847720 | 720×1280 × 48 帧 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [HeroArt.tsx](../../src/ui/components/HeroArt.tsx) | 1e7c1c57dfff12343b1378fa569310540014dfcad16e8197bb45600e9cc51e73 |
| [scenes/home-motion.webp](../../src/assets/3d/scenes/home-motion.webp) | 2681652 | 1440×810 × 48 帧 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [HeroArt.tsx](../../src/ui/components/HeroArt.tsx) | 6e7f0a31b951eb8bee7f700ac31ae54a2dae8113ffc8def9cc5b8647e9e11681 |
| [scenes/home-portrait.webp](../../src/assets/3d/scenes/home-portrait.webp) | 163706 | 900×1600 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [HeroArt.tsx](../../src/ui/components/HeroArt.tsx) | 728aca1901c47cc092654979d9d743729c2f575940af74bec753650d19e404d1 |
| [scenes/home.webp](../../src/assets/3d/scenes/home.webp) | 237998 | 1920×1080 | [build-art.mjs](../../scripts/art-3d/build-art.mjs) | [HeroArt.tsx](../../src/ui/components/HeroArt.tsx) | 2c8c5e0d372f19ddf7bd66307d23eb2941b679fe9846e0ff396bf335895ee096 |
| [spring-profiles.json](../../src/assets/3d/spring-profiles.json) | 383 | 参数 | [nature.mjs](../../scripts/art-3d/nature.mjs) | [landscape.ts](../../src/ui/board3d/landscape.ts) | 54177a5f6d0366d5375443f8b37fb7e3dcc2f22ec21959e103afedde0ced3d19 |
| [trail-icons/camp_pack.webp](../../src/assets/3d/trail-icons/camp_pack.webp) | 8376 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | 932ede3235a06f57215345bf78b0bb2997a022817f059b69343aa175f32c05ca |
| [trail-icons/field_dividers.webp](../../src/assets/3d/trail-icons/field_dividers.webp) | 7230 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | ce52e94121200c9d52c9b371e7bc1b890ecab6a65dc6b90978faf366d404cdc2 |
| [trail-icons/folded_map.webp](../../src/assets/3d/trail-icons/folded_map.webp) | 7296 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | 928c1acc6b467e586301f82b37cddb8c3c14ff5bf04cbf21657265cd6d4451d3 |
| [trail-icons/map_case.webp](../../src/assets/3d/trail-icons/map_case.webp) | 6924 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | 3ecc8ff2b3e072ae6a34f04525eede067a28f484485662b69f394484862964bb |
| [trail-icons/survey_table.webp](../../src/assets/3d/trail-icons/survey_table.webp) | 10212 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | 437379948b80c84a503ac00b32a9e17e0fb09d9668f15e18c6070e00c916e7b4 |
| [trail-icons/trail_compass.webp](../../src/assets/3d/trail-icons/trail_compass.webp) | 11246 | 176×176 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [art.ts](../../src/assets/art.ts) | 7dd1e7b00518117b27a418c1312009fa9d4130fe5fe89e6d60df021b3a08cb9d |
| [trail-kit.glb](../../src/assets/3d/trail-kit.glb) | 197768 | 5 网格 / 1 场景 / 0 骨骼皮肤 / 0 动画 | [build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | [menuVistaScene.ts](../../src/ui/board3d/menuVistaScene.ts) | 6a3819dd9f40c3ed1c2de28a88001701877833d0f271e5ea6e3256f0f6aa81c5 |
| [vistas/adventure-field-portrait.webp](../../src/assets/3d/vistas/adventure-field-portrait.webp) | 48990 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | a07d6b50a422bd19abc99ad45cc839f134b64d9744a9d99d0a9edf9608f52665 |
| [vistas/adventure-field.webp](../../src/assets/3d/vistas/adventure-field.webp) | 84188 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | c254300f8dbd552cb7815f148716a3eaaa8dd1a28a0ece3cf7dcaef5740bd1bd |
| [vistas/adventure-portrait.webp](../../src/assets/3d/vistas/adventure-portrait.webp) | 32950 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | 4417c55ee8174c3c7eaeb15bb6b0486aae9a841c795ea15f484d25009c507ca5 |
| [vistas/adventure.webp](../../src/assets/3d/vistas/adventure.webp) | 62086 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | e67a06ce1edc0436faf3eadbb27db4d2adb429bc306ba94b0abf3fbf8bfe2930 |
| [vistas/chapter-0-portrait.webp](../../src/assets/3d/vistas/chapter-0-portrait.webp) | 41544 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | 0a175d212fec708845ed4d8f1bef0f997aa86ed549897dee92146ef98d7b19cb |
| [vistas/chapter-0-survey-portrait.webp](../../src/assets/3d/vistas/chapter-0-survey-portrait.webp) | 40774 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | f2968792acf20cfbb54d46d7a595b4a5a0b4bee697e6477ada179ade8a64f817 |
| [vistas/chapter-0-survey.webp](../../src/assets/3d/vistas/chapter-0-survey.webp) | 65818 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 27be5c5d2282dc212f830adb4106c99e9e95f215864cfc74db797ae0ac87ba84 |
| [vistas/chapter-0.webp](../../src/assets/3d/vistas/chapter-0.webp) | 66744 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | 010a54d835e6666f22647adf90d05b19ed603f548d6027251d3702869957ad90 |
| [vistas/chapter-1-portrait.webp](../../src/assets/3d/vistas/chapter-1-portrait.webp) | 43480 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 88a27ae232839d29a7d1f2aabe1dd40e08dd46ff27c22630271f9a731341f5ba |
| [vistas/chapter-1.webp](../../src/assets/3d/vistas/chapter-1.webp) | 72232 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 9b1b382d215a7de5ec83b866a2ab293f6903a768121f5764acd0d27a78522316 |
| [vistas/chapter-2-portrait.webp](../../src/assets/3d/vistas/chapter-2-portrait.webp) | 42284 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 4b254b0b7a3675112d021a2b9fa10a93eb6e61e7166b1aa2ffa563c2150aa5fa |
| [vistas/chapter-2.webp](../../src/assets/3d/vistas/chapter-2.webp) | 65824 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 325e9fcd1d84ec0c79fd8fabe58decf824e6ac9b35f5120eea4ccef8bd9758e6 |
| [vistas/chapter-3-portrait.webp](../../src/assets/3d/vistas/chapter-3-portrait.webp) | 17636 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 7054064db792ce05c336c55a20f590330ce4b6ac696fcd34629bd1d6fb7345fa |
| [vistas/chapter-3.webp](../../src/assets/3d/vistas/chapter-3.webp) | 28238 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | b06130adc68eb22b280d8ea15eb22c2c3148a62c063a59efd656c70cf35f2571 |
| [vistas/diary-portrait.webp](../../src/assets/3d/vistas/diary-portrait.webp) | 43210 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 9c110658d2752ea9650c323d8eeeec340aa6b13ee1df6a3aa4aa27a43eb2f9e1 |
| [vistas/diary.webp](../../src/assets/3d/vistas/diary.webp) | 72168 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 3312c604cc4998a6f1b4b5965ce063398f7093ab94a4aefaca4f61f8dd4d1770 |
| [vistas/local-maps-portrait.webp](../../src/assets/3d/vistas/local-maps-portrait.webp) | 39326 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | ad60a1a770e007fb9294f8e2c586cab187a89f1afa0560cf246549d60fa6ef11 |
| [vistas/local-maps.webp](../../src/assets/3d/vistas/local-maps.webp) | 64896 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | ee6b715a38fcc8509e25eeb561bad6712d40f68642e9310e39a4cd1f5d2e5923 |
| [vistas/sandbox-import-portrait.webp](../../src/assets/3d/vistas/sandbox-import-portrait.webp) | 45956 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | 72b1c0163dee754bee9eda397d3ead6e32f722e6578d4a1e7963a5f2164de732 |
| [vistas/sandbox-import-survey-portrait.webp](../../src/assets/3d/vistas/sandbox-import-survey-portrait.webp) | 44540 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | adf7d4e280637990cda631de4d9a8ac5bf6bd3c371fcb259cc50035a20cc91d3 |
| [vistas/sandbox-import-survey.webp](../../src/assets/3d/vistas/sandbox-import-survey.webp) | 62980 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 2fdede7ea93fea2f64e9549aebe9e6d24b2076e029898bc4d5d711b298e2a6fd |
| [vistas/sandbox-import.webp](../../src/assets/3d/vistas/sandbox-import.webp) | 65270 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | a2564cae7031c5d791f2fda5b84ea9143f0de87a3d94d61fc6a47afe9a3a3a1a |
| [vistas/sandbox-portrait.webp](../../src/assets/3d/vistas/sandbox-portrait.webp) | 40926 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | f2892babfe7c7cbbfcce781a1e063cff2297d1214c22ca9342edc8c1a59f28f3 |
| [vistas/sandbox-size-portrait.webp](../../src/assets/3d/vistas/sandbox-size-portrait.webp) | 45162 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | ebcc4e10900203d24402f4176f6f4e15da7eebaab5ac382c84945cc59986e0fe |
| [vistas/sandbox-size.webp](../../src/assets/3d/vistas/sandbox-size.webp) | 72222 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 8368494145ab6e707b8a8d95feb54916a50e4f9f58892217a6c085ad500db8e1 |
| [vistas/sandbox-survey-portrait.webp](../../src/assets/3d/vistas/sandbox-survey-portrait.webp) | 41804 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 67509f36ab117082b66fe461d8a6b8a81764c2af9c00ed3fad18049930bfd16e |
| [vistas/sandbox-survey.webp](../../src/assets/3d/vistas/sandbox-survey.webp) | 76634 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | 9f206d0b2590ff22651d7dc0b9209a4d1358e6b7f0ce4f7aa6701b0d5519c7d3 |
| [vistas/sandbox-theme-portrait.webp](../../src/assets/3d/vistas/sandbox-theme-portrait.webp) | 19690 | 540×1040 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | f082ee3bca3a87d9bb16958d0bd92f2020eb858853eda98452c2e52e83de2281 |
| [vistas/sandbox-theme.webp](../../src/assets/3d/vistas/sandbox-theme.webp) | 29440 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | [MenuVista.tsx](../../src/ui/components/MenuVista.tsx) | e7798c6385fb8fe06f514a4e01e5ff2f8c537cb342deb43d2b794fd6415d3541 |
| [vistas/sandbox.webp](../../src/assets/3d/vistas/sandbox.webp) | 75126 | 1120×630 | [build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 历史分镜 | cfb1cec12ff2f56b093d040d09c1c2c18be89a9386d366cb8065374094301028 |

## 模型与摆放引用

| 文件 | 模型 ID | 尺寸 | 三角面 | 材质 | 用途 |
| --- | --- | --- | --- | --- | --- |
| campsite.glb | propeller | 0.054 × 0.256 × 0.268 | 144 | #0 | 设施 |
| campsite.glb | pennant | 0.25 × 0.113 × 0.045 | 12 | #0 | 设施 |
| campsite.glb | pool_surface | 0.672 × 0 × 0.517 | 54 | #0 | 设施 |
| campsite.glb | footbridge | 2.58 × 0.892 × 0.83 | 8052 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | round_grove | 0.908 × 1.002 × 0.797 | 2758 | #0 | 地面棋盘、home、菜单外围、diary、chapter-1 |
| campsite.glb | camp_single | 0.896 × 0.776 × 0.847 | 2236 | #0 | 设施、sandbox-size、chapter-2、设施/地形图标 |
| campsite.glb | camp_domino | 1.842 × 0.629 × 0.903 | 5024 | #0 | 设施、home、设施/地形图标 |
| campsite.glb | camp_long | 2.862 × 0.96 × 0.903 | 6598 | #0 | 设施、survival、设施/地形图标 |
| campsite.glb | camp_el | 1.882 × 0.676 × 1.888 | 8284 | #0 | 设施、local-maps、设施/地形图标 |
| campsite.glb | fire_single | 0.708 × 0.18 × 0.708 | 1796 | #0 | 设施、home、survival、设施/地形图标 |
| campsite.glb | flame | 0.317 × 0.46 × 0.332 | 720 | Amber flame | 设施 |
| campsite.glb | tower_single | 0.702 × 1.306 × 0.791 | 4604 | #0 | 设施、home、adventure、设施/地形图标 |
| campsite.glb | picnic_domino | 1.28 × 0.86 × 0.751 | 1996 | #0 | 设施、home、diary、chapter-1、设施/地形图标 |
| campsite.glb | cabin_el | 1.862 × 1.222 × 1.855 | 14304 | #0 | 设施、home、adventure、设施/地形图标 |
| campsite.glb | foodTruck_single | 0.918 × 0.638 × 0.62 | 4628 | #0 | 设施、设施/地形图标 |
| campsite.glb | powerTower_single | 0.904 × 1.224 × 0.485 | 2884 | #0 | 设施、设施/地形图标 |
| campsite.glb | pool_single | 0.846 × 0.327 × 0.746 | 2986 | #0 | 设施、设施/地形图标 |
| campsite.glb | balloon_single | 0.708 × 1.216 × 0.708 | 6944 | #0 | 设施、sandbox-theme、chapter-3、设施/地形图标 |
| campsite.glb | airship_domino | 1.694 × 0.995 × 0.79 | 4384 | #0 | 设施、sandbox-theme、chapter-3、设施/地形图标 |
| campsite.glb | kite_long | 2.857 × 0.508 × 0.881 | 2428 | #0 | 设施、sandbox-theme、chapter-3、设施/地形图标 |
| campsite.glb | anchor | 0.554 × 0.58 × 0.482 | 1480 | #0 | 地面棋盘、设施/地形图标 |
| campsite.glb | water | 0.952 × 0.262 × 0.686 | 1746 | #0 | 设施/地形图标 |
| campsite.glb | reeds | 0.243 × 0.301 × 0.212 | 252 | #0 | 地面棋盘、菜单外围、sandbox-import、chapter-0 |
| campsite.glb | forest_0 | 0.91 × 1.033 × 0.794 | 2774 | #0 | 地面棋盘、菜单外围、设施/地形图标 |
| campsite.glb | pebble_0 | 0.273 × 0.119 × 0.211 | 660 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| campsite.glb | forest_1 | 0.877 × 1.015 × 0.72 | 2510 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | pebble_1 | 0.321 × 0.127 × 0.206 | 660 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| campsite.glb | forest_2 | 0.882 × 0.939 × 0.86 | 3084 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | pebble_2 | 0.335 × 0.141 × 0.206 | 660 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| campsite.glb | forest_3 | 0.847 × 0.983 × 0.826 | 2782 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | pebble_3 | 0.36 × 0.164 × 0.209 | 800 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| campsite.glb | meadow_0 | 0.379 × 0.19 × 0.421 | 24 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | meadow_1 | 0.379 × 0.192 × 0.428 | 588 | #0 | 地面棋盘、菜单外围、adventure |
| campsite.glb | meadow_2 | 0.379 × 0.192 × 0.428 | 588 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | cloud_0 | 0.923 × 0.479 × 0.517 | 648 | #0 | 天空棋盘、地面棋盘、sandbox-theme、菜单外围、chapter-3、设施/地形图标 |
| campsite.glb | cloud_1 | 0.923 × 0.421 × 0.517 | 648 | #0 | 天空棋盘、地面棋盘、sandbox-theme、菜单外围、chapter-3 |
| campsite.glb | grove_0 | 0.925 × 1.144 × 0.74 | 3272 | #0 | 地面棋盘、天空棋盘、菜单外围、survival |
| campsite.glb | grove_1 | 0.934 × 1.142 × 0.865 | 3262 | #0 | 地面棋盘、天空棋盘、菜单外围、adventure、survival |
| campsite.glb | apple_tree | 1.136 × 1.318 × 1.131 | 2688 | #0 | 地面棋盘、菜单外围、diary、chapter-1 |
| campsite.glb | pear_tree | 0.932 × 1.602 × 0.936 | 2688 | #0 | 地面棋盘、diary、菜单外围、chapter-1 |
| campsite.glb | birch | 0.804 × 1.34 × 0.517 | 1636 | #0 | 地面棋盘、菜单外围、adventure、sandbox、local-maps |
| campsite.glb | willow | 0.94 × 1.205 × 0.939 | 4782 | #0 | 地面棋盘、home、菜单外围、sandbox、sandbox-import、chapter-0 |
| campsite.glb | fallen_log | 0.787 × 0.336 × 0.384 | 171 | #0 | 地面棋盘、菜单外围、survival |
| campsite.glb | stump | 0.394 × 0.278 × 0.434 | 694 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | mushrooms | 0.456 × 0.242 × 0.261 | 648 | #0 | 地面棋盘、菜单外围 |
| campsite.glb | cairn | 0.329 × 0.324 × 0.25 | 216 | #0 | 地面棋盘、菜单外围、sandbox-size、chapter-2 |
| campsite.glb | waymark | 0.369 × 0.542 × 0.072 | 186 | #0 | 地面棋盘、菜单外围、sandbox-import、chapter-0 |
| campsite.glb | swallow_body | 0.172 × 0.141 × 0.481 | 367 | #0 | 飞鸟 |
| campsite.glb | swallow_left | 0.43 × 0.075 × 0.207 | 115 | #0 | 飞鸟 |
| campsite.glb | swallow_right | 0.43 × 0.075 × 0.207 | 115 | #0 | 飞鸟 |
| campsite.glb | goose_body | 0.176 × 0.19 × 0.701 | 396 | #0 | 飞鸟 |
| campsite.glb | goose_left | 0.54 × 0.075 × 0.236 | 115 | #0 | 飞鸟 |
| campsite.glb | goose_right | 0.54 × 0.075 × 0.236 | 115 | #0 | 飞鸟 |
| campsite.glb | heron_body | 0.176 × 0.254 × 0.902 | 454 | #0 | 飞鸟 |
| campsite.glb | heron_left | 0.59 × 0.075 × 0.26 | 115 | #0 | 飞鸟 |
| campsite.glb | heron_right | 0.59 × 0.075 × 0.26 | 115 | #0 | 飞鸟 |
| campsite.glb | magpie_body | 0.184 × 0.156 × 0.706 | 330 | #0 | 飞鸟 |
| campsite.glb | magpie_left | 0.39 × 0.075 × 0.2 | 115 | #0 | 飞鸟 |
| campsite.glb | magpie_right | 0.39 × 0.075 × 0.2 | 115 | #0 | 飞鸟 |
| campsite.glb | trail_bench | 0.68 × 0.455 × 0.343 | 796 | #0 | 地面棋盘、sandbox-import、local-maps、diary、chapter-0、chapter-1 |
| campsite.glb | camp_pack | 0.363 × 0.384 × 0.25 | 1584 | #0 | 地面棋盘、home、sandbox、sandbox-size、菜单外围、local-maps、survival、chapter-2、菜单图标 |
| campsite.glb | apple_crate | 0.48 × 0.282 × 0.321 | 1992 | #0 | 地面棋盘、菜单外围、diary、chapter-1 |
| campsite.glb | woodpile | 0.414 × 0.295 × 0.347 | 856 | #0 | 地面棋盘、home、survival |
| campsite.glb | fern | 0.587 × 0.24 × 0.581 | 700 | #0 | 地面棋盘、菜单外围、sandbox-size、survival、diary、chapter-1、chapter-2 |
| campsite.glb | bluebells | 0.335 × 0.28 × 0.175 | 420 | #0 | 地面棋盘、home、菜单外围、sandbox、sandbox-import、local-maps、diary、chapter-0、chapter-1 |
| environment/env_alder.glb | env_alder | 1.765 × 2.174 × 1.435 | 1608 | Camp surfaces | adventure |
| environment/env_birch_snag.glb | env_birch_snag | 0.736 × 1.612 × 0.55 | 1044 | Camp surfaces | 林间空隙的立木、菌架与破裂木芯 |
| environment/env_canvas_rolls.glb | env_canvas_rolls | 0.595 × 0.338 × 0.42 | 2688 | Camp surfaces | 帐篷仓库和远征整备区的物资 |
| environment/env_cargo_cart.glb | env_cargo_cart | 0.7 × 0.647 × 1.096 | 2822 | Camp surfaces | adventure |
| environment/env_creek_ledge.glb | env_creek_ledge | 1.846 × 0.443 × 1.039 | 840 | Camp surfaces | 水边露出的岩棚，适合岸线转折 |
| environment/env_daisies.glb | env_daisies | 0.504 × 0.391 × 0.51 | 694 | Camp surfaces | 地面棋盘、adventure |
| environment/env_fern.glb | env_fern | 0.86 × 0.318 × 0.587 | 1808 | Camp surfaces | 地面棋盘、adventure |
| environment/env_footbridge.glb | env_footbridge | 2.03 × 0.711 × 0.777 | 1756 | Camp surfaces | 沿 X 方向跨越溪床或浅沟，桥头安放在两岸 |
| environment/env_iris.glb | env_iris | 0.537 × 0.62 × 0.549 | 556 | Camp surfaces | 地面棋盘、adventure |
| environment/env_landing.glb | env_landing | 1.55 × 1.138 × 0.92 | 2268 | Camp surfaces | 临水木桩码头与吊装点 |
| environment/env_lantern_post.glb | env_lantern_post | 0.537 × 1.12 × 0.225 | 2008 | Camp surfaces | adventure |
| environment/env_moss_log.glb | env_moss_log | 1.585 × 0.511 × 0.538 | 1496 | Camp surfaces | 地面棋盘 |
| environment/env_nursery.glb | env_nursery | 1.366 × 0.706 × 0.823 | 1292 | Camp surfaces | 苗圃或温室旁的开框苗床 |
| environment/env_produce_crates.glb | env_produce_crates | 0.721 × 0.282 × 0.621 | 3100 | Camp surfaces | 营地集市和果园的采收物资 |
| environment/env_provision_stack.glb | env_provision_stack | 0.844 × 0.584 × 0.54 | 2487 | Camp surfaces | 地面棋盘、adventure |
| environment/env_reeds.glb | env_reeds | 0.623 × 0.867 × 0.571 | 700 | Camp surfaces | 地面棋盘 |
| environment/env_root_bank.glb | env_root_bank | 1.409 × 0.482 × 1.383 | 938 | Camp surfaces | 低坡剥蚀后裸露的木根、土层与幼苗 |
| environment/env_rope_reel.glb | env_rope_reel | 0.5 × 0.383 × 0.394 | 1668 | Camp surfaces | 码头、桥头与云海系留点的收绳器 |
| environment/env_stepping_stones.glb | env_stepping_stones | 1.828 × 0.198 × 0.771 | 520 | Camp surfaces | adventure |
| environment/env_supply_shed.glb | env_supply_shed | 1.943 × 1.499 × 1.419 | 7332 | Camp surfaces | 地面棋盘、adventure |
| environment/env_survey_trestle.glb | env_survey_trestle | 0.73 × 0.587 × 0.48 | 1459 | Camp surfaces | 勘测路线旁的折腿制图桌 |
| environment/env_timber_stack.glb | env_timber_stack | 1.009 × 0.457 × 0.54 | 1744 | Camp surfaces | 伐木场、河岸或木作工棚的木料 |
| environment/env_toadstools.glb | env_toadstools | 0.556 × 0.339 × 0.549 | 978 | Camp surfaces | 地面棋盘、adventure |
| environment/env_water_barrels.glb | env_water_barrels | 0.733 × 0.498 × 0.576 | 1768 | Camp surfaces | 地面棋盘、adventure |
| environment/env_waterwheel.glb | env_waterwheel | 1.075 × 1.168 × 0.72 | 1824 | Camp surfaces | 将支架安放于浅溪边，轴线朝 Z |
| environment/env_well.glb | env_well | 1.03 × 1.188 × 0.786 | 2732 | Camp surfaces | 井台与绞盘组成的取水点 |
| environment/env_work_awning.glb | env_work_awning | 1.53 × 1.144 × 1.07 | 1568 | Camp surfaces | 营具维护区与林道工坊 |
| field-environment-runtime.glb | env_supply_shed | 1.943 × 1.499 × 1.419 | 7332 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_cargo_cart | 0.7 × 0.647 × 1.096 | 2822 | 共享 camp_single | adventure |
| field-environment-runtime.glb | env_provision_stack | 0.844 × 0.584 × 0.54 | 2487 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_lantern_post | 0.537 × 1.12 × 0.225 | 2008 | 共享 camp_single | adventure |
| field-environment-runtime.glb | env_water_barrels | 0.733 × 0.498 × 0.576 | 1768 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_alder | 1.765 × 2.174 × 1.435 | 1608 | 共享 camp_single | adventure |
| field-environment-runtime.glb | env_moss_log | 1.585 × 0.511 × 0.538 | 1496 | 共享 camp_single | 地面棋盘 |
| field-environment-runtime.glb | env_stepping_stones | 1.828 × 0.198 × 0.771 | 520 | 共享 camp_single | adventure |
| field-environment-runtime.glb | env_fern | 0.86 × 0.318 × 0.587 | 1808 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_reeds | 0.623 × 0.867 × 0.571 | 700 | 共享 camp_single | 地面棋盘 |
| field-environment-runtime.glb | env_iris | 0.537 × 0.62 × 0.549 | 556 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_daisies | 0.504 × 0.391 × 0.51 | 694 | 共享 camp_single | 地面棋盘、adventure |
| field-environment-runtime.glb | env_toadstools | 0.556 × 0.339 × 0.549 | 978 | 共享 camp_single | 地面棋盘、adventure |
| field-environment.glb | env_supply_shed | 1.943 × 1.499 × 1.419 | 7332 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_footbridge | 2.03 × 0.711 × 0.777 | 1756 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_well | 1.03 × 1.188 × 0.786 | 2732 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_work_awning | 1.53 × 1.144 × 1.07 | 1568 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_waterwheel | 1.075 × 1.168 × 0.72 | 1824 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_nursery | 1.366 × 0.706 × 0.823 | 1292 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_landing | 1.55 × 1.138 × 0.92 | 2268 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_cargo_cart | 0.7 × 0.647 × 1.096 | 2822 | Camp surfaces | adventure |
| field-environment.glb | env_provision_stack | 0.844 × 0.584 × 0.54 | 2487 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_lantern_post | 0.537 × 1.12 × 0.225 | 2008 | Camp surfaces | adventure |
| field-environment.glb | env_timber_stack | 1.009 × 0.457 × 0.54 | 1744 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_water_barrels | 0.733 × 0.498 × 0.576 | 1768 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_canvas_rolls | 0.595 × 0.338 × 0.42 | 2688 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_survey_trestle | 0.73 × 0.587 × 0.48 | 1459 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_produce_crates | 0.721 × 0.282 × 0.621 | 3100 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_rope_reel | 0.5 × 0.383 × 0.394 | 1668 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_alder | 1.765 × 2.174 × 1.435 | 1608 | Camp surfaces | adventure |
| field-environment.glb | env_birch_snag | 0.736 × 1.612 × 0.55 | 1044 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_moss_log | 1.585 × 0.511 × 0.538 | 1496 | Camp surfaces | 地面棋盘 |
| field-environment.glb | env_creek_ledge | 1.846 × 0.443 × 1.039 | 840 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_stepping_stones | 1.828 × 0.198 × 0.771 | 520 | Camp surfaces | adventure |
| field-environment.glb | env_fern | 0.86 × 0.318 × 0.587 | 1808 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_reeds | 0.623 × 0.867 × 0.571 | 700 | Camp surfaces | 地面棋盘 |
| field-environment.glb | env_iris | 0.537 × 0.62 × 0.549 | 556 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_root_bank | 1.409 × 0.482 × 1.383 | 938 | Camp surfaces | 模型库 / 出图 |
| field-environment.glb | env_daisies | 0.504 × 0.391 × 0.51 | 694 | Camp surfaces | 地面棋盘、adventure |
| field-environment.glb | env_toadstools | 0.556 × 0.339 × 0.549 | 978 | Camp surfaces | 地面棋盘、adventure |
| field-stations.glb | trailhead | 1.52 × 1.496 × 0.402 | 4324 | #0 | adventure |
| field-stations.glb | flysheet | 2.437 × 1.857 × 2.244 | 1428 | #0 | sandbox |
| field-stations.glb | transit | 0.645 × 1.264 × 0.725 | 624 | #0 | sandbox、sandbox-size、chapter-2 |
| field-stations.glb | survey_staff | 0.252 × 1.359 × 0.07 | 218 | #0 | sandbox-size、chapter-2 |
| field-stations.glb | canoe | 2.191 × 0.465 × 0.755 | 2694 | #0 | sandbox、sandbox-import、chapter-0 |
| highland-station/habitat/env_dwarf_pine.glb | env_dwarf_pine | 1.498 × 1.022 × 1.245 | 7260 | Camp surfaces | 按统一风向沿高山步道或崖缘错落种植。 |
| highland-station/infrastructure/env_trail_steps.glb | env_trail_steps | 0.744 × 0.731 × 0.746 | 1456 | Camp surfaces | 从 +Z 端沿 −Z 上行，最高踏面与既有卸货栈台接平。 |
| highland-station/instruments/env_cup_anemometer.glb | env_cup_anemometer | 0.662 × 1.32 × 0.662 | 2165 | Camp surfaces | 布置在气象风筝收放区或观测坪，表盘朝向玩家。 |
| highland-station/structures/env_weather_screen.glb | env_weather_screen | 0.935 × 1.12 × 0.938 | 3520 | Camp surfaces | 安放在驻营点开阔处，百叶门及记录鼓朝向步道。 |
| highlands.glb | alpine_young_fir | 0.767 × 1.16 × 0.657 | 24 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| highlands.glb | alpine_spruce | 0.92 × 1.773 × 1.043 | 260 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| highlands.glb | alpine_larch | 0.784 × 1.681 × 0.822 | 220 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| highlands.glb | alpine_juniper | 0.86 × 0.479 × 0.668 | 60 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| highlands.glb | alpine_crag | 2.347 × 2.481 × 1.449 | 300 | #0 | 地面棋盘、天空棋盘、菜单外围 |
| rocks.glb | rock_0 | 0.837 × 0.786 × 0.79 | 1242 | Weathered granite | 地面棋盘、菜单外围、设施/地形图标 |
| rocks.glb | rock_1 | 0.905 × 0.524 × 0.761 | 1242 | Weathered granite | 地面棋盘、菜单外围 |
| rocks.glb | rock_2 | 0.795 × 0.944 × 0.705 | 1242 | Weathered granite | 地面棋盘、菜单外围 |
| rocks.glb | rock_3 | 0.838 × 0.625 × 0.711 | 1242 | Weathered granite | 地面棋盘、菜单外围 |
| rocks.glb | rock_4 | 0.809 × 0.787 × 0.718 | 1242 | Weathered granite | 地面棋盘、菜单外围、sandbox-size、chapter-2 |
| rocks.glb | rock_5 | 0.81 × 0.609 × 0.676 | 1242 | Weathered granite | 地面棋盘、菜单外围 |
| trail-kit.glb | trail_compass | 0.73 × 0.226 × 0.895 | 1332 | #0 | 菜单图标 |
| trail-kit.glb | survey_table | 1.4 × 0.939 × 0.911 | 1739 | #0 | sandbox、local-maps、菜单图标 |
| trail-kit.glb | folded_map | 0.84 × 0.087 × 0.57 | 375 | #0 | 菜单图标 |
| trail-kit.glb | field_dividers | 0.662 × 0.105 × 0.628 | 320 | #0 | 菜单图标 |
| trail-kit.glb | map_case | 0.846 × 0.369 × 0.278 | 2064 | #0 | sandbox、sandbox-size、sandbox-import、local-maps、chapter-0、chapter-2、菜单图标 |

## 材质与内嵌贴图

精简环境包的材质由棋盘加载器绑定到 camp_single。各单件 GLB 自带完整材质。

| 文件 | 材质 | 贴图槽 / 图像 |
| --- | --- | --- |
| campsite.glb | #0 | BaseColor → Canvas, cedar, granite and painted foliage 1024×1024 · Normal → Surface relief 1024×1024 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| campsite.glb | Amber flame | Emissive → Flame temperature 16×64 |
| environment/env_alder.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_birch_snag.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_canvas_rolls.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_cargo_cart.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_creek_ledge.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_daisies.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_fern.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_footbridge.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_iris.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_landing.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_lantern_post.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_moss_log.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_nursery.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_produce_crates.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_provision_stack.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_reeds.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_root_bank.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_rope_reel.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_stepping_stones.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_supply_shed.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_survey_trestle.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_timber_stack.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_toadstools.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_water_barrels.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_waterwheel.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_well.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| environment/env_work_awning.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| field-environment.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 · Emissive → Lantern glass and embers 256×256 |
| field-stations.glb | #0 | 顶点色 / PBR |
| highland-station/habitat/env_dwarf_pine.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 |
| highland-station/infrastructure/env_trail_steps.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 |
| highland-station/instruments/env_cup_anemometer.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 |
| highland-station/structures/env_weather_screen.glb | Camp surfaces | BaseColor → Canvas, cedar, granite and painted foliage 256×256 · Normal → Surface relief 256×256 · MetallicRoughness → Surface roughness and metal hardware 256×256 |
| highlands.glb | #0 | 顶点色 / PBR |
| rocks.glb | Weathered granite | BaseColor → Fine bedding 128×128 |
| trail-kit.glb | #0 | 顶点色 / PBR |

## 可编辑源、程序化场景与原始参考

文本摘要统一采用 LF。包含制作及复拍脚本、UI 三维出图源、棋盘渲染模块、原始参考包与材质源图。

| 路径 | SHA-256 |
| --- | --- |
| [scripts/art-3d/birds.mjs](../../scripts/art-3d/birds.mjs) | 36dde0ee8a0b245221fc1b5c561cd8e86ba241a7827765ba6f36b0a9c44515d1 |
| [scripts/art-3d/broadleaf.mjs](../../scripts/art-3d/broadleaf.mjs) | 749fec7c9c368486fc803e9e97a8b1650525adcc5e2f4847a1a525095173712d |
| [scripts/art-3d/browser.mjs](../../scripts/art-3d/browser.mjs) | 79a269492b313c9c895ebb02dd25e2d176874066ce86bacbe71540f1c6e2bdcb |
| [scripts/art-3d/build-art.mjs](../../scripts/art-3d/build-art.mjs) | a189d463b8cf7dfe83a7a2c3dfb4f07a3231ade8ceaeed4e57ba4ce7726aad03 |
| [scripts/art-3d/build-environment.mjs](../../scripts/art-3d/build-environment.mjs) | 98717244e98f20e1102838cdf4d664bd7a34892edd7924f2e0ea40db2bc72ff2 |
| [scripts/art-3d/build-field-stations.mjs](../../scripts/art-3d/build-field-stations.mjs) | cf3ba4704706ce434af98ae1f413ab4e8b77ad6d2db3a258a79a791884340bad |
| [scripts/art-3d/build-highlands.mjs](../../scripts/art-3d/build-highlands.mjs) | 3bea1ade517911fe8afe247b2d8abaeac1b74ff737751162657b56dc1a713def |
| [scripts/art-3d/build-menu-posters.mjs](../../scripts/art-3d/build-menu-posters.mjs) | 641173180db1bbf67adef34743ed1a4aa7a0596b552d9028f75a06acb9de2c46 |
| [scripts/art-3d/build-models.mjs](../../scripts/art-3d/build-models.mjs) | cc7c428e34cd378b65932cd6a6943fcd3f04ee0125a1b03af9c4f25e364a7c16 |
| [scripts/art-3d/build-rocks.mjs](../../scripts/art-3d/build-rocks.mjs) | 5817bc3ce3dd8fe108793dc6dafcdefcd4be942f92d3c7e9af96dd0efc7d6825 |
| [scripts/art-3d/build-trail-kit.mjs](../../scripts/art-3d/build-trail-kit.mjs) | fca8d15a10792b9cb6c3a5d714e950cff0d651277ca4f138fc172448bd137723 |
| [scripts/art-3d/camp-props.mjs](../../scripts/art-3d/camp-props.mjs) | 3a110bdcefcdacd0503aebb4106e719ffb0fe6343590ab581bb918d975842ee5 |
| [scripts/art-3d/canvas-camps.mjs](../../scripts/art-3d/canvas-camps.mjs) | 73fb6e8b6fc940b255ce7e3a6391a1e66b7ddc2cc51c126543b2957873ed007d |
| [scripts/art-3d/environment-habitat.mjs](../../scripts/art-3d/environment-habitat.mjs) | 207d865068049c5e7bf327292351ccf8310d5681fdccfd23072c36802b072da6 |
| [scripts/art-3d/environment-stores.mjs](../../scripts/art-3d/environment-stores.mjs) | 0adcf1caaae3919dd4d0d558300e7d17552ae42b242dc2fab2f6dcd7502e4aab |
| [scripts/art-3d/environment-structures.mjs](../../scripts/art-3d/environment-structures.mjs) | 2c26e21bfd9d9fad9eb8b7167b004d93b3743eb3e0cc5b874c66a8ced2fb491b |
| [scripts/art-3d/export-glb.mjs](../../scripts/art-3d/export-glb.mjs) | 5e3e85b7c278f97d03f7588189874a706aa23ceb7424d4b523b58cc0a592f033 |
| [scripts/art-3d/facilities.mjs](../../scripts/art-3d/facilities.mjs) | ac2aa4d0f1afaeace572c35e927139c771ab1fcc1c22e78041e558e8a8b67302 |
| [scripts/art-3d/geometry.mjs](../../scripts/art-3d/geometry.mjs) | e25641e03524ea738e866b4c056c6b002064bf3b55df7d824ba9ea42bf1f893d |
| [scripts/art-3d/highland-station/build.mjs](../../scripts/art-3d/highland-station/build.mjs) | e60f2942604e7b5d81d03f12fdc556cd3cc232c0d05f09397a998465a404ee56 |
| [scripts/art-3d/highland-station/models.mjs](../../scripts/art-3d/highland-station/models.mjs) | a30fd5e3452c414b9843207cf1102f84df3ce8960cf13a8e6ba1baa7515d6caa |
| [scripts/art-3d/highland-station/review.mjs](../../scripts/art-3d/highland-station/review.mjs) | 95b26299c6fbad45e0eb8f9cd9347820f8c53450701f01c024943b29a1e183be |
| [scripts/art-3d/icon-jobs.ts](../../scripts/art-3d/icon-jobs.ts) | 6b7512072eff3e8064d141e0b7b8911c5f094ab129f3aaa12ef923cc681deeac |
| [scripts/art-3d/joinery.mjs](../../scripts/art-3d/joinery.mjs) | 43f999564434dd68bde9ad88afb3a7b820c257b7d91513a430e46260f3e626c8 |
| [scripts/art-3d/nature.mjs](../../scripts/art-3d/nature.mjs) | 662fee75a216ec0d6f120d4666f20d42158e5da1c479ccfd75386d6ecde1dfe2 |
| [scripts/art-3d/ranger-lodge.mjs](../../scripts/art-3d/ranger-lodge.mjs) | be15d0c43148d69817486a435d53342691e9b9ca9108b0e67e22565f3738cba9 |
| [scripts/art-3d/review-camp.mjs](../../scripts/art-3d/review-camp.mjs) | ca590bf2ca349458bb283d0ab4d71d85190c76337c0996c6045e3482428269ba |
| [scripts/art-3d/review-environment-scenes.mjs](../../scripts/art-3d/review-environment-scenes.mjs) | c96e8ab61d74da2316bb5c798703cfcb2d914e3b788539196708886b07fd2b23 |
| [scripts/art-3d/review-environment.mjs](../../scripts/art-3d/review-environment.mjs) | 7b0114da5b3baf47bd7b7cb843fb849404b2b68f0eeb198eb627656e2db50789 |
| [scripts/art-3d/sky-facilities.mjs](../../scripts/art-3d/sky-facilities.mjs) | 43bae44b5ba4f6a16cd63ba74044c745629153a673808b52e885b2ddc2a9bb06 |
| [scripts/art-3d/studio.ts](../../scripts/art-3d/studio.ts) | 5d1d11e412a269229d87ab357987eea6d8c5946d40844e3c64602324fc519ead |
| [scripts/art-3d/trail-facilities.mjs](../../scripts/art-3d/trail-facilities.mjs) | 2938b07e8a6279914fc3f38ae5c2965626700f66600048f44b06174dfaaeeff0 |
| [scripts/art-3d/trail-kit.mjs](../../scripts/art-3d/trail-kit.mjs) | cd5a2c063e5283ade7d0cbe07a142babbe69aa6367b52436aca246d0f7044c2e |
| [scripts/art-3d/ui-fieldwork/build.mjs](../../scripts/art-3d/ui-fieldwork/build.mjs) | e2aab8dd9579fa90b699701aee148fdd40d4e131b0eb2703723938c1220e14ee |
| [scripts/art-3d/ui-fieldwork/catalog.json](../../scripts/art-3d/ui-fieldwork/catalog.json) | 6bcf432a48c9bee97ec01d718ed8be4b2356bae58ba820bfc6afc47350397f6c |
| [scripts/art-3d/ui-fieldwork/events.mjs](../../scripts/art-3d/ui-fieldwork/events.mjs) | fac445a7f7d82dd4e636d10e742a497a84063dd085a8a753f47e381b50c2a3dc |
| [scripts/art-3d/ui-fieldwork/expedition.mjs](../../scripts/art-3d/ui-fieldwork/expedition.mjs) | 7191a2da5a2ea52f02527aba157ef3703ac5cdfbfdf7a1a2d930ea0a86b392f7 |
| [scripts/art-3d/ui-fieldwork/settlement.mjs](../../scripts/art-3d/ui-fieldwork/settlement.mjs) | afd237eedfa50045b8774131de6a8fd417173298bdee997848f1965d3beef7f3 |
| [scripts/art-3d/ui-fieldwork/signals.mjs](../../scripts/art-3d/ui-fieldwork/signals.mjs) | 78f98c2b96a531584bcf29e1a7f2656c6eebf30864a457319e89b6424e3bc66f |
| [scripts/art-3d/ui-fieldwork/social.mjs](../../scripts/art-3d/ui-fieldwork/social.mjs) | 7d169f2d367e57f1f9889a227a20db03e4af35dfffbef9b8f7b07496a9dce6fe |
| [scripts/art-3d/ui-fieldwork/studio.mjs](../../scripts/art-3d/ui-fieldwork/studio.mjs) | 3b16ecf82cc048ad07f85c70e191c0c70197018447dcfe09bae8c1a015dc3e7c |
| [scripts/art-3d/ui-fieldwork/workshop.mjs](../../scripts/art-3d/ui-fieldwork/workshop.mjs) | 5e55a3d79be22d82f1226b9f39fd061481ddc4fac0cc868d1e467f0981561468 |
| [scripts/art-3d/ui-provisions/agriculture.mjs](../../scripts/art-3d/ui-provisions/agriculture.mjs) | b5edbfcc1a7df308c555825b088f23f1ccec0ba5d26473515632e3f0b5d488a3 |
| [scripts/art-3d/ui-provisions/build.mjs](../../scripts/art-3d/ui-provisions/build.mjs) | 0fa9a3d54ae8bc3faf27fc12aa0cecfce1d9aca40ab5f17a795d45d114c74d19 |
| [scripts/art-3d/ui-provisions/catalog.json](../../scripts/art-3d/ui-provisions/catalog.json) | f17e1d40c44b1c0c3cd609aad4a7b5daf585de0feca40f42bd99dd3eba5cb794 |
| [scripts/art-3d/ui-provisions/economy.mjs](../../scripts/art-3d/ui-provisions/economy.mjs) | 8c0d616e490f4176c7fe16a094ae7bbe696dd341ba42ad91de89ac1f09748410 |
| [scripts/art-3d/ui-provisions/production.mjs](../../scripts/art-3d/ui-provisions/production.mjs) | 16dc609857caa1caf4c036c45bf5b951b9402f9500f6bcc001977c87db68946e |
| [scripts/art-3d/ui-provisions/sculpt.mjs](../../scripts/art-3d/ui-provisions/sculpt.mjs) | 13d72b2609c49d439753a84388e13cd61d30679005a3d4b89e9283cb8ae7e781 |
| [scripts/art-3d/ui-provisions/studio.mjs](../../scripts/art-3d/ui-provisions/studio.mjs) | a50abb368f27ccf6c77a4a936a4fef3f4f92d913ab675509b46e33da896cc738 |
| [src/ui/board3d/BoardCanvas.tsx](../../src/ui/board3d/BoardCanvas.tsx) | 7cc235335dba98a6a1e80bb0433dc991079be6bf54fbf3daf749ab0565591c86 |
| [src/ui/board3d/atmosphere.ts](../../src/ui/board3d/atmosphere.ts) | c9e7767f6ae618d0b1916d50ee117a8d04eb04d80477dbd13cf518d5f63c9b17 |
| [src/ui/board3d/birds.ts](../../src/ui/board3d/birds.ts) | 3d887328b8d0709f71651ca5c2e47179420055976dc8fa2ee4092b5842d8c93c |
| [src/ui/board3d/camera.ts](../../src/ui/board3d/camera.ts) | 46aaafa35ff3b322c2c3ca15bc3fb067ca5ef5019996e48e664f0060cdfc3fc4 |
| [src/ui/board3d/campEffects.ts](../../src/ui/board3d/campEffects.ts) | a300a62978c0c89c9a42c77b1fd714e91a7bae52711bb0384344d92d3e4c68d6 |
| [src/ui/board3d/countryside.ts](../../src/ui/board3d/countryside.ts) | c75e29ee1263a186720a7ebceaa54cf6e21667955a35819c8dfaf70c1c5a6fba |
| [src/ui/board3d/display.tsx](../../src/ui/board3d/display.tsx) | e1ce5eae6d5412953f64c2cbe62077f820785c048e477a68f2c569b6eda224f0 |
| [src/ui/board3d/footpath.ts](../../src/ui/board3d/footpath.ts) | 1cf19237fa3602b43cbe0053ca8d09d0b74c528679ea38416c0bd1f092aa85a3 |
| [src/ui/board3d/groundFeedback.ts](../../src/ui/board3d/groundFeedback.ts) | b3643018ed686f528f27fda86acdd6fc59aeb675caf8de384fe472bc329dbfe3 |
| [src/ui/board3d/landscape.ts](../../src/ui/board3d/landscape.ts) | c341d01fdf8b46ffad8b1b268faa54ff51f0fcd621892bec72fa0d0411272998 |
| [src/ui/board3d/menuPosters.json](../../src/ui/board3d/menuPosters.json) | e7b26418e61b5f51fb9370b5c88cc1fd3b62743c2ee6ea039a8c630353a85fb3 |
| [src/ui/board3d/menuShots.ts](../../src/ui/board3d/menuShots.ts) | 4ac17e14b9f92755359d58333dc60bea9dd461399b4e324f1fde549633ee103f |
| [src/ui/board3d/menuVistaScene.ts](../../src/ui/board3d/menuVistaScene.ts) | 3104760139b949aae285dd125e0aa704e43f74e4638d6d3146db04b4d73e9be8 |
| [src/ui/board3d/models.ts](../../src/ui/board3d/models.ts) | d1ad04cfccf10d856af62cbecce2e41f2954327ae1109d4be1eb954915cc214a |
| [src/ui/board3d/scene.ts](../../src/ui/board3d/scene.ts) | d89d79adadbdc7a2238ad28876c6d5d717334c95131748684adbc4518698ab7e |
| [src/ui/board3d/smoke.ts](../../src/ui/board3d/smoke.ts) | 3df01244d72ec37aa7035d2ee719ea784b230c0fbb57e9d7b25b84cf064c43a0 |
| [src/ui/board3d/terrainMesh.ts](../../src/ui/board3d/terrainMesh.ts) | bf63cde4490ae95ce790ec71d33d55cc19b15774b054bd1f2a7d9e5c6544d086 |
| [src/ui/board3d/trailPaving.ts](../../src/ui/board3d/trailPaving.ts) | 131ef6aa54b6d83870087f4330225254d369d9e49e4644d05453564750d80287 |
| [src/ui/components/journalArt.ts](../../src/ui/components/journalArt.ts) | 30cfd4d0b4b86379a54bb96b42c051af65896e4a3ccf13b8daa5bc3e0ec73181 |
| [docs/3d/references/01-miniature-campsite.png](references/01-miniature-campsite.png) | 1b06c7b79e7521fb88c7a0df51a687102f7c174b530a369561f1b504061a04c4 |
| [docs/3d/references/02-3d-gameplay-ui-concept.png](references/02-3d-gameplay-ui-concept.png) | 064f0cf9cd790335a3b1c3526aceb9e8250391371791686f92b195717ad71b41 |
| [docs/3d/references/README.md](references/README.md) | 5fa99a83a6450db19d0e816d19ac2088835ff46eba6aa1390e581a9283154184 |
| [docs/3d/references/Wildgrid_3D_Reference_Pack.zip](references/Wildgrid_3D_Reference_Pack.zip) | d4598fe446778ffc1ffcce3961e462fbd9872df5fa24df84194e7842c0c0cee5 |
| [docs/3d/material-source.png](material-source.png) | fc5e1f42a0a99c81825e7ab48a39759f24233909b969d72417264e9f1b8e9375 |
| [docs/3d/meadow-source.png](meadow-source.png) | b6f4af70500a667e77b3cfc9aa4ddb6cc0547a7fa065890689e59de7338a46b4 |
| [docs/3d/painted-foliage.png](painted-foliage.png) | 8a237c2d66fc2f48583a96b6d4f7f2308d6aba1f702ae1b7b9252017f230e641 |

灯光、地形、水面和飞行动画在程序中生成。制作源、灯光与碰撞关系见[管线说明](asset-workflow.md)。
