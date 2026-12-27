// Nhà cổ 87 Mã Mây. Thửa và hướng lấy từ tools/data.js (toà nhà có gắn tên trên OpenStreetMap); mặt tiền dựng theo ảnh báo chí.
// Gốc ở giữa mép trước, mặt quay ra phố Mã Mây (hướng tây). Nhà ống hai lớp, sân trời ở giữa.
{
const RY = -1.693;
(window.MOC ||= []).push({
ten: 'Nhà cổ 87 Mã Mây', the: [309.9, -41.45], r: 5, bo: (x, z) => Math.hypot(x - 13.7, z - 3.1) < 3, goc: [[-7.6, 1.8, 3.4], [0, 3, -.3]],
chu({ cell, txt, g2 }) { cell('mc_mm87', 0, 0, 90, 64, (w, h) => { g2.fillStyle = '#17449b'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#f4f6f8'; g2.lineWidth = 3; g2.strokeRect(5, 5, w - 10, h - 10); txt('87', w / 2, h / 2 + 2, 42, '#f4f6f8', 800); });
  cell('mc_mmb', 96, 0, 250, 150, (w, h) => { g2.fillStyle = '#4a3524'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#b08a4a'; g2.lineWidth = 3; g2.strokeRect(6, 6, w - 12, h - 12); txt('NGÔI NHÀ DI SẢN', w / 2, 40, 25, '#e8cf94', 800, w - 24); txt('HERITAGE HOUSE', w / 2, 70, 17, '#e8cf94', 600, w - 24); txt('87 MÃ MÂY', w / 2, 104, 27, '#f2e6c4', 800, w - 24); g2.fillStyle = '#b08a4a'; g2.fillRect(60, 126, w - 120, 2); }); },
den: [[-1.6, 2.5, .3, 9, '#ffca90', 8]],
dung(C, A) {
const { THREE, M4, TR, add, at, bx, cb, cy, sp, pl, lathe, ext, limb, tube, poly, plan, CELL, UB } = C, { sin, cos, PI, max, min, hypot, floor, abs, atan2, round } = Math, mix = (a, b, t) => a + (b - a) * t;
let sd = 87; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, ra = (a, b) => a + rn() * (b - a);
const CR = cos(RY), SR = sin(RY), Q = (x, z) => [x * CR + z * SR, -x * SR + z * CR], vuong = (x0, x1, z0, z1) => A.tuong([Q(x0, z0), Q(x1, z0), Q(x1, z1), Q(x0, z1)]); // toạ độ trong nhà (x sang phải người nhìn, z ra phố) đổi sang hướng chung
const khoi = (x0, x1, z0, z1, y0, y1, o) => bx((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, o), chuV = (n, x, y, z, w, h, o = {}) => CELL[n] && pl(x, y, z, w, h, { id: 10, uv: CELL[n], w: .12, p: .12, r: .85, ...o });
const TOI = { id: 2, c: '#15120f', r: .95, w: 0 }, NG = (c = '#9a5238', w = .55) => ({ id: 4, c, w });
// một mặt mái hơi võng từ diềm (z0, y0) lên nóc (z1, y1), có rui ở mặt dưới
const matMai = (x0, x1, z0, y0, z1, y1, o, rui = 1, n = 4) => { const Y = t => mix(y0, y1, Math.pow(t, 1.16)), s = z0 > z1 ? 1 : -1; for (let i = 0; i < n; i++) { const za = mix(z0, z1, i / n), zb = mix(z0, z1, (i + 1) / n), ya = Y(i / n), yb = Y((i + 1) / n), l = hypot(zb - za, yb - ya) + .02, rx = s * atan2(yb - ya, abs(zb - za)); add(UB, TR((x0 + x1) / 2, (ya + yb) / 2, (za + zb) / 2, { rx }, x1 - x0, .09, l), o); add(UB, TR((x0 + x1) / 2, (ya + yb) / 2 - .075, (za + zb) / 2, { rx }, x1 - x0 - .06, .05, l), { id: 15, c: '#6a4a36' }); if (rui && !i) { const k = round((x1 - x0) / .34); for (let j = 0; j <= k; j++) add(UB, TR(mix(x0 + .08, x1 - .08, j / k), (ya + yb) / 2 - .14, (za + zb) / 2, { rx }, .07, .09, l), { id: 15, c: '#5a3a2a' }); } } };
// nhà hai mái đầu hồi bít đốc
const haiMai = (x0, x1, zS, zT, yd, yn, o, tuong, no = {}) => { const zm = (zS + zT) / 2; matMai(x0, x1, zT, yd, zm, yn, o, no.rui ?? 1); matMai(x0, x1, zS, yd, zm, yn, o, 0); bx((x0 + x1) / 2, yn - .05, zm, x1 - x0 + .06, no.h ?? .26, .3, { id: 0, c: no.c || '#b9b09c', w: 1 }); if (tuong) for (const x of [x0 + .16, x1 - .16]) ext(poly([[-(zT - zm) + .35, 0], [zm - zS - .35, 0], [zm - zS - .35, yd], [(zm - zS) / 2, mix(yd, yn, .4)], [0, yn - .08], [-(zT - zm) / 2, mix(yd, yn, .4)], [-(zT - zm) + .35, yd]]), .22, TR(x - .11, 0, zm, { ry: PI / 2 }), tuong); };
at(0, 0, 0, RY, () => {
const VANG = { id: 0, c: '#cf9c45', w: 1 }, KEM = { id: 0, c: '#c9bb95', w: .8 }, GO = { id: 15, c: '#5c4a3e', w: .5 }, GO2 = { id: 15, c: '#46382f', w: .5 }, DA = { id: 12, c: '#8d867a', w: .8, p: 0 }, GACH = { id: 2, c: '#8a4c3a', r: .85, w: .7 }, NGOI = NG('#6a5548', .95), W = 3.2, ZG = -.55;
// bậc đá, thềm
khoi(-3.15, 3.15, -1.2, .28, 0, .14, DA); khoi(-3.1, 3.1, -1.4, -.08, .14, .28, DA); khoi(-3.1, 3.1, -20.5, -1.2, .1, .27, GACH);
// tường hồi hai bên suốt chiều sâu nhà
for (const q of [-1, 1]) { khoi(q * 3.18 - .11, q * 3.18 + .11, -7.6, -1.5, 0, 6.3, VANG); khoi(q * 3.18 - .11, q * 3.18 + .11, -1.5, -.12, 0, 3.55, VANG); khoi(q * 3.18 - .11, q * 3.18 + .11, -11.2, -7.6, 0, 5, KEM); khoi(q * 3.18 - .11, q * 3.18 + .11, -20.4, -11.2, 0, 5.9, KEM); }
// mặt gỗ tầng một: khung, ba gian, song thưa ngang trên
const x0 = -3.02, x1 = 3.02; for (const x of [x0 + .08, -.72, .72, x1 - .08]) bx(x, .28, ZG, .17, 2.95, .17, GO2); for (const [y, h] of [[2.42, .13], [3.1, .16]]) bx(0, y, ZG, 6.02, h, .19, GO2); for (let i = 0; i < 46; i++) bx(mix(x0 + .2, x1 - .2, i / 45), 2.55, ZG, .035, .56, .05, GO2); bx(0, 2.55, ZG - .12, 5.9, .56, .02, TOI);
const van = (a, b, y0, y1, n, z = ZG) => { for (let i = 0; i < n; i++) { const w = (b - a) / n; cb(a + (i + .5) * w, y0, z, w - .012, y1 - y0, .05, i % 2 ? GO : { ...GO, c: '#524238' }, .008); } };
// gian trái: bậu ván thấp, cánh lùa hai bên, giữa mở; gian phải: bậu, cánh lùa mở lệch
van(x0 + .17, -.81, .28, .92, 5); bx((x0 - .64) / 2, .92, ZG + .01, 2.2, .09, .2, GO2); van(x0 + .17, -2.12, 1.01, 2.42, 3); van(-1.12, -.81, 1.01, 2.42, 1); van(.81, 2.85, .28, .92, 5); bx(1.83, .92, ZG + .01, 2.1, .09, .2, GO2); van(.81, 1.1, 1.01, 2.42, 1); van(2.2, 2.85, 1.01, 2.42, 2);
for (const [a, b] of [[-2.1, -1.14], [1.12, 2.18]]) for (let i = 0; i < 5; i++) if (a > 0 && i < 3) bx(mix(a, b, (i + .5) / 3), 1.01, ZG - .02, .03, 1.41, .03, GO2);
bx(0, .28, ZG, 1.3, .16, .14, GO2); for (const q of [-1, 1]) at(q * .63, .3, ZG - .06, -q * 1.35, () => { van(q > 0 ? -.6 : 0, q > 0 ? 0 : .6, 0, 2.1, 2, 0); });
// trong nhà: gian hàng, vách gỗ, cửa giữa nhìn suốt ra sân trời
for (const q of [-1, 1]) { khoi(q > 0 ? .7 : -3.07, q > 0 ? 3.07 : -.7, -6.9, -6.8, .27, 3.2, GO); } khoi(-.7, .7, -6.9, -6.8, 2.4, 3.2, GO2); khoi(-3.07, 3.07, -7.3, ZG - .1, 3.2, 3.3, GO2); for (let i = 0; i < 6; i++) bx(0, 3.05, -1.3 - i * 1.05, 6.1, .16, .12, GO2);
for (const x of [-1.9, 1.9]) for (const z of [-3.4, -5.9]) cy(x, .27, z, .1, .09, 2.8, GO2, 10);
cb(-1.75, .95, -3.9, 1.9, .07, .85, GO, .015); for (const a of [-.85, .85]) for (const b of [-.34, .34]) bx(-1.75 + a, .27, -3.9 + b, .07, .7, .07, GO2); for (const [x, z, r] of [[-1.75, -3.2, 0], [-1.2, -4.6, PI], [-2.3, -4.6, PI]]) at(x, .27, z, r, () => { bx(0, .42, 0, .44, .04, .42, GO); for (const a of [-.19, .19]) for (const b of [-.18, .18]) bx(a, 0, b, .04, b > 0 ? .95 : .42, .04, GO2); for (const y of [.6, .85]) bx(0, y, .18, .4, .08, .025, GO); });
cb(2.35, .27, -5.9, 1.2, 1.05, .5, GO, .02); lathe([[.05, 0], [.11, .1], [.1, .24], [.05, .3], [.07, .34]], 2.35, 1.32, -5.9, { id: 2, c: '#5b7fa0', r: .3 }, 14); cy(-1.75, 1.02, -3.9, .09, .11, .1, { id: 2, c: '#e6e3d8', r: .3 }, 12);
at(2.55, .27, -2.6, 0, () => { for (let i = 0; i < 10; i++) bx(0, .28 * i, -i * .24, .85, .05, .25, GO); for (const q of [-1, 1]) limb([q * .44, 0, .1], [q * .44, 2.9, -2.4], .05, .05, GO2, 4); }); // thang gỗ
for (const x of [-1.5, 1.4]) { limb([x, 3.1, -2.4], [x, 2.6, -2.4], .008, .008, TOI, 4); lathe([[.02, .3], [.1, .28], [.13, .14], [.1, 0], [.02, 0]], x, 2.3, -2.4, { id: 14, c: '#ffd9a0', p: .5, k: .25 }, 12); }
// sân trời: gạch, chậu cây, bể nước nhỏ, tường lớp nhà sau
khoi(-3.07, 3.07, -11.3, -11.2, .27, 5.6, KEM); van(-1.1, 1.1, .28, 2.5, 6, -11.15); bx(0, 2.5, -11.15, 2.4, .16, .12, GO2); cb(-2.1, .27, -10.4, 1.3, .55, .9, DA, .03); for (const [x, z, s] of [[1.9, -9, 1.5], [2.5, -10.2, 1.9], [-2.4, -8.6, 1.4], [.0, -10.7, 1.6]]) C.potted(x, .27, z, s);
// mái hiên ngói thấp trước nhà, có tay đỡ
matMai(-3.2, 3.2, .42, 3.12, -1.35, 3.92, NGOI, 1); bx(0, 3.02, .4, 6.4, .09, .05, GO2); bx(0, 3.86, -1.42, 6.4, .12, .16, { id: 0, c: '#a8925f', w: 1 }); for (const x of [-3, -.72, .72, 3]) add(UB, TR(x, 3.02, -.08, { rx: .42 }, .09, .13, .85), GO2);
// tường vàng tầng hai với hai cửa gỗ nhỏ có mái che
const T2 = -1.5; { const s = poly([[-3.28, 3.6], [3.28, 3.6], [3.28, 6.55], [-3.28, 6.55]]); for (const x of [-1.72, 1.6]) { const h = new THREE.Path(); h.moveTo(x - .42, 4.72); h.lineTo(x + .42, 4.72); h.lineTo(x + .42, 5.45); h.lineTo(x - .42, 5.45); h.closePath(); s.holes.push(h); } ext(s, .22, M4().makeTranslation(0, 0, T2 - .22), VANG); }
for (const x of [-1.72, 1.6]) { bx(x, 4.72, T2 - .24, .9, .75, .03, TOI); for (const [a, b, w, h] of [[-.42, 4.7, .07, .78], [.42, 4.7, .07, .78]]) bx(x + a, b, T2 - .08, w, h, .14, GO2); for (const y of [4.68, 5.42]) bx(x, y, T2 - .08, .92, .07, .16, GO2); for (let i = 0; i < 6; i++) bx(x - .32 + i * .128, 4.74, T2 - .1, .035, .7, .035, GO2); at(x + .45, 4.72, T2 + .01, 1.15, () => bx(-.2, 0, 0, .42, .72, .035, GO)); if (x > 0) at(x - .45, 4.72, T2 + .01, -1.0, () => bx(.2, 0, 0, .42, .72, .035, GO)); cb(x, 5.6, T2 + .1, 1.16, .07, .3, KEM, .015); cb(x, 5.67, T2 + .06, 1.02, .07, .22, KEM, .015); bx(x, 5.54, T2 + .02, .96, .07, .1, KEM); }
cb(0, 6.5, T2 - .08, 6.62, .1, .4, { id: 0, c: '#a98a4c', w: 1 }, .02); khoi(-3.28, 3.28, T2 - .22, T2, 6.58, 6.82, VANG); cb(0, 6.8, T2 - .1, 6.66, .08, .34, { id: 12, c: '#7d766a', w: 1, p: 0 }, .02);
// mái chính lớp nhà trước và lớp nhà sau
haiMai(-3.25, 3.25, -7.5, -1.6, 6.05, 7.5, NGOI, VANG, { rui: 0 }); haiMai(-3.25, 3.25, -20.3, -11.1, 5.6, 7.4, NGOI, KEM, { rui: 0 }); khoi(-3.07, 3.07, -7.6, -7.4, 3.3, 6, KEM); khoi(-3.07, 3.07, -20.4, -20.2, 0, 5.7, KEM); van(-1.2, 1.2, 4.2, 5.9, 6, -7.65);
// biển số nhà, biển di sản, ghế băng gỗ, chậu cây
chuV('mc_mm87', 2.78, 2.05, ZG + .1, .27, .19); if (CELL.mc_mmb) { bx(-2.46, 1.42, ZG + .04, .66, .43, .03, GO2); chuV('mc_mmb', -2.46, 1.635, ZG + .06, .62, .38); } cb(-1.75, .56, .02, 1.9, .06, .3, GO, .015); for (const q of [-.8, .8]) bx(-1.75 + q, .14, .02, .07, .43, .26, GO2); C.potted(2.75, .14, .08, 1.5);
C.flag(-3.1, 2.35, .35, 1.9, 'co', .5, .75, 0);
});
vuong(-3.3, 3.3, -20.4, -.45); { const c = Q(-1.75, .02); A.tuong([Q(-2.7, .17), Q(-.8, .17), Q(-.8, -.4), Q(-2.7, -.4)]); }
// cây cổ thụ trước cửa (có trong ảnh hiện trạng, không có trong dữ liệu cây)
if (A.the) { const c = Q(1.15, 2.0); C.tree(A.the[0] + c[0], A.the[1] + c[1], 11, .2, 8787, -.1); }
} });
}
