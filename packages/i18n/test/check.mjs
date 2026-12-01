// Every Spanish string the seed produces must have English.
import { generate } from '../../seed/src/generate.mjs';
import { CHAPTERS } from '../../seed/src/world.mjs';
import { t } from '../src/index.mjs';

const d = generate();
const strings = new Set([
  ...d.regions.flatMap((r) => [r.kind, r.blurb]),
  ...CHAPTERS.map((c) => c.title),
  ...d.missions.map((m) => m.title),
  ...d.collectibles.map((c) => c.name),
  ...d.vehicles.map((v) => v.class),
  ...d.garage.flatMap((g) => [g.color, ...g.mods]),
  ...d.news.flatMap((n) => [n.title, n.summary]),
  ...d.player.curiosities,
  ...d.sponsors.map((s) => s.line),
  ...d.meta.moments.map((m) => m.label),
]);
const same = new Set(['Convertible', 'Pickup', 'Muscle', 'SUV', 'Turbo', 'Plan B']);
const missing = [...strings].filter((s) => t(s, 'en') === s && !same.has(s));
for (const s of missing) console.log(`FAIL no English for: ${s}`);
const sample = t('Te falta en {a}', 'en', { a: 'Vice City' });
if (sample !== 'Still to find in Vice City') { missing.push(sample); console.log(`FAIL template: ${sample}`); }
console.log(missing.length ? `\n${missing.length} string(s) without English` : `ok   ${strings.size} seed strings have English\n\nAll checks passed`);
process.exit(missing.length ? 1 : 0);
