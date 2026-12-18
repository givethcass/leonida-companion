// Puts the three demos behind one device switcher, ready to publish as a single page:
//   index.html   the switcher (scripts/demo/shell.html)
//   mobile.html  the Expo web export (phone and tablet), plus its app/ and assets/ folders
//   web.html     the desktop site from apps/web, plus its web/ folder
// Run after `npm run export:web` and `npm run build -w @leonida/web` (or just `npm run demo`).
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const out = join(root, process.argv[2] ?? 'dist-demo');
const mobile = join(root, 'apps/mobile/dist-portable');
const web = join(root, 'apps/web/dist');

await rm(out, { recursive: true, force: true });
for (const f of await readdir(mobile)) if (f !== 'index.html') await cp(join(mobile, f), join(out, f), { recursive: true });
await cp(join(web, 'web'), join(out, 'web'), { recursive: true });

// Pages loaded in an iframe need a full document of their own.
const doc = (head, body) => `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n${head}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
const frag = await readFile(join(mobile, 'index.html'), 'utf8');
const split = frag.indexOf('<noscript>');
await writeFile(join(out, 'mobile.html'), doc(frag.slice(0, split).trim(), frag.slice(split).trim()));
await cp(join(web, 'index.html'), join(out, 'web.html'));
// The switcher is written as a fragment; give it a doctype so it also renders in standards mode when served as a plain site.
// LEONIDA_TILE_MAX=4 keeps the map's tiles to zoom 4 (about 520 files instead of 2,000), for hosts that limit files.
const tileMax = process.env.LEONIDA_TILE_MAX;
if (tileMax) {
  for (let z = Number(tileMax) + 1; existsSync(join(out, 'tiles', String(z))); z++) await rm(join(out, 'tiles', String(z)), { recursive: true });
  for (const page of ['mobile.html', 'web.html']) {
    const p = join(out, page);
    await writeFile(p, (await readFile(p, 'utf8')).replace('<head>', `<head>\n<script>window.__LEONIDA_TILE_MAX = ${Number(tileMax)};</script>`));
  }
}
const shell = await readFile(join(root, 'scripts/demo/shell.html'), 'utf8');
await writeFile(join(out, 'index.html'), `<!doctype html>\n<html lang="es">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n${shell}`);
console.log(`Demo bundle in ${out}`);
