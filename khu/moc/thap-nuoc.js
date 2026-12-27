// Tháp nước Hàng Đậu (bốt Hàng Đậu, 1894). Gốc ở tâm tháp. 18 gian, ba tầng, mỗi tầng 18 cửa (54 cửa).
// Dựng theo ảnh báo chí 2023–2026: hai tầng dưới đá hộc vàng nhạt kẹp trụ đá đẽo, tầng ba trát vữa, dải ô tròn dưới mái, mái nón tôn sẫm.
(window.MOC ||= []).push({
ten: 'Tháp nước Hàng Đậu', the: [-320.6, -675.2], r: 14, bo: (x, z) => Math.hypot(x, z) < 11,
goc: [[-32, 2.6, 22], [0, 9, 0]],
chu({ cell, txt, g2, W }) { cell('mc_tn', 0, 0, 440, 150, (w, h) => { g2.fillStyle = '#efece2'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#7d786c'; g2.lineWidth = 5; g2.strokeRect(6, 6, w - 12, h - 12); const f = 'Georgia,"Times New Roman",serif'; txt('THÁP NƯỚC HÀNG ĐẬU · 1250 m³', w / 2, 34, 27, '#3a372f', 700, w - 36, f); txt('XÂY DỰNG NĂM 1894', w / 2, 62, 19, '#3a372f', 700, w - 36, f); g2.fillStyle = '#7d786c'; g2.fillRect(60, 76, w - 120, 2); txt('CHÂTEAU D’EAU HÀNG ĐẬU · 1250 m³', w / 2, 98, 25, '#3a372f', 700, w - 36, f); txt('CONSTRUIT 1894', w / 2, 126, 19, '#3a372f', 700, w - 36, f); }); },
dung(C, A) {
const { THREE, M4, add, at, bx, cb, cy, pl, lathe, ext, limb, tube, CELL } = C, { sin, cos, PI, max, min, hypot, floor, atan2 } = Math;
let sd = 1894; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, ra = (a, b) => a + rn() * (b - a);
const N = 18, G = 2 * PI / N, R = 9.62, D0 = { id: 12, c: '#99917f', w: .4, p: 0 }, D1 = { id: 12, c: '#8f8776', w: .6, p: 0 }, D2 = { id: 12, c: '#a19986', w: .34, p: 0 }, VUA = { id: 12, c: '#a39783', w: .6, p: 0 }, TOI = { id: 2, c: '#14130f', r: .95, w: 0 }, TRAT = { id: 0, c: '#a39c8c', w: .8 };
// đá hộc xếp tự nhiên trên mặt trụ tròn: ô Voronoi, mỗi viên phồng nhẹ ở giữa. giu(u, v) cho biết chỗ nào có đá
const MAU = ['#aaa28d', '#9c927c', '#b8b09d', '#9a8662', '#8b8475', '#a69570'], LO = MAU.map(() => ({ p: [], n: [], i: [] }));
const da = (u0, u1, v0, v1, s, r, giu) => { const S = [], nu = Math.ceil((u1 - u0) / s), nv = Math.ceil((v1 - v0) / (s * .8)), h = (v1 - v0) / nv, w = (u1 - u0) / nu, P = (i, j) => S[(j + 1) * (nu + 2) + i + 1];
  for (let j = -1; j <= nv; j++) for (let i = -1; i <= nu; i++) S.push([u0 + (i + .5 + (j & 1 ? .25 : -.25) + ra(-.3, .3)) * w, v0 + (j + .5 + ra(-.3, .3)) * h]);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const c = P(i, j); if (!giu(c[0], c[1])) continue; let q = [[c[0] - s, c[1] - s], [c[0] + s, c[1] - s], [c[0] + s, c[1] + s], [c[0] - s, c[1] + s]];
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (a || b) { const e = P(i + a, j + b); if (!e) continue; const nx = e[0] - c[0], ny = e[1] - c[1], l = hypot(nx, ny), d = l / 2 - .013, o = []; for (let k = 0; k < q.length; k++) { const A1 = q[k], B1 = q[(k + 1) % q.length], da1 = ((A1[0] - c[0]) * nx + (A1[1] - c[1]) * ny) / l - d, db = ((B1[0] - c[0]) * nx + (B1[1] - c[1]) * ny) / l - d; if (da1 <= 0) o.push(A1); if (da1 * db < 0) { const t = da1 / (da1 - db); o.push([A1[0] + (B1[0] - A1[0]) * t, A1[1] + (B1[1] - A1[1]) * t]); } } q = o; }
    if (q.length < 3) continue; const L = LO[floor(rn() * MAU.length)], b0 = L.p.length / 3, dy = ra(.02, .055), dat = (u, v, z, nu1, nv1) => { const a = u / R, sa = sin(a), ca = cos(a), rr = r + z, k = 1 / hypot(1, nu1, nv1); L.p.push(sa * rr, v, ca * rr); L.n.push((sa + ca * nu1) * k, nv1 * k, (ca - sa * nu1) * k); };
    dat(c[0], c[1], dy, ra(-.12, .12), ra(-.12, .12)); q.forEach(e => { const x = e[0] - c[0], y = e[1] - c[1], l = hypot(x, y) || 1; dat(min(u1, max(u0, e[0])), min(v1, max(v0, e[1])), dy * .35, x / l * .55, y / l * .55); }); for (let k = 0; k < q.length; k++) L.i.push(b0, b0 + 1 + k, b0 + 1 + (k + 1) % q.length); } };
// vành trụ tròn: đường cắt dọc (bán kính, cao)
const vanh = (p, o, n = 72) => lathe(p, 0, 0, 0, o, n);
vanh([[10.12, 0], [10.12, .95], [9.95, 1.05], [R - .1, 1.05]], { ...D1, c: '#948d7f', w: 1 }); vanh([[R - .16, 1], [R - .16, 7.3], [R - .03, 7.32], [R - .03, 11]], VUA);
vanh([[R, 10.62], [R + .2, 10.66], [R + .22, 10.86], [R + .44, 11], [R + .5, 11.2], [R + .34, 11.3], [R + .1, 11.42]], D1); vanh([[R + .02, 11.38], [R + .02, 19.1]], TRAT);
vanh([[R + .02, 11.4], [R + .14, 11.42], [R + .14, 11.78], [R + .02, 11.84]], D0); vanh([[R + .02, 16.35], [R + .12, 16.4], [R + .12, 16.72], [R + .3, 16.8], [R + .36, 16.98], [R + .16, 17.1], [R + .02, 17.12]], D1);
vanh([[R + .02, 18.32], [R + .14, 18.36], [R + .16, 18.6], [R + .34, 18.74], [R + .5, 18.98], [R + .56, 19.2], [R + .3, 19.22]], D1);
// mái nón thấp lợp tôn sẫm, diềm nhô ra
{ const TN = { id: 5, c: '#4b4a4b', w: .45, r: .7 }, K = 36; vanh([[R + .4, 19.2], [R + .86, 19.18], [R + .88, 19.34]], { id: 2, c: '#35332f', w: .6 }, K); vanh([[R + .88, 19.34], [1.2, 21.55], [.9, 21.9], [0, 22.05]], TN, K); for (let i = 0; i < K; i++) { const a = (i + .5) * 2 * PI / K; limb([sin(a) * (R + .86), 19.38, cos(a) * (R + .86)], [sin(a) * 1.2, 21.58, cos(a) * 1.2], .035, .03, { id: 2, c: '#3b3a3b', w: .5 }, 4); } limb([0, 22, 0], [0, 23.7, 0], .03, .012, { id: 2, c: '#6d6f70' }, 5); }
// vành đá đẽo quanh vòm
const vien = (hw, y, r0, r1, d, n, z, o, a0 = 0) => { for (let i = 0; i < n; i++) { const t0 = a0 + (PI - 2 * a0) * i / n + .008, t1 = a0 + (PI - 2 * a0) * (i + 1) / n - .008, k = i === (n - 1) / 2 ? .07 : 0; const s = C.poly([[cos(t0) * r0, y + sin(t0) * r0], [cos(t0) * (r1 + k), y + sin(t0) * (r1 + k)], [cos(t1) * (r1 + k), y + sin(t1) * (r1 + k)], [cos(t1) * r0, y + sin(t1) * r0]]); ext(s, d + k, M4().makeTranslation(0, 0, z), i % 2 ? o : { ...o, c: '#918a79' }); } };
const cuaDa = (y0, h, w, z, o, mo) => { // ô cửa nhỏ đầu tròn, viền đá so le
  const s = new THREE.Shape(); C.archPath(s, w / 2, y0 + h - w / 2, y0); ext(s, .02, M4().makeTranslation(0, 0, z), mo); const n = Math.max(3, Math.round((h - w / 2) / .42)), hh = (h - w / 2) / n; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const l = i % 2 ? .17 : .3; cb(q * (w / 2 + l / 2), y0 + i * hh + .008, z + .07, l, hh - .016, .16, o, .015); } vien(0, y0 + h - w / 2, w / 2, w / 2 + .3, .17, 5, z - .01, o); cb(0, y0 - .18, z + .11, w + .62, .17, .28, o, .02); };
const HW = 1.24, SP = 5.72, DR = 1.5, CV = SP + .8 - DR, A0 = Math.asin((SP - CV) / DR), CUA = 14; // gian có cửa ra vào: suy từ ảnh khai mạc 14/11/2026 (đứng ở cửa, phố Hàng Đậu nằm bên phải tháp) là mặt tây, phía phố Hàng Cót
for (let i = 0; i < N; i++) at(0, 0, 0, i * G, () => { const vao = i === CUA;
  // trụ đá ở mép trái gian
  at(0, 0, 0, -G / 2, () => { cb(0, 0, R + .28, 1.16, 1.15, .72, { ...D1, c: '#898270', w: .9 }, .04); for (let k = 0; k < 8; k++) cb(0, 1.15 + k * .485, R + .16, .94, .475, .52, k % 2 ? D0 : D2, .012); for (const [y, h, w, d] of [[5.03, .1, 1.06, .62], [5.13, .22, .98, .56], [5.35, .12, 1.12, .7], [5.47, .13, 1.28, .82], [5.6, .14, 1.42, .92]]) cb(0, y, R + .16, w, h, d, D0, .02);
    for (let k = -1; k <= 1; k++) cb(k * .26, 5.17, R + .45, .13, .13, .06, D2, .02); // nền đá trên đầu trụ, giữa hai vòm
    { const s = C.poly([[-.12, SP], [.12, SP], [.5, SP + .95], [.52, 7.32], [-.52, 7.32], [-.5, SP + .95]]); ext(s, .22, M4().makeTranslation(0, 0, R - .06), D0); }
    for (let k = 0; k < 7; k++) cb(0, 7.32 + k * .47, R + .02, .74, .46, .22, k % 2 ? D2 : D0, .012); cb(0, 11.84, R + .03, .56, 4.5, .16, TRAT, .02); cb(0, 17.12, R + .03, .3, 1.22, .14, TRAT, .02); });
  // vòm cuốn tầng một
  at(0, 0, 0, 0, () => vien(HW, CV, DR, DR + .55, .5, 11, R - .12, D0, A0)); cb(0, 5.02, R - .06, 2.5, .24, .2, D0, .03); cb(0, 7.12, R + .02, 2.5, .2, .2, D0, .02);
  { const s = C.poly([[-1.75, 7.3], [-1.75, 6.5], ...Array.from({ length: 9 }, (_, k) => { const t = PI - A0 - (PI - 2 * A0) * k / 8; return [cos(t) * (DR + .4), CV + sin(t) * (DR + .4)]; }), [1.75, 6.5], [1.75, 7.3]]); ext(s, .12, M4().makeTranslation(0, 0, R - .1), D0); }
  if (vao) { // cửa ra vào: khung đá cuốn, cổng sắt đen, biển đá
    const s = new THREE.Shape(); C.archPath(s, .82, 3.35, .1); ext(s, .02, M4().makeTranslation(0, 0, R - .1), TOI); for (const q of [-1, 1]) for (let k = 0; k < 7; k++) cb(q * (.82 + (k % 2 ? .19 : .26)), .1 + k * .47, R + .04, k % 2 ? .38 : .52, .46, .34, k % 2 ? D0 : D2, .015); vien(0, 3.35, .82, 1.32, .3, 9, R - .1, D0); const SAT = { id: 2, c: '#23262a', r: .45, w: .3 }; for (let k = -7; k <= 7; k++) { const x = k * .108, h = k ? 3.25 + Math.sqrt(max(0, .64 - x * x)) * .97 : 4.1; bx(x, .16, R - .02, .02, h - .16, .02, SAT); } for (const y of [.2, 1.15, 2.2, 3.3]) bx(0, y, R - .02, 1.62, .045, .035, SAT); add(new THREE.TorusGeometry(.42, .015, 4, 18, PI), C.TR(0, 3.35, R - .02), SAT); bx(0, .16, R - .01, 1.6, .95, .02, SAT);
    cb(0, 5.42, R + .0, 1.3, .52, .1, D2, .02); pl(0, 5.68, R + .065, 1.18, .42, { id: 10, uv: CELL.mc_tn, w: .25, p: .25, r: .5 }); cb(0, .0, R + .3, 2.1, .12, 1.1, D1, .03);
  } else cuaDa(1.62, 2.95, .62, R - .1, D0, { id: 12, c: '#a0967f', w: .5, p: 0 });
  // tầng hai: cửa nhỏ để hở; tầng ba: cửa trên nền vữa
  cuaDa(8.35, 1.32, .42, R + .0, D0, TOI); cuaDa(13.1, 1.75, .46, R + .06, { ...TRAT, c: '#a7a193' }, TOI);
  // dải ô chữ nhật có hình tròn nổi dưới mái
  for (const q of [-1, 1]) at(0, 0, 0, q * G * .235, () => { for (const [y, h] of [[17.3, .07], [18.12, .07]]) bx(0, y, R + .06, 1.26, h, .09, D0); for (const e of [-1, 1]) bx(e * .6, 17.3, R + .06, .07, .89, .09, D0); cy(0, 17.74, R + .08, .25, .25, .07, { ...D0, rx: PI / 2 }, 18); });
});
// xếp đá cho từng gian (tính trong hệ chung)
for (let i = 0; i < N; i++) { const c = i * G * R, a = c - 1.36, b = c + 1.36, vao = i === CUA; da(a, b, 1.05, 6.55, .3, R - .16, (u, v) => { const x = Math.abs(u - c); if (vao) return !(x < 1.05 && v < 4.45) && !(x < .6 && v > 5.4); return !(x < .5 && v > 1.45 && v < 4.8) && !(v > 5.05 && v < 5.22); }); da(a, b, 7.34, 10.66, .3, R - .03, (u, v) => !(Math.abs(u - c) < .34 && v > 8.2 && v < 9.75)); }
LO.forEach((L, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3)); g.setIndex(L.i); add(g, M4(), { id: 12, c: MAU[k], w: .42, p: 0 }); });
// cọc gang và dây xích quanh vỉa hè tháp, đúng như hiện nay
{ const GA = { id: 2, c: '#23282a', r: .5, w: .3 }, K = 30, RC = 13.1, L = []; for (let i = 0; i < K; i++) { const a = i * 2 * PI / K; if (a < 1.22 || a > 5.68 || Math.abs(a - CUA * G) < .2) { L.push(null); continue; } // phía nam sát lòng đường Hàng Đậu, trước cửa để trống
 const x = sin(a) * RC, z = cos(a) * RC; L.push([x, z]); lathe([[.15, 0], [.15, .09], [.1, .13], [.085, .55], [.12, .6], [.075, .66], [.1, .74], [.06, .84], [0, .87]], x, .14, z, GA, 8); A.chan(x, z, .14); } L.forEach((p, i) => { const q = L[(i + 1) % K]; if (!p || !q) return; tube([[p[0], .76, p[1]], [(p[0] + q[0]) / 2, .5, (p[1] + q[1]) / 2], [q[0], .76, q[1]]], .018, GA, 6, 4); }); }
// đèn chiếu gắn trên đầu trụ
for (let i = 0; i < N; i += 2) at(0, 0, 0, (i + .5) * G, () => { bx(0, 5.74, R + .52, .2, .16, .24, { id: 2, c: '#2a2c2e', r: .4 }); pl(0, 5.905, R + .52, .16, .18, { rx: -PI / 2, id: 14, c: '#ffd9a0', p: .9, k: .02 }); });
A.tuong(Array.from({ length: N }, (_, i) => [sin(i * G) * 10.15, cos(i * G) * 10.15]));
},
den: [[-11.5, 3, 8.4, 15, '#ffc88c', 16], [12.5, 3, 7.5, 15, '#ffc88c', 14], [-11, 3, -9, 15, '#ffc88c', 14], [11, 3, -9, 15, '#ffc88c', 14]],
});
