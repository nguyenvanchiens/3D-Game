# Gói mã nguồn cảnh vào ma/goi.js để trang chính đưa được vào khung riêng (trang mở thẳng từ ổ đĩa không đọc tệp bằng cách khác được).
# Sửa bất cứ tệp nào trong ma/, khu/*.js, khu/nghe/, khu/moc/ thì chạy lại: python tools/dong-goi.py
import json, os, glob, sys; sys.stdout.reconfigure(encoding='utf-8')
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); d = lambda f: open(os.path.join(G, f), encoding='utf-8').read()
r = {f: d(f + '.js') for f in ['ma/hang-quan', 'ma/pho-chung', 'ma/khu-chung', 'ma/canh', 'ma/ghep', 'ma/tho', *['khu/' + k for k in ('o-quan-chuong', 'nha-tho', 'ho-guom', 'dong-xuan', 'ta-hien')]]}
for n in ('nghe', 'moc'): r[n] = [d(os.path.relpath(f, G)) for f in sorted(glob.glob(os.path.join(G, 'khu', n, '*.js')))]
# cây, bụi quanh hồ: khu vẽ tay Hồ Gươm và bản gọn (khu/moc/ho-guom.js) dùng chung một danh sách, đi từ bờ này sang bờ kia cây không đổi chỗ.
# Cây có trong khu/cay.js thì ô phố trồng bằng tree() cao 8,5 + 5,5u mét: ghi cỡ theo đúng chiều cao ấy
import re, math
def cay_ho():
    m = d('khu/moc/ho-guom.js'); lay = lambda t, s: json.loads(re.search(t + r'(\[[^\]]*\])', s).group(1))
    C, B, K = lay(r'\nCAY: ', m), lay(r'\nBU: ', m), lay(r'window\.CAY=', d('khu/cay.js')); K = [(K[i] / 10, K[i + 1] / 10) for i in range(0, len(K), 2)]; r = []; T = {}; J = []
    for k in K: # như cayThua trong ma/khung.js
        if all(math.hypot(k[0] - q[0], k[1] - q[1]) >= 5 for q in J): J.append(k)
    K = J
    for i in range(0, len(C), 4):
        x, z, l, s = C[i] / 10, C[i + 1] / 10, C[i + 2], C[i + 3] / 100; k = min(K, key=lambda q: math.hypot(q[0] - x, q[1] - z))
        if math.hypot(k[0] - x, k[1] - z) >= 5: r.append([x, z, l, s])
        elif k not in T: T[k] = l
    H = lay(r'\nHO: ', m); H = [(H[i] / 10, H[i + 1] / 10) for i in range(0, len(H), 2)]
    for k in K: # cây phố ở sát bờ hồ mà danh sách quanh hồ chưa có
        if k not in T and min(math.hypot(k[0] - h[0], k[1] - h[1]) for h in H) < 24: T[k] = 1
    for (x, z), l in T.items(): l = 1 if l == 9 else l; v = math.sin(x * 12.9898 + z * 78.233) * 43758.5453; r.append([x, z, l, round((8.5 + 5.5 * (v - math.floor(v))) / (13, 14, 12, 11)[l], 2)])
    return 'window.CAYHO=' + json.dumps({'cay': r, 'bu': [[B[i] / 10, B[i + 1] / 10, B[i + 2] / 100] for i in range(0, len(B), 3)]}, separators=(',', ':')) + ';\n'
CH = cay_ho(); r['khu/ho-guom'] = CH + r['khu/ho-guom']; r['moc'] = [CH + f if 'Bờ hồ Hoàn Kiếm' in f else f for f in r['moc']]
import base64 # thư viện và phông chữ để sẵn trong máy (ma/thu-vien), mở trang không cần mạng
T = os.path.join(G, 'ma', 'thu-vien'); r['thu'] = [open(os.path.join(T, f), encoding='utf-8').read() for f in ('three.module.min.js', 'BufferGeometryUtils.js')]
r['phong'] = [['url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(T, f), 'rb').read()).decode() + ')', w, u] for f, w, u in json.load(open(os.path.join(T, 'phong.json')))]
open(os.path.join(G, 'ma', 'goi.js'), 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/dong-goi.py, đừng sửa tay.\nwindow.GOI=' + json.dumps(r, ensure_ascii=False).replace('</', '<\\/') + ';\n')
print('ma/goi.js', round(os.path.getsize(os.path.join(G, 'ma', 'goi.js')) / 1024), 'KB', len(r['nghe']), 'tệp nghề', len(r['moc']), 'công trình')
