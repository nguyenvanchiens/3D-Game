# Cắt cả khu phố cổ thành các ô vuông nối liền nhau, mọi thứ giữ nguyên toạ độ chung của tools/data.js (OpenStreetMap, ODbL).
# Dùng: python -I tools/cat-o.py <thư mục nháp có shp/ và anh/venv> chuan      (tính phần chung, ghi vào thư mục nháp)
#  rồi  python -I tools/cat-o.py <thư mục nháp> o <phần>/<số phần> | <i_j ...>   (cắt từng ô, chạy song song được)
import sys, os, json, math, pickle, time; T0 = time.time()
sys.stdout.reconfigure(encoding='utf-8'); S = sys.argv[1]; sys.path[:0] = [S + '/shp', S + '/anh/venv/Lib/site-packages']
import numpy as np, cv2
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, linemerge
from shapely.strtree import STRtree
from shapely.prepared import prep
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = os.environ.get('O_RA') or os.path.join(G, 'khu', 'o'); os.makedirs(RA, exist_ok=True)
t = open(os.path.join(G, 'tools', 'data.js'), encoding='utf-8').read(); D = json.loads(t[t.index('window.PHOCO=') + 13:].rstrip().rstrip(';'))
pr = lambda a: [(a[i] / 10, a[i + 1] / 10) for i in range(0, len(a) - 1, 2)]
h = lambda a, b=0: (math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1
CO = 84; LE = 11 # cạnh lõi của ô, phần đi lấn sang ô bên
Q = Polygon([(a * 10, b * 10) for a, b in pr(D['quarter'])]).buffer(9)
# nối thêm các phố dẫn sang Nhà thờ, Hồ Gươm và Hàng Than (ngoài ranh giới phố cổ nhưng đi bộ liền nhau)
Q = unary_union([Q] + [Polygon(p).buffer(4) for p in ([(-409, 447), (-330, 560), (-300, 660), (-130, 700), (76, 700), (100, 640), (95, 500), (80, 390), (100, 240), (87, 180), (-20, 235), (-142, 287)], [(87, 180), (346, 192), (520, 153), (563, 148), (620, 300), (580, 330), (440, 320), (420, 420), (360, 420), (300, 290), (170, 260), (100, 250)], [(-345, -645), (-61, -732), (-150, -830), (-290, -920), (-370, -900)])]).buffer(3).buffer(-3); Q = Polygon(Q.exterior)
VUNG = Q.buffer(230)
OHO = ('2_4', '2_5', '3_5', '4_5'); KHO_ = box(174, 251, 412, 459) # bốn ô phủ phần hồ, đền Ngọc Sơn và quảng trường của khu vẽ tay Hồ Gươm: ngoài ranh giới phố cổ nhưng vẫn đi được
TEP = os.path.join(S, 'o-chuan.pkl'); GIU = 'HO VUON nha duong HE cot bien cay anh cao x0 z0 W H M DS'.split()
if sys.argv[2] == 'chuan':
    # ---- đường: bề rộng lòng đường suy từ khoảng hở thật giữa hai dãy nhà
    nha0 = [(b, Polygon(pr(b[5:])).buffer(0)) for b in D['b']]; nha0 = [(b, p) for b, p in nha0 if VUNG.intersects(p) and p.area > 3]
    cay_ = STRtree([p for _, p in nha0]); U0 = [p for _, p in nha0]
    duong = []
    for r in D['roads']:
        if r[2]: continue
        L = LineString(pr(r[4:]))
        if L.length < 1 or not L.intersects(VUNG): continue
        duong.append(dict(w=r[0] / 10, ft=r[3], n=D['names'][r[1]] if r[1] >= 0 else '', L=L))
    ho = {}
    for d in duong:
        if not d['n'] or d['w'] > 8.5: continue
        L = d['L']
        for s in np.arange(3, L.length - 2, 5):
            p, q = L.interpolate(s), L.interpolate(s + .5); dx, dz = (q.x - p.x) * 2, (q.y - p.y) * 2; k = 0
            for g in (1, -1):
                ray = LineString([(p.x, p.y), (p.x - dz * 16 * g, p.y + dx * 16 * g)]); c = [ray.intersection(U0[i]) for i in cay_.query(ray)]; c = [e.distance(p) for e in c if not e.is_empty]; k += min(c) if c else 16
            ho.setdefault(d['n'], []).append(k)
    RONG = {}
    for n, v in ho.items():
        g = float(np.median(v)); RONG[n] = g
    for d in duong:
        g = RONG.get(d['n'])
        if g and not d['ft'] and d['w'] <= 8.5: d['w'] = round(max(2.4, min(d['w'] if g < 14 else 8, g - 3.2 if g > 6.4 else g * .5)), 1)
    print('be rong', {n: (round(g, 1), [d['w'] for d in duong if d['n'] == n][0]) for n, g in sorted(RONG.items()) if n in ('Phố Hàng Mã', 'Phố Tạ Hiện', 'Phố Hàng Bạc', 'Phố Hàng Đào', 'Phố Lãn Ông', 'Phố Hàng Buồm', 'Ngõ Gạch', 'Ngõ Tạm Thương', 'Phố Hàng Bông')})
    loi = unary_union([d['L'].buffer(.95 if d['ft'] else max(1.3, d['w'] / 2 - .2)) for d in duong]) # lối đi có thật thì không nhà nào được chắn
    KHONG = []; VUON = []
    for w in D['water']: KHONG.append(Polygon(pr(w[1])).buffer(0))
    for p in D['parks']:
        q = p if isinstance(p[0], (int, float)) else p[-1]
        try:
            g = Polygon(pr(q[len(q) % 2:])).buffer(0); KHONG.append(g)
            if g.area > 60 and VUNG.intersects(g): VUON.append(g)
        except Exception: pass
    RAY = LineString(pr(D['rail'])); KHONG.append(RAY.buffer(13)); MOC = {m: Polygon(pr(v)) if len(v) > 6 else Point(*pr(v)[0]) for m, v in D['marks'].items()}
    KHONG += [p.buffer(14 if 'Tháp' in m else 6) for m, p in MOC.items()] + [Polygon([(-20, -790), (270, -480), (455, -145), (515, 10), (580, 150), (900, 150), (900, -900), (-20, -900)])]
    HO = unary_union([Polygon(pr(w[1]), [pr(v) for v in w[2:]]).buffer(0) for w in D['water'] if w[0] == 2])
    # ---- nhà
    nha = [] # [loại, tầng, mặt nạ, đa giác, mã]
    def matna(p, tren):
        m = 0; c = list(p.exterior.coords)[:-1]
        for i, a in enumerate(c[:30]):
            b = c[(i + 1) % len(c)]; l = math.dist(a, b)
            if l < 1.3: continue
            nx, nz = (b[1] - a[1]) / l, -(b[0] - a[0]) / l; x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            if p.contains(Point(x + nx * .05, z + nz * .05)): nx, nz = -nx, -nz
            ray = LineString([(x + nx * .1, z + nz * .1), (x + nx * 9, z + nz * 9)]); e = [ray.intersection(duong[k]['L']) for k in cayD.query(ray)]; e = [q.distance(Point(x, z)) for q in e if not q.is_empty]
            if e and not any(U0[k] is not tren and ray.intersects(U0[k]) and U0[k].distance(Point(x, z)) < min(e) and U0[k].intersection(ray).distance(Point(x, z)) < min(e) for k in cay_.query(ray)): m |= 1 << i
        return m
    moc_ = lambda n: print(n, round(time.time() - T0, 1), 's', flush=True)
    cayD = STRtree([d['L'] for d in duong]); sua = 0; lp = prep(loi)
    for b, p in nha0:
        ma = int(abs(b[5] * 7 + b[6] * 13)) % 1000003
        if lp.intersects(p) and p.intersection(loi).area > .05:
            q = p.difference(loi); sua += 1
            for g in getattr(q, 'geoms', [q]):
                g = g.simplify(.05)
                if g.geom_type == 'Polygon' and g.area > 5: g = Polygon(g.exterior); nha.append([b[0], b[1], matna(g, p), g, ma])
            continue
        nha.append([b[0], b[1], b[2], Polygon(pr(b[5:])), ma])
    print('nha', len(nha), 'gon lai vi lan loi di', sua)
    # phố rộng: tường cách tim đường tới 17 m vẫn là mặt tiền nếu nhìn thẳng ra đường xe chạy, ở giữa không có nhà nào
    XE = [d['L'] for d in duong if not d['ft'] and d['n']]; cayX = STRtree(XE); NH = [p for *_, p, _m in nha]; cayN = STRtree(NH); them = 0
    for q in nha:
        p = q[3]; c = list(p.exterior.coords)[:-1]; dg = 1 if p.exterior.is_ccw else -1
        if not Q.intersects(p.buffer(30)): continue
        for i, a in enumerate(c[:30]):
            b = c[(i + 1) % len(c)]; l = math.dist(a, b)
            if q[2] >> i & 1 or l < 2.6: continue
            nx, nz = (b[1] - a[1]) / l * dg, -(b[0] - a[0]) / l * dg; x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; ray = LineString([(x + nx * .1, z + nz * .1), (x + nx * 17, z + nz * 17)]); e = []
            for k in cayX.query(ray):
                g = ray.intersection(XE[k])
                if g.is_empty: continue
                u = XE[k].project(g.centroid); A, B = XE[k].interpolate(max(0, u - .5)), XE[k].interpolate(u + .5); w = A.distance(B) or 1
                if abs((B.x - A.x) * nx + (B.y - A.y) * nz) / w < .6: e.append(g.distance(Point(x, z)))
            if e and not any(NH[k] is not p and NH[k].intersects(ray) and NH[k].intersection(ray).distance(Point(x, z)) < min(e) for k in cayN.query(ray)): q[2] |= 1 << i; them += 1
    print('them mat tien pho rong', them)
    moc_('nha'); CH = [p.buffer(.12) for *_, p, _m in nha] + [d['L'].buffer(1.4 if d['ft'] else d['w'] / 2 + 1.1) for d in duong] + KHONG; CT = STRtree(CH); MOI = []; bu = 0; QB = prep(Q.buffer(70))
    vuong = lambda g: len(CT.query(g, predicate='intersects')) > 0 or any(g.intersects(q) for q in MOI if q.distance(g) == 0)
    for d in duong: # dữ liệu mở thiếu nhà ở mặt phố: xây bù chỗ trống, không lấn lối đi, vườn hoa, đường tàu
        if d['ft'] or not d['n'] or not d['L'].intersects(Q.buffer(50)) or 'Trần Nhật Duật' in d['n']: continue
        L = d['L']; g0 = RONG.get(d['n'], 12); o = max(d['w'] / 2 + 1.2, min(g0 / 2, d['w'] / 2 + 3.2))
        for sg in (1, -1):
            s = 1.
            while s < L.length - 3:
                e = min(s + 3.9 + 1.7 * h(s, sg + d['w']), L.length); a, b = L.interpolate(s), L.interpolate(e); l = a.distance(b)
                if l < 3: break
                nx, nz = -(b.y - a.y) / l * sg, (b.x - a.x) / l * sg; ok = 0
                for sau in (12, 8, 5.5):
                    P = [(a.x + nx * o, a.y + nz * o), (b.x + nx * o, b.y + nz * o), (b.x + nx * (o + sau), b.y + nz * (o + sau)), (a.x + nx * (o + sau), a.y + nz * (o + sau))]; g = Polygon(P)
                    if QB.contains(Point(P[0])) and not vuong(g): ok = 1; break
                if not ok: s += .8; continue
                m = 1
                if sum(P[i][0] * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * P[i][1] for i in range(4)) < 0: P = P[::-1]; m = 4
                u = h(s * 3.1, a.x); nha.append([[0, 1, 0, 2][int(h(a.y, s) * 4)], 2 + int(u * 3.4), m, Polygon(P), int(abs(P[0][0] * 70 + P[0][1] * 130)) % 1000003]); MOI.append(g.buffer(.02)); bu += 1; s = e + .06
    print('xay bu', bu); moc_('bu')
    # mặt nào có nhà khác án ngay trước (trong 1,3 m) thì không mở quán được: để tường trơn, tránh hiên và biển đâm xuyên nhà bên
    NH = [p for *_, p, _m in nha]; cayN = STRtree(NH); bit = 0
    for j, q in enumerate(nha):
        p = q[3]; c = list(p.exterior.coords)[:-1]; dg = 1 if p.exterior.is_ccw else -1
        for i, a in enumerate(c[:30]):
            b = c[(i + 1) % len(c)]; l = math.dist(a, b)
            if not q[2] >> i & 1 or l < 1.3: continue
            ux, uz = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, nz = uz * dg, -ux * dg; e = min(.35, l * .12)
            g = Polygon([(a[0] + ux * e + nx * .15, a[1] + uz * e + nz * .15), (b[0] - ux * e + nx * .15, b[1] - uz * e + nz * .15), (b[0] - ux * e + nx * 1.3, b[1] - uz * e + nz * 1.3), (a[0] + ux * e + nx * 1.3, a[1] + uz * e + nz * 1.3)])
            if sum(NH[k].intersection(g).area for k in cayN.query(g, predicate='intersects') if k != j) > .2 * g.area: q[2] &= ~(1 << i); bit += 1
    print('bo mat bi nha khac an', bit)
    # ---- vỉa hè
    CAU = RAY.buffer(3.4, cap_style=2); THAP = Point(-320.6, -675.2).buffer(11) # lòng đường không lấn vào chân cầu đá và tháp nước
    rd = unary_union([(d['L'].buffer(d['w'] / 2, 6).difference(CAU) if d['n'] in ('Phố Gầm Cầu', 'Phố Phùng Hưng', 'Đường Phùng Hưng') else d['L'].buffer(d['w'] / 2, 6)) for d in duong if not d['ft'] and d['w'] > 2]).buffer(2.2, 5).buffer(-2.2, 5).difference(THAP); he = VUNG.difference(rd).difference(HO).simplify(.1)
    HE = [g for g in getattr(he, 'geoms', [he]) if g.area > 1.5]
    # ---- cột điện, ngã tư, cây: tính chung cho cả khu nên ô nào cũng thấy như nhau
    UN = unary_union([p for *_, p, _m in nha]); UP_ = prep(UN); NT = STRtree([p for *_, p, _m in nha]); xaNha = lambda P: float(NT.geometries[NT.nearest(P)].distance(P)); VP = prep(VUNG); moc_('hop nha'); cot = []; ten = sorted({d['n'] for d in duong if d['n'] and not d['ft']})
    RDP = prep(rd.buffer(.12))
    for n in ten:
        g = linemerge([d['L'] for d in duong if d['n'] == n and not d['ft']]) if len([1 for d in duong if d['n'] == n and not d['ft']]) > 1 else [d['L'] for d in duong if d['n'] == n and not d['ft']][0]; w = [d['w'] for d in duong if d['n'] == n and not d['ft']][0]
        if w > 11: continue
        ben = 1 if h(len(n), sum(map(ord, n))) < .5 else -1
        for L in getattr(g, 'geoms', [g]):
            s = 6; tr = -1
            while s < L.length - 3:
                ok = 0
                for ds in (0, 2, -2, 4, -4, 6, -6):
                    k = max(1, min(L.length - 1, s + ds)); p, q = L.interpolate(k), L.interpolate(min(L.length, k + .5)); l = p.distance(q) or 1; dx, dz = (q.x - p.x) / l, (q.y - p.y) / l; x, z = p.x - dz * ben * (w / 2 + .42), p.y + dx * ben * (w / 2 + .42)
                    if RDP.contains(Point(x, z)) or UP_.contains(Point(x, z)) or not VP.contains(Point(x, z)) or any(abs(c[0] - x) + abs(c[1] - z) < 7 for c in cot): continue
                    cot.append([x, z, -dz * ben, dx * ben, tr, w]); tr = len(cot) - 1; ok = 1; break
                if not ok: tr = -1
                s += 25
    nut = {}
    for d in duong:
        if d['ft'] or not d['n']: continue
        c = list(d['L'].coords)
        for i, p in enumerate(c):
            k = (round(p[0], 1), round(p[1], 1))
            for j in (i - 1, i + 1):
                if 0 <= j < len(c): l = math.dist(p, c[j]) or 1; nut.setdefault(k, []).append((d['n'], (c[j][0] - p[0]) / l, (c[j][1] - p[1]) / l, d['w'], l))
    bien = []
    for (x, z), v in nut.items():
        if len({a[0] for a in v}) < 2: continue
        R0 = max(a[3] for a in v) / 2; co = set()
        for n, dx, dz, w, l in v:
            if n in co: continue
            for sg, xa in ((1, 1.6), (-1, 1.6), (1, 3), (-1, 3), (1, 5), (-1, 5)):
                u = R0 + xa; X, Z = x + dx * u - dz * sg * (w / 2 + .35), z + dz * u + dx * sg * (w / 2 + .35); P = Point(X, Z)
                if RDP.contains(P) or xaNha(P) < .12 or any(abs(b[0] - X) + abs(b[1] - Z) < 1.2 for b in bien): continue
                bien.append([X, Z, math.atan2(-dz * sg * -1, dx * sg * -1), n]); co.add(n); break
    cay = []
    for i in range(0, len(D['trees']), 3):
        x, z = D['trees'][i] / 10, D['trees'][i + 1] / 10; P = Point(x, z)
        if VP.contains(P) and not RDP.contains(P) and xaNha(P) > .5: cay.append([x, z, D['trees'][i + 2], 1 if i / 3 < D['realTrees'] else 0])
    # cây ven phố: dữ liệu mở ghi rất thiếu, nên phố nào hè đủ rộng thì trồng thêm (vị trí ước lượng)
    n0 = len(cay)
    for n in ten:
        if RONG.get(n, 0) < 13.6 or 'Trần Nhật Duật' in n: continue
        g = [d for d in duong if d['n'] == n and not d['ft']]; w = g[0]['w']; g = linemerge([d['L'] for d in g]) if len(g) > 1 else g[0]['L']
        for L in getattr(g, 'geoms', [g]):
            for ben in (1, -1):
                s = 9 + 9 * h(len(n), ben)
                while s < L.length - 8:
                    p, q = L.interpolate(s), L.interpolate(s + .5); x, z = p.x - (q.y - p.y) * 2 * ben * (w / 2 + .75), p.y + (q.x - p.x) * 2 * ben * (w / 2 + .75); P = Point(x, z); s += 15 + 15 * h(x, z)
                    if not VP.contains(P) or RDP.contains(P) or xaNha(P) < 1.5 or any(abs(c[0] - x) + abs(c[1] - z) < 2.5 for c in cot) or any(abs(c[0] - x) + abs(c[1] - z) < 6 for c in cay): continue
                    cay.append([x, z, round(70 + 60 * h(z, x)), 2])
    print('cay them', len(cay) - n0); print('cot', len(cot), 'bien pho', len(bien), 'cay', len(cay))
    # ---- nhìn thấy gì từ các lối đi: ảnh nền nhà 0,5 m một điểm, bắn tia quanh từng chỗ đứng
    moc_('cot, cay'); x0, z0, x1, z1 = [int(v) for v in VUNG.buffer(10).bounds]; M = 2; W, H = (x1 - x0) * M, (z1 - z0) * M; anh = np.full((H, W), -1, np.int32); cao = np.zeros(len(nha) + 1, np.float32)
    for i, (k, f, m, p, ma) in enumerate(nha):
        cv2.fillPoly(anh, [np.array([[round((a - x0) * M * 16), round((b - z0) * M * 16)] for a, b in p.exterior.coords], np.int32)], i, shift=4); cao[i] = f * 3.3 + 1.5
    di = unary_union([d['L'].buffer(1.2 if d['ft'] else d['w'] / 2 + 1) for d in duong]).intersection(Q); DIP = prep(di.difference(UN))
    DS = {}; tim_ = [d for d in duong]
    i0, j0 = math.floor(Q.bounds[0] / CO), math.floor(Q.bounds[1] / CO)
    for i in range(i0, math.ceil(Q.bounds[2] / CO)):
        for j in range(j0, math.ceil(Q.bounds[3] / CO)):
            loi_ = box(i * CO, j * CO, (i + 1) * CO, (j + 1) * CO); d_ = di.intersection(loi_).difference(UN)
            if d_.area < 25: continue
            DS[f'{i}_{j}'] = [round(d_.area), sorted({d['n'] for d in duong if d['n'] and d['L'].intersection(loi_).length > 6})]
    for q in OHO: DS.setdefault(q, [60, []])
    print('so o', len(DS), 'm2 di duoc', sum(v[0] for v in DS.values()))
    PH = {}; DG = [[30, 1, '', 260, 360, 214, 355, 203, 356]]; # cầu Thê Húc không có trong mạng đường của tools/data.js
    TX = sorted({d['n'] for d in duong if d['n']})
    for n in TX: # điểm giữa từng phố (phần nằm trong khu) để chọn phố trên bản đồ là tới đúng chỗ
        g = unary_union([d['L'] for d in duong if d['n'] == n]).intersection(Q); g = linemerge(g) if g.geom_type == 'MultiLineString' else g; L = max(getattr(g, 'geoms', [g]), key=lambda e: e.length)
        if L.length < 12: continue
        k = L.length / 2; p, q = L.interpolate(k), L.interpolate(k + 1); PH[n] = [round(p.x, 1), round(p.y, 1), round(q.x - p.x, 3), round(q.y - p.y, 3), round(sum(e.length for e in getattr(g, 'geoms', [g])))]
    for d in duong:
        if d['L'].intersects(Q.buffer(60)): DG.append([round(d['w'] * 10), d['ft'], d['n'], *[round(v) for q in d['L'].simplify(.6).coords for v in q[:2]]])
    pickle.dump({k: globals()[k] for k in GIU}, open(TEP, 'wb'))
    open(os.path.join(RA, 'ds.js'), 'w', encoding='utf-8', newline='').write('// Danh sách ô của tools/cat-o.py: [m2 đi được, các phố trong ô]\nwindow.DSO=' + json.dumps(dict(co=CO, le=LE, o=DS, p=PH, d=DG, nuoc=[[round(v / 10) for v in w[1]] for w in D['water'] if w[0] == 2], q=[[round(a), round(b)] for a, b in Q.simplify(1.5).exterior.coords]), ensure_ascii=False, separators=(',', ':')) + ';\n'); moc_('xong'); sys.exit()
globals().update(pickle.load(open(TEP, 'rb')))
di = unary_union([d['L'].buffer(1.2 if d['ft'] else d['w'] / 2 + 1) for d in duong]).intersection(Q); TREN = lambda a, b: anh[int((b - z0) * M), int((a - x0) * M)] >= 0; DIP = prep(di)
for q in OHO: DS.setdefault(q, [60, []])
CHON = sys.argv[3:]; CHON = [k for q, k in enumerate(DS) if q % int(CHON[0].split('/')[1]) == int(CHON[0].split('/')[0])] if '/' in CHON[0] else CHON
GOC = np.arange(720) * 2 * math.pi / 720; BUOC = np.arange(1, 480) * .5; RX, RZ = np.cos(GOC)[:, None] * BUOC, np.sin(GOC)[:, None] * BUOC
def nhin(x, z):
    X = ((x + RX - x0) * M).astype(np.int32).clip(0, W - 1); Z = ((z + RZ - z0) * M).astype(np.int32).clip(0, H - 1); a = anh[Z, X]; co = a >= 0; s = np.where(co, (cao[a] - 1.65) / BUOC, -9); tr = np.maximum.accumulate(s, 1); moi = co.copy(); moi[:, 1:] &= s[:, 1:] > tr[:, :-1]
    dau = np.where(co.any(1), co.argmax(1), 0); truoc = a[np.arange(len(a)), dau]; return np.unique(truoc[(truoc >= 0) & co.any(1)]), np.unique(a[moi])
dm = lambda ps, o: [round((v - o[k]) * 10) for q in ps for k, v in enumerate(q[:2])]; J = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
for id_, (dt, tn) in DS.items():
    if id_ not in CHON: continue
    i, j = map(int, id_.split('_')); o = ((i + .5) * CO, (j + .5) * CO); k = CO / 2 + LE; o_ = box(o[0] - k, o[1] - k, o[0] + k, o[1] + k); thay = {}; tren = set(); n_ = 0
    for a in np.arange(o[0] - k + 1, o[0] + k, 4.5):
        for b in np.arange(o[1] - k + 1, o[1] + k, 4.5):
            if TREN(a, b) or not (DIP.contains(Point(a, b)) or id_ in OHO and KHO_.contains(Point(a, b))): continue
            n_ += 1; tr, mo = nhin(a, b); tren.update(mo.tolist())
            for q in tr.tolist(): thay.setdefault(q, []).append((a, b))
    thua = []; muc = []; VX = box(o[0] - k - 45, o[1] - k - 45, o[0] + k + 45, o[1] + k + 45)
    for q, (kd, f, m, p, ma) in enumerate(nha):
        if q not in tren and q not in thay: continue
        c = list(p.exterior.coords)[:-1]; s = thay.get(q, []); gan = xa = xx = 0; dg = 1 if p.exterior.is_ccw else -1; dmin = min([math.dist(e, p.centroid.coords[0]) for e in s] or [999])
        for e, a in enumerate(c[:30]):
            if not m >> e & 1: continue
            b = c[(e + 1) % len(c)]; l = math.dist(a, b) or 1; nx, nz = (b[1] - a[1]) / l * dg, -(b[0] - a[0]) / l * dg; x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; r = [math.hypot(u - x, v - z) for u, v in s if (u - x) * nx + (v - z) * nz > .3]
            if r and min(r) < 30: gan |= 1 << e
            elif r and min(r) < 175:
                xa |= 1 << e
                if min(r) > 58: xx |= 1 << e
        thua.append([kd, f, gan | xa, *dm(c, o)]); muc.append([gan, 2 if dmin < 28 else 1 if dmin < 80 else 0, ma, xx])
    B = box(o[0] - k - 150, o[1] - k - 150, o[0] + k + 150, o[1] + k + 150); he_ = []
    for g in HE:
        g = g.intersection(B)
        for g in getattr(g, 'geoms', [g]):
            if g.geom_type == 'Polygon' and g.area > 1: he_.append([dm(list(r.coords)[:-1], o) for r in [g.exterior, *g.interiors]])
    vuon = []
    for g in VUON:
        g = g.intersection(B)
        for g in getattr(g, 'geoms', [g]):
            if g.geom_type == 'Polygon' and g.area > 8: vuon.append(dm(list(g.exterior.coords)[:-1], o))
    tim = []
    for d in duong:
        g = d['L'].intersection(B)
        for g in getattr(g, 'geoms', [g]):
            if g.geom_type == 'LineString' and g.length > .5: tim.append([round(d['w'] * 10), d['ft'], d['n'], *dm(g.coords, o)])
    V2 = o_.buffer(55); ct = [c for c in range(len(cot)) if V2.contains(Point(cot[c][:2]))]; ix = {c: a for a, c in enumerate(ct)}
    out = dict(o=o, id=id_, pho=tn, he=he_, vuon=vuon, ho=[[dm(list(r.coords)[:-1], o) for r in [g.exterior, *g.interiors]] for g in getattr(HO.intersection(B), 'geoms', [HO.intersection(B)]) if g.geom_type == 'Polygon' and g.area > 20], tim=tim, cot=[[round(cot[c][0] - o[0], 2), round(cot[c][1] - o[1], 2), round(cot[c][2], 3), round(cot[c][3], 3), ix.get(cot[c][4], -1), c, cot[c][5]] for c in ct], bien=[[round(b[0] - o[0], 2), round(b[1] - o[1], 2), round(b[2], 3), b[3]] for b in bien if VX.contains(Point(b[:2]))], cay=[[round(c[0] - o[0], 1), round(c[1] - o[1], 1), c[2], c[3]] for c in cay if V2.contains(Point(c[:2]))])
    s = f'// Ô {id_}, cắt từ tools/data.js bằng tools/cat-o.py. © những người đóng góp OpenStreetMap, giấy phép ODbL.\nwindow.THUA={J(thua)};\nwindow.MUC={J(muc)};\nwindow.KHUDAT={J(out)};\n'
    open(os.path.join(RA, id_ + '.js'), 'w', encoding='utf-8', newline='').write(s)
    print(id_, 'dung', n_, 'nha', len(thua), 'mat gan', sum(bin(m[0]).count('1') for m in muc), 'mat xa', sum(bin(t_[2]).count('1') for t_ in thua) - sum(bin(m[0]).count('1') for m in muc), 'he', len(he_), 'tim', len(tim), 'cot', len(ct), 'bien', len(out['bien']), 'cay', len(out['cay']), len(s))
