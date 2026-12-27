// Chuyển dữ liệu OpenStreetMap (Overpass JSON) thành data.js cho bản đồ.
// Dùng: node tools/build-data.js <raw.json>
const fs = require('fs'), path = require('path');
const E = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).elements;
const LAT = 21.034, LON = 105.8505, KX = 111320 * Math.cos(LAT * Math.PI / 180), KZ = 110640;
const P = g => [(g.lon - LON) * KX, -(g.lat - LAT) * KZ];
const line = w => w.geometry.map(P);
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); const px = a[0] + dx * t, pz = a[1] + dz * t; return [Math.hypot(x - px, z - pz), px, pz, dx, dz]; };
const dm = p => p.flatMap(q => [Math.round(q[0] * 10), Math.round(q[1] * 10)]);
const cen = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };

// Ranh giới khu phố cổ (QĐ 45/1999): Hàng Đậu, Trần Nhật Duật, Hàng Thùng, Cầu Gỗ, Hàng Gai, Hàng Bông, Phùng Hưng
const QUARTER = [[-345, -653], [-61, -740], [250, -480], [440, -143], [502, 13], [563, 148], [520, 161], [346, 200], [87, 188], [-20, 245], [-142, 297], [-409, 447], [-622, 565], [-598, 444], [-540, 190], [-496, -79], [-438, -374], [-340, -530]];

/* ---------- Đường ---------- */
const WIDTH = { primary: 15, primary_link: 6, secondary: 11, secondary_link: 6, tertiary: 8, tertiary_link: 6, residential: 6, living_street: 6, pedestrian: 6, service: 3.4, busway: 6, footway: 1.8, path: 1.5, steps: 1.8, track: 2.5 };
const inBox = p => p[0] > -1000 && p[0] < 1650 && p[1] > -1150 && p[1] < 1130;
const names = [], nameId = n => { if (!n) return -1; let i = names.indexOf(n); if (i < 0) i = names.push(n) - 1; return i; };
const hw = E.filter(x => x.type === 'way' && x.tags?.highway && WIDTH[x.tags.highway] && x.tags.area !== 'yes');
const elev = (x, z) => { const d = Math.hypot(x - 436, z + 147); if (x > 487) return 6 + 3 * Math.min(1, (x - 487) / 160); const t = Math.max(0, Math.min(1, (d - 45) / 95)); return 6 * (1 - t * t * (3 - 2 * t)); };
const roads = [], use = {}, segs = [];
let theHuc = null;
for (const w of hw) {
  const n = w.tags.name || '', c = w.tags.highway, p = line(w);
  if (/Thê Húc/.test(n)) { theHuc = p; continue; }
  if (/Cầu Long Biên/.test(n) || (w.tags.bridge && c === 'footway') || !p.some(inBox)) continue;
  w.up = !!w.tags.bridge && /primary/.test(c); w.p = p; w.cid = c;
  roads.push(w);
  if (/primary|secondary|tertiary|residential|living|pedestrian/.test(c)) w.nodes.forEach(k => use[k] = (use[k] || 0) + 1);
  if (!w.up && !/path|steps|track/.test(c)) for (let i = 1; i < p.length; i++) segs.push([p[i - 1], p[i], WIDTH[c], c]);
}
const CELL = 25, grid = new Map(), key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
for (const s of segs) { const n = Math.ceil(Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) / 12) + 1, done = new Set; for (let i = 0; i <= n; i++) { const k = key(s[0][0] + (s[1][0] - s[0][0]) * i / n, s[0][1] + (s[1][1] - s[0][1]) * i / n); if (!done.has(k)) { done.add(k); grid.has(k) ? grid.get(k).push(s) : grid.set(k, [s]); } } }
const nearRoad = (x, z, f) => { let best = null; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); for (let i = -1; i <= 1; i++)for (let j = -1; j <= 1; j++)for (const s of grid.get((cx + i) + ',' + (cz + j)) || []) { if (f && !f(s)) continue; const d = segD(x, z, s[0], s[1]), e = d[0] - s[2] / 2; if (!best || e < best.e) best = { e, d, s }; } return best; };

const R = roads.map(w => [Math.round(WIDTH[w.cid] * 10), nameId(w.tags.name), w.up ? 1 : 0, /footway|path|steps|track/.test(w.cid) ? 1 : 0, ...(w.up ? w.p.flatMap(q => [Math.round(q[0] * 10), Math.round(q[1] * 10), Math.round(elev(...q) * 10)]) : dm(w.p))]);

// Đồ thị cho xe chạy
const gid = new Map(), G = [];
const node = k => gid.has(k) ? gid.get(k) : (gid.set(k, gid.size), gid.size - 1);
for (const w of roads) {
  if (w.up || !/primary|secondary|tertiary|residential|living/.test(w.cid)) continue;
  let st = 0; const one = w.tags.oneway === 'yes' ? 1 : 0;
  for (let i = 1; i < w.nodes.length; i++) if (use[w.nodes[i]] > 1 || i === w.nodes.length - 1) {
    const q = w.p.slice(st, i + 1); if (q.every(inBox)) G.push([node(w.nodes[st]), node(w.nodes[i]), one, Math.round(WIDTH[w.cid]), ...dm(q)]); st = i;
  }
}

/* ---------- Nhà ---------- */
const SKIP = /Nhà thờ Lớn|Đền Ngọc Sơn|^Tháp Rùa|Đình Trấn Ba|Tháp nước Hàng Đậu|Ô Quan Chưởng|^Chợ Đồng Xuân|^Tháp Bút|Cầu Long Biên/;
const B = [], polys = [], named = [], marks = {};
const rings = [];
for (const x of E) {
  if (!x.tags?.building || x.tags.building === 'no') continue;
  if (x.type === 'way') rings.push([x, line(x)]);
  else if (x.members) for (const m of x.members) if (m.role === 'outer' && m.geometry) rings.push([x, line(m)]);
}
for (const [x, p0] of rings) {
  let p = p0.slice(); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .05) p.pop();
  if (p.length < 3) continue;
  p = p.filter((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / l > .12 || p.length < 5; });
  if (p.length < 3) continue;
  let A = area(p); if (A < 0) { p.reverse(); A = -A; } if (A < 5) continue;
  const nm = x.tags.name || '', c = cen(p);
  if (!inBox(c)) continue;
  polys.push({ p, c, r: Math.max(...p.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) });
  if (theHuc && [.25, .5, .75].some(t => inside(p, theHuc[0][0] + (theHuc[1][0] - theHuc[0][0]) * t, theHuc[0][1] + (theHuc[1][1] - theHuc[0][1]) * t))) { polys.pop(); continue; } // cầu Thê Húc dựng riêng
  if (SKIP.test(nm)) { marks[nm] = dm(p); continue; }
  const q = inside(QUARTER, ...c), h = hash(x.id % 1e9), h2 = hash(x.id % 1e9, 7);
  // mặt tiền: cạnh song song và nhìn ra đường
  let mask = 0, ref = -1, refS = 1e9;
  p.forEach((a, i) => {
    if (i > 29) return; const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1.8) return;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
    const nr = nearRoad(mx, mz); if (!nr || nr.d[0] < .01) return;
    const dot = ((nr.d[1] - mx) * nx + (nr.d[2] - mz) * nz) / nr.d[0], foot = nr.s[3] === 'footway' || nr.s[3] === 'service';
    if (dot > .8 && nr.e < (foot ? 3.5 : 8)) { mask |= 1 << i; const s = nr.e + (foot ? 5 : 0) - Math.min(l, 6) * .3; if (s < refS) { refS = s; ref = i; } }
  });
  if (ref < 0) { let m = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 2 && l < m) { m = l; ref = i; } }); if (ref < 0) ref = 0; }
  const temple = /^(Đền|Đình|Chùa|Chủa|Hội [Qq]uán|Phương đình)/.test(nm) || /temple|shrine/.test(x.tags.building);
  let f = parseFloat(x.tags['building:levels']) || (parseFloat(x.tags.height) / 3.3) || 0; const known = f > 0;
  const pick = (w) => { let r = h, i = 0; while (i < w.length - 1 && r > w[i]) r -= w[i++]; return i + 1; };
  if (!f) {
    if (A < 22) f = pick([.55, .35, .1]);
    else if (A > 900) f = pick([.1, .25, .25, .2, .2]);
    else if (A > 320) f = pick([.05, .2, .3, .2, .1, .08, .07]);
    else if (mask && q) f = pick([.05, .3, .33, .18, .07, .04, .03]);
    else if (mask) f = pick([.05, .2, .3, .25, .12, .05, .03]);
    else f = pick(q ? [.2, .37, .27, .12, .04] : [.12, .28, .32, .2, .08]);
  }
  f = Math.max(1, Math.min(30, f));
  // độ khớp hình chữ nhật theo hướng mặt tiền
  const a = p[ref], b = p[(ref + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const s of p) { const u = s[0] * ux + s[1] * uz, v = -s[0] * uz + s[1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const fit = A / ((u1 - u0) * (v1 - v0));
  let kind = 0; // 0 mái bằng, 1 mái ngói, 2 mái tôn, 3 đền chùa, 4 công trình lớn
  if (temple && fit > .6 && A < 900) { kind = 3; f = 1; }
  else if (A > 420) kind = 4;
  else if (fit > .84 && f <= 3 && A > 14 && h2 < (q ? .72 : .4)) kind = 1;
  else if (fit > .8 && f <= 5 && h2 > .72) kind = 2;
  B.push([kind, Math.round(f), mask, ref, q ? 1 : 0, ...dm(p)]);
  if (nm && !known && /^(Đền|Đình|Chùa|Chủa|Hội [Qq]uán)/.test(nm)) named.push([nm.replace('Chủa', 'Chùa'), Math.round(c[0]), Math.round(c[1])]);
}
const bgrid = new Map(); polys.forEach(o => { const x0 = Math.floor((o.c[0] - o.r) / 30), x1 = Math.floor((o.c[0] + o.r) / 30), z0 = Math.floor((o.c[1] - o.r) / 30), z1 = Math.floor((o.c[1] + o.r) / 30); for (let i = x0; i <= x1; i++)for (let j = z0; j <= z1; j++) { const k = i + ',' + j; bgrid.has(k) ? bgrid.get(k).push(o) : bgrid.set(k, [o]); } });
const inBuilding = (x, z) => (bgrid.get(Math.floor(x / 30) + ',' + Math.floor(z / 30)) || []).some(o => inside(o.p, x, z));

/* ---------- Nước ---------- */
const clip = (poly, x0, x1, z0, z1) => { const cut = (p, f, g) => { const o = []; p.forEach((b, i) => { const a = p[(i + p.length - 1) % p.length], A = f(a), C = f(b); if (C) { if (!A) o.push(g(a, b)); o.push(b); } else if (A) o.push(g(a, b)); }); return o; }; const X = v => (a, b) => [v, a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0])], Z = v => (a, b) => [a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]), v]; poly = cut(poly, p => p[0] >= x0, X(x0)); poly = cut(poly, p => p[0] <= x1, X(x1)); poly = cut(poly, p => p[1] >= z0, Z(z0)); return cut(poly, p => p[1] <= z1, Z(z1)); };
const join = ms => { const L = ms.map(m => line(m)), out = [], eq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .5; while (L.length) { let c = L.pop(), ok = 1; while (ok && !eq(c[0], c.at(-1))) { ok = 0; for (let i = 0; i < L.length; i++) { const l = L[i]; if (eq(c.at(-1), l[0])) c = c.concat(l.slice(1)); else if (eq(c.at(-1), l.at(-1))) c = c.concat(l.slice().reverse().slice(1)); else if (eq(c[0], l.at(-1))) c = l.concat(c.slice(1)); else if (eq(c[0], l[0])) c = l.slice().reverse().concat(c.slice(1)); else continue; L.splice(i, 1); ok = 1; break; } } out.push(c); } return out; };
const W = []; let lake;
for (const x of E) {
  if (x.tags?.natural !== 'water') continue;
  const outer = x.type === 'way' ? [line(x)] : join(x.members.filter(m => m.role === 'outer' && m.geometry)), inner = x.type === 'way' ? [] : x.members.filter(m => m.role === 'inner' && m.geometry).map(line);
  for (const o of outer) {
    const river = Math.abs(area(o)) > 2e6, c = clip(o, -1100, 2600, -2400, 2400); if (c.length < 3) continue;
    const holes = inner.filter(h => h.length > 3).map(h => clip(h, -1090, 2590, -2390, 2390)).filter(h => h.length > 2 && inside(c, ...cen(h)));
    W.push([river ? 1 : x.id === 198437 ? 2 : 0, dm(c), ...holes.map(dm)]);
    if (x.id === 198437) lake = { o: c, h: holes };
  }
}
const inWater = (x, z) => W.some(w => { const un = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] / 10, a[i + 1] / 10]); return r; }; w.u ??= w.slice(1).map(un); return inside(w.u[0], x, z) && !w.u.slice(1).some(h => inside(h, x, z)); });

/* ---------- Cây xanh, công viên ---------- */
const parks = E.filter(x => x.type === 'way' && (/park|garden/.test(x.tags?.leisure || '') || x.tags?.landuse === 'grass' || x.tags?.natural === 'wood')).map(line).filter(p => inBox(cen(p)));
const T = [], tg = new Map(), tkey = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6);
const addT = (x, z, s, gap) => { const cx = Math.floor(x / 6), cz = Math.floor(z / 6); for (let i = -1; i <= 1; i++)for (let j = -1; j <= 1; j++)for (const t of tg.get((cx + i) + ',' + (cz + j)) || []) if (Math.hypot(t[0] - x, t[1] - z) < gap) return; const k = tkey(x, z); tg.has(k) ? tg.get(k).push([x, z]) : tg.set(k, [[x, z]]); T.push(Math.round(x * 10), Math.round(z * 10), s); };
for (const x of E) if (x.type === 'node' && x.tags?.natural === 'tree') { const p = P(x); if (inBox(p)) addT(...p, 0, 1); }
const real = T.length / 3;
const clear = (x, z) => !inBuilding(x, z) && !inWater(x, z) && !((nearRoad(x, z) || { e: 9 }).e < .6);
lake.o.forEach((a, i) => { const b = lake.o[(i + 1) % lake.o.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < l; t += 5) for (const off of [3, 11, 20]) { const s = Math.sign(area(lake.o)), x = a[0] + (b[0] - a[0]) * t / l + (b[1] - a[1]) / l * off * s + hash(i, t + off) * 3 - 1.5, z = a[1] + (b[1] - a[1]) * t / l - (b[0] - a[0]) / l * off * s + hash(t + off, i) * 3 - 1.5; if (clear(x, z)) addT(x, z, off === 3 ? 2 : 1, 7.5); } });
lake.h.forEach((h, k) => { const c = cen(h); for (let i = 0; i < 90; i++) { const a = h[i % h.length], t = .25 + .68 * Math.sqrt(hash(i, k + 3)), x = c[0] + (a[0] - c[0]) * t, z = c[1] + (a[1] - c[1]) * t; if (k === 1 && i > 7) break; if (clear(x, z) && !(k === 1 && Math.hypot(x - 186.3, z - 677.9) < 7)) addT(x, z, k === 1 ? 0 : 1, k === 1 ? 6 : 5); } });
for (const p of parks) { const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); for (let x = x0; x < x1; x += 8)for (let z = z0; z < z1; z += 8) { const px = x + hash(x | 0, z | 0) * 6, pz = z + hash(z | 0, x | 0) * 6; if (hash(px * 10 | 0, pz * 10 | 0) < .75 && inside(p, px, pz) && clear(px, pz)) addT(px, pz, 1, 6); } }

/* ---------- Đường sắt ---------- */
let rail = join(E.filter(x => x.type === 'way' && x.tags?.railway === 'rail' && /Long Biên|Đồng Đăng/.test(x.tags.name || '')).map(w => ({ geometry: w.geometry }))).sort((a, b) => b.length - a.length)[0];
if (rail[0][0] > rail.at(-1)[0]) rail.reverse();

/* ---------- Nhãn phố ---------- */
const byName = {}; for (const w of roads) if (w.tags.name && !w.up && /primary|secondary|tertiary|residential|living|pedestrian|service|footway/.test(w.cid)) (byName[w.tags.name] ??= []).push(w.p);
const S = []; for (const [n, ps] of Object.entries(byName)) {
  if (/Ngách|Lối|Vòng|Hướng|Đường \d|^Ngõ \d|Số \d|Mặt Sau|km|\d/.test(n)) continue;
  const pts = []; let len = 0; for (const p of ps) for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); len += l; const k = Math.max(1, Math.round(l / 8)); for (let j = 0; j < k; j++) pts.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * (j + .5) / k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (j + .5) / k, Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])]); }
  const vis = pts.filter(q => q[0] > -750 && q[0] < 700 && q[1] > -900 && q[1] < 950); if (!vis.length) continue;
  const c = cen(vis), m = vis.reduce((a, b) => Math.hypot(b[0] - c[0], b[1] - c[1]) < Math.hypot(a[0] - c[0], a[1] - c[1]) ? b : a);
  S.push([n, Math.round(m[0]), Math.round(m[1]), +m[2].toFixed(2), Math.round(len), vis.filter(q => inside(QUARTER, q[0], q[1])).length / vis.length > .5 ? 1 : 0, nameId(n)]);
}

const D = { names, roads: R, graph: G, nodes: gid.size, b: B, marks, named, water: W, parks: parks.map(dm), trees: T, realTrees: real, rail: dm(rail), theHuc: dm(theHuc), streets: S, quarter: QUARTER.flat() };
fs.writeFileSync(path.join(__dirname, '..', 'data.js'), '// Dữ liệu bản đồ © những người đóng góp OpenStreetMap, giấy phép ODbL. Sinh bởi tools/build-data.js\nwindow.PHOCO={\n' + Object.entries(D).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n};\n');
const cnt = {}; B.forEach(b => cnt[b[0]] = (cnt[b[0]] || 0) + 1);
console.log({ nha: B.length, kieu: cnt, coMatTien: B.filter(b => b[2]).length, trongPhoCo: B.filter(b => b[4]).length, duong: R.length, graph: G.length, nuoc: W.map(w => [w[0], w[1].length / 2, w.length - 2]), cay: T.length / 3, cayThat: real, rail: rail.length, theHuc, streets: S.length, inQ: S.filter(s => s[5]).length, marks: Object.keys(marks) });
