import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import sharp from 'sharp';
import { buildBackgrounds, buildKeepsakes } from './backgrounds.mjs';
import { buildOverview } from './overview.mjs';
import { examples, exampleAssetIds } from '../../docs/ui-library/examples.mjs';

// Run from the repository root after rendering the three source collections.
const base = 'src/assets/ui-library', docs = 'docs/ui-library';
const categories = {
  keepsakes: '巡护收藏', signals: '战术与棋盘标记',
  economy: '资源与经济', agriculture: '农事与食品', production: '生产与运输',
  settlement: '建筑与地图', expedition: '探索与装备', events: '任务与奖励', social: '社交与系统',
  controls: '按钮与控件', panels: '面板与导航', progression: '成长与徽章', inventory: '商城与背包',
  decorations: '装饰与特效', backgrounds: '场景背景',
};
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const json = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + '\n');
const assets = await buildKeepsakes();
for (const collection of ['scripts/art-3d/ui-provisions', 'scripts/art-3d/ui-fieldwork', 'scripts/ui-art/components']) {
  assets.push(...JSON.parse(await readFile(`${collection}/catalog.json`, 'utf8')));
}
assets.push(...await buildBackgrounds());
const ids = new Set(), hashes = new Map();
for (const asset of assets) {
  const { id, name, category, use, path, source, material, theme, width, height, display } = asset;
  assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) && !ids.has(id), `Duplicate or invalid ID: ${id}`);
  ids.add(id);
  assert.ok(categories[category] && name && use && material && theme && display?.length === 2 && display.every(n => n > 0), id);
  assert.ok(path.startsWith(`${base}/${category}/`) && basename(path).split('.')[0] === id, path);
  await access(source);
  if (asset.originalPath) await access(asset.originalPath);
  if (asset.slice) {
    const [top, right, bottom, left] = asset.slice;
    assert.ok(asset.slice.length === 4 && asset.slice.every(x => Number.isInteger(x) && x >= 0)
      && top + bottom < height && left + right < width, `Nine-slice: ${id}`);
  }
  for (const entry of new Set([path, ...Object.values(asset.states ?? {})])) {
    const buf = await readFile(entry);
    const meta = await sharp(buf).metadata();
    assert.ok(meta.width === width && meta.height === height, `Dimensions: ${entry}`);
    if (category !== 'backgrounds') {
      assert.ok(meta.hasAlpha, `Missing alpha: ${entry}`);
      const channel = await sharp(buf).extractChannel('alpha').raw().toBuffer();
      assert.ok(channel.includes(0) && channel.some(x => x > 32), `Missing transparent or painted pixels: ${entry}`);
    }
    if (entry === path && !asset.variantOf) {
      const digest = createHash('sha256').update(buf).digest('hex');
      assert.ok(!hashes.has(digest), `Same master: ${id} and ${hashes.get(digest)}`);
      hashes.set(digest, id);
    }
  }
  asset.examples = examples.filter(e => exampleAssetIds(e).includes(id)).map(e => e.id);
  asset.usage = asset.examples.length ? '开发组合样例' : '开发储备';
}
for (const a of assets) if (a.variantOf) assert.ok(ids.has(a.variantOf) && a.id !== a.variantOf, `Variant parent: ${a.id}`);
for (const example of examples) for (const id of exampleAssetIds(example)) assert.ok(ids.has(id), `Unknown example ID: ${example.id}/${id}`);
await mkdir(`${base}/atlases`, { recursive: true });
await mkdir(`${docs}/previews`, { recursive: true });
const atlases = {}, overview = {};

// Every atlas slot keeps the whole transparent margin. The two-pixel gutter
// isolates linear filtering at the cell boundaries. Panels use masters for 9-slice.
const size = 96, gutter = 2, step = size + gutter * 2;
async function atlasPage(category, page, entries) {
  const path = `${base}/atlases/${category}-${page + 1}.webp`;
  const columns = Math.min(entries.length, 8), rows = Math.ceil(entries.length / columns);
  const width = columns * step, height = rows * step;
  const layers = [];
  for (const [i, item] of entries.entries()) {
    const x = i % columns * step + gutter, y = Math.floor(i / columns) * step + gutter;
    const input = await sharp(item.path).resize(size, size, { fit: 'contain', background: '#0000' }).png().toBuffer();
    layers.push({ input, left: x, top: y });
    item.sprite = { sheet: path, x, y, width: size, height: size };
  }
  await sharp({ create: { width, height, channels: 4, background: '#0000' } }).composite(layers)
    .webp({ quality: 92, alphaQuality: 100, effort: 5 }).toFile(path);
  atlases[path] = { width, height, gutter };
}

async function contactSheet(category, page, entries, label = categories[category]) {
  const cols = 6, w = 320, h = 246, pad = 36, top = 132;
  const width = 2 * pad + cols * w, height = top + Math.ceil(entries.length / cols) * h + pad;
  const markup = [`<rect width="100%" height="100%" fill="#f0eadc"/><rect width="100%" height="98" fill="#203e36"/>
    <text x="36" y="64" fill="#fff9e3" font-size="38">野格  /  ${label}</text>
    <text x="${width - 36}" y="60" text-anchor="end" fill="#eed09a" font-size="23">${category.toUpperCase()}  ·  ${page + 1}</text>`];
  const layers = [];
  for (const [i, item] of entries.entries()) {
    const x = pad + i % cols * w, y = top + Math.floor(i / cols) * h;
    markup.push(`<rect x="${x + 4}" y="${y}" width="${w - 8}" height="${h - 8}" rx="12" fill="#faf7ef"/>
      <text x="${x + 18}" y="${y + 197}" font-size="22" fill="#293e35">${escape(item.name)}</text>
      <text x="${x + 18}" y="${y + 222}" font-family="Consolas,monospace" font-size="15" fill="#586962">${escape(item.id)}</text>`);
    const big = await sharp(item.path).resize(260, 155, { fit: 'contain', background: '#0000' }).png().toBuffer();
    const mini = await sharp(item.path).resize(36, 36, { fit: 'contain', background: '#0000' }).png().toBuffer();
    layers.push({ input: big, left: x + 30, top: y + 10 }, { input: mini, left: x + w - 56, top: y + h - 52 });
  }
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="Microsoft YaHei, sans-serif">${markup.join('')}</svg>`);
  const file = `${docs}/previews/${category}-${page + 1}.webp`;
  await sharp(svg).composite(layers).webp({ quality: 92, effort: 4 }).toFile(file);
  return file;
}

for (const category of Object.keys(categories)) {
  const group = assets.filter(a => a.category === category);
  assert.ok(group.length, category);
  for (let i = 0; i < group.length; i += 64) await atlasPage(category, i / 64, group.slice(i, i + 64));
  overview[category] = [];
  for (let i = 0; i < group.length; i += 30) overview[category].push(await contactSheet(category, i / 30, group.slice(i, i + 30)));
}
const counts = { originals: assets.filter(a => !a.variantOf).length, variants: assets.filter(a => a.variantOf).length,
  states: assets.reduce((n, a) => n + new Set(Object.values(a.states ?? {}).filter(p => p !== a.path)).size, 0),
  slices: assets.filter(a => a.slice).length };
const stateNames = { hover:'悬停', pressed:'按下', selected:'选中', disabled:'禁用', active:'激活' };
const stateOverview = [], stateTiles = assets.filter(a => a.states).flatMap(a => [ { ...a, name:a.name+' · 默认' },
  ...Object.entries(a.states).filter(([,p]) => p !== a.path).map(([s,p]) => ({ ...a, id:a.id+'-'+s, name:a.name+' · '+(stateNames[s] ?? s), path:p })) ]);
for (let i=0; i<stateTiles.length; i+=30) stateOverview.push(await contactSheet('states',i/30,stateTiles.slice(i,i+30),'交互状态'));
await buildOverview(assets,categories,counts);
await json(`${base}/catalog.json`, { schemaVersion: 1, categories, counts, atlases, overview, stateOverview, assets });
console.log('Published', counts, 'in', Object.keys(categories).length, 'categories.');
