// Pure logic, no page. test.mjs runs this on its own.
const sum = a => a.reduce((x, y) => x + y, 0);

// v[person][item] = that person's own rating. alloc[item] = person. For chores a rating is a burden.
const worth = (v, alloc, person, share) => { let s = 0; for (let i = 0; i < alloc.length; i++) if (alloc[i] === share) s += v[person][i]; return s; };

// The check, kept separate from the search. For each person: do they envy anyone, and does one item explain it?
function check(v, alloc, chores) {
  return v.map((mine, p) => {
    let worst = null;
    for (let q = 0; q < v.length; q++) if (q !== p) {
      const own = worth(v, alloc, p, p), other = worth(v, alloc, p, q), gap = chores ? own - other : other - own;
      if (gap <= 1e-9) continue;
      let item = -1; alloc.forEach((o, i) => { if (o === (chores ? p : q) && (item < 0 || mine[i] > mine[item])) item = i; });
      if (!worst || gap - mine[item] > worst.over) worst = {who: q, item, gap, over: gap - mine[item]};
    }
    return worst ? {...worst, ok: worst.over <= 1e-9} : {ok: true, who: -1};
  });
}
const fair = (v, alloc, chores) => check(v, alloc, chores).every(r => r.ok);

// How good a split is. Belongings: the product of everyone's totals (maximum Nash welfare), as a sum of logs.
// Chores: the heaviest load anybody carries, as a part of what they'd carry doing everything, then the average load.
function score(v, u, chores, all) {
  let s = 0, top = 0;
  for (let p = 0; p < u.length; p++) if (chores) { const b = u[p] / all[p]; s -= b / u.length * .1; if (b > top) top = b; } else s += u[p] > 0 ? Math.log(u[p]) : all[p] > 0 ? -1e6 : 0;
  return s - top;
}

function split(v, chores = false) {
  const n = v.length, m = v[0].length, all = v.map(sum), EPS = 1e-9;
  let best = null, bestScore = -Infinity;
  const offer = (a, s) => { if (s > bestScore + EPS && fair(v, a, chores)) { best = a.slice(); bestScore = s; } };
  if (n ** m <= 3e5) {                                       // small enough to try every split there is
    const a = Array(m).fill(0), u = Array(n).fill(0);
    (function go(i) {
      if (i === m) { offer(a, score(v, u, chores, all)); return; }
      for (let p = 0; p < n; p++) { a[i] = p; u[p] += v[p][i]; go(i + 1); u[p] -= v[p][i]; }
    })(0);
    return {alloc: best, exact: true};
  }
  // Otherwise take turns (which always passes the check), then improve by moving and swapping.
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const climb = (a, strict) => {
    const u = v.map((_, p) => worth(v, a, p, p)); let s = score(v, u, chores, all);
    for (let better = true; better;) {
      better = false;
      const attempt = (i, p, j) => {                         // give i to p; if j is given, p hands j back
        const q = a[i]; u[q] -= v[q][i]; u[p] += v[p][i]; a[i] = p; if (j >= 0) { u[p] -= v[p][j]; u[q] += v[q][j]; a[j] = q; }
        const t = score(v, u, chores, all);
        if (t > s + EPS && (!strict || fair(v, a, chores))) { s = t; better = true; return; }
        if (j >= 0) { u[q] -= v[q][j]; u[p] += v[p][j]; a[j] = p; } u[p] -= v[p][i]; u[q] += v[q][i]; a[i] = q;
      };
      for (let i = 0; i < m; i++) { for (let p = 0; p < n; p++) if (p !== a[i]) attempt(i, p, -1); for (let j = i + 1; j < m; j++) if (a[i] !== a[j]) attempt(i, a[j], j); }
    }
    offer(a, s);
  };
  for (let round = 0; round < 30; round++) {
    const order = v.map((_, p) => [rnd(), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]), a = Array(m).fill(-1);
    for (let k = 0; k < m; k++) {
      const p = order[k % n]; let pick = -1;
      for (let i = 0; i < m; i++) if (a[i] < 0 && (pick < 0 || (chores ? v[p][i] < v[p][pick] : v[p][i] > v[p][pick]))) pick = i;
      a[pick] = p;
    }
    offer(a, score(v, v.map((_, p) => worth(v, a, p, p)), chores, all));
    climb(a.slice(), false); climb(a.slice(), true);
  }
  return {alloc: best, exact: false};
}

// Rent. v[person][room] in money. Returns room[person] and price[room], adding up to the rent exactly.
// 0. Shift each person's numbers so they add up to the rent: only the differences count, so bidding high on everything does nothing.
// 1. Give rooms out so the total worth is highest. 2. No envy means: gain[i] - gain[j] >= v[i][room j] - v[j][room j].
// The longest chain of those demands from i is the least i must gain above the floor, so the highest floor
// (the "maximin" envy-free solution) is whatever is left over, divided equally.
const level = (v, total) => v.map(r => r.map(x => x + (total - sum(r)) / r.length));
function rent(bids, total) {
  const v = level(bids, total), n = v.length, memo = new Map();
  const assign = (p, used) => {
    if (p === n) return [0, []];
    if (memo.has(used)) return memo.get(used);
    let top = [-Infinity];
    for (let r = 0; r < n; r++) if (!(used >> r & 1)) { const [s, rest] = assign(p + 1, used | 1 << r); if (s + v[p][r] > top[0] + 1e-9) top = [s + v[p][r], [r, ...rest]]; }
    memo.set(used, top); return top;
  };
  const [welfare, room] = assign(0, 0), above = Array(n).fill(0);
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) above[i] = Math.max(above[i], v[i][room[j]] - v[j][room[j]] + above[j]);
  const floor = (welfare - total - sum(above)) / n, price = Array(n);
  for (let i = 0; i < n; i++) price[room[i]] = v[i][room[i]] - floor - above[i];
  const unit = Number.isInteger(total) && total >= 100 * n ? 1 : .01;     // whole units for real rents, cents otherwise
  const down = price.map(p => Math.floor(p / unit + 1e-6)); let left = Math.round(total / unit) - sum(down);
  price.map((p, r) => [p / unit - down[r], r]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, r]) => { if (left > 0) { down[r]++; left--; } });
  return {room, price: down.map(d => +(d * unit).toFixed(2)), raw: price, unit};
}

// Codes for people far away: plain JSON, base64url, with a prefix so it can be found inside a pasted message.
const pack = o => 'FE1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.';
function unpack(text) {
  const m = /FE1\.([\w-]+)\./.exec(String(text).replace(/\s+/g, '')); if (!m) return null;
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { return null; }
}
const str = (s, max) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const goodInvite = o => !!o && ['goods', 'rent', 'chores'].includes(o.k) && str(o.id, 20) && Array.isArray(o.p) && o.p.length >= 2 && o.p.length <= 8 && o.p.every(s => str(s, 40)) &&
  Array.isArray(o.i) && o.i.length >= 1 && o.i.length <= 60 && o.i.every(s => str(s, 80)) && Number.isInteger(o.w) && o.w >= 0 && o.w < o.p.length && (o.k !== 'rent' || (o.r > 0 && o.i.length === o.p.length));
const goodAnswer = (o, s) => !!o && o.a === 1 && o.id === s.id && Number.isInteger(o.w) && o.w >= 0 && o.w < s.people.length && Array.isArray(o.v) && o.v.length === s.items.length &&
  o.v.every(x => typeof x === 'number' && Number.isFinite(x) && (s.kind === 'rent' ? x >= 0 : Number.isInteger(x) && x <= 10 && x >= (s.kind === 'chores' ? 1 : 0)));
