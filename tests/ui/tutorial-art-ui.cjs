const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');

// Focused coverage for Art moving from inline SVG to external image files.
const root = path.resolve(__dirname, '../..'), output = path.join(root, '.desktop-smoke/tutorial-art');
mkdirSync(output, { recursive: true });
app.disableHardwareAcceleration();
app.setPath('userData', path.join(output, `profile-${process.pid}`));
const deadline = setTimeout(() => app.exit(1), 30000);
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  const wc = win.webContents, errors = [];
  wc.on('console-message', event => { if (event.level === 'error') errors.push(event.message); });
  const js = code => wc.executeJavaScript(code, true);
  const wait = () => new Promise(resolve => setTimeout(resolve, 220));
  const click = async selector => { await js(`document.querySelector(${JSON.stringify(selector)}).click()`); await wait(); };
  try {
    for (const [width, height, language] of [[1280, 900, 'zh'], [390, 844, 'en']]) {
      win.setContentSize(width, height);
      await win.loadFile(path.join(root, 'dist/index.html'));
      await js(`localStorage.clear(); localStorage.setItem('wildgrid-tutorial-v1', ${JSON.stringify(JSON.stringify({ version: 1, enabled: true, language }))})`);
      await win.loadFile(path.join(root, 'dist/index.html')); await wait();
      await click('.menu-adventure'); await click('.sandbox-choice:first-child');
      for (const step of ['welcome','board','viewsDemo','viewsTry','cameraHelp','clues','camp','wrong','right']) {
        assert.equal(await js(`document.querySelector('.tutorial-overlay').dataset.step`), step);
        if (step === 'wrong' || step === 'right') {
          assert.equal(await js(`document.querySelector('.board-section').dataset.renderer`), '2d');
          const hrefs = await js(`Array.from(document.querySelectorAll('.tutorial-example image'), image => image.getAttribute('href'))`);
          assert.equal(hrefs.length, 2);
          assert.match(hrefs[0], /\/water-[\w-]+\.svg$/);
          assert.match(hrefs[1], /\/camp-[\w-]+\.svg$/);
          writeFileSync(path.join(output, `${step}-${language}.png`), (await wc.capturePage()).toPNG());
        }
        if(step==='viewsDemo'){
          const start=Date.now();while(await js("document.querySelector('.tutorial-next').disabled") && Date.now()-start<7000)await wait();
          assert.equal(await js("document.querySelector('.tutorial-next').disabled"),false);
        }
        await click(step==='viewsTry'?'[data-tutorial="board-view"]':'.tutorial-next');
      }
      assert.equal(await js(`document.querySelector('.tutorial-overlay').dataset.step`), 'select');
    }
    assert.deepEqual(errors, []);
    console.log('PASS: bilingual tutorial examples use the flat water and camp symbols after switching to the plan.');
    clearTimeout(deadline); app.exit(0);
  } catch (error) { console.error(error); clearTimeout(deadline); app.exit(1); }
});
