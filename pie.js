// The pie. Each filling is painted once as a whole pie, off screen; a slice is a wedge cut out of its filling's pie.
// So cutting, filling, serving and re-cutting are all just angles, and can be animated.
const PIE = 640, MIDDLE = PIE / 2, RIM = 300, FRUIT = 246;
function dice(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function bake(kind) {                                        // 0-7 a filling, -1 a plain pastry lid
  const c = document.createElement('canvas'); c.width = c.height = PIE * 1.7; const g = c.getContext('2d'), R = dice(91 + kind * 7), T = Math.PI * 2;
  const disc = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, T); g.fill(); };
  const oval = (x, y, a, b, turn, fill) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, T); g.fill(); };
  const lit = (x, y, r, ...s) => { const q = g.createRadialGradient(x - r * .38, y - r * .42, r * .06, x, y, r * 1.05); s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v)); return q; };
  g.scale(1.7, 1.7); g.translate(MIDDLE, MIDDLE);
  // pastry: a flat rim, then fat hand-pinched crimps leaning one way
  disc(0, 0, RIM - 5, '#c07a38');
  const pinches = 44;
  for (let i = 0; i < pinches; i++) {
    const a = i / pinches * T, j = R(); g.save(); g.rotate(a); g.translate(RIM - 24, 0); g.rotate(.52);
    oval(3, 5, 31, 18, 0, '#8d4a1c');
    const q = g.createLinearGradient(-24, -16, 20, 18); q.addColorStop(0, '#f6cf8c'); q.addColorStop(.45, j > .75 ? '#d58d43' : '#e3a457'); q.addColorStop(1, '#b26729'); oval(0, 0, 30, 16.5, 0, q);
    const sun = Math.cos(a + 2.3); oval(-4, -6, 17, 4.5, -.12, `rgba(255,240,205,${(.32 + .3 * sun).toFixed(2)})`);
    if (j > .55) oval(9 + j * 6, 2, 9, 5, .4, 'rgba(122,58,18,.28)'); g.restore();
  }
  // the well
  const base = [['#7d0d1c', '#4f0611'], ['#2c2d74', '#17173f'], ['#7f9a2e', '#4c6416'], ['#5a1b4f', '#2d0c2b'], ['#e08a1c', '#b45f0c'], ['#cf4a68', '#8f2243'], ['#5a321d', '#331a0e'], ['#f3cf4f', '#dca92b']][kind] || ['#ecbb74', '#d3924a'];
  disc(0, 0, FRUIT + 7, '#7a3d17'); const well = g.createRadialGradient(-40, -50, 30, 0, 0, FRUIT); well.addColorStop(0, base[0]); well.addColorStop(1, base[1]); disc(0, 0, FRUIT, well);
  g.save(); g.beginPath(); g.arc(0, 0, FRUIT, 0, T); g.clip();
  // fruit, packed by throwing darts and keeping the ones that don't collide
  const pack = (r, gap, tries = 5200) => { const p = []; for (let i = 0; i < tries; i++) { const a = R() * T, d = Math.sqrt(R()) * (FRUIT + r * .3), x = Math.cos(a) * d, y = Math.sin(a) * d; if (p.every(o => Math.hypot(o[0] - x, o[1] - y) > gap)) p.push([x, y, r * (.9 + R() * .2), R()]); } return p.sort((a, b) => a[1] - b[1]); };
  const shadow = (x, y, r) => disc(x + r * .16, y + r * .24, r * 1.02, 'rgba(20,4,10,.38)');
  if (kind === 0) for (const [x, y, r, j] of pack(29, 47)) { shadow(x, y, r); disc(x, y, r, lit(x, y, r, '#ff6f6a', '#d31f35', '#a50f27', '#5e0616')); oval(x + r * .12, y + r * .1, r * .26, r * .17, j * 6, 'rgba(60,2,14,.6)'); oval(x - r * .4, y - r * .44, r * .27, r * .15, -.7, 'rgba(255,255,255,.88)'); oval(x + r * .42, y + r * .5, r * .22, r * .08, -.8, 'rgba(255,150,140,.4)'); }
  if (kind === 1) for (const [x, y, r, j] of pack(21, 34)) { shadow(x, y, r); disc(x, y, r, lit(x, y, r, '#a5b1ec', '#5a68c0', '#343a92', '#191a4f')); g.save(); g.translate(x + (j - .5) * r * .7, y + (R() - .5) * r * .6); g.rotate(j * 6); g.fillStyle = '#15163f'; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k / 10 * T, s = r * (k % 2 ? .2 : .43); g.lineTo(Math.cos(q) * s, Math.sin(q) * s); } g.fill(); disc(0, 0, r * .13, '#4a53a8'); g.restore(); oval(x - r * .45, y - r * .5, r * .2, r * .11, -.7, 'rgba(255,255,255,.7)'); }
  if (kind === 2) for (const [x, y, r, j] of pack(27, 44)) { shadow(x, y, r); disc(x, y, r, lit(x, y, r, '#eef5a6', '#b7cc4e', '#83a32a', '#4c6a12')); g.save(); g.beginPath(); g.arc(x, y, r, 0, T); g.clip(); g.translate(x, y); g.rotate(j * 6); g.strokeStyle = 'rgba(240,250,190,.6)'; g.lineWidth = 1.6; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(0, 0, Math.abs(k) * r * .3 + .1, r, 0, k < 0 ? T / 4 : -T / 4, k < 0 ? T * .75 : T / 4); g.stroke(); } disc(0, -r * .86, r * .17, '#5a4413'); g.restore(); oval(x - r * .4, y - r * .45, r * .22, r * .13, -.7, 'rgba(255,255,255,.85)'); }
  if (kind === 3) for (const [x, y, r, j] of pack(34, 56)) { shadow(x, y, r); for (const [n, d] of [[11, .76], [7, .42], [1, 0]]) for (let k = 0; k < n; k++) { const q = (k / n + j) * T, px = x + Math.cos(q) * d * r, py = y + Math.sin(q) * d * r * .92, s = r * .27; disc(px, py, s, lit(px, py, s, '#b872b4', '#6d2467', '#3b0f3b', '#1e0720')); oval(px - s * .35, py - s * .4, s * .26, s * .17, -.7, 'rgba(255,240,255,.85)'); } }
  if (kind === 4) for (const [ring, n, size] of [[196, 19, 60], [126, 13, 56], [58, 7, 50]]) for (let k = 0; k < n; k++) { g.save(); g.rotate(k / n * T + ring); g.translate(ring, 0); g.rotate(1.12); oval(4, 7, size, 25, 0, 'rgba(110,45,0,.42)'); const q = g.createLinearGradient(0, -26, 0, 26); q.addColorStop(0, '#d9480f'); q.addColorStop(.13, '#f08a24'); q.addColorStop(.6, '#fbb03f'); q.addColorStop(1, '#ffd98a'); oval(0, 0, size, 24, 0, q); oval(-size * .15, -5, size * .5, 4, -.05, 'rgba(255,255,255,.5)'); g.restore(); }
  if (kind === 5) for (const [x, y, r, j] of pack(32, 52)) { shadow(x, y, r); for (const [n, d] of [[13, .8], [9, .5], [5, .26]]) for (let k = 0; k < n; k++) { const q = (k / n + j) * T, px = x + Math.cos(q) * d * r, py = y + Math.sin(q) * d * r, s = r * .22; disc(px, py, s, lit(px, py, s, '#ffc2cd', '#ee6484', '#c93159', '#7e1335')); oval(px - s * .3, py - s * .4, s * .22, s * .15, -.7, 'rgba(255,255,255,.8)'); } disc(x, y, r * .17, '#6d0f2c'); }
  if (kind === 6) { for (const [x, y, r, j] of pack(30, 27, 2600)) { g.save(); g.translate(x, y); g.rotate(j * T); oval(3, 5, r, 9, 0, 'rgba(20,8,2,.45)'); const q = g.createLinearGradient(0, -10, 0, 10); q.addColorStop(0, '#a56a44'); q.addColorStop(.4, '#6f3f24'); q.addColorStop(1, '#3a1d10'); oval(0, 0, r, 8.5, 0, q); g.strokeStyle = 'rgba(235,190,150,.45)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 1, r * .8, 4, 0, T / 2, T * .92); g.stroke(); g.restore(); } }
  if (kind === 7) for (const [x, y, r, j] of pack(36, 50)) { oval(x + 5, y + 9, r, r * .95, 0, 'rgba(150,90,0,.28)'); const q = g.createRadialGradient(x - r * .3, y - r * .4, 2, x, y, r); q.addColorStop(0, '#fffef6'); q.addColorStop(.6, '#fbeec4'); q.addColorStop(1, '#e8c676'); disc(x, y, r, q); g.strokeStyle = 'rgba(196,128,48,.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 26; k++) { const a = j * 6 + k * .36, d = r * .78 * (1 - k / 26); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); disc(x - 1, y - 3, 4, '#b8752c'); }
  if (kind < 0) { const q = g.createRadialGradient(-80, -90, 20, 0, 0, FRUIT + 20); q.addColorStop(0, '#fbdc9f'); q.addColorStop(.6, '#ecb468'); q.addColorStop(1, '#cf8a41'); disc(0, 0, FRUIT, q); for (let i = 0; i < 240; i++) { const a = R() * T, d = Math.sqrt(R()) * FRUIT; disc(Math.cos(a) * d, Math.sin(a) * d, 1.4 + R() * 3.4, R() > .5 ? 'rgba(160,86,28,.16)' : 'rgba(255,240,205,.3)'); }
    for (let i = 0; i < 8; i++) { g.save(); g.rotate((i + .5) / 8 * T); oval(118, 3, 52, 9, 0, 'rgba(255,238,200,.85)'); oval(118, 0, 52, 7.5, 0, '#7a3a14'); g.restore(); } }
  // shade where the filling tucks under the crust, and one soft window light
  const lip = g.createRadialGradient(6, 9, FRUIT - 34, 0, 0, FRUIT); lip.addColorStop(0, 'rgba(40,12,4,0)'); lip.addColorStop(1, 'rgba(40,12,4,.5)'); g.fillStyle = lip; g.fillRect(-FRUIT, -FRUIT, FRUIT * 2, FRUIT * 2);
  const day = g.createLinearGradient(-200, -220, 160, 200); day.addColorStop(0, 'rgba(255,250,230,.2)'); day.addColorStop(.5, 'rgba(255,250,230,0)'); day.addColorStop(1, 'rgba(30,10,30,.16)'); g.fillStyle = day; g.fillRect(-FRUIT, -FRUIT, FRUIT * 2, FRUIT * 2);
  g.restore(); return c;
}
const baked = new Map(), filling = k => { if (!baked.has(k)) baked.set(k, bake(k)); return baked.get(k); };
// slices: [{size, kind, out, lid, skip}], sizes in any unit. out: how far it is pulled from the middle. lid: 1 = pastry still on. skip: leave a hole.
function drawPie(g, size, slices, {plate = true, gap = 5, turn = 0, zoom = 1} = {}) {
  const T = Math.PI * 2, z = size / 760, all = slices.reduce((s, x) => s + x.size, 0) || 1; g.save(); g.scale(z, z); g.translate(380, 380);
  if (plate) {
    const sh = g.createRadialGradient(6, 14, 320, 6, 14, 366); sh.addColorStop(0, 'rgba(18,22,70,.36)'); sh.addColorStop(1, 'rgba(18,22,70,0)'); g.fillStyle = sh; g.beginPath(); g.arc(6, 14, 366, 0, T); g.fill();
    const p = g.createLinearGradient(-250, -260, 250, 260); p.addColorStop(0, '#ffffff'); p.addColorStop(1, '#dfe2ee'); g.fillStyle = p; g.beginPath(); g.arc(0, 0, 352, 0, T); g.fill();
    g.strokeStyle = '#2746b8'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 341, 0, T); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 332, 0, T); g.stroke();
    const w = g.createRadialGradient(0, 0, 260, 0, 0, 318); w.addColorStop(0, '#eceef6'); w.addColorStop(.93, '#f7f8fc'); w.addColorStop(1, '#cfd4e6'); g.fillStyle = w; g.beginPath(); g.arc(0, 0, 316, 0, T); g.fill();
  }
  g.scale(zoom, zoom); let a = -T / 4 + turn;
  const cuts = slices.map(s => { const from = a, wide = s.size / all * T; a += wide; return {...s, from, to: a, wide, mid: from + wide / 2}; }).filter(s => s.wide > .004 && !s.skip), whole = cuts.length === 1 && cuts[0].wide > 6.28;
  const wedge = s => { g.beginPath(); if (whole) g.arc(0, 0, RIM + 8, 0, T); else { const half = gap / 2 / Math.max(.18, Math.sin(Math.min(s.wide, Math.PI) / 2)); g.moveTo(Math.cos(s.mid) * half, Math.sin(s.mid) * half); g.arc(0, 0, RIM + 8, s.from + gap / 2 / RIM, s.to - gap / 2 / RIM); } g.closePath(); };
  const place = (s, dx, dy) => { const d = (s.out || 0) * 58; g.translate(Math.cos(s.mid) * d + dx, Math.sin(s.mid) * d + dy); };
  for (const s of cuts) { g.save(); place(s, 9, 15); wedge(s); g.fillStyle = 'rgba(30,20,60,.24)'; g.fill(); g.restore(); }
  for (const s of cuts) { g.save(); place(s, 3, 9); wedge(s); g.fillStyle = '#8a4a1e'; g.fill(); g.restore(); }   // the thickness of the pastry
  for (const s of cuts) {
    g.save(); place(s, 0, 0); wedge(s); g.save(); g.clip(); g.drawImage(filling(s.kind), -MIDDLE, -MIDDLE, PIE, PIE); if (s.lid > 0) { g.globalAlpha = s.lid; g.drawImage(filling(-1), -MIDDLE, -MIDDLE, PIE, PIE); } g.restore(); g.restore();
  }
  g.restore();
}
