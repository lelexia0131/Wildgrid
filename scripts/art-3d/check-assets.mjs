import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getBounds, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { adventureFacilityLibrary, levels } from '../../src/engine/index.ts';
import { facilityParts, landscape } from '../../src/ui/board3d/landscape.ts';
import { menuShot, shotLevel } from '../../src/ui/board3d/menuShots.ts';
import { jobs } from './icon-jobs.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const assets = 'src/assets/3d/';
const docs = 'docs/3d/';
const studio = 'scripts/art-3d/';
const board = 'src/ui/board3d/';
const inventory = docs + 'inventory.md';
const io = new NodeIO();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const link = (path, label = basename(path)) => '[' + label + '](' + relative(resolve(root, docs), resolve(root, path)).replaceAll('\\', '/') + ')';
const json = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
function files(folder) {
  return readdirSync(resolve(root, folder), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => relative(root, resolve(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
}

const entries = files(assets);
const singleModels = new Map();
const posterNames = json(board + 'menuPosters.json');
for (const catalog of files(docs).filter(path => path.endsWith('/catalog.json'))) {
  for (const model of json(catalog).models) {
    assert.ok(entries.includes(model.file), 'Missing catalog model ' + model.file);
    assert.ok(!singleModels.has(model.file), 'Repeated catalog entry ' + model.file);
    singleModels.set(model.file, { ...model, catalog });
  }
}

// Read the actual loader imports. The menu expands the board's map and must not shadow its IDs.
const loaders = new Map();
for (const module of ['models.ts', 'menuVistaScene.ts']) {
  const source = readFileSync(resolve(root, board + module), 'utf8');
  for (const [, name] of source.matchAll(/from ['"]\.\.\/\.\.\/assets\/3d\/([^'"]+)\.glb\?url['"]/g)) {
    const path = assets + name + '.glb';
    assert.ok(entries.includes(path), 'Missing loader asset ' + path);
    loaders.set(path, board + module);
  }
}
const generators = {
  'campsite.glb': 'build-models.mjs', 'rocks.glb': 'build-rocks.mjs',
  'highlands.glb': 'build-highlands.mjs', 'field-stations.glb': 'build-field-stations.mjs',
  'trail-kit.glb': 'build-trail-kit.mjs', 'field-environment.glb': 'build-environment.mjs',
  'field-environment-runtime.glb': 'build-environment.mjs',
};
function ownership(path) {
  const name = path.slice(assets.length);
  const single = singleModels.get(path);
  if (single) return [single.source, single.catalog];
  if (name in generators) return [studio + generators[name], loaders.get(path) ?? docs + 'environment/viewer.mjs'];
  if (name.startsWith('icons/')) return [studio + 'build-art.mjs', 'src/assets/art.ts'];
  if (name.startsWith('trail-icons/')) return [studio + 'build-trail-kit.mjs', 'src/assets/art.ts'];
  if (name.startsWith('vistas/')) {
    const shot = basename(name, '.webp').replace(/-portrait$/, '');
    return [studio + 'build-menu-posters.mjs', Object.hasOwn(posterNames, shot) ? '历史分镜' : 'src/ui/components/MenuVista.tsx'];
  }
  if (name.startsWith('scenes/')) return [studio + 'build-art.mjs', name === 'scenes/chapter-1.webp' ? '沙盒出图样本' : 'src/ui/components/HeroArt.tsx'];
  if (name === 'spring-profiles.json') return [studio + 'nature.mjs', board + 'landscape.ts'];
  if (name === 'cedar.webp') return [studio + 'build-art.mjs', 'src/ui/styles/board3d.css'];
  if (['granite.webp', 'meadow.webp'].includes(name)) return [studio + 'build-art.mjs', board + 'models.ts'];
  throw Error('Record the source and use of ' + path);
}

const byDigest = new Map(), runtimeIds = new Map(), models = [], fileRows = [], materialRows = [];
const imageCache = new Map();
async function imageSize(bytes) {
  const digest = hash(bytes);
  if (!imageCache.has(digest)) {
    const { info } = await sharp(bytes).raw().toBuffer({ resolveWithObject: true });
    imageCache.set(digest, info.width + '×' + info.height);
  }
  return imageCache.get(digest);
}
const dist = process.argv.includes('--dist') ? new Set(files('dist/assets').map(path => hash(readFileSync(resolve(root, path))))) : null;
for (const path of entries) {
  const bytes = readFileSync(resolve(root, path)), name = path.slice(assets.length);
  // Text checkout line endings vary on Windows.
  const content = name.endsWith('.json') ? Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n')) : bytes;
  const digest = hash(content);
  assert.ok(!byDigest.has(digest), 'Identical files require review: ' + byDigest.get(digest) + ' / ' + path);
  byDigest.set(digest, path);
  const [source, use] = ownership(path), isPath = use.includes('/');
  assert.ok(existsSync(resolve(root, source)) && (!isPath || existsSync(resolve(root, use))), 'Missing owner of ' + path);
  const bundled = isPath && use.startsWith('src/') && !name.endsWith('.json');
  if (dist && !name.endsWith('.json')) assert.equal(dist.has(digest), bundled, 'Unexpected production content for ' + name);
  let detail;
  if (name.endsWith('.glb')) {
    const library = (await io.readBinary(bytes)).getRoot();
    const materials = library.listMaterials(), textures = library.listTextures();
    const label = material => material?.getName() || (material ? '#' + materials.indexOf(material) : '共享 camp_single');
    for (const material of materials) {
      const maps = [];
      for (const slot of ['BaseColor', 'Normal', 'MetallicRoughness', 'Emissive', 'Occlusion']) {
        const tex = material['get' + slot + 'Texture']();
        if (tex) maps.push(slot + ' → ' + (tex.getName() || '#' + textures.indexOf(tex)) + ' ' + await imageSize(tex.getImage()));
      }
      materialRows.push([name, label(material), maps.join(' · ') || '顶点色 / PBR']);
    }
    for (const texture of textures) await imageSize(texture.getImage());
    const nodes = library.listNodes().filter(node => node.getMesh()), names = new Set();
    for (const node of nodes) {
      const id = node.getName(), primitives = node.getMesh().listPrimitives();
      assert.ok(id && !names.has(id) && primitives.length, name + ': invalid mesh ID ' + id);
      names.add(id);
      let triangles = 0;
      for (const primitive of primitives) {
        const pos = primitive.getAttribute('POSITION'), indices = primitive.getIndices();
        assert.ok(pos?.getCount() && indices?.getCount() && indices.getCount() % 3 === 0 && primitive.getMode() === 4, id + ': topology');
        for (const semantic of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0']) {
          const attr = primitive.getAttribute(semantic);
          assert.ok(attr && attr.getCount() === pos.getCount() && attr.getArray().every(Number.isFinite), id + ': ' + semantic);
        }
        assert.ok(indices.getArray().every(i => i < pos.getCount()), id + ': index range');
        assert.ok(primitive.getMaterial() || name === 'field-environment-runtime.glb', id + ': material');
        triangles += indices.getCount() / 3;
      }
      const { min, max } = getBounds(node);
      const size = max.map((v, i) => Number((v - min[i]).toFixed(3)));
      const single = singleModels.get(path);
      if (single) {
        assert.equal(nodes.length, 1, path);
        assert.equal(id, single.id); assert.equal(triangles, single.triangles); assert.equal(bytes.length, single.bytes);
        assert.deepEqual(size, single.size);
      }
      if (loaders.has(path)) {
        assert.ok(!runtimeIds.has(id), 'Runtime ID collision: ' + id);
        runtimeIds.set(id, path);
      }
      models.push({ name, id, size, triangles, materials: primitives.map(p => label(p.getMaterial())).join(', ') });
    }
    detail = nodes.length + ' 网格 / ' + library.listScenes().length + ' 场景 / ' + library.listSkins().length + ' 骨骼皮肤 / ' + library.listAnimations().length + ' 动画';
  } else if (name.endsWith('.webp')) {
    const { width, height, pages = 1 } = await sharp(bytes).metadata();
    await imageSize(bytes);
    if (pages > 1) await sharp(bytes, { page: pages - 1 }).raw().toBuffer();
    detail = width + '×' + height + (pages > 1 ? ' × ' + pages + ' 帧' : '');
  } else {
    assert.ok(Object.keys(json(path)).length, path);
    detail = '参数';
  }
  fileRows.push([link(path, name), content.length, detail, link(source), isPath ? link(use) : use, digest]);
}

// Exercise composed names through the actual level and menu generators at every quality tier.
const uses = new Map();
function request(id, place, menu = false) {
  const library = runtimeIds.get(id);
  assert.ok(library && (menu || loaders.get(library) === board + 'models.ts'), place + ': missing model ' + id);
  if (!uses.has(id)) uses.set(id, new Set());
  uses.get(id).add(place);
}
for (const level of levels) for (const layer of (level.sky ? ['ground', 'sky'] : ['ground'])) {
  for (const quality of ['low', 'medium', 'high']) {
    for (const obj of landscape(level, layer, quality, 'board').objects) request(obj.model, layer === 'sky' ? '天空棋盘' : '地面棋盘');
  }
}
for (const piece of adventureFacilityLibrary) {
  for (const obj of facilityParts({ model: piece.id, x: 0, z: 0 })) request(obj.model, '设施');
}
for (const view of ['home', 'adventure', 'sandbox', 'sandbox-size', 'sandbox-theme', 'sandbox-import', 'local-maps', 'survival', 'diary', 'chapter']) {
  for (const chapter of view === 'chapter' ? [0, 1, 2, 3] : [0]) {
    const shot = menuShot(view, chapter), key = view === 'chapter' ? view + '-' + chapter : view;
    for (const [id] of shot.props) request(id, key, true);
    for (const quality of ['low', 'medium', 'high']) {
      const surroundings = landscape(shotLevel(shot), shot.cloudsea ? 'sky' : 'ground', quality, true);
      for (const obj of surroundings.objects) request(obj.model, '菜单外围', true);
    }
    if (view !== 'home' && view !== 'survival') for (const suffix of ['', '-portrait']) {
      assert.ok(entries.includes(assets + 'vistas/' + (posterNames[key] ?? key) + suffix + '.webp'), 'Missing poster: ' + key + suffix);
    }
  }
}
for (const species of ['swallow', 'magpie', 'goose', 'heron']) for (const part of ['body', 'left', 'right']) request(species + '_' + part, '飞鸟');
const icons = jobs.map(({ id, rotation, plan }) => {
  request(id, '设施/地形图标');
  return assets + 'icons/' + id + '-' + rotation + (plan ? '-plan' : '') + '.webp';
});
assert.deepEqual(entries.filter(path => path.startsWith(assets + 'icons/')), icons.sort(), 'Icon files differ from studio jobs');
for (const path of entries.filter(path => path.startsWith(assets + 'trail-icons/'))) {
  request(basename(path, '.webp'), '菜单图标', true);
}

function table(columns, rows) {
  return [columns, columns.map(() => '---'), ...rows].map(row => '| ' + row.join(' | ') + ' |').join('\n');
}
const sources = [
  ...files(studio).filter(path => path !== studio + 'check-assets.mjs'),
  ...files(board), 'src/ui/components/journalArt.ts', ...files(docs + 'references/'),
  ...['material-source.png', 'meadow-source.png', 'painted-foliage.png'].map(name => docs + name),
];
const sourceRows = sources.map(path => {
  const bytes = readFileSync(resolve(root, path));
  const binary = /\.(png|zip)$/.test(path);
  return [link(path, path), hash(binary ? bytes : bytes.toString('utf8').replaceAll('\r\n', '\n'))];
});
const report = [
  '# 三维资产清单', '由 `npm run art:inventory` 生成。模型单位为棋格，尺寸顺序为 X、Y、Z。用途标记来自正式关卡、菜单、设施、鸟群和图标。便携版与运行包中的同一模型共用稳定 ID。',
  '## 文件与制作入口', '文本字节数与 SHA-256 统一使用 LF。已替换的菜单海报仍保留原文件，当前游戏分镜使用独立文件名。',
  table(['文件', '字节', '内容', '制作 / 参数使用', '消费者 / 保留用途', 'SHA-256'], fileRows),
  '## 模型与摆放引用',
  table(['文件', '模型 ID', '尺寸', '三角面', '材质', '用途'], models.map(m => [m.name, m.id, m.size.join(' × '), m.triangles, m.materials,
    uses.has(m.id) ? [...uses.get(m.id)].join('、') : singleModels.get(assets + m.name)?.use || '模型库 / 出图'])),
  '## 材质与内嵌贴图', '精简环境包的材质由棋盘加载器绑定到 camp_single。各单件 GLB 自带完整材质。',
  table(['文件', '材质', '贴图槽 / 图像'], materialRows),
  '## 可编辑源、程序化场景与原始参考', '文本摘要统一采用 LF。包含制作及复拍脚本、UI 三维出图源、棋盘渲染模块、原始参考包与材质源图。',
  table(['路径', 'SHA-256'], sourceRows),
  '灯光、地形、水面和飞行动画在程序中生成。制作源、灯光与碰撞关系见[管线说明](asset-workflow.md)。',
].join('\n\n') + '\n';
if (process.argv.includes('--write')) writeFileSync(resolve(root, inventory), report);
else assert.ok(existsSync(resolve(root, inventory)) && readFileSync(resolve(root, inventory), 'utf8').replaceAll('\r\n', '\n') === report,
  'Asset inventory changed. Review source, model IDs, sizes and materials, then run npm run art:inventory.');
console.log(entries.length + ' files, ' + models.length + ' mesh entries, ' + runtimeIds.size + ' runtime IDs, ' + uses.size + ' verified model references.');

