// Every Spanish string the seed produces must have English.
import { generate } from '../../seed/src/generate.mjs';
import { EN } from '../../seed/src/en.mjs';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { t } from '../src/index.mjs';

const d = generate();
const strings = new Set([
  ...d.regions.flatMap((r) => [r.kind, r.blurb]),
  ...d.places.map((p) => p.name),
  ...d.chapters.map((c) => c.summary),
  ...d.characters.flatMap((c) => [c.role, c.blurb]),
  ...d.sideLines.map((l) => l.about),
  ...d.collectibles.map((c) => c.name),
  ...d.completion.flatMap((c) => [c.name, c.note].filter(Boolean)),
  ...d.trophies.map((x) => x.desc),
  ...d.vehicles.map((v) => v.class),
  ...d.garage.flatMap((g) => [g.color, ...g.mods]),
  ...d.properties.map((p) => p.name),
  ...d.news.flatMap((n) => [n.title, n.summary, ...n.body]),
  ...d.community.photos.flatMap((p) => [p.caption, p.mode.weather, p.mode.filter, ...p.replies.map((r) => r.text)]),
  d.community.contest.theme, d.community.contest.brief, ...d.community.mine.map((p) => p.caption),
  ...d.community.challenges.flatMap((c) => [c.title, c.unit]),
  ...d.community.creators.flatMap((c) => [c.focus, c.featured]),
  ...d.player.curiosities,
  ...d.sponsors.map((s) => s.line),
  ...d.meta.moments.map((m) => m.label),
  ...d.poi.groups.flatMap((g) => [g.name, ...g.categories.flatMap((c) => [c.name, c.one, c.desc])]),
  // The game's own place names (exact points, from gta6map.io) are shown as they are, in both languages.
  ...d.poi.points.filter((p) => p.name && !p.mission && !p.exact).map((p) => p.name),
]);
// A string may stay the same in English when the seed says so (tr) or when it is a proper name.
const properName = (s) => /^[A-Z][\w'’ .&,-]*$/.test(s) && !/\s(de|del|la|el|en|y)\s/.test(s);
const missing = [...strings].filter((s) => t(s, 'en') === s && EN[s] !== s && !properName(s));
for (const s of missing) console.log(`FAIL no English for: ${s}`);
// Every literal the screens pass to t() (or keep as a label to translate) must have English too.
const screens = [];
const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) screens.push(p); } };
// Both apps: the Expo app (phone and tablet) and the desktop website.
walk(new URL('../../../apps/mobile/src', import.meta.url).pathname);
walk(new URL('../../../apps/web/src', import.meta.url).pathname);
const SAME = new Set(['{a} h', 'Gamertag', '{a} {b}', '100%', 'Online', 'Focus', 'Jason', 'Lucia']);
const ui = new Set();
for (const f of screens) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\b(?:t\(\s*|label: )'((?:[^'\\]|\\.)*)'/g)) ui.add(m[1].replace(/\\'/g, "'"));
}
const uiMissing = [...ui].filter((s) => t(s, 'en') === s && !SAME.has(s));
for (const s of uiMissing) console.log(`FAIL no English for screen text: ${s}`);
missing.push(...uiMissing);
if (!uiMissing.length) console.log(`ok   ${ui.size} screen strings have English`);

const sample = t('Te falta en {a}', 'en', { a: 'Vice City' });
if (sample !== 'Still to find in Vice City') { missing.push(sample); console.log(`FAIL template: ${sample}`); }
console.log(missing.length ? `\n${missing.length} string(s) without English` : `ok   ${strings.size} seed strings have English\n\nAll checks passed`);
process.exit(missing.length ? 1 : 0);
