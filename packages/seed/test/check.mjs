// Checks that the contract is valid OpenAPI, the seed is deterministic, every generated
// record matches its contract schema, and the demo story holds.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import SwaggerParser from '@apidevtools/swagger-parser';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';
import { generate } from '../src/generate.mjs';
import { DEMO_NOW, ONLINE_DAY } from '../src/constants.mjs';

const contractPath = new URL('../../../contract/openapi.yaml', import.meta.url);
let failures = 0;
const check = (name, fn) => {
  try { fn(); console.log(`ok   ${name}`); }
  catch (err) { failures++; console.log(`FAIL ${name}\n     ${err.message.split('\n').join('\n     ')}`); }
};

// 1. Contract
await SwaggerParser.validate(contractPath.pathname);
console.log('ok   contract is valid OpenAPI');
const contract = parse(readFileSync(contractPath, 'utf8'));

// 2. Determinism
const sha = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const data = generate();
check('same seed gives the same data', () => assert.equal(sha(data), sha(generate())));
check('a different seed gives different data', () => assert.notEqual(sha(data), sha(generate({ seed: 7 }))));
check('seed and contract versions match', () => assert.equal(data.meta.contractVersion, contract.info.version));

// 3. Records match the contract schemas
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
ajv.addSchema({ $id: 'https://leonida.local/openapi', components: contract.components });
const validateAll = (label, schemaName, records) => check(`${records.length} ${label} match ${schemaName}`, () => {
  const validate = ajv.getSchema(`https://leonida.local/openapi#/components/schemas/${schemaName}`);
  for (const r of records) if (!validate(r)) throw new Error(`${r.id ?? r.vehicleId ?? '?'}: ${ajv.errorsText(validate.errors)}`);
});
validateAll('players', 'Player', [data.player]);
validateAll('regions', 'Region', data.regions);
validateAll('places', 'Place', data.places);
validateAll('missions', 'Mission', data.missions);
validateAll('collectible kinds', 'CollectibleProgress', data.collectibles);
validateAll('vehicles', 'Vehicle', data.vehicles);
validateAll('garage entries', 'GarageEntry', data.garage);
validateAll('properties', 'Property', data.properties);
validateAll('news items', 'NewsItem', data.news);
validateAll('chapters', 'Chapter', data.chapters);
validateAll('characters', 'Character', data.characters);
validateAll('side lines', 'SideLine', data.sideLines);
validateAll('completion items', 'CompletionItem', data.completion);
validateAll('trophies', 'Trophy', data.trophies);
validateAll('photos', 'Photo', data.community.photos);
validateAll('challenges', 'Challenge', data.community.challenges);
validateAll('creators', 'Creator', data.community.creators);

const ids = (list, key = 'id') => new Set(list.map((x) => x[key]));

// 4. The released game's content (see the report: GamesRadar, Red Bull, PowerPyx, Push Square)
const count = (list, key) => list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] ?? 0) + 1 }), {});
check('story is a prologue and 5 chapters with 91 missions (22, 11, 26, 25, 7)', () => {
  assert.equal(data.chapters.length, 5);
  assert.deepEqual(Object.values(count(data.missions, 'chapter')), [22, 11, 26, 25, 7]);
  assert.equal(data.missions[0].title, 'Prologue');
  for (const c of data.chapters) assert.equal(c.missions, data.missions.filter((m) => m.chapter === c.n).length);
});
check('the four big heists are marked', () => {
  assert.deepEqual(data.missions.filter((m) => m.heist).map((m) => m.title), ['Sinfrontera National Bank', 'The Cartel Heist', 'Fully Catered', 'VCIA Takedown']);
});
check('55 trophies: 1 platinum, 2 gold, 6 silver, 46 bronze', () => {
  assert.deepEqual(count(data.trophies, 'tier'), { platinum: 1, gold: 2, silver: 6, bronze: 46 });
  assert.equal(ids(data.trophies).size, 55);
});
check('chapters and side lines point at real trophies', () => {
  const trophyIds = ids(data.trophies);
  for (const c of data.chapters) assert.ok(trophyIds.has(c.trophy), c.trophy);
  for (const l of data.sideLines) if (l.trophy) assert.ok(trophyIds.has(l.trophy), l.trophy);
});
check('Strangers & Freaks has 8 lines', () => assert.equal(data.sideLines.filter((l) => l.sf).length, 8));
check('100% has 35 requirements', () => assert.equal(data.completion.length, 35));
check('collectible totals are the real ones', () => {
  const totals = Object.fromEntries(data.collectibles.map((c) => [c.id, c.total]));
  assert.deepEqual(totals, { cards: 480, flamingos: 125, wainK: 108, hoops: 100, underwater: 33, magazines: 34, meditation: 18 });
});

// 5. Demo story
const placeIds = ids(data.places);
const now = Date.parse(DEMO_NOW);
check('story is at 68% with exactly one current mission, Lawyer Up', () => {
  assert.equal(data.player.storyPercent, 68);
  assert.equal(data.missions.find((m) => m.status === 'current').title, 'Lawyer Up');
  assert.equal(data.missions.filter((m) => m.status === 'current').length, 1);
  assert.equal(data.player.currentMissionId, data.missions.find((m) => m.status === 'current').id);
});
check('missions finish in order and before the demo clock', () => {
  const done = data.missions.filter((m) => m.status === 'done');
  for (let i = 1; i < done.length; i++) assert.ok(done[i].completedAt >= done[i - 1].completedAt, done[i].id);
  for (const m of done) assert.ok(Date.parse(m.completedAt) < now, m.id);
});
check('ids are unique', () => {
  for (const [name, list] of Object.entries({ places: data.places, missions: data.missions, vehicles: data.vehicles, news: data.news, trophies: data.trophies, completion: data.completion, properties: data.properties })) {
    assert.equal(ids(list).size, list.length, name);
  }
});
check('garage points at real vehicles and safehouses', () => {
  const vehicleIds = ids(data.vehicles);
  for (const g of data.garage) {
    assert.ok(vehicleIds.has(g.vehicleId), g.vehicleId);
    assert.ok(placeIds.has(g.storedAt), g.storedAt);
    assert.equal(data.places.find((p) => p.id === g.storedAt).type, 'safehouse');
  }
  assert.equal(data.garage.filter((g) => g.favorite).length, 1);
});
check('collectible counts add up', () => {
  for (const c of data.collectibles) {
    assert.equal(c.perRegion.reduce((s, r) => s + r.total, 0), c.total, c.id);
    assert.equal(c.perRegion.reduce((s, r) => s + r.found, 0), c.found, c.id);
    for (const r of c.perRegion) assert.ok(r.found <= r.total, `${c.id} ${r.region}`);
  }
});
check('time by region adds up to play time', () => {
  const sum = data.player.timeByRegion.reduce((s, r) => s + r.hours, 0);
  assert.ok(Math.abs(sum - data.player.playtimeHours) < 0.5, `${sum} vs ${data.player.playtimeHours}`);
});
check('Online news only appears after the demo clock reaches it', () => {
  const online = data.news.filter((n) => n.kind === 'online');
  assert.ok(online.length > 0);
  for (const n of online) assert.ok(Date.parse(n.publishedAt) > now && Date.parse(n.publishedAt) <= Date.parse(ONLINE_DAY));
});
check('story trophies are earned exactly when their chapter is finished', () => {
  for (const c of data.chapters) {
    const finished = data.missions.filter((m) => m.chapter === c.n).every((m) => m.status === 'done');
    assert.equal(Boolean(data.trophies.find((t) => t.id === c.trophy).earnedAt), finished, c.trophy);
  }
  assert.equal(data.player.trophies.earned, data.trophies.filter((t) => t.earnedAt).length);
});
check('completion progress stays within the game', () => {
  for (const c of data.completion) if (c.total) assert.ok(c.done <= c.total && c.required <= c.total, c.id);
});
check('8 garages for Little Boxes', () => assert.equal(data.properties.filter((p) => p.kind === 'garage').length, 8));

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
