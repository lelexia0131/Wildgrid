const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const { mkdirSync, readdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const sharp = require('sharp');

// Run after npm run build: npx electron tests/ui/home-visual-smoke.cjs
const root = path.resolve(__dirname, '../..');
const output = path.join(root, '.desktop-smoke', 'home-visual');
mkdirSync(output, { recursive: true });
app.disableHardwareAcceleration();
// This fixture covers the animated and still posters when WebGL is unavailable.
app.setPath('userData', path.join(output, `profile-${process.pid}`));
const deadline = setTimeout(() => app.exit(1), 60000);

async function checkPanorama(js) {
  const url=await js(`new Promise(resolve=>{
    function ready(){const hero=document.querySelector('img.hero-art');
      if(hero?.complete && hero.currentSrc.includes('home-motion-'))resolve(hero.currentSrc);
      else requestAnimationFrame(ready);
    }ready();
  })`);
  const file=fileURLToPath(url),meta=await sharp(file,{animated:true}).metadata();
  assert.equal(meta.pages,48);assert.equal(meta.loop,0);assert.ok(meta.delay.every(ms=>ms>0));
  const samples=[];
  for(let page=0;page<meta.pages;page++){
    samples.push(await sharp(file,{page,pages:1}).resize(180).flatten({background:'#f8f3df'}).raw().toBuffer());
  }
  const difference=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
  const steps=samples.map((pixels,i)=>difference(pixels,samples[(i+1)%samples.length]));
  assert.ok(steps.every(delta=>delta>0),'the cover changes between every two frames');
  const maxStep=Math.max(...steps.slice(0,-1));
  assert.ok(steps.at(-1)<maxStep*1.2,'the last frame joins the first without a jump');
  assert.ok(difference(samples[12],samples[36])>maxStep*2,'the river and campfire show distinct phases');
  console.log('PASS: all 48 packaged panorama frames animate and loop continuously.');
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { offscreen: true, contextIsolation: true, backgroundThrottling: false, webgl: false } });
  const contents = win.webContents;
  const js = code => contents.executeJavaScript(code);
  const settle = () => new Promise(resolve => setTimeout(resolve, 100));
  const click = async selector => { await js(`document.querySelector(${JSON.stringify(selector)}).click()`); await settle(); };
  const shot = async name => { await new Promise(resolve => setTimeout(resolve, 220)); writeFileSync(path.join(output, `${name}.png`), (await contents.capturePage()).toPNG()); };
  const layout = async () => {
    assert.equal(await js('document.documentElement.scrollWidth > innerWidth'), false);
    // Board cells intentionally contain floating terrain tooltips beyond their width.
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('button:not(.tile), h1, h2, .sandbox-choice-copy, .status-pill')).filter(el => el.getClientRects().length && el.clientWidth && el.scrollWidth > el.clientWidth + 2).map(el => ({ text: el.textContent, class: el.className, width: el.clientWidth, scroll: el.scrollWidth }))`), []);
  };
  try {
    await win.loadFile(path.join(root, 'dist', 'index.html'));
    assert.equal(await js("document.createElement('canvas').getContext('webgl2') === null"), true);
    const images = readdirSync(path.join(root, 'dist/assets')).filter(name => /\.(svg|webp|png)$/.test(name));
    assert.deepEqual(await js(`Promise.all(${JSON.stringify(images)}.map(async name => { const img = new Image(); img.src = new URL('./assets/' + name, document.baseURI).href; try { await img.decode(); return null; } catch { return name; } })).then(result => result.filter(Boolean))`), []);
    contents.debugger.attach('1.3');
    await js(`localStorage.setItem('wildgrid-tutorial-v1', '{"version":1,"enabled":false,"language":"zh"}')`);
    await win.loadFile(path.join(root, 'dist', 'index.html'));
    await contents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await checkPanorama(js);
    for (const [width, height] of [[1280, 900], [390, 844], [844, 390], [320, 568]]) {
      win.setContentSize(width, height);
      await contents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width === 1280 ? 2 : 1, mobile: width < 900 });
      for (const language of ['zh', 'en']) {
        // Exercise the real language selector, without reloading the home screen.
        await click('[data-tutorial="settings"]');
        await js(`document.querySelector('.tutorial-language select').value = '${language}'; document.querySelector('.tutorial-language select').dispatchEvent(new Event('change', { bubbles: true }))`);
        await settle();
        await layout();
        await shot(`settings-${language}-${width}`);
        await click('.modal-close');
        await js('document.fonts.ready');
        await layout();
        assert.equal(await js(`document.querySelector('.camp-title').getAttribute('aria-label')`), language === 'zh' ? '野格' : 'WILDGRID');
        assert.equal(await js(`[...document.querySelectorAll('.camp-title img')].every(img => img.complete && img.naturalWidth > 0)`), true);
        assert.equal(await js(`document.querySelector('.title-lettering').src.includes('logo-${language}') && document.querySelector('.title-lettering').src.endsWith('.png')`), true);
        assert.equal(await js(`(async () => {
          const image=document.querySelector('.hero-art'); await image.decode();
          const cover=image.getBoundingClientRect(), title=document.querySelector('.camp-title').getBoundingClientRect();
          const buttons=document.querySelector('.menu-buttons').getBoundingClientRect();
          return (image.naturalHeight>image.naturalWidth)===matchMedia('(orientation: portrait)').matches
            && cover.x===0 && cover.y===0 && cover.width===innerWidth && cover.height===innerHeight
            && title.top>=0 && title.bottom<=buttons.top && buttons.bottom<=innerHeight && buttons.left>=0 && buttons.right<=innerWidth;
        })()`),true);
        await shot(`home-${language}-${width}`);
        await click('.menu-buttons button:last-child'); await layout(); await shot(`manual-${language}-${width}`); await click('.modal-close');
        await click('.menu-buttons button:nth-child(2)'); await layout(); await shot(`diary-${language}-${width}`);
        await click('.chapter-card:first-child'); await layout();
        assert.equal(await js(`document.querySelectorAll('.journal-level-stage img.level-cover-art').length`), 15);
        assert.equal(await js(`[...document.querySelectorAll('.journal-level-stage img.level-cover-art')].every(img => img.complete && img.naturalWidth > 0)`), true);
        await shot(`chapter-${language}-${width}`);
        await click('.levels-page .back-link'); await click('.levels-page .back-link');
        await click('.menu-buttons .primary'); await layout(); await shot(`modes-${language}-${width}`);
        await click('.survival-entry'); await layout(); await shot(`survival-${language}-${width}`); await click('.survival-heading .back-link');
        await click('.sandbox-choice:nth-child(3)'); await layout(); await click('.sandbox-back');
        await click('.sandbox-choice:nth-child(4)'); await layout(); await click('.sandbox-back'); await click('.sandbox-back');
      }
    }
    const cover = () => js(`document.querySelector('img.hero-art').decode().then(()=>document.querySelector('img.hero-art').currentSrc)`);
    assert.match(await cover(), /home-motion-/);
    await contents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await settle();
    assert.equal(await js(`document.querySelector('.hero-art').dataset.motion`), 'paused');
    assert.doesNotMatch(await cover(), /home-motion-/);
    assert.equal(await js(`document.querySelector('.hero-art').getAnimations({ subtree: true }).length`), 0);
    await contents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    // Simulate a visibility event because the smoke-test window stays offscreen.
    await js(`Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange'))`);
    await settle();
    assert.doesNotMatch(await cover(), /home-motion-/);
    await js(`Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange'))`);
    await settle();
    assert.match(await cover(), /home-motion-/);
    for (const language of ['zh', 'en']) {
      await js(`localStorage.removeItem('wildgrid-save-v1'); localStorage.setItem('wildgrid-tutorial-v1', '{"version":1,"enabled":false,"language":"${language}"}')`);
      await win.loadFile(path.join(root, 'dist', 'index.html'));
      await click('.menu-buttons .primary'); await click('.sandbox-choice:first-child');
      await layout(); await shot(`game-${language}-320`);
      await click('.facility-card');
      const answer = require("../../src/game-data/solutions.json")['1'][0];
      await click(`[data-cell="${answer.r},${answer.c}"]`);
      await new Promise(resolve => setTimeout(resolve, 800));
      assert.equal(await js(`!!document.querySelector('dialog[open] .win-content')`), true);
      await layout(); await shot(`win-${language}-320`);
    }
    console.log('PASS: live bilingual titles, four viewports, menu/settings/manual/win typography, cover motion and visibility pause/resume.');
    clearTimeout(deadline); app.exit(0);
  } catch (error) {
    await shot('failure'); console.error(error); clearTimeout(deadline); app.exit(1);
  }
});
