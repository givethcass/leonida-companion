// Renders the scenes in tools/art/scenes.js to JPEG files with headless Chromium.
// Usage: node tools/art/render.cjs <outDir> [name,name,...]
const { chromium } = require('playwright');
const { writeFileSync, mkdirSync } = require('node:fs');
const { join, resolve } = require('node:path');
(async () => {
  const out = resolve(process.argv[2] || 'apps/mobile/assets/art');
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error('page error:', e.message));
  await p.goto('file://' + join(__dirname, 'index.html'));
  const names = process.argv[3] ? process.argv[3].split(',') : await p.evaluate(() => Object.keys(window.SCENES));
  for (const n of names) {
    const t = Date.now();
    const url = await p.evaluate((n) => window.paint(n), n);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(join(out, `${n}.jpg`), buf);
    console.log(n, Math.round(buf.length / 1024) + ' KB', Date.now() - t + ' ms');
  }
  await b.close();
})();
