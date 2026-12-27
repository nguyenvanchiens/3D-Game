# Cắt dữ liệu một khu từ data.js (OpenStreetMap, ODbL) sang hệ toạ độ riêng của khu: khu/<tên>-dat.js
# Dùng: python tools/cat-khu.py <thư mục chứa shapely> [tên khu ...]
import sys, os, json, math
sys.path.insert(0, sys.argv[1])
from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely.ops import unary_union
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
t = open(os.path.join(G, 'tools', 'data.js'), encoding='utf-8').read(); D = json.loads(t[t.index('window.PHOCO=') + 13:].rstrip().rstrip(';'))
pr = lambda a: [(a[i] / 10, a[i + 1] / 10) for i in range(0, len(a) - 1, 2)]
NT = Polygon(pr(D['marks']['Nhà thờ Lớn'])).minimum_rotated_rectangle; DX = Polygon(pr(D['marks']['Chợ Đồng Xuân']))
def canh(P, tới, dài=(12, 999)):  # cạnh của hình chữ nhật bao gần điểm "tới" nhất: trả về tâm cạnh, hướng ra ngoài
    c = list(P.exterior.coords)[:-1]; b = None
    for i in range(len(c)):
        a, d = c[i], c[(i + 1) % len(c)]; m = ((a[0] + d[0]) / 2, (a[1] + d[1]) / 2); l = math.dist(a, d)
        if not dài[0] < l < dài[1]: continue
        k = LineString([a, d]).distance(Point(tới))
        if b is None or k < b[0]: b = (k, m, a, d, l)
    _, m, a, d, l = b; n = ((d[1] - a[1]) / l, -(d[0] - a[0]) / l); q = P.centroid
    if (m[0] - q.x) * n[0] + (m[1] - q.y) * n[1] < 0: n = (-n[0], -n[1])
    return m, n, l
f1 = canh(NT, (-97, 569), (12, 40)); f2 = canh(DX.minimum_rotated_rectangle, (-172, -440))
K = {
 'nha-tho': dict(o=f1[0], x=f1[1], R=172, rong={}, bu=5, cam=[(-78, -21, 47, 20)], san=[[(3, -27), (46.5, -27), (44, 17), (8, 21), (-60, 20), (-72, 8), (-72, -8), (-62, -17.2), (3, -17.2)]]),
 'dong-xuan': dict(o=f2[0], x=f2[1], R=125, rong={'Phố Đồng Xuân': 13}, bu=5, cam=[(-100, -46, 3, 48)]),
 'ta-hien': dict(o=(172.1, -78.8), x=(-15.8, -58.7), R=105, rong={'Phố Tạ Hiện': 4.4, 'Phố Lương Ngọc Quyến': 5.4}, bu=5, cam=[]),
 'ho-guom': dict(o=(262, 355), x=(1, 0), R=430, ven=62, rong={}),
}
def cat(k, c):
    ux, uz = c['x']; l = math.hypot(ux, uz); ux /= l; uz /= l; ox, oz = c['o']
    T = lambda p: ((p[0] - ox) * ux + (p[1] - oz) * uz, -(p[0] - ox) * uz + (p[1] - oz) * ux)
    dm = lambda ps: [round(v * 10) for q in ps for v in q]; R = c['R']; vung = Point(0, 0).buffer(R + 40, 24)
    ho = [Polygon([T(q) for q in pr(w[1])]).buffer(0) for w in D['water'] if c.get('ven') and w[0] == 2]
    thua = []; nha = []
    for b in D['b']:
        p = [T(q) for q in pr(b[5:])]; x = sum(q[0] for q in p) / len(p); z = sum(q[1] for q in p) / len(p)
        if ho and math.hypot(x, z) > 120 and min(h.distance(Point(x, z)) for h in ho) > c['ven']: continue
        if math.hypot(x, z) < R: thua.append([b[0], b[1], b[2], *dm(p)]); nha.append(Polygon(p).buffer(0))
    tim = []; buf = []
    for r in D['roads']:
        if r[2]: continue
        p = [T(q) for q in pr(r[4:])]; L = LineString(p)
        if L.distance(Point(0, 0)) > R + 40 or L.length < 1: continue
        n = D['names'][r[1]] if r[1] >= 0 else ''; w = c['rong'].get(n, r[0] / 10); L = L.intersection(vung)
        for g in getattr(L, 'geoms', [L]):
            if g.geom_type != 'LineString' or g.is_empty: continue
            tim.append([round(w * 10), r[3], n, *dm(g.coords)])
            if not r[3] and w > 3.5: buf.append(g.buffer(w / 2, 6))
    rd = unary_union(buf + [Polygon(q) for q in c.get('san', [])]).buffer(2.2, 5).buffer(-2.2, 5); he = vung.difference(rd)
    nuoc = []
    for w in D['water']:
        P = Polygon([T(q) for q in pr(w[1])], [[T(q) for q in pr(h)] for h in w[2:]]).buffer(0).intersection(Point(0, 0).buffer(R + 300, 24))
        if not P.is_empty and P.distance(Point(0, 0)) < R:
            for g in getattr(P, 'geoms', [P]): nuoc.append(g); he = he.difference(g)
    if c.get('bu'):  # dữ liệu mở thiếu nhà: xây bù mặt phố còn trống
        h = lambda a, b=0: (math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1; chan = unary_union([g.buffer(.12) for g in nha] + [rd.buffer(1.2)] + [Polygon([(a, b), (c1, b), (c1, d), (a, d)]) for a, b, c1, d in c['cam']]); n0 = len(thua)
        for w, ft, n, *q in tim:
            if ft or w < 50 or not n: continue
            L = LineString([(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)])
            for sg in (1, -1):
                s_ = 1.
                while s_ < L.length - 3:
                    rg = 3.9 + 1.7 * h(s_, sg + w); s1 = min(s_ + rg, L.length); a, b = L.interpolate(s_), L.interpolate(s1); l = a.distance(b)
                    if l < 3: break
                    dx, dz = (b.x - a.x) / l, (b.y - a.y) / l; nx, nz = -dz * sg, dx * sg; o = w / 20 + 2.5; ok = 0
                    for sau in (12, 8, 5.5):
                        P = [(a.x + nx * o, a.y + nz * o), (b.x + nx * o, b.y + nz * o), (b.x + nx * (o + sau), b.y + nz * (o + sau)), (a.x + nx * (o + sau), a.y + nz * (o + sau))]; g = Polygon(P)
                        if math.hypot(*P[0]) < R and not g.intersects(chan): ok = 1; break
                    if not ok: s_ += .8; continue
                    m = 1
                    if sum(P[i][0] * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * P[i][1] for i in range(4)) < 0: P = P[::-1]; m = 4
                    u = h(s_ * 3.1, a.x); thua.append([[0, 1, 0, 2][int(h(a.y, s_) * 4)], 2 + int(u * 3.4), m, *dm(P)]); nha.append(g); chan = chan.union(g.buffer(.02)); s_ = s1 + .06
        print('   xay bu', len(thua) - n0)
    he = he.simplify(.12); G_ = [g for g in getattr(he, 'geoms', [he]) if g.area > 1.5]
    cay = [];
    for i in range(0, len(D['trees']), 3):
        q = T((D['trees'][i] / 10, D['trees'][i + 1] / 10))
        if math.hypot(*q) < R: cay.append([round(q[0], 1), round(q[1], 1), D['trees'][i + 2], 1 if i / 3 < D['realTrees'] else 0])
    marks = {m: dm([T(q) for q in pr(v)]) for m, v in D['marks'].items() if math.dist(T(pr(v)[0]), (0, 0)) < R + 60}
    ring = lambda g: [dm(list(g.exterior.coords)[:-1]), *[dm(list(h.coords)[:-1]) for h in g.interiors if Polygon(h).area > .5]]
    J = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    th = T(pr(D['theHuc'])[0]) + T(pr(D['theHuc'])[1])
    out = f"// Dữ liệu khu {k} cắt từ data.js bằng tools/cat-khu.py. © những người đóng góp OpenStreetMap, giấy phép ODbL. Toạ độ đềximét.\nwindow.THUA={J(thua)};\nwindow.KHUDAT={{goc:{J(round(math.atan2(uz, ux), 4))},he:{J([ring(g) for g in G_])},tim:{J(tim)},cay:{J(cay)},nuoc:{J([ring(g) for g in nuoc])},moc:{J(marks)},theHuc:{J([round(v,1) for v in th])}}};\n"
    open(os.path.join(G, 'khu', k + '-dat.js'), 'w', encoding='utf-8', newline='').write(out)
    print(k, 'nha', len(thua), 'he', len(G_), 'tim', len(tim), 'cay', len(cay), 'nuoc', len(nuoc), len(out), 'goc', round(math.degrees(math.atan2(uz, ux)), 1), {m.encode('ascii','ignore').decode(): [round(v/10,1) for v in q[:24]] for m, q in marks.items()})
    # khoảng hở thật giữa hai dãy nhà dọc các phố chính
    U = unary_union(nha)
    for w, ft, n, *q in tim:
        if ft or not n: continue
        L = LineString([(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)])
        if L.length < 25 or L.distance(Point(0, 0)) > 60: continue
        a = []
        for s in range(4, int(L.length) - 4, 6):
            p, p2 = L.interpolate(s), L.interpolate(s + 1); dx, dz = p2.x - p.x, p2.y - p.y; h = []
            for sg in (1, -1):
                ry = LineString([(p.x, p.y), (p.x - dz * 25 * sg, p.y + dx * 25 * sg)]).intersection(U); h.append(25 if ry.is_empty else ry.distance(p))
            a.append(h)
        md = lambda v: sorted(v)[len(v) // 2]
        if a: print('   ', n.encode('ascii', 'ignore').decode(), 'dai', round(L.length), 'trai/phai', round(md([h[0] for h in a]), 1), round(md([h[1] for h in a]), 1), 'tu', [round(v/10) for v in q[:2]], 'den', [round(v/10) for v in q[-2:]])
for k in (sys.argv[2:] or K): cat(k, K[k])
