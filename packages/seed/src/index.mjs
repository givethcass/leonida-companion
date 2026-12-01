// Writes the demo data to packages/seed/out/seed.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { generate } from './generate.mjs';

const out = new URL('../out/', import.meta.url);
mkdirSync(out, { recursive: true });
const data = generate();
writeFileSync(new URL('seed.json', out), JSON.stringify(data, null, 2));
console.log(`Wrote seed.json: ${data.missions.length} missions, ${data.places.length} places, ${data.garage.length} cars in the garage, story at ${data.player.storyPercent}%`);
