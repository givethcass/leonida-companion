// Every route answers with records that match the contract, and the demo clock changes what is visible.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';
import { createApi } from '../src/index.mjs';

const contract = parse(readFileSync(new URL('../../../contract/openapi.yaml', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
ajv.addSchema({ $id: 'https://leonida.local/openapi', components: contract.components });
const api = createApi();
let failures = 0;
const check = (name, fn) => { try { fn(); console.log(`ok   ${name}`); } catch (e) { failures++; console.log(`FAIL ${name}\n     ${e.message}`); } };

const fixRefs = (x) => JSON.parse(JSON.stringify(x).replaceAll('"#/components', '"https://leonida.local/openapi#/components'));

// Every path in the contract answers 200 and matches its schema.
for (const [path, ops] of Object.entries(contract.paths)) {
  const real = path.replace('{id}', path.startsWith('/news') ? 'parche-1-003' : 'vice-city');
  check(`GET ${path} matches the contract`, () => {
    const res = api.handle({ path: real });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const validate = ajv.compile(fixRefs(ops.get.responses['200'].content['application/json'].schema));
    if (!validate(res.body)) throw new Error(ajv.errorsText(validate.errors));
  });
}
const moments = api.handle({ path: '/clock' }).body;
const at = (id) => moments.find((m) => m.id === id).at;
check('news grows as the demo clock moves', () => {
  const n = (id) => api.handle({ path: '/news', query: { at: at(id) } }).body.length;
  assert.ok(n('launch') < n('today') && n('today') < n('online'), `${n('launch')} ${n('today')} ${n('online')}`);
});
check('Online is hidden until its moment', () => {
  const o = (id) => api.handle({ path: '/home', query: { at: at(id) } }).body.online;
  assert.equal(o('today').announced, false);
  assert.equal(o('online').live, true);
  assert.equal(api.handle({ path: '/news/online-llega-el-14-de-abril' }).status, 404);
});
check('unknown routes and ids return 404', () => {
  assert.equal(api.handle({ path: '/nope' }).status, 404);
  assert.equal(api.handle({ path: '/map/regions/atlantis' }).status, 404);
});
console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
