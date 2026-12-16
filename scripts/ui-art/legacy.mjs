import { createHash } from 'node:crypto';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

// Distinguish being in a Vite registry from a verified direct reference. Both
// matter for preservation, even when a particular game state was never opened.
const normalize = value => value.replaceAll('\\', '/');
const sources = globSync(['src/**/*.{ts,tsx,css}', 'scripts/build-survival-badges.mjs']).map(normalize);
const references = new Map();
for (const file of sources) {
  const code = readFileSync(file, 'utf8');
  for (const match of code.matchAll(/['"]([^'"\n]*?\.(?:svg|png|webp))(?:\?url)?['"]/g)) {
    const ref = match[1];
    const dir = ref.startsWith('.') ? path.dirname(file) : 'src/assets';
    const pattern = path.posix.normalize(dir + '/' + ref);
    if (!pattern.startsWith('src/assets/')) continue;
    for (const resolved of globSync(pattern).map(normalize)) {
      const list = references.get(resolved) ?? new Set();
      list.add(file);
      references.set(resolved, list);
    }
  }
}

const descriptions = {
  '3d/icons': '棋盘设施、地形的模型出图，供设施栏、说明书和旋转预览使用。',
  '3d/trail-icons': '模型导出的营地器具，用于导航和模式选择。',
  '3d/scenes': '营地镜头烘焙图或动效，供首页与风景展示复用。',
  '3d/vistas': '菜单镜头的横竖屏后备风景，可用于大幅背景。',
  '3d': '营地地表或建筑材质，适合作为色彩、纹理参考。',
  achievements: '挑战、结算和完成反馈的插画与标记。',
  backgrounds: '场景背景或界面罩色，按原始裁切与平铺方式使用。',
  branding: '双语标题图与火焰位移层，沿用标题光效的对齐方式。',
  decorations: '装订、花叶、云雾和庆祝装饰，保持原始分层对位。',
  icons: '菜单与操作用插画，用于导航或按键图形。',
  illustrations: '日记封面、章节景色及其独立动画图层。',
  objects: '棋盘、图纸的设施与地形图，沿用原有绘制锚点。',
  panels: '卡片、笔记本和弹窗蒙皮，保留原切片和纹理。',
  progress: '经验轨道、填充、游标和进度动画纹理。',
  'survival-badges': '求生阶位母版，供金属装饰的派生渲染使用。',
  'survival-ranks': '求生履历的铜、银、金阶位图。',
};
const records = [];
for (const file of globSync('src/assets/**/*.{svg,png,webp,jpg,jpeg}').map(normalize).sort()) {
  if (file.startsWith('src/assets/ui-library/')) continue;
  const area = path.posix.dirname(file.slice('src/assets/'.length));
  const refs = [...(references.get(file) ?? [])].sort();
  let source = file;
  if (area === 'survival-badges') refs.push('scripts/build-survival-badges.mjs');
  if (area === 'survival-ranks') source = file.replace('survival-ranks', 'survival-badges').replace(/-(bronze|silver|gold)\.svg$/, '.svg');
  if (area.startsWith('3d/') && area !== '3d/vistas') source = 'scripts/art-3d/' + (area.endsWith('trail-icons') ? 'build-trail-kit.mjs' : 'build-art.mjs');
  if (area === '3d/vistas') source = 'scripts/art-3d/build-menu-posters.mjs';
  const data = readFileSync(file);
  const { width, height } = await sharp(data).metadata();
  const usage = area === 'survival-badges' ? '派生源稿' : refs.length === 0 ? '保留素材，未检出静态引用'
    : refs.every(ref => ref === 'src/assets/art.ts' || ref.endsWith('MenuVista.tsx')) ? '资源表收录' : '代码或样式引用';
  records.push({ path: file, name: path.posix.basename(file), category: area, width, height, use: descriptions[area], usage,
    source, references: refs, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') });
}
mkdirSync('docs/ui-library', { recursive: true });
writeFileSync('docs/ui-library/existing.json', JSON.stringify(records, null, 2) + '\n');
console.log(`Inventoried ${records.length} existing images.`);
