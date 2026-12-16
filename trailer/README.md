# 野格 · 实机宣传片

[4K 宣传封面](../Wildgrid_Cover.png) · [原创配乐与授权](audio/README.md)

成片 `Wildgrid_Demo.mp4` 仅保存在本地项目根目录，可按下方步骤重制。

飞艇掠过晨光里的群山。落到地面的第一道问题是，三格长的帐篷该放在哪儿？片长 67.2 秒，3840×2160，60 fps，中文字幕直接合成进画面。

## 分镜

| 成片时间 | 画面与操作 |
| --- | --- |
| 0.0–4.8 秒 | 从飞艇近景拉开，切到溪边木屋和飞鸟。 |
| 4.8–16.8 秒 | 冒险第 15 关。手写箭头指向行首的三道黄杠。把长帐篷放在水边，切入实景，再把篝火放到相邻格。 |
| 16.8–19.2 秒 | 沿同一盘棋的水边靠近刚点燃的篝火。 |
| 19.2–28.8 秒 | 冒险第 56 关。从地面切至天空，旋转双格飞艇，对准下方营地。25.8 秒起，画面中央显示放大后的通关卡、勾标和金章。 |
| 28.8–36.0 秒 | 荒野求生。在十档难度中选择第 4 难，进入新生成的 8×8 地图，搭起帐篷并收藏这张地图。 |
| 36.0–43.2 秒 | 本地地图。从刚收藏的挑战切换到「云端邮局」和「松林驿站」，在编辑器中环绕查看松林营地。 |
| 43.2–50.4 秒 | 6×6 沙盒。补上一格水，在新湖岸旁搭营。 |
| 50.4–62.4 秒 | 镜头越过独木舟。第 45 关的 18 件设施按马林巴的节奏依次升起，随后飞艇和热气球飞越晚霞。 |
| 62.4–67.2 秒 | 极光与萤火下的营帐、片名和「每一格，都有归处。」 |

两段冒险从参考答案中留出待演示的设施，用隔离的浏览器档案开局。进入对局后，选中、落位、转向、切层与结算都经过正式游戏输入和规则。沙盒场景在编辑器内逐件摆放。录制时先发出输入，再推进画面时钟，目标格保留游戏原生的短暂落位预览。片中只显示一个鼠标。分段之间直接切换，镜头调色只读取当前帧的对应像素。

荒野求生由游戏实时出题，剪去生成等待时间。录制脚本从这局的地图代码读取一个单格营地的解，再通过正常点击落位和收藏。本地地图段读取同一份挑战与收藏，另外四张示例图用项目第 56、30、15 和 41 关的图纸和自选名称、图标填充。重录会得到不同的随机地图。所有操作均使用临时浏览器档案。

风景段使用游戏的模型、地貌、水面和动画。[分镜](world/shots.mjs)和[拍摄场景](world/scene.mjs)另设机位、光线、云海布景、极光和萤火。第 15 关特写按上一镜的落子布置，第 45 关的搭建动画按该关参考答案编排。这些镜头是为宣传片制作的演出。字幕见[剪辑表](timeline.json)，音效与乐曲拍点见[音效表](audio/cues.json)。

## 重制

从项目根目录运行。需要 Node.js 22+、支持 WebGL 2 和 WebCodecs H.264 的 Chrome、Python 3.10+、可读取 WOFF2 的 Pillow、FFmpeg 与 FFprobe。已有项目依赖时跳过安装步骤。录制实机段前先构建 Web 版本，录制期间保持 `dist/` 不变。

```powershell
npm ci
python -m pip install Pillow
npm run build
node trailer/world/render.mjs
node trailer/capture-gameplay.mjs --4k
python trailer/finish.py
python trailer/verify.py
node trailer/check-player.mjs
```

FFmpeg 和 FFprobe 可加入 PATH，或分别用环境变量 `FFMPEG`、`FFPROBE` 指向可执行文件。Chrome 渠道由 `WILDGRID_BROWSER_CHANNEL` 指定。默认编码器为 libx264。本次成片用 `python trailer/finish.py --encoder nvenc` 输出。编码器和机器环境会影响压缩结果。

重拍挑战和收藏时按顺序运行 `node trailer/capture-gameplay.mjs --4k survival library`。只调剪辑可用 `python trailer/finish.py --encoder nvenc --shots sky survival library`，然后用 `python trailer/finish.py --mux-only` 合并九段与音乐。只重做封面可用 `python trailer/finish.py --cover-only`。调整操作时间时同步修改[录制脚本](capture-gameplay.mjs)、字幕和音效表。工程已附完整的无损混音，重新编曲另需 NumPy，步骤和采样许可见[音频说明](audio/README.md)。

[剪辑](finish.py)与[排字](artwork.py)使用[游戏标识](../src/assets/branding/logo-zh.png)、马善政毛笔楷书、站酷快乐体和 Lilita One。见[字体说明](../src/assets/fonts/README.md)、[许可证](../public/font-licenses/)和[游戏美术记录](../docs/3d/sources.md)。

## 本次交付验收

2026 年 12 月 13 日，用根仓库 `9b0fcbbd7196` 上的工作区与本地 Web 构建重录第 56 关、荒野求生与本地地图，沿用 12 月 12 日的其余镜头及封面，重新编排音乐。H.264、AAC-LC 双声道、前置索引，251,527,796 字节。

| 检查 | 实测 |
| --- | --- |
| 完整解码 | 4,032 帧。全部 4,031 个相邻时间戳间隔均为 1/60 秒。音频、视频和容器均为 67.200 秒，无黑帧。 |
| 转场检查 | 八处分段切点各取切出前 36 帧，与相应原始素材对比。排除下方字幕带后，288 帧中最大的单帧平均亮度差为 0.307，量程 0–255。 |
| 实机画面 | 三维棋盘渲染缓冲和捕获图像均为 3840×2160。放大后的通关卡宽 440 CSS 像素，勾标直径 80 CSS 像素。核对了结算居中、金章、挑战存档与收藏代码一致、编辑器设施和沙盒落点。检测到的 8 处 0.50–1.77 秒低变化区间均在实机界面停留期间。 |
| 本机播放 | Chrome 从头播放至结束，无等待或缓冲事件，播放器报告 1 帧显示掉帧。播放后抽查 32 处画面。 |
| 音频 | 48 kHz 双声道，综合响度 −13.95 LUFS，真峰 −1.50 dBTP。21 个操作或通关音效均对齐，13 处成片与 FLAC 对比的时间偏移均为 0.0 毫秒。 |
| 封面 | 3840×2160 彩色 PNG，取自单独渲染的晨光飞艇镜头。 |

[技术校验](verify.py)和[放映检查](check-player.mjs)分别写入 `work/qa/verification.json` 和 `work/qa/playback.json`。中间素材和抽帧位于本地 `work/` 目录。

MP4 的 SHA-256 为 `bd900086888e038bba5e5efa5bde7c10817bd07d1bdb1c05e76a2fcaab871f20`。封面的 SHA-256 为 `edf398b31236e253b9bb99126ccaabac08c8e6aaf7ad83849bcb2c34099b73b7`。
