# Toạ độ chung của năm khu vẽ tay (gốc, hướng trục x) và danh sách nơi đến: ghi ma/noi-den.js
# Dùng: python -I tools/noi-den.py <thư mục có shp>
import sys, os, re, json, math
sys.stdout.reconfigure(encoding='utf-8'); G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); s = open(os.path.join(G, 'tools', 'cat-khu.py'), encoding='utf-8').read(); sys.argv = ['x', sys.argv[1]]
s = s[:s.index('def cat(k, c):')].replace('os.path.abspath(__file__)', repr(os.path.join(os.path.abspath(G), 'tools', 'x'))); exec(s)
w, b = complex(.98400, .17800), complex(-239.33, 330.97) # Ô Quan Chưởng: riêng = w*(x+iz)+b
z0 = -b / w; K['o-quan-chuong'] = dict(o=(z0.real, z0.imag), x=(w.real, -w.imag))
TEN = {'o-quan-chuong': 'Ô Quan Chưởng', 'nha-tho': 'Nhà thờ Lớn', 'ho-guom': 'Hồ Gươm', 'dong-xuan': 'Chợ Đồng Xuân', 'ta-hien': 'Tạ Hiện'}; A = {}; N = []
for k, t in TEN.items():
    m = open(os.path.join(G, 'khu', k + '.js'), encoding='utf-8').read(); c = K[k]; l = math.hypot(*c['x']); ux, uz = c['x'][0] / l, c['x'][1] / l
    di = [float(v) for v in re.search(r'bien_: \[([^\]]*)\]', m).group(1).split(',')]; bd = re.search(r'batDau: \{([^}]*)\}', m).group(1); q = {a: float(v) for a, v in re.findall(r'(\w+): (-?[\d.]+)', bd)}
    A[k] = dict(o=[round(v, 3) for v in c['o']], x=[round(ux, 5), round(uz, 5)], di=di); x, z = q['x'], q.get('z', 0)
    N.append(dict(id=k, ten=t, toi=[round(c['o'][0] + x * ux - z * uz, 2), round(c['o'][1] + x * uz + z * ux, 2), round(q.get('yaw', 0) + math.atan2(uz, ux), 4), q.get('pit', .08)])); print(k, A[k], N[-1]['toi'])
open(os.path.join(G, 'ma', 'noi-den.js'), 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/noi-den.py\nwindow.KHUTAY=' + json.dumps(A) + ';\nwindow.DIEMDEN=' + json.dumps(N, ensure_ascii=False) + ';\n')
# công trình riêng: chỗ đứng nhìn ra mặt chính (mục goc trong khu/moc/*.js)
import glob
CT = []
for f in sorted(glob.glob(os.path.join(G, 'khu', 'moc', '*.js'))):
    m = open(f, encoding='utf-8').read()
    for t, x, z, a in re.findall(r"ten: '([^']+)', the: \[(-?[\d.]+), (-?[\d.]+)\].*?goc: \[(\[[^\]]*\], \[[^\]]*\])\]", m, re.S):
        e, d = json.loads('[' + re.sub(r'(?<![\d])\.', '0.', a) + ']'); x, z = float(x), float(z); CT.append(dict(ten=t, the=[x, z], toi=[round(x + e[0], 2), round(z + e[2], 2), round(math.atan2(d[2] - e[2], d[0] - e[0]), 4), .16])); print(CT[-1])
CT.append(dict(ten='Vòm cầu Phùng Hưng', the=[-400.7, -480.7], toi=[-399.1, -469.5, -1.39, .1]))
open(os.path.join(G, 'ma', 'noi-den.js'), 'a', encoding='utf-8', newline='').write('window.CONGTRINH=' + json.dumps(CT, ensure_ascii=False) + ';\n')
