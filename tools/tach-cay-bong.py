# Tạo khu/cay.js và khu/nha-bong.js từ kết quả phần chung của tools/cat-o.py.
# Dùng: python tools/tach-cay-bong.py <thư mục nháp có o-chuan.pkl>      (chạy sau: python tools/cat-o.py <thư mục nháp> chuan)
import sys, os, json, pickle
S = sys.argv[1]; sys.path[:0] = [S + '/shp', S + '/anh/venv/Lib/site-packages']
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = os.environ.get('CAY_RA') or os.path.join(G, 'khu')
d = pickle.load(open(os.path.join(S, 'o-chuan.pkl'), 'rb')); OSM = '© những người đóng góp OpenStreetMap, giấy phép ODbL.'; J = lambda v: json.dumps(v, separators=(',', ':'))
ghi = lambda f, s: open(os.path.join(RA, f), 'w', encoding='utf-8', newline='').write(s)
ghi('cay.js', f'// Mọi cây xanh của khu (mét x 10, toạ độ chung), tách từ kết quả của tools/cat-o.py. {OSM}\nwindow.CAY={J([round(v * 10) for c in d["cay"] for v in c[:2]])};\n')
L = []
for (kd, f, m, p, ma), h in zip(d['nha'], d['cao']):
    q = p.simplify(.5); q = q if q.geom_type == 'Polygon' and len(q.exterior.coords) > 3 else p; c = list(q.exterior.coords)[:-1]
    if len(c) < 3 or p.area < 6: continue
    if q.exterior.is_ccw: c = c[::-1]
    L.append([round(float(h) * 10), *[round(v * 10) for a in c for v in a[:2]]])
ghi('nha-bong.js', f'// Hình nền và chiều cao (dm) của mọi ngôi nhà, chỉ dùng để tính bóng cho những nhà khuất sau dãy mặt phố. Tách từ kết quả của tools/cat-o.py. {OSM}\nwindow.NHABONG={J(L)};\n')
print(len(d['cay']), 'cây', len(L), 'nhà')
