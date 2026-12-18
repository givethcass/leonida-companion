// The installable phone build: the same Expo app as the demo, full screen, made to feel like an app you
// installed rather than a web page. It works from any folder of any host. Expo exports it with the placeholder
// base path /__LEONIDA_BASE__ (see app.config.js); this script swaps the placeholder in the bundle for the
// folder the page is served from, found at load time, so the router and every asset follow the page wherever
// it lives (GitHub Pages, a sub-folder, a file share).
//
// On a phone or tablet: no frame, safe areas for notches and home bars, no pinch or double-tap zoom, no
// pull-to-refresh, no tap flashes, and a manifest and icons so it can be added to the home screen and open
// without browser bars. On a computer with a mouse: the app in a phone frame with a QR code to open it on a
// phone.
import { copyFile, cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [src = 'dist-app-raw', out = 'dist-app'] = process.argv.slice(2);
const require = createRequire(import.meta.url);
await rm(out, { recursive: true, force: true });
await cp(src, out, { recursive: true });
await rename(join(out, '_expo'), join(out, 'app'));

// The bundle: the placeholder becomes the folder found at load time, and "_expo" becomes "app" (some static
// hosts hide folders that start with "_"). A placeholder inside an escaped JSON string (the app config the
// bundle carries) is left alone.
const jsDir = join(out, 'app/static/js/web');
let entry = '';
for (const f of await readdir(jsDir)) {
  const p = join(jsDir, f);
  let code = await readFile(p, 'utf8');
  code = code.replace(/(?<!\\)"\/__LEONIDA_BASE__/g, 'window.__LEONIDA_BASE+"').replaceAll('"/_expo/', '"/app/');
  if (code.includes('"/__LEONIDA_BASE__') && /(?<!\\)"\/__LEONIDA_BASE__/.test(code)) throw new Error(`placeholder left in ${f}`);
  await writeFile(p, code);
  if (f.startsWith('entry-')) entry = f;
}
if (!entry) throw new Error('no entry bundle');

await mkdir(join(out, 'icons'), { recursive: true });
for (const f of await readdir('assets/pwa')) await copyFile(join('assets/pwa', f), join(out, 'icons', f));
await copyFile(require.resolve('qrcode-generator'), join(out, 'qr.js')); // the UMD build: sets window.qrcode

const BG = '#1A1220';
await writeFile(join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Leonida Companion',
  short_name: 'Leonida',
  description: 'Unofficial GTA 6 companion app concept, with simulated data.',
  lang: 'en',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'portrait',
  background_color: BG,
  theme_color: BG,
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// Network first, so a new version shows as soon as it is published; the cache only answers offline.
await writeFile(join(out, 'sw.js'), `// Leonida Companion: keeps the last version so the installed app opens without a connection.
const CACHE = 'leonida-app';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match(new URL('./', self.registration.scope).href) : Response.error()))));
});
`);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<title>Leonida Companion</title>
<meta name="description" content="Unofficial GTA 6 companion app concept, with simulated data. Concepto no oficial de app companion para GTA 6.">
<meta name="theme-color" content="${BG}">
<meta name="color-scheme" content="dark">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Leonida">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="format-detection" content="telephone=no">
<script>
  // Where the app lives: the folder of this page. A deep link reloaded on GitHub Pages arrives through 404.html
  // at a path like /repo/app/mapa, so there the folder is the one named "app".
  (function () {
    var p = location.pathname, base;
    if (/\\/$|\\.html$/.test(p)) base = p.replace(/\\/[^/]*$/, '');
    else { var i = p.indexOf('/app/'); base = i >= 0 ? p.slice(0, i + 4) : p.replace(/\\/[^/]*$/, ''); }
    window.__LEONIDA_BASE = base;
    if (/\\/index\\.html$/.test(p)) { try { history.replaceState(null, '', base + '/' + location.search + location.hash); } catch (e) {} }
    // First visit: English (Giveth, 2026-12-15). After that, whatever the person chose in the app or with the switch.
    var saved = null; try { saved = localStorage.getItem('leonida-lang'); } catch (e) {}
    if (!saved && !/[?&]lang=(es|en)/.test(location.search)) window.__LEONIDA_LANG = 'en';
    document.documentElement.lang = /[?&]lang=en/.test(location.search) ? 'en' : /[?&]lang=es/.test(location.search) ? 'es' : saved || window.__LEONIDA_LANG || 'en';
    var head = document.head;
    function link(rel, href, extra) { var l = document.createElement('link'); l.rel = rel; l.href = base + '/' + href; for (var k in extra || {}) l.setAttribute(k, extra[k]); head.appendChild(l); }
    link('manifest', 'manifest.webmanifest');
    link('icon', 'icons/favicon-64.png', { type: 'image/png', sizes: '64x64' });
    link('apple-touch-icon', 'icons/apple-touch-icon.png');
    var s = document.createElement('script'); s.src = base + '/app/static/js/web/${entry}'; s.defer = true; head.appendChild(s);
  })();
</script>
<style>
  :root { color-scheme: dark; --bg: ${BG}; }
  html, body { height: 100%; margin: 0; background: var(--bg); }
  /* Like an app: the page itself never scrolls, bounces, zooms on double tap or refreshes on pull. */
  html { overscroll-behavior: none; touch-action: manipulation; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
  body { position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
  input, textarea { -webkit-user-select: text; user-select: text; }
  #root { display: flex; position: absolute; inset: 0; }
  #desk { display: none; }

  /* A computer with a mouse: the app in a phone (iPhone 17 Pro Max, 440 x 956), scaled down whole when the
     window is short, next to a QR code for opening it on a phone. */
  @media (hover: hover) and (pointer: fine) and (min-width: 900px) and (min-height: 620px) {
    body { display: flex; align-items: center; justify-content: center; gap: 72px;
      background: radial-gradient(120% 90% at 70% 10%, #3a2347 0%, #1f1427 45%, #120c17 100%); }
    #root { position: relative; inset: auto; flex: none; width: 440px; height: 956px; overflow: hidden; background: var(--bg);
      transform: scale(var(--s, 1)); transform-origin: center; margin: var(--pull, 0px) calc(var(--side, 0px)) ;
      border: 10px solid #050505; border-radius: 56px; box-shadow: 0 0 0 1px #3a2a44, 0 30px 90px rgb(0 0 0 / 0.6), 0 0 140px rgb(255 143 184 / 0.12); }
    #desk { display: block; width: 320px; color: #fff; font: 15px/1.5 "Inter Tight", system-ui, -apple-system, sans-serif; -webkit-user-select: text; user-select: text; }
  }
  #desk .seal { width: 56px; height: 56px; border-radius: 16px; }
  #desk h1 { margin: 18px 0 6px; font-size: 34px; line-height: 1; font-weight: 900; font-style: italic; letter-spacing: -0.03em; }
  #desk h1 span { background: linear-gradient(90deg, #ff8fb8, #ffad36); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #desk .tag { margin: 0; color: #b9a8c4; font-weight: 600; }
  #desk .qr { margin-top: 26px; padding: 16px; width: 188px; height: 188px; border-radius: 22px; background: #fff; }
  #desk .qr svg { display: block; width: 100%; height: 100%; }
  #desk .lead { margin: 18px 0 0; font-weight: 700; font-size: 17px; }
  #desk ol { margin: 10px 0 0; padding-left: 20px; color: #dccfe3; }
  #desk li { margin: 4px 0; }
  #desk .url { display: inline-block; margin-top: 14px; color: #ffad36; font-weight: 700; word-break: break-all; text-decoration: none; }
  #desk .fb { display: block; margin-top: 22px; padding: 14px 16px; border-radius: 16px; background: rgb(255 173 54 / 0.12); border: 1px solid rgb(255 173 54 / 0.35); color: #fff; text-decoration: none; }
  #desk .fb b { display: block; color: #ffad36; font-size: 15px; }
  #desk .fb span { display: block; margin-top: 2px; color: #dccfe3; font-size: 13px; }
  #desk .fb:hover { background: rgb(255 173 54 / 0.2); }
  #desk .fb:focus-visible { outline: 2px solid #ffad36; outline-offset: 2px; }
  #desk .note { margin-top: 22px; color: #8f7f9b; font-size: 12px; }
  #desk .head { display: flex; align-items: center; justify-content: space-between; }
  #desk .lang { display: inline-flex; padding: 3px; border-radius: 999px; background: rgb(255 255 255 / 0.08); border: 1px solid rgb(255 255 255 / 0.14); }
  #desk .lang button { all: unset; cursor: pointer; padding: 6px 14px; border-radius: 999px; font-weight: 800; font-size: 13px; letter-spacing: 0.04em; color: #b9a8c4; }
  #desk .lang button[aria-pressed="true"] { background: #ffad36; color: #1a1220; }
  #desk .lang button:focus-visible { outline: 2px solid #ffad36; outline-offset: 2px; }
</style>
</head>
<body>
<noscript>Leonida Companion needs JavaScript. / Necesitas JavaScript para usar Leonida Companion.</noscript>
<div id="root"></div>
<aside id="desk" aria-live="polite"></aside>
<script>
  (function () {
    // No pinch zoom on the page (the map still pinches: it reads the touches itself).
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

    var top = window.top === window;
    if (top && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', function () { navigator.serviceWorker.register(window.__LEONIDA_BASE + '/sw.js', { scope: window.__LEONIDA_BASE + '/' }).catch(function () {}); });
    }

    var desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px) and (min-height: 620px)');
    function fit() {
      var s = desk.matches ? Math.min(1, (window.innerHeight - 40) / 976) : 1;
      document.documentElement.style.setProperty('--s', String(s));
      document.documentElement.style.setProperty('--pull', ((s - 1) * 976) / 2 + 'px');
      document.documentElement.style.setProperty('--side', ((s - 1) * 460) / 2 + 'px');
    }
    window.addEventListener('resize', fit); fit();

    var TEXT = {
      es: { tag: 'Concepto no oficial · prototipo de app', lead: 'Ábrela en tu teléfono', scan: 'Escanea el código con la cámara.',
        steps: ['En iPhone: Compartir → Añadir a pantalla de inicio.', 'En Android: menú ⋮ → Instalar app.', 'Ábrela desde su ícono: se ve a pantalla completa, sin el navegador.'],
        here: 'Abre esta misma dirección en tu teléfono.', fb: 'Danos tu opinión →', fbSub: 'Encuesta de 1 minuto: 3 preguntas.', note: 'Datos simulados. No está afiliada a Rockstar Games ni a Take-Two Interactive.' },
      en: { tag: 'Unofficial concept · app prototype', lead: 'Open it on your phone', scan: 'Scan the code with your camera.',
        steps: ['On iPhone: Share → Add to Home Screen.', 'On Android: menu ⋮ → Install app.', 'Open it from its icon: full screen, no browser.'],
        here: 'Open this same address on your phone.', fb: 'Give feedback →', fbSub: '1-minute survey: 3 questions.', note: 'Simulated data. Not affiliated with Rockstar Games or Take-Two Interactive.' },
    };
    var url = location.origin + window.__LEONIDA_BASE + '/';
    var FEEDBACK = 'https://forms.gle/78dcjuo2ukTxJtd6A'; // keep in step with src/lib/feedback.ts
    var qr = null;
    // The switch at the top changes the language of the panel and of the app (lib/lang.tsx listens for the event).
    function setLang(l) {
      try { localStorage.setItem('leonida-lang', l); } catch (e) {}
      document.documentElement.lang = l;
      window.dispatchEvent(new CustomEvent('leonida-setlang', { detail: l }));
    }
    function render() {
      if (!desk.matches) return;
      var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      var el = document.getElementById('desk'), t = TEXT[lang];
      var sw = '<div class="lang" role="group" aria-label="Idioma / Language">' +
        ['es', 'en'].map(function (l) { return '<button type="button" data-lang="' + l + '" aria-pressed="' + (l === lang) + '" lang="' + l + '">' + (l === 'es' ? 'ES' : 'EN') + '</button>'; }).join('') + '</div>';
      el.innerHTML = '<div class="head"><img class="seal" src="' + window.__LEONIDA_BASE + '/icons/icon-192.png" alt="">' + sw + '</div>' +
        '<h1>Leonida <span>Companion</span></h1><p class="tag">' + t.tag + '</p>' +
        (top ? '<div class="qr" role="img" aria-label="QR: ' + url + '">' + (qr || '') + '</div><p class="lead">' + t.lead + '</p><p class="tag">' + t.scan + '</p>'
             : '<p class="lead">' + t.lead + '</p><p class="tag">' + t.here + '</p>') +
        '<ol>' + t.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        (top ? '<a class="url" href="' + url + '">' + url.replace(/^https?:\\/\\//, '') + '</a>' : '') +
        '<a class="fb" href="' + FEEDBACK + '" target="_blank" rel="noopener"><b>' + t.fb + '</b><span>' + t.fbSub + '</span></a>' +
        '<p class="note">' + t.note + '</p>';
    }
    function loadQr() {
      if (!top || qr || !desk.matches) return;
      var s = document.createElement('script'); s.src = window.__LEONIDA_BASE + '/qr.js';
      s.onload = function () { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); render(); };
      document.head.appendChild(s);
    }
    document.getElementById('desk').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-lang]');
      if (b) setLang(b.getAttribute('data-lang'));
    });
    render(); loadQr();
    desk.addEventListener('change', function () { fit(); render(); loadQr(); });
    // The app sets <html lang> when the language changes; the side panel follows.
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  })();
</script>
</body>
</html>
`;
await writeFile(join(out, 'index.html'), html);
// GitHub Pages answers unknown paths with 404.html: a deep link reloaded inside the app still opens the app.
await writeFile(join(out, '404.html'), html);
await rm(join(out, 'metadata.json'), { force: true });
console.log(`Installable phone build in ${out} (entry ${entry})`);
