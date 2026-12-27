// Ghép khu vẽ tay vào ô phố (chạy ở luồng ngầm). Khu vẽ tay dựng một lần trong toạ độ riêng của nó, rồi được xoay, dời vào từng ô có nhìn thấy nó,
// nên đứng ở ô nào cũng thấy đúng một bản, không còn cảnh bước qua ranh giới là cả phố đổi khác.
self.GHEP = (() => {
const { min, max, cos, sin, PI } = Math;
// bốn nửa mặt phẳng của khung khu, theo toạ độ riêng của ô: a*x + b*z > c là ở phía trong
const vung = q => { const { c, s, x, z, di } = q, u = x * c + z * s, v = -x * s + z * c; return [[c, s, di[0] + u], [-c, -s, -di[1] - u], [-s, c, di[2] + v], [s, -c, -di[3] - v]]; };
const trongVung = (V, x, z) => V.every(m => m[0] * x + m[1] * z > m[2]);
// mặt hồ nới ra ngoài bờ một khoảng: cả dải cây, đường dạo quanh hồ thuộc về khu vẽ tay
const gan = (p, x, z, r) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], [bx, bz] = p[i]; if ((bz > z) !== (az > z) && x < (ax - bx) * (z - bz) / (az - bz) + bx) k = !k; const ex = bx - ax, ez = bz - az, t = max(0, min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if ((x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 < r * r) return true; } return k; };
const loc = {
  // khi dựng khu vẽ tay: chỉ giữ phần trong khung (khu Hồ Gươm: cả quanh hồ và những chỗ không có ô phố nào, như dãy nhà bên kia hồ)
  tay(q) { const V = vung({ c: 1, s: 0, x: 0, z: 0, di: q.di }), co = q.oCo && new Set(q.oCo), t = (x, z) => trongVung(V, x, z) || !!co && !co.has(Math.floor((x + q.goc[0]) / q.CO) + '_' + Math.floor((z + q.goc[1]) / q.CO)); return { trong: true, vung: [V], bo: (x, z) => !t(x, z) && !(q.hoR && gan(q.hoR, x, z, 14)), nha: t }; },
  // khi dựng ô phố: chừa chỗ của các khu vẽ tay ra
  o(L) { if (!L.length) return null; const V = L.map(vung); return { trong: false, vung: V, coHo: L.some(q => q.ho), bo: (x, z) => V.some(v => trongVung(v, x, z)) || L.some(q => q.ho && gan(q.ho, x, z, 14)), nha: null }; } };
const xoay = (a, c, s, k = 3, tam = 0, dx = 0, dz = 0) => { for (let i = 0; i < a.length; i += k) { const x = a[i], z = a[i + 2]; a[i] = x * c - z * s + dx; a[i + 2] = x * s + z * c + dz; } return a; };
const hop = (a, b, c, s) => { const A = [9, a[1], 9], B = [-9, b[1], -9]; for (const x of [a[0], b[0]]) for (const z of [a[2], b[2]]) { const X = x * c - z * s, Z = x * s + z * c; A[0] = min(A[0], X); B[0] = max(B[0], X); A[2] = min(A[2], Z); B[2] = max(B[2], Z); } return [A, B]; };
const maTran = (m, q) => { const { c, s, x, z } = q; for (let i = 0; i < m.length; i += 16) for (let k = 0; k < 16; k += 4) { const a = m[i + k], b = m[i + k + 2], w = m[i + k + 3]; m[i + k] = a * c - b * s + w * x; m[i + k + 2] = a * s + b * c + w * z; } return m; };
// chỗ của tờ chữ và số hiệu vật liệu riêng trong bản ghép
const sua = (uv, m, doi, v0, vk) => { if (!(m instanceof Uint8Array)) return; for (let i = 0, k = 0; i < m.length; i += 4, k += 2) { const id = m[i]; if (id === 10) uv[k + 1] = v0 + uv[k + 1] * vk; else if (doi && id > 15 && id < 20) m[i] = id + doi; } };
const chep = a => a.slice(), hinh = (g, q, v0, vk, moi) => { const o = { a: {}, i: g.i && (moi ? chep(g.i) : g.i), s: g.s, r: g.r }; for (const n in g.a) { const [a, ...k] = g.a[n]; o.a[n] = [moi ? chep(a) : a, ...k]; } if (o.a.uv && o.a.aM) sua(o.a.uv[0], o.a.aM[0], q.doi, v0, vk); return o; };
const tam = (e, q) => { const x = e[0], z = e[2]; e[0] = x * q.c - z * q.s + q.x; e[2] = x * q.s + z * q.c + q.z; return e; };
const ghep = (T, L) => { // T: kiện của ô phố; L: [[chỗ đặt, kiện của khu vẽ tay]]
  const H = T.chu.H + L.reduce((h, [, k]) => h + k.chu.H, 0), W = 2048, d = new Uint8Array(W * H * 4); d.set(T.chu.d); let h0 = T.chu.H; const vt = T.chu.H / H;
  T.g = T.g.map(g => hinh(g, {}, 0, vt, 0)); for (const l of T.lo) sua(l.a[2], l.a[4], 0, 0, vt); const co = T.v.find(e => e.k === 3); T.vung = [];
  L.forEach(([q, K], so) => { const { c, s, x, z } = q, v0 = h0 / H, vk = K.chu.H / H, g0 = T.g.length; d.set(K.chu.d, h0 * W * 4); h0 += K.chu.H; T.vung.push(vung(q)); K.g.forEach(g => T.g.push(hinh(g, q, v0, vk, 1)));
    for (const l of K.lo) { const a = l.a.map(chep); xoay(a[0], c, s, 3, 0, x, z); xoay(a[1], c, s, 4); sua(a[2], a[4], q.doi, v0, vk); T.lo.push({ side: l.side, a, I: chep(l.I), ds: l.ds.map(p => ({ ...p, c: tam([...p.c], q), l: p.l && p.l.map(e => [...e]), h: p.h && p.h.map(e => { const [A, B] = hop(e.slice(2, 5), e.slice(5, 8), c, s); return [e[0], e[1], ...A, ...B, e[8]]; }) })) }); }
    for (const e of K.v) { if (e.k === 0) T.v.push({ ...e, g: e.g.map(i => i + g0), ms: maTran(chep(e.ms), q), cs: e.cs && chep(e.cs) });
      else if (e.k === 1) { const G = T.g[e.g + g0]; if (G.a.iN && !G.xong) { xoay(G.a.iN[0], c, s); G.xong = 1; } T.v.push({ ...e, g: e.g + g0, im: maTran(chep(e.im), q), ic: chep(e.ic), s: tam([...e.s], q) }); }
      else { const G = T.g[e.g + g0]; xoay(G.a.position[0], c, s, 3, 0, x, z); xoay(G.a.normal[0], c, s, 4); if (G.s) G.s = tam([...G.s], q);
        if (e.k === 2) T.v.push({ ...e, g: e.g + g0, h: e.h && e.h.map(p => { const [A, B] = hop(p.a, p.b, c, s); return { i: chep(p.i), a: A, b: B, d: p.d }; }) });
        else if (co) { const A = T.g[co.g], n = A.a.position[0].length / 3, noi = (a, b) => { const r = new a.constructor(a.length + b.length); r.set(a); r.set(b, a.length); return r; }; for (const k in A.a) A.a[k] = [noi(A.a[k][0], G.a[k][0]), ...A.a[k].slice(1)]; const I = new Uint32Array(A.i.length + G.i.length); I.set(A.i); G.i.forEach((v, i) => { I[A.i.length + i] = v + n; }); A.i = I; A.r = [0, null]; } } }
    { const a = K.day.map(chep), n = T.day[0].length / 3; xoay(a[0], c, s, 3, 0, x, z); xoay(a[1], c, s); a[3] = a[3].map(v => v + n); T.day = T.day.map((b, i) => { const r = new b.constructor(b.length + a[i].length); r.set(b); r.set(a[i], b.length); return r; }); }
    const di = p => [p[0] * c - p[1] * s + x, p[0] * s + p[1] * c + z], kh = p => { const X = p.map(e => e[0]), Z = p.map(e => e[1]); return [min(...X), max(...X), min(...Z), max(...Z)]; };
    for (const l of K.lots) { const p = l.p.map(di), [x0, x1, z0, z1] = kh(p); T.lots.push({ ...l, p, x0, x1, z0, z1 }); } for (const e of K.chan) T.chan.push([...di(e), e[2]]); for (const [p, r] of K.tuong) T.tuong.push([p.map(di), r]);
    for (const e of K.nen) T.nen.push([e[0], e[1], e[2], e[3], typeof e[4] === 'object' ? { ...e[4], o: chep(e[4].o) } : e[4], so, [c, s, x, z]]); for (const e of K.nenp) { const p = e.p.map(r => r.map(di)); T.nenp.push({ ...e, p, b: kh(p[0]), k: so }); }
    for (const e of K.den) T.den.push([...di([e[0], e[2]]).flatMap((v, i) => i ? [v] : [v, e[1]]), ...e.slice(3)]); });
  const M = [[W, H]]; while (M[M.length - 1][0] > 1 || M[M.length - 1][1] > 1) { const [w, h] = M[M.length - 1]; M.push([max(1, w >> 1), max(1, h >> 1)]); } T.chu = { W, H, d, L: M }; return T; };
// bỏ những bản không bao giờ được vẽ: người đi trong ô chỉ tới cách tâm chừng 78 m, vật ở ngoài tầm đó thì không cần bản nét, đồ nhỏ quá xa thì bỏ hẳn. Bớt hẳn dung lượng phải đưa lên card
const BO = 78, xaO = (x, z) => Math.hypot(max(0, Math.abs(x) - BO), max(0, Math.abs(z) - BO));
const bot = T => {
  T.v = T.v.filter(e => { if (e.k !== 0) return true; const r = T.g[e.g[0]].s; let n = 0; const m = e.ms, N = m.length / 16; for (let i = 0; i < N; i++) { const o = i * 16; if (r && xaO(m[o + 12], m[o + 14]) - (Math.hypot(r[0], r[1], r[2]) + r[3]) * Math.hypot(m[o], m[o + 1], m[o + 2]) * 1.8 > e.X) continue; if (n !== i) { m.copyWithin(n * 16, o, o + 16); if (e.cs) e.cs.copyWithin(n * 3, i * 3, i * 3 + 3); } n++; } if (n < N) { e.ms = m.slice(0, n * 16); if (e.cs) e.cs = e.cs.slice(0, n * 3); } return n > 0; });
  for (const L of T.lo) { L.ds = L.ds.filter(p => !(p.l && xaO(p.c[0], p.c[2]) - p.c[3] > p.X)); let thua = 0; for (const p of L.ds) if (p.l) { const e = xaO(p.c[0], p.c[2]) - p.c[3], k = e > p.D ? p.l.length > 2 && e > 22 ? 2 : 1 : 0; for (let i = 0; i < k; i++) if (p.l[i][0] !== p.l[k][0]) { thua += p.l[i][1]; p.l[i] = p.l[k]; } }
    if (!L.ds.length || thua < L.I.length * .06) continue; // xếp lại bộ đệm cho khít
    const I = L.I, nv = L.a[0].length / 3, dich = new Int32Array(nv).fill(-1), J = new Uint32Array(I.length); let t = 0, v = 0; const da = new Map(), doan = (s0, n) => { const c = da.get(s0); if (c !== undefined) return c; const s1 = t; da.set(s0, s1); for (let i = s0; i < s0 + n; i++) { const q = I[i]; let w = dich[q]; if (w < 0) w = dich[q] = v++; J[t++] = w; } return s1; };
    for (const p of L.ds) { if (p.l) p.l = p.l.map(e => [doan(e[0], e[1]), e[1]]); else if (p.h) for (const h of p.h) h[0] = doan(h[0], h[1]); else p.s = doan(p.s, p.n); }
    L.I = J.slice(0, t); L.a = L.a.map((A, k) => { const z = A.length / nv, B = new A.constructor(v * z); for (let i = 0; i < nv; i++) { const w = dich[i]; if (w >= 0) for (let c = 0; c < z; c++) B[w * z + c] = A[i * z + c]; } return B; }); }
  T.lo = T.lo.filter(L => L.ds.length); return T; };
// mọi bộ đệm trong kiện, để chuyển sang khung mà không phải chép
const dem = T => { const s = new Set(), di = (v, k) => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) { s.add(v.buffer); return; } if (k > 7) return; for (const e of Array.isArray(v) ? v : Object.values(v)) if (e && typeof e === 'object') di(e, k + 1); }; for (const n of ['g', 'lo', 'v', 'day', 'chu', 'nen']) di(T[n], 0); return [...s]; };
return { loc, ghep, dem, bot };
})();
