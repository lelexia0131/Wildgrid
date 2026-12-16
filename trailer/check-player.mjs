// Play the delivered file once at normal speed and retain the frames seen by Chrome.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'trailer/work/qa');
await mkdir(output, { recursive: true });
const server = await createServer({
  root, configFile: false, logLevel: 'error', cacheDir: path.join(output, '.vite'),
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  plugins: [{
    name: 'screening-room',
    configureServer(vite) {
      vite.middlewares.use('/screening-room', (_req, res) => {
        res.setHeader('Content-Type', 'text/html');
        res.end('<!doctype html><title>Wildgrid</title><body style="margin:0;background:black">' +
          '<video style="display:block;width:100vw" preload="auto" src="/Wildgrid_Demo.mp4"></video>');
      });
    },
  }],
});
let browser;
try {
  await server.listen();
  const args = ['--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling'];
  if (process.platform === 'win32') args.push('--use-gl=angle', '--use-angle=d3d11', '--force_high_performance_gpu');
  browser = await chromium.launch({
    channel: process.env.WILDGRID_BROWSER_CHANNEL || 'chrome',
    args,
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(server.resolvedUrls.local[0] + 'screening-room');
  const report = await page.evaluate(async () => {
    const v = document.querySelector('video');
    const marks = [.3, 1.3, 2.6, 4.7, 5.7, 8.6, 9.8, 13.3, 16.7, 18.2, 20.3, 22.4,
      25.2, 26.4, 27.8, 30.3, 31.6, 33.2, 34.7, 36.6, 37.6, 38.9, 40.2, 42.9,
      45.8, 49, 51.7, 54.6, 57.3, 62.3, 62.4, 65.8];
    const frames = [];
    const events = [];
    for (const name of ['playing', 'waiting', 'stalled', 'ended']) {
      v.addEventListener(name, () => events.push([name, v.currentTime]));
    }
    const ended = new Promise((resolve, reject) => {
      v.addEventListener('ended', resolve, { once: true });
      v.addEventListener('error', () => reject(Error(v.error.message)), { once: true });
    });
    if (v.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) {
      await new Promise(resolve => v.addEventListener('canplaythrough', resolve, { once: true }));
    }
    await v.play();
    await ended;
    const q = v.getVideoPlaybackQuality();
    const playback = { dimensions: [v.videoWidth, v.videoHeight], duration: v.duration,
      events: [...events], totalVideoFrames: q.totalVideoFrames, droppedVideoFrames: q.droppedVideoFrames };
    // Extract stills after the continuous screening. GPU readbacks and JPEG
    // compression during playback would contaminate the player's drop counter.
    const canvas = document.createElement('canvas');
    canvas.width = 960; canvas.height = 540;
    const ctx = canvas.getContext('2d');
    for (const time of marks) {
      const ready = new Promise(resolve => v.addEventListener('seeked', resolve, { once: true }));
      v.currentTime = time;
      await ready;
      ctx.drawImage(v, 0, 0, 960, 540);
      frames.push({ time, actual: v.currentTime, jpg: canvas.toDataURL('image/jpeg', .93).split(',')[1] });
    }
    return { ...playback, frames };
  });
  for (const frame of report.frames) {
    const name = 'play-' + frame.time.toFixed(1) + '.jpg';
    await writeFile(path.join(output, name), Buffer.from(frame.jpg, 'base64'));
    delete frame.jpg;
    frame.image = name;
  }
  await writeFile(path.join(output, 'playback.json'), JSON.stringify(report, null, 2) + '\n');
  assert.ok(report.events.some(([name]) => name === 'ended'));
  assert.equal(report.frames.length, 32);
  console.log('Played to end', report.duration, 's;', report.totalVideoFrames,
              'frames;', report.droppedVideoFrames, 'player-reported drops');
} finally {
  await browser?.close();
  await server.close();
}
