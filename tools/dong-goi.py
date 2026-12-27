# Gói mã nguồn cảnh vào ma/goi.js để trang chính đưa được vào khung riêng (trang mở thẳng từ ổ đĩa không đọc tệp bằng cách khác được).
# Sửa bất cứ tệp nào trong ma/, khu/*.js, khu/nghe/, khu/moc/ thì chạy lại: python tools/dong-goi.py
import json, os, glob, sys; sys.stdout.reconfigure(encoding='utf-8')
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); d = lambda f: open(os.path.join(G, f), encoding='utf-8').read()
r = {f: d(f + '.js') for f in ['ma/hang-quan', 'ma/pho-chung', 'ma/khu-chung', 'ma/canh', 'ma/ghep', 'ma/tho', *['khu/' + k for k in ('o-quan-chuong', 'nha-tho', 'ho-guom', 'dong-xuan', 'ta-hien')]]}
for n in ('nghe', 'moc'): r[n] = [d(os.path.relpath(f, G)) for f in sorted(glob.glob(os.path.join(G, 'khu', n, '*.js')))]
import base64 # thư viện và phông chữ để sẵn trong máy (ma/thu-vien), mở trang không cần mạng
T = os.path.join(G, 'ma', 'thu-vien'); r['thu'] = [open(os.path.join(T, f), encoding='utf-8').read() for f in ('three.module.min.js', 'BufferGeometryUtils.js')]
r['phong'] = [['url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(T, f), 'rb').read()).decode() + ')', w, u] for f, w, u in json.load(open(os.path.join(T, 'phong.json')))]
open(os.path.join(G, 'ma', 'goi.js'), 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/dong-goi.py, đừng sửa tay.\nwindow.GOI=' + json.dumps(r, ensure_ascii=False).replace('</', '<\\/') + ';\n')
print('ma/goi.js', round(os.path.getsize(os.path.join(G, 'ma', 'goi.js')) / 1024), 'KB', len(r['nghe']), 'tệp nghề', len(r['moc']), 'công trình')
