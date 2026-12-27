window.NGHE ||= { pho: {}, quan: [] };
// Phố ven hồ và các phố, ngõ còn lại: Nhà Thờ, Lê Thái Tổ, Nhà Chung, Ấu Triệu, Báo Khánh, Thọ Xương, Hàng Thùng, Hoè Nhai, Hồng Hà...
// Loại hàng lấy theo điểm bán trong OpenStreetMap (bản 26/12/2026) và báo 2026; tên biển đều là tên chung.
NGHE.quan.push(T => {
const { THREE, TR, bx, cy, sp, pl, limb, lathe, add, at, prop, R, rnd, pick, lq, chan, rau, cay, UP, hop, ong, dia, m, NH, TOP, BG, GO, INOX, gia, goiHang, tuKinh, banNuoc, gap, RX } = T, { sin, cos, max, min, floor, abs, PI } = Math;
const S = (c, r = .45, w = .1) => ({ id: 2, c, r, w }), G = (c, w = .25) => ({ id: 15, c, w }), D = (c, p = 1, k = .85) => ({ id: 14, c, p, k }), TUONG = (c, k) => ({ id: 0, c, w: .12, k }), DEN = S('#1d1f21', .45), VANG = S('#c9a24a', .25, .05);
const O = (x, y, z, w, h, o, ry = 0, rx = 0) => add(UP, TR(x, y, z, { ry, rx }, w, h, 1), o), tam = (x, y, z, w, d, o) => O(x, y, z, w, d, o, 0, -RX);
// vỏ phòng riêng: ba mặt tường và sàn phủ lên vỏ chung
const vo = (w, h, o, san) => { bx(0, 0, -3.12, w - .1, h - .06, .03, o); for (const s of [-1, 1]) O(s * (w / 2 - .055), h / 2, -1.6, 3, h - .1, o, -s * RX); if (san) tam(0, .014, -1.55, w - .12, 3.1, san); };
const ban = (x, z, w, h, d, o = GO) => { bx(x, h - .035, z, w, .035, d, o); for (const a of [-1, 1]) for (const b of lq() ? [1] : [-1, 1]) bx(x + a * (w / 2 - .04), 0, z + b * (d / 2 - .04), .04, h - .035, .04, o); };
const denTha = (x, z, h, y, c = '#1f2224') => { limb([x, h, z], [x, y + .1, z], .005, .005, DEN, 3); cy(x, y, z, .15, .04, .13, S(c, .4), 10); sp(x, y, z, .045, .045, .045, D('#ffd9a0'), 6); };
const tron = (x, z, go = '#6a4326') => { cy(x, 0, z, .17, .17, .02, DEN, 10); cy(x, .02, z, .022, .022, .69, DEN, 6); cy(x, .71, z, .29, .29, .03, G(go), lq() ? 7 : 18); };
const ghe = (x, z, ry, go = '#8a5c34') => at(x, 0, z, ry, () => { bx(0, .43, 0, .38, .03, .37, G(go)); if (lq()) { bx(0, .43, -.18, .36, .4, .025, G(go)); return; } for (const a of [-1, 1]) { limb([a * .17, 0, .16], [a * .15, .43, .14], .013, .013, DEN, 4); limb([a * .17, 0, -.17], [a * .16, .84, -.19], .013, .013, DEN, 4); } bx(0, .64, -.185, .34, .2, .02, G(go)); });
const tach = (x, y, z) => { if (lq()) return; cy(x, y, z, .055, .062, .01, S('#f2efe8', .15), 9); cy(x, y + .01, z, .026, .037, .052, S('#f2efe8', .15), 9); cy(x, y + .055, z, .033, .033, .003, S('#8a5a30', .4), 8); };
// khung cửa kính sơn đen, chừa trống phần kính và lối vào
const khungKinh = (w, h, o, cua, y1 = 2.25, tranh = 9) => { const y = min(y1, h - .35); bx(0, y, -.06, w - .1, .06, .06, o); bx(0, h - .13, -.06, w - .1, .07, .06, o); const n = max(3, floor(w / .8)); for (let i = 0; i <= n; i++) { const x = -w / 2 + .07 + i * (w - .14) / n, co = abs(x - cua) > .5 && abs(x - tranh) > .8; bx(x, co ? 0 : y, -.06, .045, co ? h - .08 : h - .08 - y, .055, o); } };
// tượng áo choàng nhỏ: thân, đầu, khăn trùm, hai tay chắp
const tuong = (x, y, z, h, o, c2, nho) => { const it = lq() || nho, n = lq() ? 4 : nho ? 6 : 9; lathe((it ? [[.2, 0], [.14, .3], [.13, .72], [.04, .84]] : [[.2, 0], [.2, .04], [.15, .06], [.15, .3], [.12, .6], [.13, .72], [.09, .8], [.04, .84]]).map(q => [q[0] * h, q[1] * h]), x, y, z, o, n); sp(x, y + .9 * h, z, .07 * h, .085 * h, .07 * h, c2 ? { ...o, c: '#e8c6a8' } : o, it ? 5 : 8); if (it) { if (c2) for (const s of [-1, 1]) O(x + s * .08 * h, y + .36 * h, z + .15 * h, .05 * h, .55 * h, { ...o, c: c2 }); return; } if (c2) { sp(x, y + .905 * h, z - .022 * h, .082 * h, .1 * h, .075 * h, { ...o, c: c2 }, 8); for (const s of [-1, 1]) bx(x + s * .08 * h, y + .1 * h, z + .11 * h, .05 * h, .55 * h, .03 * h, { ...o, c: c2 }); } for (const s of [-1, 1]) limb([x + s * .115 * h, y + .7 * h, z], [x, y + .62 * h, z + .135 * h], .034 * h, .024 * h, c2 ? { ...o, c: c2 } : o, 5); };
const thanh = (x, y, z, h, o) => { bx(x, y, z, h * .1, h, h * .06, o); bx(x, y + h * .62, z, h * .56, h * .1, h * .06, o); };
const phang = L => { const q = new THREE.Shape(); L.forEach((a, i) => q[i ? 'lineTo' : 'moveTo'](a[0], a[1])); q.closePath(); return new THREE.ShapeGeometry(q); }, AOH = phang([[-.09, 0], [0, -.05], [.09, 0], [.23, -.08], [.31, -.44], [.22, -.47], [.18, -.2], [.18, -.62], [-.18, -.62], [-.18, -.2], [-.22, -.47], [-.31, -.44], [-.23, -.08]]), VAYH = phang([[-.08, 0], [0, -.1], [.08, 0], [.17, -.05], [.15, -.42], [.29, -1.12], [-.29, -1.12], [-.15, -.42], [-.17, -.05]]), QUANH = phang([[-.15, 0], [.15, 0], [.19, -.82], [.05, -.82], [0, -.22], [-.05, -.82], [-.19, -.82]]);
const oc = (x, y, z, k, c) => { cy(x, y, z, .012 * k, .05 * k, .15 * k, S('#d8984a', .8, .3), lq() ? 6 : 12); if (lq()) { sp(x, y + .19 * k, z, .055 * k, .07 * k, .055 * k, S(c, .5), 5); return; } for (const [r, a, d] of [[.062, .17, .0], [.05, .215, .008], [.035, .255, -.005], [.016, .285, .004]]) sp(x + d * k, y + a * k, z, r * k, .032 * k, r * k, S(c, .5), 12); };
const Q = {
/* Nhà Thờ, Lê Thái Tổ: cà phê khung kính, quầy pha máy, tủ bánh, bàn tròn */
vh_cafekinh(w, h) {
  const K = pick([['#46604f', '#b98a56'], ['#efe9dc', '#9a6a3e'], ['#b0806a', '#c79a63'], ['#5b6166', '#a87444']]), s = rnd() < .5 ? -1 : 1, W = min(2.3, w * .58), x = s * (w / 2 - W / 2 - .12), z = -1.95; vo(w, h, TUONG(K[0], .3), S('#b8b1a4', .35, .25));
  hop(x, 0, z, W, .98, .55, G(K[1], .15)); for (let i = 0, n = lq() ? 0 : floor(W / .14); i < n; i++) bx(x - W / 2 + (i + .5) * W / n, .06, z + .28, .05, .88, .02, G('#6a4022')); bx(x, .98, z, W + .08, .045, .64, S('#ece8de', .12)); bx(x, .04, z + .3, W - .1, .02, .02, D('#ffcf8a', 1, .3));
  // tủ bánh ngọt
  const X = x - s * W * .22, wt = W * .44; tuKinh(X, 1.03, z, wt, .42, .44, () => { for (const y of [1.035, 1.24]) { bx(X, y, z, wt - .03, .01, .4, INOX); for (let i = 0, n = lq() ? 3 : floor(wt / .115); i < n; i++) { const a = X - wt / 2 + (i + .5) * wt / n, k = (i + (y > 1.1 ? 2 : 0)) % 4; if (k === 0) sp(a, y + .035, z + .1, .05, .035, .035, S('#c98a3c', .5, .3), 7); else cy(a, y + .01, z + .09, .043, .043, .06, S(['#f3e6d0', '#5a2c1a', '#d8506a'][k - 1], .5), 9); } } bx(X, 1.43, z + .2, wt - .04, .012, .015, D('#fff0cc')); });
  // máy pha cà phê, cối xay, cốc úp, lọ hạt
  const M = x + s * W * .24; bx(M, 1.03, z, .62, .09, .4, DEN); bx(M, 1.12, z - .06, .56, .26, .26, S('#d6d9da', .15)); bx(M, 1.33, z + .02, .64, .1, .42, S('#c8322a', .25)); for (const a of [-.15, .15]) { cy(M + a, 1.25, z + .13, .035, .035, .06, INOX, 8); if (!lq()) { limb([M + a, 1.27, z + .15], [M + a, 1.25, z + .3], .012, .014, DEN, 5); tach(M + a, 1.12, z + .14); } } if (!lq()) for (let i = 0; i < 8; i++) cy(M - .24 + (i % 4) * .15, 1.43, z - .06 + floor(i / 4) * .13, .036, .027, .055, S('#f2efe8', .15), 8); cy(M + s * .42, 1.03, z, .07, .07, .22, DEN, 8); cy(M + s * .42, 1.25, z, .05, .085, .17, S('#5a3420', .15), 8);
  // bảng thực đơn sáng, kệ sau quầy
  for (let i = 0; i < 3; i++) { const a = x + (i - 1) * W * .33; bx(a, h - 1.02, -3.02, W * .31, .52, .04, DEN); if (i === 1) O(a, h - .76, -2.996, W * .28, .46, BG(256, 0, 256, 256)); else { O(a, h - .76, -2.996, W * .28, .46, D('#f5ead2', .7, .75)); if (!lq()) for (let j = 0; j < 7; j++) O(a - W * .02, h - .59 - j * .056, -2.99, W * (.2 - (j % 3) * .03), .018, S(j ? '#4a3626' : '#a8322a', .8)); } }
  gia(x, -2.95, 0, W, 1.75, 4, .26, (a, b, y, t, i) => { if (lq()) { O((a + b) / 2, y + .1, .06, b - a, .2, S('#7a5236')); return; } if (i % 2) goiHang([10, 10, 8], .22)(a, b, y, t, i, .26); else for (let u = a + .1; u < b - .05; u += .17) ong(u, y, .02, .05, .17, TOP(6, { uv: [.52, .5, .98, .26], r: .15 })); }, G('#6a4022'));
  // bàn tròn, ghế gỗ
  const E = -s * (w / 2 - .72); for (const [a, b] of [[E, -.85], [E, -2.2]]) { tron(a, b); ghe(a - .02, b - .52, 0); ghe(a + .02, b + .5, PI); tach(a - .1, .74, b - .08); tach(a + .1, .74, b + .08); }
  if (w > 3.4) for (let i = 0; i < 3; i++) { const a = x + (i - 1) * .55; cy(a, 0, z + .75, .14, .02, .03, DEN, 8); cy(a, .02, z + .75, .018, .018, .66, DEN, 5); cy(a, .68, z + .75, .16, .16, .05, G('#8a5c34'), 9); }
  for (let i = 0; i < 3; i++) denTha(x + (i - 1) * W * .32, z + .1, h, h - .78, '#c9a24a'); denTha(E, -.85, h, h - .85); denTha(E, -2.2, h, h - .85);
  khungKinh(w, h, DEN, -s * w * .06); for (const q of [-1, 1]) { bx(q * (w / 2 - .34), 0, .2, .56, .36, .24, S('#34373a', .6, .3)); for (let i = 0; i < 3; i++) cay(q * (w / 2 - .34) + (i - 1) * .17, .2, .2, .75); chan(q * (w / 2 - .34), .2, .3); } },
/* Nhà Thờ, Nhà Chung, Lê Thái Tổ: thời trang thiết kế: sào treo thưa, bàn đồ gấp, giá áo mẫu không đầu, gương */
vh_thoitrang(w, h) {
  const V = floor(rnd() * 3), C = [['#e9e2d2', '#c9a37a', '#7a8a6a', '#b8604a', '#f3efe6', '#5a6f86'], ['#1f2226', '#8a8f96', '#e8e4da', '#6a4a3a', '#33465f', '#b9b0a0'], ['#d8a0a0', '#f0e2d4', '#8a3a4a', '#c9b48a', '#5a6a5a', '#f6f2ea']][V], SAO = V === 1 ? S('#3a3c3e', .4) : S('#b08a4a', .3), MAUV = (c, r = .9) => ({ id: 2, c, r, w: .08 }); vo(w, h, TUONG(['#efe8da', '#c9c5bc', '#eadcd2'][V], .3), V === 1 ? S('#a9a59c', .35) : G('#b58a5c', .15));
  const treoSao = (x, z, ry, L, y, H) => at(x, 0, z, ry, () => { limb([-L / 2, y, 0], [L / 2, y, 0], .013, .013, SAO, 5); for (const a of [-1, 1]) limb([a * L / 2, y, 0], [a * L / 2, h, 0], .008, .008, SAO, 4); const n = floor(L / (lq() ? .24 : .1)); for (let i = 0; i < n; i++) { const X = -L / 2 + (i + .5) * L / n, l = H * (.78 + .22 * ((i * 7 % 5) / 4)), c = C[floor(i / 3) % C.length]; bx(X, y - .07 - l, 0, lq() ? .14 : .035, l, lq() ? .4 : .3, MAUV(c)); if (!lq()) { bx(X, y - .07, 0, .03, .03, .2, MAUV(c)); limb([X, y - .04, 0], [X, y + .015, 0], .004, .004, DEN, 3); } } if (!lq()) for (const a of [-1, 1]) add(H > 1 ? VAYH : AOH, TR(a * (L / 2 + .005), y - .05, 0, { ry: a * RX }, .92, H > 1 ? H * .9 : H * 1.35, 1), MAUV(C[a > 0 ? 2 : 0])); });
  for (const q of [-1, 1]) { treoSao(q * (w / 2 - .36), -1.75, q * RX, 2, 1.78, q > 0 ? 1.15 : .85); bx(q * (w / 2 - .3), .08, -1.75, .42, .2, 1.9, G('#8a6238', .15)); for (let i = 0; i < (lq() ? 0 : 5); i++) for (const e of [-.05, .05]) bx(q * (w / 2 - .3), .28, -2.5 + i * .38 + e, .24, .07, .075, S(C[(i * 2 + 1) % C.length], .5)); }
  // tường trong: áo váy treo mặt trước, gương đứng, đèn rọi
  const n = max(2, floor((w - 1.7) / .62)); for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * .62, c = MAUV(C[(i * 2 + V) % C.length]); limb([x, 2.24, -3.03], [x, 2.36, -3.05], .006, .006, DEN, 4); add(i % 2 ? VAYH : AOH, TR(x, 2.24, -3.04), c); if (i % 2 === 0) add(QUANH, TR(x, 1.5, -3.05), MAUV(C[(i * 2 + V + 3) % C.length])); }
  const s = rnd() < .5 ? -1 : 1; bx(-s * w * .3, .1, -2.95, .56, 1.75, .04, SAO); O(-s * w * .3, .97, -2.925, .5, 1.68, { id: 6, c: '#9aa6aa', p: 0, r: .04 });
  // bàn đồ gấp, túi, nến thơm
  const B = min(1.35, w - 1.9); ban(0, -1.35, B, .72, .62, G('#a87a4a', .15)); for (let i = 0, k = floor(B / .3); i < k; i++) for (let j = 0; j < (lq() ? 1 : 4); j++) gap((i + .5 - k / 2) * .3, .72 + j * .042, -1.42, .25, lq() ? .16 : .041, .32, MAUV(C[(i + (j > 1 ? 1 : 0)) % C.length]), 0); if (!lq()) for (let i = 0; i < 3; i++) cy(-.15 + i * .15, .72, -1.12, .03, .03, .07, S(['#d8b890', '#2a2c2e', '#e8e4da'][i], .3), 8);
  // giá áo mẫu: chỉ có thân, cổ gỗ, chân gỗ, không đầu không tay
  const mau = (x, z, i, ry) => at(x, 0, z, ry, () => { const nn = lq() ? 6 : 12, e = (L, o) => add(new THREE.LatheGeometry(L.map(q => new THREE.Vector2(...q)), nn), TR(0, 0, 0, {}, 1, 1, .66), o); cy(0, 0, 0, .17, .17, .02, G('#5a3a20'), 10); cy(0, .02, 0, .018, .018, .95, G('#5a3a20'), 6); e([[.158, .92], [.125, 1.06], [.15, 1.24], [.172, 1.36], [.12, 1.45], [.055, 1.5]], MAUV(C[i % C.length])); if (i % 2) e([[.36, .42], [.26, .74], [.13, 1.04]], MAUV(C[i % C.length])); else e([[.2, .52], [.185, .8], [.13, 1.02]], MAUV(C[(i + 3) % C.length])); cy(0, 1.5, 0, .05, .04, .05, G('#5a3a20'), 9); });
  mau(s * (w / 2 - .75), -.38, V + 1, -s * .25); mau(s * (w / 2 - 1.35), -.55, V + 2, 0); if (w > 3.7) mau(-s * (w / 2 - .75), -.4, V + 3, s * .3);
  for (let i = 0, k = max(3, floor(w / 1.1)); i < k; i++) { const x = (i + .5 - k / 2) * w / k; cy(x, h - .28, -1, .05, .04, .13, DEN, 8); cy(x, h - .285, -1, .038, .038, .006, D('#fff0d4'), 8); } bx(0, h - .1, -.2, w - .2, .03, .05, SAO); },
/* Lê Thái Tổ: quầy kem: tủ kem nhiều màu, máy kem tươi, ốc quế to trước cửa */
vh_kem(w, h) {
  const K = pick([['#f6dfe2', '#e0567a'], ['#e2f0ee', '#2a8f96'], ['#fbf1d6', '#d8432f']]), C = ['#f4e6c4', '#f2a6b8', '#7a4a2c', '#bfe0b0', '#fff8ee', '#f0b43c', '#b99ad0', '#e2566a'], s = rnd() < .5 ? -1 : 1, W = min(2.3, w - 1.25), x = s * (w / 2 - W / 2 - .12), z = -.42; vo(w, h, TUONG(K[0], .22), S('#e9e6de', .25)); for (let i = 0, n = floor(w / .4); i < n; i++) if (i % 2) bx(-w / 2 + (i + .5) * w / n, 0, -3.095, w / n, h - .1, .012, TUONG(K[1], .14));
  hop(x, 0, z, W, .82, .72, S('#f7f5ef', .25)); bx(x, .3, z + .365, W, .2, .01, S(K[1], .4)); bx(x, .82, z, W + .04, .04, .76, INOX); const n = floor(W / .27); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = x + (i + .5 - n / 2) * W / n, b = z - .15 + j * .3, c = C[(i * 3 + j * 2) % 8]; bx(a, .84, b, W / n - .03, .035, .26, S(c, .55)); if (lq()) continue; for (let k = 0; k < 3; k++) sp(a + (k - 1) * .06, .875, b + (k % 2 - .5) * .09, .06, .035, .075, S(c, .55), 7); if (!j) limb([a, .9, b], [a + .05, 1.06, b - .12], .006, .01, INOX, 4); }
  for (const a of [-1, 1]) bx(x + a * W / 2, .86, z, .02, .36, .7, INOX); bx(x, 1.2, z - .02, W + .02, .015, .5, INOX); bx(x, 1.17, z + .1, W - .05, .015, .02, D('#fff4dc')); if (!lq()) for (let i = 0; i < 5; i++) oc(x - W * .3 + i * .1, 1.215, z, .85, C[(i * 3) % 8]);
  // máy kem tươi, chồng vỏ ốc quế, tủ kem que
  for (const q of [0, 1]) { const a = x - .4 + q * .62; bx(a, .8, -2.6, .5, .85, .6, S('#dfe2e2', .2)); bx(a, 0, -2.6, .5, .8, .6, S('#c9cdce', .25)); bx(a, 1.42, -2.29, .42, .17, .01, D(K[1], .6, .5)); for (const e of [-.13, 0, .13]) { cy(a + e, 1.17, -2.24, .022, .03, .1, DEN, 7); limb([a + e, 1.27, -2.24], [a + e, 1.36, -2.18], .009, .012, DEN, 4); } bx(a, .92, -2.22, .42, .02, .16, INOX); }
  const E = -s * (w / 2 - .5); bx(E, 0, -1.85, .72, .82, 1.1, S('#f2f4f4', .25)); O(E, .45, -1.29, .6, .5, NH(11)); tam(E, .825, -1.85, .64, 1, { id: 6, c: '#a9c4cc', p: .3, r: .08 }); if (!lq()) for (let i = 0; i < 4; i++) cy(E - .2 + i * .13, .83, -1.5, .045, .045, .26 + (i % 2) * .08, S('#d8984a', .8, .3), 8);
  for (let i = 0; i < 3; i++) { const a = (i - 1) * w * .29; bx(a, h - .98, -3.05, w * .26, .56, .03, S(K[1], .4)); O(a, h - .7, -3.03, w * .24, .5, D('#fff6e2', .7, .8)); for (let k = 0; k < 4; k++) { const q = a - w * .085 + k * w * .056; O(q, h - .8, -3.022, .045, .13, S('#d8984a', .8)); add(new THREE.CircleGeometry(.05, 9), TR(q, h - .68, -3.02), S(C[(k + i * 3) % 8], .6)); O(q, h - .9, -3.022, .06, .02, S(K[1], .6)); } }
  // ốc quế quảng cáo cao ngang ngực
  const X = -s * (w / 2 - .3); cy(X, 0, .28, .17, .15, .05, S('#e8e4da', .4), 12); oc(X, .05, .28, 4.1, pick(['#fff3dc', '#f2a6b8'])); chan(X, .28, .24); for (let i = 0; i < 4; i++) denTha(-w / 2 + (i + .5) * w / 4, -.5, h, h - .62, K[1]); bx(0, h - .1, .0, w - .1, .03, .03, D('#ffe9c4')); },
/* Lê Thái Tổ, Nguyễn Trường Tộ: chi nhánh ngân hàng, hai máy rút tiền quay ra phố */
vh_nganhang(w, h) {
  const c = pick(['#0f4c8a', '#0f6a4a', '#a8161c']), s = rnd() < .5 ? -1 : 1, C2 = S(c, .3), DA = S('#d9d6ce', .15); vo(w, h, TUONG('#eef0f0', .3), S('#cfccc4', .15)); bx(0, h - .62, -3.08, w - .2, .5, .03, C2); for (let i = 0; i < 3; i++) O((i - 1) * w * .28, h - .02, -1.7, .5, 1.2, D('#f6faff', .9, .7), 0, RX);
  // buồng máy rút tiền
  const X = s * (w / 2 - .85); bx(X, 0, -.5, 1.56, h - .3, .1, C2); for (const q of [-1, 1]) { const x = X + q * .38; bx(x, 0, -.32, .6, 1.42, .36, S('#e4e6e7', .3)); bx(x, 1.42, -.36, .6, .3, .28, S(c, .3)); O(x, 1.57, -.215, .5, .19, D('#eaf6ff', 1, .8)); for (const [a, b, l, r] of [[-.17, 0, .135, .28], [-.11, 0, .135, -.28], [-.14, -.02, .05, RX], [0, 0, .13, 0], [0, .058, .1, RX], [.1, 0, .13, 0], [.19, 0, .13, 0], [.122, .025, .085, -.5], [.168, .025, .085, .5]]) add(UP, TR(x + a, 1.57 + b, -.211, { rz: -r }, .018, l, 1), C2); bx(x, .95, -.135, .5, .4, .02, DEN); O(x - .04, 1.16, -.12, .3, .22, D('#4aa8e8', .9, .8)); bx(x, .87, -.09, .46, .03, .13, S('#9aa0a4', .3)); if (!lq()) { for (let i = 0; i < 12; i++) bx(x - .07 + (i % 3) * .05, .9, -.125 + floor(i / 3) * .027, .036, .012, .018, S('#f0f2f2', .3)); bx(x + .19, 1.12, -.12, .08, .02, .02, D('#5af08a', .8, .6)); bx(x, .72, -.135, .28, .035, .02, DEN); } bx(X, 0, -.2, .02, 1.75, .4, DA); }
  // quầy giao dịch, vách kính thấp, ghế chờ, bảng số
  const x = -s * w * .06; hop(x, 0, -2.35, w - .7, .95, .5, DA); bx(x, .3, -2.09, w - .72, .3, .012, C2); bx(x, .95, -2.35, w - .64, .04, .56, G('#8a6238')); for (let i = 0, n = max(2, floor(w / 1.1)); i < n; i++) { const a = x + (i + .5 - n / 2) * (w - .8) / n; bx(a - .3, .99, -2.2, .025, .5, .4, INOX); bx(a, 1.02, -2.4, .36, .24, .02, DEN); bx(a, 1.75, -2.2, .3, .13, .03, DEN); O(a, 1.815, -2.18, .2, .08, D('#ff4a2a', 1, .9)); }
  const E = -s * (w / 2 - .55); for (let i = 0; i < 3; i++) { const z = -.75 - i * .42; bx(E, .4, z, .42, .05, .38, S('#5a6066', .4)); bx(E - s * .2, .45, z, .04, .4, .38, S('#5a6066', .4)); } bx(E, .2, -1.17, .06, .2, 1.2, INOX); cay(E, 0, -1.95, 1.3);
  khungKinh(w, h, S('#aeb4b8', .25), -s * w * .2, 2.4, X); for (const q of [-1, 1]) { const a = -s * w * .2 + q * .47; limb([a, .85, .0], [a, 1.35, .0], .016, .016, INOX, 5); } bx(-s * w * .2, .0, .32, 1.1, .015, .55, S(c, 1)); },
/* Ấu Triệu: nem chua nướng: bếp than, xiên nem hồng, lá chuối, củ đậu, xoài xanh, bàn thấp */
vh_nemnuong(w, h) {
  const s = rnd() < .5 ? -1 : 1, x = s * (w / 2 - .82), HONG = ['#e88a92', '#df7480', '#f0a2a4', '#d8606c'], nem = (X, Y, Z, l, i, xoay = 0) => at(X, Y, Z, xoay, () => { for (let k = 0; k < (lq() ? 1 : 2); k++) cy(lq() ? 0 : (k - .5) * l * .5, 0, 0, .019, .019, l * (lq() ? .95 : .46), { ...S(HONG[(i + k) % 4], .35, .15), rz: RX }, 6); if (!lq()) limb([-l * .75, .012, 0], [l * .5, .012, 0], .004, .003, S('#d8b070', .8), 3); });
  // bếp than hoa dài
  ban(x, .16, 1.42, .5, .46, S('#4b4843', .8, .8)); hop(x, .5, .16, 1.34, .15, .36, S('#3a3835', .8, .9)); tam(x, .655, .16, 1.26, .3, D('#e04a16', .55, .55)); if (!lq()) for (let i = 0; i < 26; i++) sp(x - .6 + (i % 13) * .1, .655, .09 + floor(i / 13) * .13 + R(-.02, .02), .04, .02, .035, i % 3 ? S('#2a2624', .9, .5) : D('#ff7a2a', .7, .7), 4); for (let i = 0; i < (lq() ? 3 : 12); i++) bx(x - .62 + i * (lq() ? .6 : .113), .7, .16, .006, .006, .38, INOX); for (let i = 0; i < (lq() ? 5 : 11); i++) nem(x - .55 + i * (lq() ? .27 : .11), .715, .16, .26, i, RX);
  // bàn hàng: nem sống xếp trên lá chuối, rổ củ đậu, xoài, chai tương ớt
  ban(x, -.52, 1.5, .76, .6, INOX); for (let q = 0; q < 2; q++) { const X = x - .38 + q * .52; bx(X, .76, -.5, .46, .02, .44, S('#c9cdcf', .3)); tam(X, .783, -.5, .44, .42, S('#3f7a34', .6, .2)); for (let i = 0; i < (lq() ? 4 : 14); i++) nem(X, .8 + floor(i / 7) * .036, -.66 + (i % 7) * .054, .36, i + q); }
  const X2 = x + .52; cy(X2, .76, -.42, .14, .17, .08, S('#d8402c', .4), 10); for (let i = 0; i < (lq() ? 2 : 12); i++) bx(X2 - .09 + (i % 4) * .06, .8 + floor(i / 4) * .025, -.48 + (i % 3) * .05, .09, .022, .03, S(i % 3 ? '#f4f1e4' : '#b9cf6a', .5)); if (!lq()) for (let i = 0; i < 3; i++) { cy(X2 - .1 + i * .09, .76, -.68, .028, .028, .15, S('#c8241a', .3), 7); cy(X2 - .1 + i * .09, .91, -.68, .02, .008, .05, S('#3a8a3a', .3), 6); }
  prop('quatban', x + s * .1, .76, -.78, PI * .1, .9); rau(x - .75, .1, -.1, .2);
  gia(x, -2.92, 0, 1.4, 1.7, 4, .32, goiHang([21, 22, 23, 20], .2), INOX); for (let i = 0; i < 3; i++) prop('ket', x + s * .2, i * .26, -1.8, .1 * i, 1, pick(['#c8a21a', '#b82420', '#2a7a40']));
  // bàn thấp có đĩa nem
  const E = -s * (w / 2 - .72); for (const [a, z] of w > 3.5 ? [[E, -.7], [E, -2.05], [E + s * 1.35, -2.3]] : [[E, -.7], [E, -2.05]]) { banNuoc(a, z, 4, R(0, 1)); if (!lq()) { cy(a, .4, z + .1, .1, .12, .012, S('#f2f0ea', .2), 10); for (let i = 0; i < 4; i++) nem(a, .425, z + .05 + i * .035, .16, i); } } banNuoc(E, .55, 3, .4); chan(E, .55, .5);
  for (let i = 0, n = max(2, floor(w / .95)); i < n; i++) { const a = (i + .5 - n / 2) * w / n; limb([a, h, .1], [a, h - .36, .1], .004, .004, DEN, 3); sp(a, h - .4, .1, .045, .055, .045, D('#ffd48a'), 6); } },
/* Nhà Thờ, Nhà Chung: trà chanh, hạt hướng dương */
vh_trachanh(w, h) {
  const s = rnd() < .5 ? -1 : 1, x = s * (w / 2 - .85); hop(x, 0, -.35, 1.5, .85, .5, G('#3f6b45')); bx(x, .85, -.35, 1.56, .03, .56, INOX); O(x, .43, -.095, 1.2, .56, BG(256, 0, 256, 256));
  for (let i = 0; i < 4; i++) { const X = x - .54 + i * .22, c = ['#d9a53a', '#b8602a', '#e6d27a', '#a83a3a'][i]; ong(X, .88, -.42, .085, .3, { ...S(c, .08, .02), k: .35 }); if (!lq()) { cy(X, .88, -.42, .088, .088, .02, INOX, 9); cy(X, .93, -.33, .012, .012, .03, { ...DEN, rx: RX }, 6); } cy(X, 1.18, -.42, .09, .09, .03, S('#e8e4d8', .3), 10); }
  for (let i = 0; i < (lq() ? 4 : 14); i++) sp(x + .4 + (i % 4) * .062, .905 + floor(i / 8) * .045, -.47 + floor(i % 8 / 4) * .062, .031, .029, .031, S(i % 5 ? '#6a9a2c' : '#e4c832', .4), 6); for (let i = 0; i < 6; i++) prop('coc', x - .55 + i * .1, .88, -.17); if (!lq()) for (let i = 0; i < 3; i++) cy(x + .2 + i * .09, .88, -.2, .028, .036, .12, S('#e8d27a', .1), 8);
  for (let i = 0; i < 2; i++) { cy(x - .1 + i * .42, .88, -.24, .1, .12, .05, S('#c8322a', .4), 10); tam(x - .1 + i * .42, .932, -.24, .16, .16, TOP(6)); }
  for (const [X, z] of w > 3.4 ? [[-s * (w / 2 - .7), -.9], [-s * (w / 2 - .7), -2.3], [s * .3, -2.3]] : [[-s * (w / 2 - .7), -.9], [-s * (w / 2 - .7), -2.3]]) banNuoc(X, z, 4, R(0, 1)); banNuoc(-s * (w / 2 - .72), .55, 3, .4); chan(-s * (w / 2 - .72), .55, .5);
  gia(x, -2.95, 0, 1.4, 1.9, 5, .3, goiHang([8, 9, 21, 22, 23, 17], .2), GO); for (let i = 0; i < 3; i++) prop('ket', x + .3, i * .26, -1.6, .1 * i, 1, pick(['#c8a21a', '#b82420', '#2a7a40'])); for (let i = 0; i < 4; i++) prop('longden', -w / 2 + .4 + i * (w - .8) / 3, h - .72, -.6 - (i % 2) * .5, i, .8, '#e8a81e'); },
/* Nhà Chung, Ấu Triệu: tượng ảnh Công giáo, hang đá nhỏ, tràng hạt */
vh_tuong(w, h) {
  const TRG = S('#f2efe6', .45, .15), VG = S('#c9a24a', .28), X = '#3f6fae', k0 = lq() ? 1.6 : 1; vo(w, h, TUONG('#e9dfc8', .2));
  for (let j = 0; j < 3; j++) { const y = .35 + j * .32, z = -.12 - j * .33; bx(0, 0, z, w - 1.0, y, .33, G('#7a4a2c')); const n = floor((w - 1.1) / (.29 + j * .06) / k0); for (let i = 0; i < n; i++) { const k = (i * 5 + j * 3) % 7; tuong((i + .5 - n / 2) * (w - 1.1) / n, y, z, R(.42, .52) + j * .15, k === 3 ? VG : TRG, k % 2 ? 0 : k === 4 ? '#a03a3a' : X); } }
  for (let i = 0; i < floor(w / .5); i++) thanh(-w / 2 + .35 + i * .5, 1.8 + (i % 2) * .12, -3.07, .55, G(i % 3 ? '#4a2a18' : '#8a5a30'));
  for (const s of [-1, 1]) { gia(s * (w / 2 - .2), -1.9, -s * RX, 1.9, 2.1, 5, .3, (a, b, y, t, j) => { for (let x = a + .1, i = 0; x < b - .06; x += lq() ? .42 : .19, i++) if (lq()) bx(x, y, .02, .2, min(t, .3), .08, (i + j) % 3 ? TRG : VG); else tuong(x, y, .02, min(t, .34) * R(.82, 1), (i + j) % 4 ? TRG : VG, (i + j) % 2 ? X : 0, 1); }, GO); if (!lq()) for (let i = 0; i < 6; i++) { const a = s * (w / 2 - .3 - i * .055), c = S(['#5a2f18', '#e8e2d2', '#2a4f86', '#8a1f2a'][i % 4], .3); for (const e of [-1, 1]) limb([a + e * .018, h - .3, -.08], [a, h - .78, -.08], .006, .006, c, 3); thanh(a, h - .88, -.08, .09, VG); } tuong(s * (w / 2 - .32), 0, .24, 1.15, TRG, s > 0 ? X : 0); chan(s * (w / 2 - .32), .24, .22); }
  // nến các màu và hang đá giáng sinh
  for (let i = 0; i < 6; i++) cy(-.36 + i * .145, 0, .22, .045, .045, .28 + (i % 3) * .09, S(i % 2 ? '#f0e6d0' : '#b8302a', .4), 8); bx(0, h - .2, -.5, w - .6, .03, .05, D('#fff0cc')); },
/* Ấu Triệu, Hàng Thùng: đồ thủ công, khăn, túi thêu, thú vải */
vh_thucong(w, h) {
  const C = ['#b8432f', '#e0b04a', '#2f6a7a', '#8a3a5a', '#e9dcc4', '#4f7a4a', '#d98a6a', '#33406a'], s = rnd() < .5 ? -1 : 1, V_ = (i, l = 'lanh') => m(l, { c: C[i % 8], uv: [0, 0, 1, 1.6], r: .85 }); vo(w, h, TUONG('#f0e8d8', .24), G('#9a6e44'));
  const hoa = (x, y, z, r, i) => { for (let k = 0; k < (lq() ? 0 : 6); k++) { const a = k * 1.047 + i; sp(x + cos(a) * r, y + sin(a) * r, z, r * .55, r * .55, .006, S(C[(i + k % 2) % 8], .9), 5); } if (!lq()) sp(x, y, z + .004, r * .4, r * .4, .008, S('#f0c040', .9), 5); };
  // túi vải thêu treo tường trong, khung thêu tròn
  const n = floor((w - .5) / (lq() ? .8 : .46)); for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * (w - .5) / n; bx(x, 1.42, -3.06, .34, .38, .05, V_(i * 3 + 4)); if (!lq()) { for (const q of [-1, 1]) limb([x + q * .09, 1.8, -3.04], [x, 2.02, -3.05], .009, .009, V_(i * 3 + 4), 4); } hoa(x, 1.6, -3.028, .06, i); add(T.VONG, TR(x, 2.3, -3.05, {}, .15, .15, .4), G('#c89a5a')); add(new THREE.CircleGeometry(.145, lq() ? 7 : 14), TR(x, 2.3, -3.055), S('#f7f2e6', .9)); hoa(x, 2.3, -3.045, .05, i + 3); }
  gia(0, -2.9, 0, w - .4, 1.3, 3, .36, (a, b, y, t, j) => { for (let x = a + .16, i = j; x < b - .1; x += lq() ? .6 : .32, i++) { if (j === 2 || lq()) { if (lq()) bx(x, y, 0, .54, min(t, .22), .22, V_(i * 3, 'gam')); else gap(x, y, 0, .28, min(t, .2), .26, V_(i * 3, 'gam')); continue; } const c = S(C[(i * 5 + j) % 8], .95); sp(x, y + .1, 0, .075, .1, .065, c, 8); sp(x, y + .24, .01, .065, .06, .06, c, 8); for (const q of [-1, 1]) { sp(x + q * .045, y + .3 + (j ? .03 : 0), 0, .02, j ? .055 : .022, .012, c, 5); sp(x + q * .05, y + .03, .06, .028, .025, .045, c, 5); sp(x + q * .024, y + .25, .066, .007, .007, .005, DEN, 4); } } }, G('#a87a4a'));
  // khăn treo dày hai bên cửa
  for (const q of [-1, 1]) { const x0 = q * (w / 2 - .1); limb([x0, h - .3, -.08], [x0 - q * w * .3, h - .3, -.08], .012, .012, G('#6a4326'), 5); const k = lq() ? 3 : 8; for (let i = 0; i < k; i++) { const x = x0 - q * (i + .5) * w * .3 / k, l = 1.25 - i * .7 / k, o = V_(i * 3 + (q > 0 ? 2 : 0), i % 3 ? 'lanh' : 'gam'); O(x, h - .3 - l / 2, -.05 + (i % 2) * .025, w * .3 / k * 1.12, l, o, (i % 3 - 1) * .3); if (!lq()) for (let e = 0; e < 4; e++) O(x + (e - 1.5) * w * .3 / k * .25, h - .3 - l - .025, -.05 + (i % 2) * .025, .008, .06, o); } }
  // bàn giữa: khăn gấp, ví thêu; ghế có gối
  const B = min(1.6, w - 1.3); ban(s * .12, -.95, B, .72, .62, G('#a87a4a')); for (let i = 0, k = floor(B / .25); i < k; i++) for (let j = 0; j < (lq() ? 1 : 3); j++) gap(s * .12 + (i + .5 - k / 2) * .25, .72 + j * .045, -1.05, .22, lq() ? .13 : .044, .28, V_(i * 3 + j), 0); if (!lq()) for (let i = 0; i < 6; i++) { const x = s * .12 + (i - 2.5) * B / 6.5; bx(x, .72, -.74, .16, .025, .1, V_(i * 5 + 1, 'gam')); }
  const X = -s * (w / 2 - .38); cy(X, 0, .2, .2, .23, .34, m('bao', { c: '#d8b070', uv: [0, 0, 3, 1] }), 12); for (let i = 0; i < 4; i++) ong(X + cos(i * 1.6) * .09, .2, .2 + sin(i * 1.6) * .09, .04, .42, V_(i * 2 + 1), { rx: .12, rz: .1 * (i % 2 ? 1 : -1) }); chan(X, .2, .25); for (let i = 0; i < 3; i++) denTha((i - 1) * w * .28, -1.2, h, h - .6, '#e8d8b8'); },
/* Ngõ nhỏ: nhà ở: cửa gỗ, cửa sắt xếp hoặc cửa sắt kính mờ, hộp thư, công tơ, chậu cây */
vh_nha(w, h) {
  const z = -.14, k = floor(rnd() * 3), t = pick(['#d9cba6', '#cfc7b4', '#c9d0c4', '#e0c98e']), c = pick(k === 1 ? ['#6a4426', '#4f6a52', '#7a5a34'] : ['#3f6a72', '#5a6a5c', '#7a3f30', '#6d757a']), CW = min(k === 1 ? 1.7 : 2.1, w - .7), CH = min(2.35, h - .3), s = rnd() < .5 ? -1 : 1, x = s * (w - CW) * .22, a = x - CW / 2, b = x + CW / 2, W0 = { id: 0, c: t, w: .55 }, o = k === 1 ? G(c, .5) : S(c, .55, .6);
  for (const [p, q] of [[-w / 2, a], [b, w / 2]]) bx((p + q) / 2, 0, z, q - p, h, .14, W0); bx(x, CH, z, CW, h - CH, .14, W0); bx(x, 0, z - .09, CW, CH, .03, S('#2a2b2a', .8)); bx(x, 0, .08, CW + .12, .1, .34, { id: 12, c: '#a8a296', w: .6 }); for (const e of [a, b]) bx(e, 0, -.06, .07, CH + .04, .1, o); bx(x, CH, -.06, CW + .07, .07, .1, o);
  if (k === 0) { const n = lq() ? 8 : floor(CW / .1); for (let i = 0; i <= n; i++) bx(a + i * CW / n, .1, z + .01, .022, CH - .12, .022, o); for (const y of [.14, CH * .5, CH - .1]) bx(x, y, z + .02, CW, .035, .02, o); if (!lq()) for (let i = 0; i < n; i++) for (const y of [.75, 1.85]) for (const e of [-1, 1]) limb([a + i * CW / n, y - e * .3, z + .025], [a + (i + 1) * CW / n, y + e * .3, z + .025], .006, .006, o, 3); bx(x, 1.0, z + .05, .1, .13, .04, DEN); }
  else if (k === 1) { const Y = CH - .42; for (let i = 0; i < 4; i++) { const X = a + (i + .5) * CW / 4; bx(X, .1, z + .01, CW / 4 - .012, Y - .12, .04, o); if (!lq()) for (const [y, hh] of [[.2, .62], [.95, .8]]) { bx(X, y, z + .035, CW / 4 - .13, hh, .015, { ...o, c: '#59391f' }); } } bx(x, Y, z + .02, CW, .05, .05, o); for (let i = 0; i < 9; i++) bx(a + (i + .5) * CW / 9, Y + .05, z + .02, .016, CH - Y - .05, .016, DEN); for (const e of [-1, 1]) sp(x + e * .05, 1.05, z + .05, .022, .022, .022, VANG, 6); }
  else for (const e of [-1, 1]) { const X = x + e * CW / 4; bx(X, .1, z + .01, CW / 2 - .02, .85, .035, o); bx(X, .95, z, CW / 2 - .05, CH - 1.0, .02, { id: 6, c: '#b9c8c6', p: .55, r: .35 }); for (let i = 0; i < 4; i++) bx(X - CW / 4 + (i + .5) * CW / 8, .95, z + .025, .018, CH - 1, .018, o); for (const y of [.95, CH - .5]) bx(X, y, z + .025, CW / 2 - .03, .035, .025, o); bx(x + e * .07, .95, z + .05, .025, .2, .03, INOX); }
  // tường bên: hộp thư, công tơ, đèn cửa, biển số nhà nhỏ, chậu cây
  const E = s > 0 ? (a - w / 2) / 2 : (b + w / 2) / 2; bx(E, 1.3, z + .1, .26, .2, .07, S(pick(['#a8322a', '#3a6a9a', '#7a8286']), .5, .4)); bx(E, 1.44, z + .14, .16, .012, .01, DEN); O(E, 1.72, z + .075, .2, .13, S('#1f4f9a', .4)); O(E, 1.72, z + .078, .1, .06, S('#f2f2ee', .5)); bx(E, 2.05, z + .11, .2, .26, .09, S('#d5d8d6', .4, .4)); limb([E, 2.3, z + .1], [E, h, z + .1], .012, .012, DEN, 4); sp(x, CH + .17, .0, .06, .05, .06, D('#ffe0b0'), 7); for (let i = 0; i < 2; i++) cay(E + (i - .5) * .3, 0, .12, R(.75, 1.05)); chan(E, .15, .22); if (!lq() && rnd() < .5) { for (const e of [-1, 1]) bx(x + .4 + e * .055, .1, .14, .08, .03, .22, S('#3a5a8a', .7)); } },
};
return Q; });
{
/* ---- Đồ bày trên vỉa hè: chỉ đặt chỗ trống trên vỉa hè, sát cửa hàng, vẫn chừa lối đi ---- */
const cho = (q, u, d) => [q.x + q.nx * d + q.nz * u, q.z + q.nz * d - q.nx * u];
// chậu cây ở mép cửa; cuối tháng 12 thì vài quán cà phê ở phố Nhà Thờ, Lê Thái Tổ bày thêm cây thông nhỏ
const cayCua = (loc, k, thong = 0) => A => { const { C, nha, dat } = A; const toi = Math.ceil(k * .3), thg = Math.ceil(thong * .3); let n = 0, t = 0; for (const q of nha) { if (n >= toi || q.w < 2.4 || !loc.test(q.kieu)) continue; for (const e of [-1, 1]) { const [x, z] = cho(q, e * (q.w / 2 - .3), 1.12); if (!dat(x, z, .28)) continue; n++; if (e < 0 && t < thg && C.HANG.KIEU.tb_thong) { t++; C.prop('tb_thong', x, .14, z, q.x, 1, '#2f6a3c'); } else C.potted(x, .14, z, 1.25); } } };
// bàn ghế thấp trước quán nước, quán nem
const banThap = (loc, k, them) => A => { const { C, nha, dat } = A, { prop, R, pick } = C; const toi = Math.ceil(k * .3); let n = 0; for (const q of nha) { if (n >= toi || q.w < 2.8 || !loc.test(q.kieu)) continue; for (const u of [-.62, .75]) { const [x, z] = cho(q, u, 1.75); if (n >= toi || !dat(x, z, .58)) continue; n++; prop('banth', x, .14, z, R(0, 1.5)); for (let i = 0; i < 3; i++) { const a = i * 2.09 + R(-.2, .2); prop('dau', x + Math.cos(a) * .45, .14, z + Math.sin(a) * .45, R(0, 1.5), 1, pick(['#1f5fb4', '#c22a26', '#8a5a2c'])); } for (let i = 0; i < 2; i++) prop('coc', x + R(-.12, .12), .54, z + R(-.1, .1)); } } them?.(A); };

/* ---- Biển ---- */
const NHA = ['#8d877a', '#96907f', '#857f74'].map(c => [' ', '', c, '#5d584e', 'vh_nha', 2]); // nhà ở: chỉ là gờ tường trơn trên cửa, không có chữ
const CF = ['CÀ PHÊ', 'Nâu đá, bạc xỉu', '#36261c', '#eed7a2', 'caphe', 1], TH = ['TẠP HOÁ', 'Nước khoáng, bánh kẹo', '#1f63a8', '#ffffff', 'taphoa', 0], KS = ['KHÁCH SẠN', 'Hotel', '#23304a', '#f2d890', 'dn_ksngo', 1], AN = ['QUÁN ĂN', 'Cơm, bún, phở', '#c5321d', '#fff4d0', 'tn_quanngo', 2];
const ngo = (...b) => ({ mai: 0, tang: 4, bien: b });
Object.assign(NGHE.pho, {
/* Nhóm 1. Nhà Thờ: cà phê, đồ uống ép, nhà hàng, thời trang, trang sức, sô cô la, chụp ảnh lấy ngay (OpenStreetMap 26/12/2026) */
'Phố Nhà Thờ': { tang: 4, mau: ['#d9b566', '#e4d8bc', '#cfc3a4'], ngoai: banThap(/trachanh/, 6, cayCua(/cafekinh|nhahang|thoitrang/, 8, 3)), bien: [
  ['CÀ PHÊ NHÀ THỜ', 'Espresso, cà phê trứng, bánh ngọt', '#20382f', '#f3e2b4', 'vh_cafekinh', 1], ['THỜI TRANG THIẾT KẾ', 'Đồ lanh, đồ dệt kim', '#22262b', '#f3efe4', 'vh_thoitrang', 0], ['TRÀ CHANH', 'Hạt hướng dương, trà quất', '#1f6b3c', '#fff6c8', 'vh_trachanh', 2], ['QUÀ LƯU NIỆM', 'Nón lá, đèn lồng, tranh, gốm', '#b5321f', '#fff0cf', 'dn_luuniem', 0], ['TRANG SỨC BẠC', 'Bạc, đá, làm theo mẫu', '#1c2a3a', '#e9dcc0', 'dn_vangbac', 1], ['RANG XAY TẠI CHỖ', 'Coffee roastery', '#efe6d2', '#5a2c16', 'vh_cafekinh', 2], ['NHÀ HÀNG', 'Món Âu, món Việt', '#6a1f1c', '#ffe6b0', 'db_nhahang', 1]] },
/* Lê Thái Tổ: cà phê, nhà hàng ven hồ, kem, chứng khoán, ngân hàng, điện thoại */
'Phố Lê Thái Tổ': { tang: 5, mau: ['#e4d8bc', '#d9c48e', '#dcdcd4'], ngoai: cayCua(/cafekinh|nhahang|nganhang/, 10, 2), bien: [
  ['CÀ PHÊ NHÌN RA HỒ', 'Lake view coffee', '#5a1c18', '#ffeed0', 'vh_cafekinh', 1], ['KEM TƯƠI BỜ HỒ', 'Ốc quế, kem cốm, kem que', '#d8405e', '#ffffff', 'vh_kem', 0], ['NGÂN HÀNG', 'Bank. ATM 24/7', '#0f4c8a', '#ffffff', 'vh_nganhang', 0], ['NHÀ HÀNG VEN HỒ', 'Món Việt, món Á', '#24402f', '#f7e6b8', 'db_nhahang', 1], ['NHÀ HÀNG MÓN Á', 'Lẩu, món Thái', '#8a2418', '#ffe6b0', 'db_nhahang', 2], ['THỜI TRANG', 'Quần áo nam nữ', '#1f2226', '#f6f3ea', 'vh_thoitrang', 1], ['CÀ PHÊ TRỨNG', 'Nâu đá, bạc xỉu', '#36261c', '#eed7a2', 'caphe', 0], ['TRÀ VÀ CÀ PHÊ', 'Tea and coffee', '#f0e8d6', '#1f4a34', 'vh_cafekinh', 2]] },
/* Nhà Chung: cà phê, thời trang, khách sạn, quà, tiện lợi, may đo; tượng ảnh Công giáo cạnh Toà Tổng giám mục */
'Phố Nhà Chung': { tang: 4, mau: ['#d9b566', '#cfc3a4', '#e4d8bc'], ngoai: banThap(/trachanh/, 4, cayCua(/cafekinh|khachsan/, 6, 1)), bien: [
  ['TƯỢNG ẢNH CÔNG GIÁO', 'Tượng, tràng hạt, nến', '#f2ecdc', '#7a1a1c', 'vh_tuong', 1], ['CÀ PHÊ', 'Nhìn ra Nhà thờ Lớn', '#2c3a2c', '#f3e6c0', 'vh_cafekinh', 1], ['THỜI TRANG NỮ', 'Váy, áo khoác', '#efe4dc', '#8a2a44', 'vh_thoitrang', 2], ['KHÁCH SẠN', 'Hotel', '#2a2420', '#f0d08a', 'dn_khachsan', 1], ['TRÀ CHANH', 'Trà quất, hướng dương', '#e8b21c', '#1f4a24', 'vh_trachanh', 0], ['QUÀ TẶNG', 'Đồ thủ công, bưu thiếp', '#a8301f', '#fff0cf', 'dn_luuniem', 0], ['CỬA HÀNG TIỆN LỢI', 'Mở cả ngày đêm', '#12804a', '#ffffff', 'taphoa', 0]] },
/* Ấu Triệu: nem chua nướng (VTC News 31/8/2026), đồ thủ công, spa, nhà hàng, cà phê, khách sạn, du lịch (OpenStreetMap) */
'Phố Ấu Triệu': { mai: 0, tang: 4, mau: ['#d9b566', '#cfc3a4', '#d6cdb4'], ngoai: banThap(/nemnuong/, 4, cayCua(/nhahang|spa|khachsan/, 6)), bien: [
  ['NEM CHUA NƯỚNG', 'Củ đậu, xoài xanh, tương ớt', '#c8322a', '#fff2c0', 'vh_nemnuong', 0], ['ĐỒ THỦ CÔNG', 'Khăn, túi thêu, thú vải', '#efe3cb', '#7a3a24', 'vh_thucong', 1], ['CÀ PHÊ', 'Tầng hai nhìn ra Nhà thờ', '#3a281c', '#f1ddb0', 'caphe', 1], ['NHÀ HÀNG', 'Món Việt, món chay', '#24402f', '#f7e6b8', 'db_nhahang', 1], ['SPA, MÁT XA', 'Ngâm chân, chăm sóc da', '#5a4632', '#f4e4c0', 'db_spa', 1], ['KHÁCH SẠN', 'Phòng nghỉ, tua du lịch', '#23304a', '#f2d890', 'dn_ksngo', 1], ['ẢNH TƯỢNG CÔNG GIÁO', 'Tràng hạt, nến', '#7a1a1c', '#f7ead0', 'vh_tuong', 0]] },
'Ngõ Báo Khánh': { mai: 0, tang: 5, ngoai: cayCua(/khachsan|ksngo|nhahang/, 4), bien: [
  ['BIA THỦ CÔNG', 'Craft beer', '#1c1a18', '#f0b040', 'db_bar', 1], ['CÀ PHÊ TRONG NGÕ', 'Bánh ngọt, đồ uống', '#36402c', '#f3e6c0', 'caphe', 1], ['NHÀ HÀNG', 'Bánh Âu, món Việt', '#6a1f1c', '#ffe6b0', 'db_nhahang', 0], KS, ['SPA', 'Mát xa, gội đầu', '#2f5a54', '#f2ead0', 'db_spa', 1], ['GIẶT LÀ', 'Lấy trong ngày', '#2a72b8', '#ffffff', 'tn_giatla', 0]] },
/* Ngõ Nhà Chung: OpenStreetMap chỉ có một nhà nghỉ; còn lại là nhà ở (suy đoán) */
'Ngõ Nhà Chung': ngo(
  ['NHÀ NGHỈ', 'Hostel', '#23304a', '#f2d890', 'dn_ksngo', 1], NHA[0], NHA[1], NHA[2], TH),
'Ngõ Thọ Xương': { mai: 0, tang: 6, bien: [
  KS, ['BÁNH CUỐN', 'Chả quế, chả mực', '#f0e2bc', '#a81c18', 'tn_quanngo', 2], ['CÀ PHÊ TRỨNG', 'Nâu đá, bạc xỉu', '#36261c', '#eed7a2', 'caphe', 1], ['KHÁCH SẠN PHỐ CỔ', 'Old quarter hotel', '#5a2420', '#f6e2b0', 'dn_ksngo', 2], ['GIẶT LÀ', 'Lấy trong ngày', '#2a72b8', '#ffffff', 'tn_giatla', 0], ['ĐẶT TUA, VÉ XE', 'Hạ Long, Ninh Bình, Sa Pa', '#1f7a5a', '#ffffff', 'db_dulich', 0]] },
'Ngõ Phủ Doãn': ngo(
  KS, CF, NHA[0], NHA[1], AN),
/* Nhóm 2. Hàng Thùng: khách sạn, cà phê, bánh, va li, spa, quần áo */
'Phố Hàng Thùng': { tang: 5, ngoai: cayCua(/khachsan|spa/, 8), bien: [
  ['KHÁCH SẠN', 'Boutique hotel', '#2a2420', '#f0d08a', 'dn_khachsan', 1], ['CÀ PHÊ', 'Cà phê trứng, nâu đá', '#3a281c', '#f1ddb0', 'caphe', 1], ['TIỆM BÁNH', 'Bánh mì, bánh ngọt', '#f2d9a0', '#8a3a1c', 'db_banhmi', 2], ['VA LI, TÚI XÁCH', 'Bán và sửa', '#1d3557', '#ffffff', 'tn_balo', 0], ['SPA, MÁT XA', 'Ngâm chân thảo dược', '#4a5a3a', '#f4ecc8', 'db_spa', 1], ['HOTEL', 'Khách sạn phố cổ', '#f2ede2', '#5a2f1c', 'dn_khachsan', 2], ['QUẦN ÁO', 'Hàng Việt Nam', '#b8322a', '#fff4dc', 'vh_thoitrang', 0]] },
'Phố Lý Thái Tổ': { tang: 5, ngoai: cayCua(/khachsan|nganhang/, 6), bien: [
  ['NGÂN HÀNG', 'Bank. ATM 24/7', '#0f6a4a', '#ffffff', 'vh_nganhang', 0], ['SIÊU THỊ MINI', 'Thực phẩm, đồ dùng', '#c8201c', '#ffffff', 'taphoa', 0], ['KHÁCH SẠN', 'Hotel', '#23304a', '#f2d890', 'dn_khachsan', 1], ['NHÀ HÀNG', 'Món Việt', '#24402f', '#f7e6b8', 'db_nhahang', 1], ['CÀ PHÊ', 'Nâu đá, bạc xỉu', '#36261c', '#eed7a2', 'caphe', 1]] },
/* quanh chợ Cầu Gỗ: rau quả, hoa tươi, đồ nhà bếp, tiện lợi, khách sạn */
'Ngõ Cầu Gỗ': { mai: 0, tang: 4, bien: [
  ['RAU CỦ, HOA QUẢ', 'Hàng tươi trong ngày', '#2c7a3a', '#fff6c8', 'dn_cho', 0], ['ĐỒ GIA DỤNG', 'Nhựa, inox, thuỷ tinh', '#c33a20', '#ffffff', 'giadung', 0], KS, ['CÀ PHÊ', 'Sinh tố, nâu đá', '#36261c', '#eed7a2', 'caphe', 1], ['HOA TƯƠI', 'Hoa lễ, hoa cắm bình', '#2f6b46', '#ffe9f0', 'tb_hoalua', 0], TH] },
'Ngõ Hài Tượng': ngo(
  ['NHÀ HÀNG', 'Món Hà Nội', '#6a1f1c', '#ffe6b0', 'db_nhahang', 1], NHA[0], NHA[1], KS, CF),
'Ngõ Nội Miếu': ngo(
  ['KHÁCH SẠN', 'Hotel', '#5a2420', '#f6e2b0', 'dn_ksngo', 1], NHA[0], ['HOSTEL', 'Phòng tập thể', '#e07a24', '#ffffff', 'db_khachsan', 2], NHA[1]),
'Ngõ Đào Duy Từ': { mai: 0, tang: 5, bien: [
  KS, ['QUẦN ÁO CŨ, KÍNH CỔ', 'Vintage', '#3a2a4a', '#f6d86a', 'vh_thoitrang', 0], ['BAR', 'Cocktail, bia tươi', '#17121c', '#ff9ad8', 'db_bar', 0], ['CÀ PHÊ TẦNG HAI', 'Trà, bánh', '#36402c', '#f3e6c0', 'caphe', 1], ['TRANH, IN ẢNH PHIM', 'Tranh cổ động, bưu ảnh', '#5a3a1e', '#f4dfae', 'gi_tranh', 1], ['HOSTEL', 'Phòng tập thể', '#1f7a8a', '#ffffff', 'db_khachsan', 2], ['QUÁN ĂN', 'Món Việt, bánh mì kẹp', '#c5321d', '#fff4d0', 'tn_quanngo', 2]] },
'Ngõ 22 Phố Lương Ngọc Quyến': ngo(
  ['NHÀ NGHỈ', 'Guest house', '#23304a', '#f2d890', 'dn_ksngo', 1], NHA[0], AN, NHA[1]),
'Ngõ Hàng Chỉ': ngo(
  ['KHÁCH SẠN', 'Hotel', '#23304a', '#f2d890', 'dn_ksngo', 1], NHA[0], NHA[1], CF, TH),
'Ngõ Nguyễn Hữu Huân': ngo(
  CF, NHA[0], ['MÁT XA CHÂN', 'Ngâm chân thảo dược', '#4a5a3a', '#f4ecc8', 'db_spa', 1], NHA[1]),
'Hàng Muối (Mặt Sau)': ngo(
  NHA[0], TH, AN, NHA[1], NHA[2]),
'Phố Thanh Yên': ngo(
  ['ĂN ĐÊM', 'Xiên nướng, bia lạnh', '#b8201a', '#ffe45a', 'db_nuong', 0], ['BÁNH KẸO', 'Nước ngọt, thuốc lá', '#c8261c', '#fff0b0', 'taphoa', 1], NHA[0], AN),
/* Nhóm 3. Hoè Nhai: bánh cuốn, bít tết, bia hơi, cà phê */
'Phố Hoè Nhai': { tang: 5, bien: [
  ['BÁNH CUỐN GIA TRUYỀN', 'Chả quế, ruốc tôm', '#f0e2bc', '#a81c18', 'tn_bunbo', 2], ['BÍT TẾT', 'Bánh mì, khoai rán', '#b8201a', '#ffe98a', 'db_nhahang', 0], ['CÀ PHÊ', 'Nâu đá, bạc xỉu', '#36261c', '#eed7a2', 'caphe', 1], ['BIA HƠI HÀ NỘI', 'Lạc luộc, nem chua', '#f2c41c', '#a8160f', 'dn_biahoi', 2], TH] },
'Phố Nguyễn Trung Trực': { tang: 5, bien: [
  ['BÚN CHẢ', 'Nem cua bể', '#c5321d', '#fff4d0', 'buncha', 2], ['KHÁCH SẠN', 'Hotel', '#23304a', '#f2d890', 'dn_khachsan', 1], ['QUÁN BAR', 'Cocktail', '#1a1c24', '#f0c070', 'db_bar', 1], CF, TH] },
'Phố Nguyễn Trường Tộ': { tang: 6, bien: [
  ['KHÁCH SẠN', 'Hotel', '#2a2420', '#f0d08a', 'dn_khachsan', 1], ['NGÂN HÀNG', 'Bank. ATM 24/7', '#0f4c8a', '#ffffff', 'vh_nganhang', 0], ['PHỞ GÀ', 'Miến gà, xôi gà', '#f5efe0', '#b01a16', 'pho', 0], ['KEM, CHÈ', 'Kem xôi, chè sen', '#e9a7b4', '#7a1730', 'tn_che', 2], ['CỬA HÀNG TIỆN LỢI', 'Mở cả ngày đêm', '#c8341c', '#ffffff', 'taphoa', 0], ['NHÀ HÀNG', 'Món Á', '#24402f', '#f7e6b8', 'db_nhahang', 1]] },
'Phố Quán Thánh': { tang: 5, bien: [
  ['BÁNH CUỐN', 'Chả quế, ruốc tôm', '#f0e2bc', '#a81c18', 'tn_bunbo', 2], ['NHÀ THUỐC', 'Thuốc tây, dụng cụ y tế', '#12805a', '#ffffff', 'taphoa', 0], ['BÁNH MÌ KẸP', 'Pa tê, thịt nướng', '#f2c53a', '#a81414', 'db_banhmi', 0], ['VÀNG BẠC, TRANG SỨC', 'Nhẫn cưới', '#7a1220', '#ffdf8a', 'dn_vangbac', 1], CF, ['PHỞ BÒ', 'Tái, chín, nạm, gầu', '#f3cf3a', '#a81414', 'pho', 2]] },
'Ngõ Hàng Đậu': ngo(
  AN, NHA[0], NHA[1], NHA[2], TH),
'Ngõ Hàng Khoai 1': ngo(
  NHA[0], ['KHO BÁT ĐĨA', 'Bán buôn', '#efe6cd', '#1d4f7a', 'db_batdia', 2], NHA[1], TH),
'Ngõ Hàng Khoai 2': ngo(
  NHA[1], ['KHO HÀNG GIA DỤNG', 'Bán buôn', '#245f9c', '#fff27a', 'giadung', 0], NHA[0], AN),
'Ngõ 1 Phố Gầm Cầu': ngo(
  NHA[0], ['VÉ TÀU, VÉ XE', 'Đặt vé, đặt tua', '#1f7a5a', '#ffffff', 'db_dulich', 0], NHA[1], ['TRÀ ĐÁ, CÀ PHÊ', '', '#2f5a3c', '#f6eed0', 'caphe', 2]),
'Ngõ 107 Phố Phùng Hưng': ngo(
  NHA[0], AN, NHA[1], NHA[2]),
'Ngõ 65B Lãn Ông': ngo(
  ['PHỞ BÒ', 'Tái, chín, nạm', '#f3cf3a', '#a81414', 'dn_bunngo', 2], NHA[0], ['QUẦN ÁO CŨ', 'Hàng tuyển', '#3a2a4a', '#f6d86a', 'vh_thoitrang', 0], NHA[1]),
'Ngõ Hà Trung': ngo(
  NHA[0], ['QUẦN ÁO', 'Hàng mới về', '#1d1f22', '#ffffff', 'vh_thoitrang', 0], NHA[1], TH),
'Ngõ Khúc Hạo': ngo(
  NHA[0], NHA[1], TH, NHA[2]),
'Số 2 Ngõ Trạm': ngo(
  ['BÁCH HOÁ', 'Đồ dùng gia đình', '#1f63a8', '#ffffff', 'taphoa', 0], NHA[0], CF, NHA[1]),
'Vòng xoay Đường Thành - Hàng Da': { tang: 5, bien: [
  ['XÔI', 'Xôi xéo, xôi gà, chả', '#2f7a3c', '#fffbe0', 'tn_bunbo', 0], ['QUẦN ÁO', 'Hàng mới về', '#1d1f22', '#ffffff', 'vh_thoitrang', 0], ['PHÔ TÔ, IN ẤN', 'In ảnh, đóng sổ', '#1f5fb0', '#ffffff', 'nilong', 0], CF] },
'Lối đi nội bộ Chợ Hàng Da': ngo(
  ['QUẦN ÁO', 'Hàng tuyển', '#7a1a4a', '#ffe6b0', 'vh_thoitrang', 0], ['RƯỢU, BIA', 'Quà biếu', '#5a1a24', '#f0d8a0', 'db_ruou', 0], AN, TH),
'Ngõ 35 Hồng Phúc': ngo(
  NHA[0], NHA[1], AN, NHA[2]),
/* đường lớn ven đê: du lịch, khách sạn, cà phê, bách hoá */
'Đường Trần Quang Khải': { tang: 5, bien: [
  ['ĐẶT TUA, THUÊ XE', 'Hạ Long, Ninh Bình, Sa Pa', '#1f7a5a', '#ffffff', 'db_dulich', 0], ['KHÁCH SẠN', 'Hotel', '#23304a', '#f2d890', 'dn_khachsan', 1], ['CÀ PHÊ', 'Nâu đá, trà chanh', '#36261c', '#eed7a2', 'caphe', 1], TH, ['QUÁN ĂN', 'Cơm, bún, phở', '#c5321d', '#fff4d0', 'tn_bunbo', 2]] },
'Đường Hồng Hà': { tang: 4, bien: [
  ['BÁCH HOÁ TỔNG HỢP', 'Đồ dùng, thực phẩm', '#1f63a8', '#ffffff', 'taphoa', 0], ['NHÀ NGHỈ', 'Phòng nghỉ theo ngày', '#efe9da', '#1d3f7a', 'dn_ksngo', 2], ['CÀ PHÊ', 'Nâu đá, trà chanh', '#36261c', '#eed7a2', 'caphe', 1], NHA[0], ['CƠM BÌNH DÂN', 'Cơm, phở, bún', '#f3cf3a', '#a81414', 'pho', 2], ['VÉ XE KHÁCH', 'Đi các tỉnh', '#1f7a5a', '#ffffff', 'db_dulich', 0]] },
'Đường Yên Phụ': { tang: 5, bien: [
  ['CÀ PHÊ TRỨNG', 'Đen, nâu, bạc xỉu', '#3a2417', '#f3d58c', 'caphe', 1], TH, NHA[0], ['QUÁN ĂN', 'Cơm, bún, phở', '#c5321d', '#fff4d0', 'tn_bunbo', 2]] },
'Ngõ 301 Đường Hồng Hà': ngo(
  NHA[0], NHA[1], TH, NHA[2]),
'Ngõ 353 Đường Hồng Hà': ngo(
  NHA[1], NHA[0], NHA[2], CF),
});
}
