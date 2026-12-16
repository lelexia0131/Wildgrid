import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { openBrowser } from '../browser.mjs';

const docs = new URL('../../../docs/3d/highland-station/', import.meta.url);
const {models} = JSON.parse(await readFile(new URL('catalog.json', docs), 'utf8'));
const session = await openBrowser();
try {
  const page = await session.browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.goto(session.url + '/__wildgrid_art');
  const pixels = await page.evaluate(async models => {
    const T = await import('/node_modules/three/build/three.module.js');
    const {GLTFLoader} = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
    const {lightScene} = await import('/src/ui/board3d/models.ts');
    const renderer = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
    const scene = new T.Scene(), loader = new GLTFLoader();
    lightScene(scene, renderer, 0, 'high');
    renderer.setClearColor(0, 0);
    const ground = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({opacity: .075}));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.002;
    ground.receiveShadow = true;
    scene.add(ground);
    const sheet = document.createElement('canvas');
    sheet.width = 1440;
    sheet.height = 940;
    const ctx = sheet.getContext('2d', {willReadFrequently: true});
    ctx.fillStyle = '#f2efe1';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    function label(text, x, y, font, color) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }
    label('野格  /  山地测候站', 40, 61, 'bold 40px "Microsoft YaHei", sans-serif', '#294d49');
    label('GLB  正反视图', 1175, 59, '23px "Microsoft YaHei", sans-serif', '#60786b');

    const camera = new T.OrthographicCamera(), point = new T.Vector3();
    const w = 326, h = 269;
    renderer.setSize(w, h, false);
    for (const [index, record] of models.entries()) {
      const {scene: model} = await loader.loadAsync('/' + record.file);
      const mesh = model.getObjectByName(record.id);
      const check = (ok, field) => { if (!ok) throw new Error(record.id + ': ' + field); };
      check(model.children.length === 1 && mesh?.isMesh, 'expected one named mesh');
      check(mesh.geometry.index?.count === record.triangles * 3, 'index count');
      check(mesh.material.vertexColors && !Array.isArray(mesh.material), 'one vertex-colour material');
      for (const slot of ['map', 'normalMap', 'metalnessMap', 'roughnessMap']) {
        check(mesh.material[slot]?.image?.width === 256, slot + ' decode');
      }
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(model);
      const box = new T.Box3().setFromObject(model, true), centre = box.getCenter(new T.Vector3());
      check(Math.abs(box.min.y) < .00001, 'grounding');
      check(box.getSize(new T.Vector3()).toArray().every((n, i) => Math.abs(record.size[i] - n) < .00051), 'bounds');
      const x = 36 + index % 2 * 697, y = 100 + Math.floor(index / 2) * 406;
      ctx.fillStyle = '#fcfaf1';
      ctx.beginPath();
      ctx.roundRect(x, y, 672, 382, 13);
      ctx.fill();
      const front = record.id === 'env_weather_screen' ? -.49 : .59;
      for (const [side, yaw] of [front, front + Math.PI].entries()) {
        camera.position.copy(centre).add(new T.Vector3(4 * Math.sin(yaw), 2.18, 4 * Math.cos(yaw)));
        camera.lookAt(centre);
        camera.updateMatrixWorld();
        const bounds = new T.Box3(), position = mesh.geometry.attributes.position;
        for (let i = 0; i < position.count; i++) {
          bounds.expandByPoint(point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse));
        }
        const focus = bounds.getCenter(new T.Vector3()), size = bounds.getSize(new T.Vector3());
        const span = Math.max(size.x * h / w, size.y) * .56;
        Object.assign(camera, {left: focus.x - span * w / h, right: focus.x + span * w / h,
          top: focus.y + span, bottom: focus.y - span, near: .01, far: 12});
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
        const left = x + 6 + side * (w + 2);
        ctx.drawImage(renderer.domElement, left, y + 12);
        const data = ctx.getImageData(left, y + 12, w, h).data;
        let coloured = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] < 208 && data[i + 1] < 208) coloured++;
        check(coloured > w * h * .025, 'empty render');
      }
      label(record.name, x + 24, y + 317, 'bold 28px "Microsoft YaHei", sans-serif', '#294d49');
      label(record.id, x + 25, y + 350, '20px Consolas, monospace', '#5a7066');
      label(record.triangles.toLocaleString('en-US') + ' △', x + 520, y + 348, '20px Consolas, monospace', '#60786b');
      scene.remove(model);
      mesh.geometry.dispose();
      const textures = new Set(Object.values(mesh.material).filter(obj => obj?.isTexture));
      for (const tex of textures) { tex.image.close?.(); tex.dispose(); }
      mesh.material.dispose();
    }
    renderer.dispose();
    return sheet.toDataURL('image/png').split(',')[1];
  }, models);
  assert.deepEqual(errors, []);
  await sharp(Buffer.from(pixels, 'base64')).webp({quality: 92})
    .toFile(fileURLToPath(new URL('preview.webp', docs)));
  console.log('Rendered both sides of ' + models.length + ' independent GLBs with the game lights.');
} finally {
  await session.close();
}
