import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { bakeGrounded } from '../geometry.mjs';
import { exportGlb } from '../export-glb.mjs';
import { models } from './models.mjs';

const root = new URL('../../../', import.meta.url);
const io = new NodeIO();
const camp = await io.read(fileURLToPath(new URL('src/assets/3d/campsite.glb', root)));
const original = camp.getRoot().listNodes().find(n => n.getName() === 'camp_single')
  .getMesh().listPrimitives()[0].getMaterial();

// The shared UV layout also lets admitted models reuse the full game atlas. Each
// standalone file carries a compact colour, normal and roughness/metalness map.
const maps = [];
for (const slot of ['BaseColor', 'Normal', 'MetallicRoughness']) {
  const texture = original['get' + slot + 'Texture']();
  const image = await sharp(texture.getImage()).resize({width: 256, withoutEnlargement: true}).toBuffer();
  maps.push({slot, image, name: texture.getName(), mime: texture.getMimeType()});
}
const catalog = [];
for (const {id, name, group, use, make} of models) {
  const mesh = bakeGrounded(id, make);
  const {min, max} = mesh.geometry.boundingBox;
  const size = max.clone().sub(min).toArray().map(n => Number(n.toFixed(3)));
  assert.ok(size.every(n => n > 0) && Math.abs(min.y) < .00001, id);
  const doc = await io.readBinary(await exportGlb(mesh));
  const mat = doc.getRoot().listMaterials()[0];
  mat.setName('Camp surfaces').setMetallicFactor(original.getMetallicFactor())
    .setRoughnessFactor(original.getRoughnessFactor()).setNormalScale(original.getNormalScale());
  for (const {slot, image, name, mime} of maps) {
    mat['set' + slot + 'Texture'](doc.createTexture(name).setImage(image).setMimeType(mime));
  }
  const primitive = doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const uv = primitive.getAttribute('TEXCOORD_0');
  uv.setArray(Uint16Array.from(uv.getArray(), value => Math.round(value * 65535))).setNormalized(true);
  const folder = 'src/assets/3d/highland-station/' + group + '/';
  const file = folder + id + '.glb';
  const result = await io.writeBinary(doc);
  await mkdir(new URL(folder, root), {recursive: true});
  await writeFile(new URL(file, root), result);
  catalog.push({id, name, group, use, file, source: 'scripts/art-3d/highland-station/models.mjs',
    size, triangles: primitive.getIndices().getCount() / 3, bytes: result.byteLength});
  mesh.geometry.dispose();
}
const docs = new URL('docs/3d/highland-station/', root);
await mkdir(docs, {recursive: true});
await writeFile(new URL('catalog.json', docs), JSON.stringify({models: catalog}, null, 2) + '\n');
console.table(catalog.map(({id, triangles, bytes}) => ({id, triangles, bytes})));
