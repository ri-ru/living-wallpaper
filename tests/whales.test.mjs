// Page test (headless Chromium): the whale pod. Usage: cd tests && npm install && npx playwright install chromium-headless-shell && npm test
// It loads web/index.html with a tank given the same way a host gives it (window.__tank), then uses the page's test hooks.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const PAGE = 'file://' + fileURLToPath(new URL('../web/index.html', import.meta.url));
const now = Date.now(), H = 3600000;
const whale = (id, name, extra = {}) => ({ id, name, species: 'whale', family_id: 1, generation: 1, parent_a_id: null, parent_b_id: null,
  born_ms: now - 200 * H, lifespan_hours: 2000, length: 1300, adult_length: 1300, depth: 0.45, fullness: 0.6, love: 0, last_bred_ms: null, ...extra });
const calf = (id, name, ageH) => whale(id, name, { generation: 2, parent_a_id: 1, parent_b_id: 2, born_ms: now - ageH * H, length: 400 + ageH, adult_length: 1300 });
const trait = id => ({ animal_id: id, girth: 1, fins: 1, tail: 1, head: 1, speed: 1, tint_r: 0, tint_g: 0, tint_b: 0, variant: 'common', pattern_seed: id * 7919 });
const tank = animals => ({ families: [{ id: 1, name: 'Testfis', hue: 'violet' }], animals, traits: animals.map(a => trait(a.id)),
  names: animals.map(a => ({ id: a.id, name: a.name })), meta: [{ key: 'last_seen_ms', value: String(now) }], log: [] });

const browser = await chromium.launch({ headless: true });
async function open(t) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  if (t) await page.addInitScript(t => { window.__tank = t; }, t);
  await page.goto(PAGE + '?seed=3');
  await page.waitForTimeout(500);
  return page;
}
const whales = page => page.evaluate(() => window.__animals.filter(a => a.kind === 'whale' && !a.diedAt && !a.dead)
  .map(a => ({ id: a.id, name: a.name, gen: a.gen, parents: a.parents, visiting: !!a.visiting, baby: a.len < a.adultLen * 0.85 })));
let failed = 0;
async function test(name, fn) {
  try { await fn(); console.log('ok  ', name); } catch (e) { failed++; console.log('FAIL', name, '\n     ', e.message.split('\n')[0]); }
}

await test('a pair and two calves all survive capWhales()', async () => {
  const page = await open(tank([whale(1, 'Ana'), whale(2, 'Bo'), calf(3, 'Ci', 20), calf(4, 'Du', 10)]));
  await page.evaluate(() => window.__capWhales());
  assert.deepEqual((await whales(page)).map(w => w.name).sort(), ['Ana', 'Bo', 'Ci', 'Du']);
  await page.close();
});

await test('above the cap the youngest calf swims away, never a parent', async () => {
  const page = await open(tank([calf(3, 'Ci', 20), whale(1, 'Ana'), calf(4, 'Du', 10), calf(5, 'Ek', 5), whale(2, 'Bo')]));
  await page.evaluate(() => window.__capWhales());
  const names = (await whales(page)).map(w => w.name);
  assert.ok(names.includes('Ana') && names.includes('Bo'), `parents kept: ${names}`);
  assert.ok(!names.includes('Ek'), `the youngest calf left: ${names}`);
  assert.equal(names.length, 4);
  await page.close();
});

await test('the whale pair can have a calf (also while away)', async () => {
  const page = await open(tank([whale(1, 'Ana'), whale(2, 'Bo')]));
  const kids = await page.evaluate(() => window.__breed('whale'));
  assert.equal(kids.length, 1, 'one calf born');
  const ws = await whales(page), kid = ws.find(w => w.id === kids[0]);
  assert.deepEqual([...kid.parents].sort(), [1, 2]);
  assert.equal(kid.gen, 2);
  assert.ok(kid.baby && !kid.visiting, 'born far away, as a calf');
  await page.evaluate(() => window.__capWhales());
  assert.equal((await whales(page)).length, 3, 'the calf stays after capWhales()');
  await page.close();
});

await test('a visit sends the whole pod, and calves stay beside a parent', async () => {
  const page = await open(tank([whale(1, 'Ana'), whale(2, 'Bo'), calf(3, 'Ci', 20)]));
  await page.evaluate(() => window.__visit());
  assert.ok((await whales(page)).every(w => w.visiting), 'every whale is visiting');
  await page.waitForTimeout(6000);
  const d = await page.evaluate(() => {
    const ws = window.__animals.filter(a => a.kind === 'whale'), c = ws.find(a => a.id === 3), m = ws.find(a => a.id === 1);
    return Math.min(...m.pts.map(p => Math.hypot(p.x - c.pts[0].x, p.y - c.pts[0].y))) / m.len;
  });
  assert.ok(d < 0.35, `calf head within 0.35 body lengths of a parent (was ${d.toFixed(2)})`);
  assert.deepEqual(await page.evaluate(() => window.__errs), []);
  await page.close();
});

await test('whales stroke up and down: the flukes rise and fall, the head stays still', async () => {
  const page = await open(tank([whale(1, 'Ana'), whale(2, 'Bo')]));
  await page.evaluate(() => window.__visit());
  const lift = [];                                                 // how far the drawn spine is bent from the swum path, head and tail
  for (let i = 0; i < 14; i++) {
    await page.waitForTimeout(400);
    lift.push(await page.evaluate(() => { const w = window.__animals.find(a => a.id === 1), n = w.pts.length;
      return [0, n - 1].map(i => Math.hypot(w.sp[i].x - w.pts[i].x, w.sp[i].y - w.pts[i].y) / w.len); }));
  }
  const head = Math.max(...lift.map(l => l[0])), tail = Math.max(...lift.map(l => l[1]));
  assert.ok(tail > 0.04, `the flukes heave (max ${tail.toFixed(3)} of the length)`);
  assert.ok(head < tail / 4, `the head stays nearly still (head ${head.toFixed(3)}, tail ${tail.toFixed(3)})`);
  await page.close();
});

await test('a fresh tank opens with a pair of whales', async () => {
  const page = await open(null);
  assert.equal((await whales(page)).length, 2);
  assert.deepEqual(await page.evaluate(() => window.__errs), []);
  await page.close();
});

await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
