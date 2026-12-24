// node test.mjs: is it actually fair? Runs the engine inside index.html (or core.js before it is inlined).
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const at = f => new URL(f, import.meta.url), html = existsSync(at('index.html')) ? readFileSync(at('index.html'), 'utf8') : null;
const src = html ? html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] : readFileSync(at('core.js'), 'utf8');
const { split, fair, rent, pack, unpack, goodInvite, goodAnswer, sum, level } = new Function(src + ';return {split,fair,rent,pack,unpack,goodInvite,goodAnswer,sum,level}')();
let seed = 42; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(R() * (b - a + 1));
const grid = (n, m, f) => Array.from({length: n}, () => Array.from({length: m}, f));

// An independent fairness test, written differently from the engine's own check.
const total = (row, items) => items.reduce((s, i) => s + row[i], 0);
function reallyFair(v, a, chores) {
  const has = v.map((_, p) => a.flatMap((o, i) => o === p ? [i] : []));
  return v.every((row, p) => v.every((_, q) => {
    if (p === q) return true; const A = total(row, has[p]), B = total(row, has[q]);
    return chores ? A <= B || has[p].some(x => A - row[x] <= B) : A >= B || has[q].some(x => B - row[x] <= A);
  }));
}
let splits = 0, slowest = 0;
for (const chores of [false, true]) for (let t = 0; t < 1500; t++) {
  const n = int(2, 8), m = int(1, t % 10 ? 14 : 40), hi = [1, 3, 10][t % 3], v = grid(n, m, () => int(chores ? 1 : 0, hi));
  const t0 = performance.now(), {alloc} = split(v, chores); slowest = Math.max(slowest, performance.now() - t0);
  assert(alloc && alloc.length === m && alloc.every(p => p >= 0 && p < n)); assert(reallyFair(v, alloc, chores), JSON.stringify({v, alloc, chores})); splits++;
  assert.deepEqual(split(v, chores).alloc, alloc);           // same answers, same split
}
// The search for bigger problems, compared with trying everything.
const big = new Function(src.replace('<= 3e5', '<= -1') + ';return split')(); let same = 0, tries = 0, worst = 1;
for (let t = 0; t < 150; t++) {
  const n = int(2, 4), m = int(n, 8), v = grid(n, m, () => int(1, 10)), nash = a => v.reduce((s, r, p) => s * a.reduce((x, o, i) => x + (o === p ? r[i] : 0), 0), 1) ** (1 / n);
  const q = nash(big(v).alloc) / nash(split(v).alloc); tries++; if (q > 1 - 1e-9) same++; worst = Math.min(worst, q);
}
assert(worst > .9, `search fell to ${worst}`);
// Exaggerating everything equally changes nothing.
for (let t = 0; t < 100; t++) { const v = grid(3, 7, () => int(0, 5)), w = v.map((r, p) => p ? r : r.map(x => x * 2)); assert.deepEqual(split(w).alloc, split(v).alloc); }

let rents = 0;
for (let t = 0; t < 4000; t++) {
  const n = int(2, 8), T = int(1, 40) * 137, bids = grid(n, n, () => int(0, Math.floor(2 * T / n))), v = level(bids, T), {room, price, raw, unit} = rent(bids, T);
  assert.equal(new Set(room).size, n); assert(Math.abs(sum(price) - T) < 1e-6, `${sum(price)} vs ${T}`);
  const u = v.map((r, p) => r[room[p]] - raw[room[p]]);
  v.forEach((r, p) => r.forEach((x, k) => { assert(u[p] >= x - raw[k] - 1e-6, 'envy'); assert(r[room[p]] - price[room[p]] >= x - price[k] - unit * 1.001, 'envy after rounding'); }));
  for (let k = 0; k < 30; k++) {                             // no other envy-free prices leave the worst-off person better off
    const d = raw.map(() => (R() - .5) * T * .05), m = sum(d) / n, alt = raw.map((p, i) => p + d[i] - m), w = v.map((r, p) => r[room[p]] - alt[room[p]]);
    if (v.every((r, p) => r.every((x, j) => w[p] >= x - alt[j]))) assert(Math.min(...w) <= Math.min(...u) + 1e-6);
  }
  const shifted = rent(bids.map((r, p) => p ? r : r.map(x => x + 50)), T); shifted.raw.forEach((p, i) => assert(Math.abs(p - raw[i]) < 1e-6)); rents++;
}
const inv = {k: 'goods', id: 'x1', p: ['Ayşe', '小明'], i: ['ساعة', 'Clock 🕰'], w: 1};
assert.deepEqual(unpack('hello\n' + pack(inv).replace(/(.{20})/g, '$1\n') + ' bye'), inv); assert(goodInvite(inv)); assert(!goodInvite({...inv, w: 5})); assert.equal(unpack('FE1.zzzz.'), null);
const st = {id: 'x1', people: inv.p, items: inv.i, kind: 'goods'}; assert(goodAnswer({a: 1, id: 'x1', w: 1, v: [3, 10]}, st)); assert(!goodAnswer({a: 1, id: 'x1', w: 1, v: [3, 11]}, st)); assert(!goodAnswer({a: 1, id: 'no', w: 1, v: [3, 1]}, st));

if (html) {                                                  // every language complete, with the same blanks to fill
  const L = JSON.parse(html.match(/<script id="langs" type="application\/json">([\s\S]*?)<\/script>/)[1]), blanks = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [code, d] of Object.entries(L)) for (const [k, s] of Object.entries(L.en)) {
    assert(typeof d[k] === 'string' && d[k].trim(), `${code}.${k} missing`); assert.equal(blanks(d[k]), blanks(s), `${code}.${k}`);
    if (k.startsWith('ex_')) assert.equal(d[k].split('|').length, s.split('|').length, `${code}.${k}`);
  }
  console.log(Object.keys(L).length, 'languages complete');
}
console.log(`${splits} splits and ${rents} rents, all fair. Slowest split ${slowest.toFixed(0)} ms. Search matched the true best ${same}/${tries}, worst ${(worst * 100).toFixed(1)}%.`);
