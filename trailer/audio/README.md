# 《地图展开的地方》 · Where the Map Opens

《野格》宣传片原创配乐，全曲 100 BPM，4/4 拍，28 小节。飞艇飞出云海时，长笛与圆号在第一拍奏出上行主题。进入棋盘后，单簧管、拨弦低音与中提琴短弓接续。第 56 关最后一艘飞艇落位后，旋律留出空拍，让游戏的五音过关提示接上。

28.8 秒进入荒野求生，圆号在低音区吹出短句，低音鼓和拨弦跟着应答。34.2 秒收藏地图时，响起两声相隔五度的短铃音。36 秒转到本地地图，马林巴与竖琴接过主题，长笛在打开编辑器后领奏。52.8 秒起，马林巴每拍奏三个音，对应第 45 关依次升起的 18 件设施。飞艇再次越过山脊时，主题升高八度，最后由长笛、竖琴和篝火声收尾。

| 文件 | 用途 |
| --- | --- |
| `wildgrid-mix.flac` | 成片混音，48 kHz 双声道无损音频，共 3,225,600 个采样帧，时长 67.200 秒 |
| `cues.json` | 从成片首帧起算的绝对秒数，含剪辑点和 21 个操作及奖励音效的起点 |
| `render_score.py` | 乐谱、配器、力度与呼吸、声像、空间混响、环境声和效果混音 |
| `samples/` | 已整理的 39 个演奏采样，离线重制所需的全部录音 |
| `samples/manifest.json` | 逐项记录音色、原始路径、上游 Git 对象摘要和成品采样 SHA-256 |
| `prepare_samples.py` | 从固定上游版本恢复采样的工具 |
| `VSCO-2-CE-LICENSE.txt` | 管弦乐器采样附带的 CC0 1.0 Universal 全文 |

## 离线重制

安装 Python 3.10 以上版本、NumPy 与 FFmpeg。下列命令从项目根目录执行。FFmpeg 如未加入 PATH，将其绝对路径传给 `--ffmpeg`。

```powershell
python trailer/audio/render_score.py --ffmpeg ffmpeg
```

脚本会先验证每份本地采样的摘要，然后输出 `trailer/audio/wildgrid-mix.flac`。调整某个操作的发生时间时，修改 `cues.json` 对应条目并重制混音。每个 60 fps 视频帧对应 800 个采样帧。剪辑直接使用这个文件作为唯一音轨。成片使用 AAC 编码时可指定 `-c:a aac -b:a 320k`。

## 来源和使用说明

旋律、和声、配器及时间编排为本项目本次宣传片创作。鸟鸣、风、营火、划页、收藏铃音及转场由生成器合成。选中、放置、旋转和过关的音高序列与衰减曲线取自项目的游戏声音设计，按实机画面的帧点重新演奏。[游戏音效源码](../../src/platform/audio/WildernessAudio.ts)

管弦乐、竖琴与打击乐使用 Versilian Studios 的 VS Chamber Orchestra 2 Community Edition，录音由 Sam Gossner 与 Simon Dalzell 完成，采样剪辑为 Elan Hickler / Soundemote。素材按上游 CC0 1.0 Universal 发布，可用于商业宣传片。取样版本为 `440300901dfe9275fd84e0b7763af1f8443ae62e`。本目录保存了经过裁切、归一化和重采样的录音，随附逐项来源与许可证。[采样源库](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) · [上游许可](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE) · [许可副本](VSCO-2-CE-LICENSE.txt)

需要从上游原始录音重建整个采样目录时，运行下面的命令。此步骤需要联网。

```powershell
python trailer/audio/prepare_samples.py --ffmpeg ffmpeg
```
