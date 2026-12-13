// Draws the installable app's icons (home screen, splash, browser tab) from the Leonida Companion seal: a
// retro sun over striped water with a palm, on the app's dusk background. Run once after changing the
// drawing; the PNGs are kept in assets/pwa. Needs Playwright: node scripts/pwa-icons.cjs
const { chromium } = require('playwright');
const { join } = require('node:path');

const OUT = join(__dirname, '../assets/pwa');
// The seal without its ring, on a 40-unit grid, scaled to `k` of the icon and centered.
const svg = (size, k, round) => {
  const s = (size * k) / 40, o = (size - 40 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2348"/><stop offset="0.62" stop-color="#1F1426"/><stop offset="1" stop-color="#1A1220"/></linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8FB8"/><stop offset="1" stop-color="#FFAD36"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.56" r="0.5"><stop offset="0" stop-color="#FF8FB8" stop-opacity="0.35"/><stop offset="1" stop-color="#FF8FB8" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${round ? size * 0.22 : 0}" fill="url(#bg)"/>
  <rect width="${size}" height="${size}" rx="${round ? size * 0.22 : 0}" fill="url(#glow)"/>
  <g transform="translate(${o} ${o - s * 2}) scale(${s})">
    <circle cx="20" cy="23" r="10.5" fill="url(#sun)"/>
    <path d="M7 25.5h26M9 28.5h22M12 31.5h16" stroke="#1F1426" stroke-width="1.6"/>
    <path d="M7 34.5h26" stroke="url(#sun)" stroke-width="0.9" stroke-opacity="0.55" stroke-linecap="round"/>
    <path d="M27.5 33c0-6.5.5-10.5 2-14.5m0 0c-2-2-5-2-7-.5m7 .5c2-2 5-1.5 6.5 0M29.5 18.5c-.5-2.5-2.5-4-4.5-4.5M29.5 18.5c1-2.5 3-3.5 5-3" stroke="#1F1426" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;
};

const ICONS = [
  ['icon-192.png', 192, 0.86, false],
  ['icon-512.png', 512, 0.86, false],
  ['maskable-512.png', 512, 0.62, false], // Android crops to a circle or squircle: keep the seal in the safe zone
  ['apple-touch-icon.png', 180, 0.86, false], // iOS rounds the corners itself
  ['favicon-64.png', 64, 0.92, true],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const [name, size, k, round] of ICONS) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>html,body{margin:0;background:transparent}</style>${svg(size, k, round)}`);
    await p.locator('svg').screenshot({ path: join(OUT, name), omitBackground: true });
    console.log(name);
  }
  await b.close();
})();
