# Gói mã nguồn cảnh vào ma/goi.js để trang chính đưa được vào khung riêng (trang mở thẳng từ ổ đĩa không đọc tệp bằng cách khác được).
# Sửa bất cứ tệp nào trong ma/, khu/*.js, khu/nghe/, khu/moc/ thì chạy lại: python tools/dong-goi.py
import json, os, glob, sys; sys.stdout.reconfigure(encoding='utf-8')
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); d = lambda f: open(os.path.join(G, f), encoding='utf-8').read()
r = {f: d(f + '.js') for f in ['ma/hang-quan', 'ma/pho-chung', 'ma/khu-chung', 'ma/canh', 'ma/nguoi', 'ma/ghep', 'ma/tho', *['khu/' + k for k in ('o-quan-chuong', 'nha-tho', 'ho-guom', 'dong-xuan', 'ta-hien')]]}
for n in ('nghe', 'moc'): r[n] = [d(os.path.relpath(f, G)) for f in sorted(glob.glob(os.path.join(G, 'khu', n, '*.js')))]
# cây, bụi quanh hồ: khu vẽ tay Hồ Gươm và bản gọn (khu/moc/ho-guom.js) dùng chung một danh sách, đi từ bờ này sang bờ kia cây không đổi chỗ.
# Cây có trong khu/cay.js thì ô phố trồng bằng tree() cao 8,5 + 5,5u mét: ghi cỡ theo đúng chiều cao ấy
import re, math
def cay_ho():
    m = d('khu/moc/ho-guom.js'); lay = lambda t, s: json.loads(re.search(t + r'(\[[^\]]*\])', s).group(1))
    # cây ước lượng (danh sách CAY) lọt vào nền nhà thì bỏ, lấn xuống lòng đường thì đẩy lên mép vỉa hè; cây của OpenStreetMap giữ nguyên chỗ
    from shapely.geometry import Point, Polygon, LineString; from shapely.strtree import STRtree
    D = json.loads(re.search(r'window\.DSO=(\{.*\});', d('khu/o/ds.js'), re.S).group(1)); nha = []
    for i, j in ((i, j) for i in range(-3, 8) for j in range(0, 13)):
        if not os.path.exists(os.path.join(G, f'khu/o/{i}_{j}.js')): continue
        for h in json.loads(re.search(r'THUA=(\[.*?\]\]);', d(f'khu/o/{i}_{j}.js'), re.S).group(1)):
            p = Polygon([(h[k] / 10 + (i + .5) * D['co'], h[k + 1] / 10 + (j + .5) * D['co']) for k in range(3, len(h), 2)]).buffer(0)
            if p.area > 1: nha.append(p)
    duong = [(LineString(list(zip(p[::2], p[1::2]))), w / 20 + .5) for w, ft, t, *p in D['d'] if not ft and len(p) > 3]; TN, TD = STRtree(nha), STRtree([q[0] for q in duong])
    def cho_dung(x, z):
        for _ in range(4):
            q = Point(x, z); s = [duong[k] for k in TD.query(q.buffer(14))]; s = [(g, w) for g, w in s if g.distance(q) < w - .01]
            if not s: break
            g, w = s[0]; c = g.interpolate(g.project(q)); l = c.distance(q)
            if l < .1: return None
            x = c.x + (x - c.x) / l * w; z = c.y + (z - c.y) / l * w
        q = Point(x, z); return None if any(nha[k].contains(q) for k in TN.query(q)) or any(g.distance(q) < w - .1 for g, w in duong) else (round(x, 1), round(z, 1))
    C, B, K = lay(r'\nCAY: ', m), lay(r'\nBU: ', m), lay(r'window\.CAY=', d('khu/cay.js')); K = [(K[i] / 10, K[i + 1] / 10) for i in range(0, len(K), 2)]; r = []; T = {}; J = []
    for k in K: # như cayThua trong ma/khung.js
        if all(math.hypot(k[0] - q[0], k[1] - q[1]) >= 5 for q in J): J.append(k)
    K = J; bo = 0
    for i in range(0, len(C), 4):
        x, z, l, s = C[i] / 10, C[i + 1] / 10, C[i + 2], C[i + 3] / 100; k = min(K, key=lambda q: math.hypot(q[0] - x, q[1] - z))
        if math.hypot(k[0] - x, k[1] - z) < 5: T.setdefault(k, l)
        elif q := cho_dung(x, z): r.append([*q, l, s])
        else: bo += 1
    H = lay(r'\nHO: ', m); H = [(H[i] / 10, H[i + 1] / 10) for i in range(0, len(H), 2)]
    for k in K: # cây phố ở sát bờ hồ mà danh sách quanh hồ chưa có
        if k not in T and min(math.hypot(k[0] - h[0], k[1] - h[1]) for h in H) < 24: T[k] = 1
    for (x, z), l in T.items(): l = 1 if l == 9 else l; v = math.sin(x * 12.9898 + z * 78.233) * 43758.5453; r.append([x, z, l, round((8.5 + 5.5 * (v - math.floor(v))) / (13, 14, 12, 11)[l], 2), 1]) # 1: cây phố; ho: bờ hồ
    print('cây hồ', len(r), 'cây, bỏ', bo, 'cây lọt vào nhà hoặc giữa đường')
    return 'window.CAYHO=' + json.dumps({'ho': H, 'cay': r, 'bu': [[B[i] / 10, B[i + 1] / 10, B[i + 2] / 100] for i in range(0, len(B), 3)]}, separators=(',', ':')) + ';\n'
CH = cay_ho(); open(os.path.join(G, 'khu', 'cay-ho.js'), 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/dong-goi.py, đừng sửa tay. Lúc dựng thì lấy từ ma/goi.js; tệp này để ma/khung.js biết cây nào khu Hồ Gươm đã trồng, và cho tools/xem-o.html.\n' + CH); r['khu/ho-guom'] = CH + r['khu/ho-guom']; r['moc'] = [CH + f if 'Bờ hồ Hoàn Kiếm' in f else f for f in r['moc']]
import base64 # thư viện và phông chữ để sẵn trong máy (ma/thu-vien), mở trang không cần mạng
T = os.path.join(G, 'ma', 'thu-vien'); r['thu'] = [open(os.path.join(T, f), encoding='utf-8').read() for f in ('three.module.min.js', 'BufferGeometryUtils.js')]
r['phong'] = [['url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(T, f), 'rb').read()).decode() + ')', w, u] for f, w, u in json.load(open(os.path.join(T, 'phong.json')))]
open(os.path.join(G, 'ma', 'goi.js'), 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/dong-goi.py, đừng sửa tay.\nwindow.GOI=' + json.dumps(r, ensure_ascii=False).replace('</', '<\\/') + ';\n')
print('ma/goi.js', round(os.path.getsize(os.path.join(G, 'ma', 'goi.js')) / 1024), 'KB', len(r['nghe']), 'tệp nghề', len(r['moc']), 'công trình')
