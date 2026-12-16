const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const levels = require('../../src/game-data/levels.json');
const solutions = require('../../src/game-data/solutions.json');
const chapterPoster = chapter => chapter === 0 ? 'chapter-0-survey' : 'chapter-' + chapter;
const root = path.resolve(__dirname, '../..'), output = path.join(root, '.desktop-smoke', 'chapter-navigation');
mkdirSync(output, { recursive: true });
app.disableHardwareAcceleration();
app.setPath('userData', path.join(output, `profile-${process.pid}`));
const timeout = setTimeout(() => { console.error('Chapter navigation UI timed out'); app.exit(1); }, 180000);

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1280, height: 900, useContentSize: true, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  const contents = win.webContents, errors = [];
  contents.on('console-message', event => { if (event.level === 'error') errors.push(event.message); });
  const js = code => contents.executeJavaScript(code, true);
  const settle = async () => {
    await new Promise(resolve => setTimeout(resolve, 480));
    await js(`new Promise((resolve, reject) => {
      const start = performance.now();
      function poll() {
        if (!document.querySelector('.camp-diary [aria-busy="true"]')) return resolve();
        if (performance.now() - start > 1800) return reject(new Error('Diary page turn did not finish'));
        setTimeout(poll, 30);
      }
      poll();
    })`);
  };
  let touch = false;
  async function click(selector) {
    if (touch) {
      const point = await js(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
      await contents.debugger.sendCommand('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await contents.debugger.sendCommand('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else await js(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await settle();
  }
  async function load(completed, language = 'zh') {
    await win.loadFile(path.join(root, 'dist', 'index.html'));
    await js(`localStorage.clear(); localStorage.setItem('wildgrid-tutorial-v1', ${JSON.stringify(JSON.stringify({ version: 1, enabled: false, language }))}); localStorage.setItem('wildgrid-save-v1', ${JSON.stringify(JSON.stringify({ version: 1, completed, current: 1, progress: { 1: solutions[1].slice(0, 1) }, settings: { muted: true } }))}); void 0;`);
    await win.loadFile(path.join(root, 'dist', 'index.html')); await settle();
    await click('.menu-journal');
    assert.equal(await js(`document.querySelectorAll('.chapter-card').length`), 3);
    return Math.ceil(levels.length / 15);
  }
  async function swipe(next, dx = 120, dy = 0) {
    const point = await js(`(() => { const r = document.querySelector('.journal-level-stage, .chapter-grid').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+Math.min(100,r.height/2)}; })()`);
    await contents.debugger.sendCommand('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    for (let step = 1; step <= 6; step++) {
      await contents.debugger.sendCommand('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + (next ? -dx : dx) * step / 6, y: point.y + dy * step / 6 }] });
    }
    await contents.debugger.sendCommand('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await settle();
  }
  async function checkOverviewSlide(next) {
    const state = await js(`(async () => {
      const arrow = document.querySelector('.chapter-pagination ${next ? '.next-page' : '.previous-page'}');
      const heading = document.querySelector('.chapter-selection .page-heading').getBoundingClientRect();
      for (let i = 0; i < 10; i++) arrow.click();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const grids = [...document.querySelectorAll('.chapter-grid')];
      if (grids.length !== 2) return { pages: grids.length };
      const animations = grids.flatMap(grid => grid.getAnimations());
      for (const animation of animations) { animation.pause(); animation.currentTime = 200; }
      grids.at(-1).querySelector('.chapter-card').click();
      const after = document.querySelector('.chapter-selection .page-heading').getBoundingClientRect();
      const result = {
        pages: grids.length, inert: grids.every(grid => grid.inert),
        offsets: grids.map(grid => new DOMMatrix(getComputedStyle(grid).transform).m41),
        opacities: grids.map(grid => Number(getComputedStyle(grid).opacity)),
        durations: animations.map(animation => animation.effect.getTiming().duration),
        headingDelta: Math.abs(after.x - heading.x) + Math.abs(after.y - heading.y),
        entered: !!document.querySelector('.chapter-levels'),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
      for (const animation of animations) animation.play();
      return result;
    })()`);
    assert.equal(state.pages, 2, 'Theme pages must coexist during the slide');
    assert.ok(state.inert && !state.entered, 'Cards cannot open chapters during the slide');
    assert.ok(next ? state.offsets[0] < 0 && state.offsets[1] > 0 : state.offsets[0] > 0 && state.offsets[1] < 0);
    assert.ok(state.opacities.every(value => value > 0 && value < 1));
    assert.deepEqual(state.durations, [400, 400]);
    assert.equal(state.headingDelta, 0); assert.equal(state.overflow, false);
    await settle();
    assert.deepEqual(await js(`[...document.querySelectorAll('.chapter-card')].map(card => card.dataset.chapter)`), next ? ['3'] : ['0', '1', '2']);
    assert.equal(await js(`document.querySelectorAll('.chapter-grid').length`), 1);
    assert.equal(await js(`document.querySelector('.chapter-grid').inert`), false);
  }
  async function checkChapter(chapter, count, language, viewport) {
    assert.equal(await js(`!!document.querySelector('.journal-chapter-previous')`), chapter > 0);
    assert.equal(await js(`!!document.querySelector('.journal-chapter-next')`), chapter < count - 1);
    assert.deepEqual(await js(`[...document.querySelectorAll('.level-card')].map(el => Number(el.dataset.level))`), levels.slice(chapter * 15, chapter * 15 + 15).map(level => level.id));
    const backdrop = await js(`(async () => {
      const vista = document.querySelector('.menu-vista');
      const img = vista.querySelector('.menu-vista-poster');
      if (img) await img.decode();
      return { shot: vista.dataset.shot, poster: img?.currentSrc, live: vista.dataset.ready === 'true' && getComputedStyle(vista.querySelector('canvas')).visibility === 'visible' };
    })()`);
    const shot = chapterPoster(chapter) + (viewport.width < viewport.height ? '-portrait' : '');
    assert.equal(backdrop.shot, 'chapter-' + chapter);
    if (backdrop.poster) assert.match(backdrop.poster, new RegExp('/' + shot + '(?:-[A-Za-z0-9_-]{8})?[.]webp$'));
    else assert.ok(backdrop.live, 'Each settled chapter must show its poster or rendered scene');
    const layout = await js(`(() => {
      const grid = document.querySelector('.level-grid'), stage = document.querySelector('.journal-level-stage');
      const g = grid.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const arrows = [...document.querySelectorAll('.journal-chapter-arrow')].map(el => {
        const r = el.getBoundingClientRect(), img = el.querySelector('img');
        return { visible:getComputedStyle(el).display !== 'none', left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, center: r.y+r.height/2, label: el.getAttribute('aria-label'), text: el.textContent, loaded: img.complete && img.naturalWidth > 0, previous: el.classList.contains('journal-chapter-previous') };
      });
      return { arrows, grid: { left:g.left, right:g.right, center:g.y+g.height/2, height:g.height }, stageHeight:s.height, columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length, overflow:document.documentElement.scrollWidth > innerWidth, cards:[...grid.children].every(el => el.clientWidth >= 44 && el.clientHeight >= 44) };
    })()`);
    assert.equal(layout.overflow, false);
    assert.equal(layout.cards, true);
    assert.equal(layout.columns, viewport.width < 360 ? 2 : viewport.width <= 760 ? 3 : 5);
    for (const arrow of layout.arrows) {
      assert.ok(arrow.loaded && !arrow.text);
      assert.equal(arrow.visible, !viewport.touch);
      if (!arrow.visible) continue;
      assert.ok(arrow.width >= 44 && arrow.height >= 44);
      assert.ok(arrow.left >= 0 && arrow.right <= viewport.width && arrow.top >= 0 && arrow.bottom <= viewport.height);
      assert.ok(arrow.previous ? arrow.right < layout.grid.left : arrow.left > layout.grid.right, JSON.stringify(layout));
      if (layout.grid.height <= layout.stageHeight - 24) assert.ok(Math.abs(arrow.center - layout.grid.center) < 2, JSON.stringify(layout));
      assert.equal(arrow.label, language === 'en' ? arrow.previous ? 'Previous chapter' : 'Next chapter' : arrow.previous ? '上一篇章' : '下一篇章');
    }
    writeFileSync(path.join(output, `chapter-${chapter}-${viewport.width}x${viewport.height}.png`), (await contents.capturePage()).toPNG());
  }
  async function checkSlide(next, target) {
    const state = await js(`(async () => {
      const selector = ${JSON.stringify(next ? '.journal-chapter-next' : '.journal-chapter-previous')};
      const arrow = document.querySelector(selector), before = document.querySelector('.journal-level-controls').getBoundingClientRect();
      const vista = document.querySelector('.menu-vista[data-view="chapter"]');
      window.chapterCanvasBeforeTurn = vista.querySelector('canvas');
      const grid = document.querySelector('.level-grid').getBoundingClientRect();
      const title = document.querySelector('.journal-chapter-page h1').getBoundingClientRect();
      for (let i = 0; i < 10; i++) arrow.click();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const animations = document.querySelector('.app').getAnimations({ subtree: true }).filter(a => a.animationName?.startsWith('journal-'));
      for (const animation of animations) { animation.pause(); animation.currentTime = 200; }
      const pages = [...document.querySelectorAll('.journal-chapter-page')];
      const rects = pages.map(page => ({ x: page.getBoundingClientRect().x, grid: page.querySelector('.level-grid').getBoundingClientRect().x, title: page.querySelector('h1').getBoundingClientRect().x }));
      const after = document.querySelector('.journal-level-controls').getBoundingClientRect(), incoming = document.querySelector('.journal-chapter-background-incoming');
      const poster = incoming.querySelector('.menu-vista-poster');
      await poster.decode();
      document.querySelector('.chapter-entering .level-card').click();
      const result = {
        pages: pages.length, levels: document.querySelectorAll('.level-card').length,
        delta: rects[0].grid - grid.x, titleDelta: rects[0].title - title.x,
        separation: Math.abs(rects[1].grid - rects[0].grid), width: grid.width,
        arrowDelta: Math.abs(after.x - before.x) + Math.abs(after.y - before.y),
        clipped: getComputedStyle(document.querySelector('.journal-chapter-viewport')).overflow,
        currentShot: vista.dataset.shot,
        incomingArtwork: poster.currentSrc,
        legacyBackground: !!document.querySelector('.journal-chapter-background, .menu-vista [data-scene="diary"]'),
        outgoingOpacity: Number(getComputedStyle(vista).opacity),
        backgroundOpacity: Number(getComputedStyle(incoming).opacity),
        busy: document.querySelector('.journal-level-navigation').getAttribute('aria-busy'),
        previous: !!document.querySelector('.journal-chapter-previous'), next: !!document.querySelector('.journal-chapter-next'),
        inert: pages.every(page => page.inert), game: !!document.querySelector('.game-page'),
        animations: animations.map(a => [a.animationName, a.effect.getTiming().duration]),
      };
      for (const animation of animations) animation.play();
      return result;
    })()`);
    assert.equal(state.pages, 2); assert.equal(state.levels, 30);
    assert.ok(next ? state.delta < 0 : state.delta > 0);
    assert.ok(Math.abs(state.delta - state.titleDelta) < 1, JSON.stringify(state));
    assert.ok(Math.abs(state.separation - state.width - 24) < 1, JSON.stringify(state));
    assert.ok(state.arrowDelta < 1); assert.equal(state.clipped, 'hidden');
    assert.equal(state.currentShot, 'chapter-' + (next ? target - 1 : target + 1));
    assert.match(state.incomingArtwork, new RegExp('/' + chapterPoster(target) + '(?:-[A-Za-z0-9_-]{8})?[.]webp$'));
    assert.equal(state.legacyBackground, false);
    assert.equal(state.outgoingOpacity, 1);
    assert.ok(state.backgroundOpacity > 0 && state.backgroundOpacity < 1);
    assert.equal(state.busy, 'true'); assert.ok(state.inert && !state.game);
    assert.equal(state.previous, target > 0, 'Previous arrow must follow the incoming chapter before the animation ends');
    assert.equal(state.next, target < levels.length / 15 - 1, 'Next arrow must follow the incoming chapter before the animation ends');
    assert.deepEqual(state.animations.sort(), [['journal-background-in', 400], ['journal-chapter-in', 400], ['journal-chapter-out', 400]]);
    await settle();
    assert.equal(await js(`document.querySelectorAll('.journal-chapter-page').length`), 1);
    assert.equal(await js(`document.querySelector('.level-card').dataset.level`), String(target * 15 + 1));
    assert.equal(await js(`document.querySelector('.menu-vista').dataset.shot`), 'chapter-' + target);
    assert.equal(await js(`window.chapterCanvasBeforeTurn instanceof HTMLCanvasElement && window.chapterCanvasBeforeTurn === document.querySelector('.menu-vista canvas')`), true);
    assert.equal(await js(`getComputedStyle(document.querySelector('.journal-chapter-page')).transform`), 'none');
    assert.equal(await js(`!!document.querySelector('.journal-chapter-background-incoming')`), false);
  }
  async function checkCloudsea() {
    for (const viewport of [{width:1280,height:900,language:'zh'}, {width:390,height:844,language:'zh',touch:true}, {width:360,height:640,language:'en',touch:true}, {width:844,height:390,language:'en',touch:true}]) {
      touch=!!viewport.touch;
      win.setContentSize(viewport.width,viewport.height);
      await contents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:touch});
      await contents.debugger.sendCommand('Emulation.setTouchEmulationEnabled',{enabled:touch});
      await load(levels.filter(l=>l.id<=45).map(l=>l.id),viewport.language);
      assert.equal(await js(`document.querySelectorAll('.chapter-card').length`),3);
      await click('.chapter-pagination .next-page');
      assert.deepEqual(await js(`[...document.querySelectorAll('.chapter-card')].map(e=>e.dataset.chapter)`),['3']);
      assert.doesNotMatch(await js(`document.querySelector('.camp-diary').textContent`),/主题.*1.*2|新篇章|Theme.*1.*2/);
      writeFileSync(path.join(output,`cloudsea-overview-${viewport.width}.png`),(await contents.capturePage()).toPNG());
      await click('[data-chapter="3"]');
      assert.equal(await js(`document.querySelectorAll('.level-card').length`),15);
      assert.equal(await js(`document.querySelector('[data-level="46"]').disabled`),false);
      assert.equal(await js(`document.querySelector('[data-level="47"]').disabled`),true);
      await click('.camp-diary > .back-link');
      assert.deepEqual(await js(`[...document.querySelectorAll('.chapter-card')].map(e=>e.dataset.chapter)`),['3']);
      const level=levels.find(l=>l.id===60), missing=level.pieces.filter(p=>p.kind==='balloon'||p.kind==='airship').slice(0,1).concat(level.pieces.filter(p=>p.kind==='airship').slice(0,1));
      const partial=solutions[60].filter(at=>!missing.some(p=>p.id===at.id));
      const save={version:1,completed:levels.filter(l=>l.id<60).map(l=>l.id),current:60,progress:{60:partial},layers:{60:'sky'},settings:{muted:true}};
      await js(`localStorage.setItem('wildgrid-save-v1',${JSON.stringify(JSON.stringify(save))}); void 0;`);
      await win.loadFile(path.join(root,'dist','index.html'));await settle();
      await click('.menu-adventure');await click('.mode-adventure');
      assert.equal(await js(`document.querySelector('.board-section').dataset.layer`),'sky');
      assert.deepEqual(await js(`[...document.querySelectorAll('.facility-card')].map(e=>e.dataset.facility).sort()`),['airship','balloon','kite']);
      const fit=await js(`(()=>{const b=document.querySelector('.board').getBoundingClientRect(),tabs=document.querySelector('.board-layer-switch').getBoundingClientRect(),tools=document.querySelector('.tools-panel').getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth,board:b.width,inside:b.left>=0&&b.right<=innerWidth+1,tabs:tabs.height,overlap:tools.left<b.right&&tools.right>b.left&&tools.top<b.bottom&&tools.bottom>b.top};})()`);
      assert.equal(fit.overflow,false);assert.equal(fit.inside,true);assert.equal(fit.overlap,false);assert.ok(fit.tabs>=17);assert.ok(fit.board >= (viewport.height < 500 ? 210 : 240));
      assert.equal(await js(`document.querySelector('.projection-toggle').getAttribute('aria-pressed')`),'true');
      await click('.projection-toggle');
      await click('[data-facility="airship"]');
      assert.equal(await js(`document.querySelectorAll('.cell-projection').length`),0,'selection respects projection-off');
      await click('.projection-toggle');
      assert.ok(await js(`document.querySelectorAll('.cell-projection').length>0`));
      assert.ok(await js(`document.querySelector('.facility-list').clientHeight>=52`));
      assert.equal(await js(`!!document.querySelector('.board-topline > span')?.textContent`),true);
      await click('.board [data-cell="2,0"]');
      assert.match(await js(`document.querySelector('.guide-strip').textContent`),viewport.language==='zh'?/正下方不能有篝火或电塔/:/directly above a campfire/);
      await click('.tool-undo');
      assert.equal(await js(`JSON.parse(localStorage.getItem('wildgrid-save-v1')).progress[60].length`),partial.length);
      await click('[data-facility="airship"]');await click('[data-facility="airship"]');
      const target=solutions[60].find(at=>at.id===missing.find(p=>p.kind==='airship').id);
      await click(`.board [data-cell="${target.r},${target.c}"]`);
      await click('[data-layer-button="ground"]');
      assert.ok(await js(`document.querySelectorAll('.facility-card').length>3`));
      await click('.tool-undo');
      assert.equal(await js(`document.querySelector('.board-section').dataset.layer`),'sky','undo reveals its affected layer');
      writeFileSync(path.join(output,`cloudsea-sky-${viewport.width}.png`),(await contents.capturePage()).toPNG());
      await click('[data-layer-button="ground"]');
      writeFileSync(path.join(output,`cloudsea-ground-${viewport.width}.png`),(await contents.capturePage()).toPNG());
      if(viewport.language==='en') assert.doesNotMatch(await js(`document.querySelector('.game-page').textContent`),/[\u3400-\u9fff]/u);
      await click('.game-title .icon-button');await click('.camp-diary > .back-link');
      assert.deepEqual(await js(`[...document.querySelectorAll('.chapter-card')].map(e=>e.dataset.chapter)`),['3']);
    }
    assert.deepEqual(errors,[]);
    console.log('Cloudsea UI passed: pagination, 15 numbered levels, unlocks, two layers, projections, cross-layer rules, undo, saves, Chinese/English and desktop/mobile layouts.');
  }
  try {
    // Attach device emulation after the offscreen renderer has committed a document.
    await win.loadURL('about:blank');
    contents.debugger.attach('1.3');
    if(process.argv.includes('--sky')) {await checkCloudsea();clearTimeout(timeout);app.exit(0);return;}

    for (const viewport of [{ width: 1280, height: 900, language: 'zh' }, { width: 390, height: 844, language: 'zh', touch: true }, { width: 360, height: 640, language: 'en', touch: true }, { width: 320, height: 568, language: 'zh', touch: true }, { width: 844, height: 390, language: 'en', touch: true }]) {
      touch = !!viewport.touch;
      win.setContentSize(viewport.width, viewport.height);
      await contents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: touch });
      await contents.debugger.sendCommand('Emulation.setTouchEmulationEnabled', { enabled: touch });
      const count = await load(levels.map(level => level.id), viewport.language);
      const save = await js(`localStorage.getItem('wildgrid-save-v1')`);
      const timeOrigin = await js('performance.timeOrigin');
      await checkOverviewSlide(true); await checkOverviewSlide(false);
      if (touch) {
        await swipe(true);
        assert.deepEqual(await js(`[...document.querySelectorAll('.chapter-card')].map(card => card.dataset.chapter)`), ['3']);
        await swipe(false);
        assert.equal(await js(`document.querySelectorAll('.chapter-card').length`), 3);
      }
      await click('[data-chapter="0"]');
      if (!touch) { await checkSlide(true, 1); await checkSlide(false, 0); }
      for (let chapter = 0; chapter < count; chapter++) {
        await checkChapter(chapter, count, viewport.language, viewport);
        assert.equal(await js(`document.querySelectorAll('.level-card.completed').length`), 15);
        if (chapter < count - 1) { if (touch) await swipe(true); else await checkSlide(true, chapter + 1); }
      }
      if (touch) { await swipe(true); await checkChapter(count - 1, count, viewport.language, viewport); }
      for (let chapter = count - 2; chapter >= 0; chapter--) {
        if (touch) await swipe(false); else await checkSlide(false, chapter);
        await checkChapter(chapter, count, viewport.language, viewport);
        assert.equal(await js(`document.querySelector('.journal-level-navigation').dataset.direction`), 'previous');
      }
      assert.equal(await js(`localStorage.getItem('wildgrid-save-v1')`), save);
      assert.equal(await js('performance.timeOrigin'), timeOrigin, 'Chapter changes must not reload the page');
      if (touch) {
        await swipe(false); await checkChapter(0, count, viewport.language, viewport);
        await swipe(true, 20); await checkChapter(0, count, viewport.language, viewport);
        await swipe(true, 20, 100); await checkChapter(0, count, viewport.language, viewport);
        await js(`document.querySelector('.journal-level-stage').scrollTop = 0`);
      }
      await js(`document.querySelector('.journal-level-stage').scrollTop = 10000`);
      await settle();
      const centerBefore = await js(`document.querySelector('.journal-chapter-next').getBoundingClientRect().top`);
      await js(`document.querySelector('.journal-level-stage').scrollTop = 0`);
      assert.equal(await js(`document.querySelector('.journal-chapter-next').getBoundingClientRect().top`), centerBefore);
      await click('[data-level="1"]');
      assert.equal(await js(`!!document.querySelector('.game-page')`), true);
      await click('.game-title .icon-button');
      assert.equal(await js(`!!document.querySelector('.journal-chapter-next')`), true);
    }
    touch = false;
    await contents.debugger.sendCommand('Emulation.setTouchEmulationEnabled', { enabled: false });
    win.setContentSize(1280, 900);
    await contents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await load([]); await click('[data-chapter="0"]');
    assert.equal(await js(`document.querySelector('.journal-chapter-next').disabled`), true);
    await click('.journal-chapter-next');
    assert.equal(await js(`!!document.querySelector('[data-level="1"]')`), true);
    await load([15]); await click('[data-chapter="0"]'); await click('.journal-chapter-next');
    assert.equal(await js(`document.querySelector('[data-level="16"]').disabled`), false);
    assert.equal(await js(`document.querySelector('[data-level="17"]').disabled`), true);
    await click('.journal-chapter-next');
    assert.equal(await js(`document.querySelector('[data-level="31"]').disabled`), false);
    assert.equal(await js(`document.querySelector('[data-level="32"]').disabled`), true);
    await click('[data-level="32"]');
    assert.equal(await js(`!!document.querySelector('.chapter-levels')`), true);
    await load(levels.filter(level => level.id < 45).map(level => level.id));
    await click('.chapter-pagination .next-page');
    assert.equal(await js(`document.querySelector('[data-chapter="3"]').disabled`), true);
    await click('[data-chapter="3"]');
    assert.equal(await js(`!!document.querySelector('.chapter-selection')`), true);
    await click('.chapter-pagination .previous-page'); await click('[data-chapter="2"]');
    assert.equal(await js(`document.querySelector('.journal-chapter-next').disabled`), true);
    await contents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await click('.journal-chapter-previous');
    assert.equal(await js(`getComputedStyle(document.querySelector('.level-grid')).animationName`), 'none');
    await click('.camp-diary > .back-link');
    await click('.chapter-pagination .next-page');
    assert.equal(await js(`document.querySelectorAll('.chapter-grid').length`), 1);
    assert.equal(await js(`document.querySelector('.chapter-overview-viewport').getAttribute('aria-busy')`), 'false');
    assert.equal(await js(`getComputedStyle(document.querySelector('.chapter-grid')).animationName`), 'none');
    assert.deepEqual(errors, []);
    console.log('Chapter navigation UI passed: first/middle/last, desktop arrows, mobile swipes, unlocks, saves, level entry, SVGs, centering, Chinese/English, portrait/landscape, reduced motion and no page reload.');
    clearTimeout(timeout); app.exit(0);
  } catch (error) { console.error(error); writeFileSync(path.join(output,'failure.png'),(await contents.capturePage()).toPNG()); clearTimeout(timeout); app.exit(1); }
});
