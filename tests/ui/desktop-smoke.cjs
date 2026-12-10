const { app, BrowserWindow, shell } = require('electron');
const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');

// Load the packaged main process and resources without showing a window or
// modifying the player's real save. This is a one-shot desktop startup check.
const root = path.resolve(__dirname, '../..');
const output = process.env.WILDGRID_WINDOWS_OUTPUT || path.join(root, 'release', 'camp-world');
const packaged = path.join(output, 'win-unpacked/resources/app.asar');
const userData = path.join(root, '.desktop-smoke', `startup-${process.pid}`);
mkdirSync(userData, { recursive: true });
app.setPath('userData', userData);
app.getAppPath = () => packaged;
BrowserWindow.prototype.show = () => {};
const failures = [];
const externalURLs = [];
shell.openExternal = async url => { externalURLs.push(url); };
const deadline = setTimeout(() => { console.error('Desktop startup timed out.'); app.exit(1); }, 20000);

app.on('web-contents-created', (_event, contents) => {
  // The test window stays hidden. Paint at foreground cadence while photographing the menu.
  contents.setBackgroundThrottling(false);
  contents.on('did-fail-load', (_e, code, description) => failures.push(`${code}: ${description}`));
  contents.on('console-message', event => { if (event.level === 'error') failures.push(event.message); });
  contents.once('did-finish-load', async () => {
    try {
      assert.equal(existsSync(path.join(packaged, 'node_modules')), false, 'Desktop package must not include bundled web dependencies or Android build files');
      assert.equal(JSON.parse(readFileSync(path.join(packaged, 'package.json'), 'utf8')).version,
        JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version);
      const state = await contents.executeJavaScript(`new Promise(resolve => requestAnimationFrame(() => {
        const cover = document.querySelector('.menu-vista[data-view="home"]')?.getBoundingClientRect();
        const title = document.querySelector('.camp-title')?.getBoundingClientRect();
        const buttons = document.querySelector('.menu-buttons')?.getBoundingClientRect();
        const branding = [...document.querySelectorAll('.camp-title img')];
        resolve({ menu: Boolean(buttons), heading: Boolean(document.querySelector('.menu-page h1')), brandingLoaded: branding.length === 1 && branding.every(img => img.complete && img.naturalWidth > 0), fullCover: cover?.width === innerWidth && cover?.height === innerHeight, controlsFit: Boolean(title && buttons && buttons.top >= title.bottom && buttons.bottom <= innerHeight), protocol: location.protocol });
      }))`);
      if (!state.menu || !state.heading || !state.brandingLoaded || !state.fullCover || !state.controlsFit || state.protocol !== 'wildgrid:' || failures.length) throw new Error(JSON.stringify({ state, failures }));
      await contents.executeJavaScript(`Promise.all([document.fonts.ready,
        new Promise(resolve => {function ready(){if(document.querySelector('.menu-vista[data-view="home"][data-ready="true"] canvas[data-ready="true"]'))resolve();else requestAnimationFrame(ready)}ready()}),
        new Promise(resolve => {function settled(){if(document.querySelector('.home-entering'))requestAnimationFrame(settled);else requestAnimationFrame(resolve)}settled()})]).then(()=>true)`);
      const screenshot = await contents.capturePage();
      writeFileSync(path.join(output, 'menu-preview.png'), screenshot.toPNG());
      // Navigation commits after the click; a hidden window can throttle paint to 1 Hz.
      // Wait for an actual GPU frame at the panorama and board checks.
      const click = selector => contents.executeJavaScript(`new Promise(resolve => {
        document.querySelector(${JSON.stringify(selector)}).click();
        queueMicrotask(resolve);
      })`, true);
      await click('.header [aria-label="设置"]');
      await click('.settings-about');
      const projectURL = 'https://github.com/lelexia0131/Wildgrid';
      assert.equal(await contents.executeJavaScript(`document.querySelector('.game-about a').href`), projectURL);
      await click('.game-about a');
      for (let attempt = 0; attempt < 50 && !externalURLs.length; attempt++) await new Promise(resolve => setTimeout(resolve, 20));
      assert.deepEqual(externalURLs, [projectURL]);
      await click('.modal-close');
      await click('.modal-close');
      assert.equal(await contents.executeJavaScript(`document.querySelector('dialog').open`), false);
      assert.equal(failures.length, 0, JSON.stringify(failures));
      assert.equal(await contents.executeJavaScript("document.querySelector('.header-actions .board-mode')"), null);
      assert.ok(await contents.executeJavaScript("document.querySelector('.menu-vista canvas').getContext('webgl2').drawingBufferWidth>0"));
      await click('.menu-adventure');await click('.mode-sandbox');await click('.sandbox-choice');await click('.sandbox-size-card');
      const modelState=await contents.executeJavaScript(`new Promise((resolve,reject)=>{
        const start=performance.now();function poll(){
          const canvas=document.querySelector('.camp-canvas[data-ready="true"]');
          if(canvas)return resolve({draws:Number(canvas.dataset.draws),triangles:Number(canvas.dataset.triangles),tiles:document.querySelectorAll('.board .tile').length});
          if(document.querySelector('.render-status')||performance.now()-start>9000)return reject(new Error('Packaged WebGL board failed to render'));
          requestAnimationFrame(poll);
        }poll();
      })`);
      assert.ok(modelState.draws>0&&modelState.triangles>0&&modelState.tiles>0);
      BrowserWindow.fromWebContents(contents).setContentSize(960,540);
      contents.debugger.attach('1.3');
      const at=await contents.executeJavaScript(`new Promise(resolve=>requestAnimationFrame(()=>{
        const r=document.querySelector('.facility-card').getBoundingClientRect();resolve({x:r.x+r.width/2,y:r.y+r.height/2});
      }))`);
      await contents.debugger.sendCommand('Input.dispatchMouseEvent',{type:'mouseMoved',...at});
      await contents.debugger.sendCommand('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...at});
      await new Promise(resolve=>setTimeout(resolve,850));
      const tray=await contents.executeJavaScript(`(()=>{const list=document.querySelector('.facility-list');return {
        active:!!list.querySelector('button:active'),overflows:list.scrollHeight>list.clientHeight,
        bar:getComputedStyle(list).scrollbarWidth,track:getComputedStyle(list,'::-webkit-scrollbar').display
      }})()`);
      await contents.debugger.sendCommand('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...at});
      assert.deepEqual(tray,{active:true,overflows:true,bar:'none',track:'none'});
      await contents.debugger.sendCommand('Input.dispatchMouseEvent',{type:'mouseWheel',deltaX:0,deltaY:180,...at});
      await contents.executeJavaScript(`new Promise((resolve,reject)=>{const start=performance.now();function check(){
        if(document.querySelector('.facility-list').scrollTop>0)return resolve(true);
        if(performance.now()-start>1500)return reject(new Error('Packaged tray did not scroll'));requestAnimationFrame(check);
      }check()})`);
      contents.debugger.detach();
      assert.deepEqual(failures,[]);
      console.log('Packaged long press and wheel:',tray);
      console.log('Packaged 3D board:',modelState);
      console.log('Packaged desktop startup passed:', JSON.stringify(state));
      clearTimeout(deadline); app.exit(0);
    } catch (error) { console.error(error); clearTimeout(deadline); app.exit(1); }
  });
});
require(path.join(packaged, 'electron/main.cjs'));
