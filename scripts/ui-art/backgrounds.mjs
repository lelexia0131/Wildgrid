import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const directory = 'src/assets/ui-library/backgrounds';
const scenes = [
  ['supply-outpost', '松溪补给站', '补给兑换、仓库与营地总览的横幅背景。', '林间补给'],
  ['cloud-observatory', '云海观测台', '云海探索、远征和节庆结算的场景背景。', '云海勘测'],
  ['lakeside-garden', '湖畔育苗圃', '农业生产、采收任务与季节市集的场景背景。', '湖畔农事'],
];
export async function buildBackgrounds() {
  await mkdir(directory, { recursive: true });
  const assets = [];
  for (const [id, name, use, theme] of scenes) {
    const source = `${directory}/${id}.png`;
    const path = `${directory}/${id}.webp`;
    await sharp(source).webp({ quality: 87, effort: 5 }).toFile(path);
    const { width, height } = await sharp(path).metadata();
    assets.push({ id, name, category: 'backgrounds', use, theme, material: '场景插画', path, source,
      width, height, display: [720, 300] });
  }
  return assets;
}

const keepsakes = [
  ['sky-journal', '云层勘测日志', '记录天空层勘测与地面锚点的巡护日志。', '皮革、黄铜与纸'],
  ['firefly-vial', '萤火采光瓶', '夏夜巡护活动的特别收藏奖励。', '厚玻璃与编绳'],
  ['botanical-press', '林地标本压夹', '制作植物标本或登记图鉴的野外器具。', '杉木与帆布'],
  ['cloud-route-dial', '双层航线仪', '勘测地面与云层之间的航线、展示云海里程碑。', '黄铜与珐琅'],
];
export async function buildKeepsakes() {
  const output = 'src/assets/ui-library/keepsakes';
  await mkdir(output, { recursive: true });
  const assets = [];
  for (const [id, name, use, material] of keepsakes) {
    const source = `scripts/ui-art/keepsakes/${id}.png`, path = `${output}/${id}.png`;
    // Within a fixed canvas these four irregular silhouettes share a stable anchor.
    await sharp(source).trim({ background:'#0000', threshold:8 }).resize(444,444,{ fit:'contain', background:'#0000' })
      .extend({ top:34, right:34, bottom:34, left:34, background:'#0000' }).png({ compressionLevel:9 }).toFile(path);
    assets.push({ id, name, use, material, category:'keepsakes', theme:'巡护收藏', source, path,
      width:512, height:512, display:[96,96] });
  }
  return assets;
}
