# python tools/dang-nguoi.py <thư mục nháp> : lấy dáng đi, dáng đứng của người thật (CMU Motion Capture Database, mocap.cs.cmu.edu, dùng tự do) trong <thư mục nháp>/cmu/bvh/*.bvh, cắt mỗi người một chu kỳ bước đều nhất, ghi ma/nguoi-dang.js.
# Mỗi khớp là hướng toàn cục so với dáng nghỉ, dạng quaternion, đã xoay cho người đi về phía +z. ma/nguoi.js tự áp vào từng kiểu người.
import sys, os, json, base64
import numpy as np
S = sys.argv[1]; XEM = len(sys.argv) > 2
XUONG = ['Hips', 'Spine', 'Spine1', 'Neck1', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'] # cùng thứ tự với xương trong tools/nguoi.py
DI = '02_01 05_01 06_01 07_01 07_04 08_01 08_11 104_02 12_01 113_25 114_13 137_29 15_01 16_15 16_33 32_01 35_01 35_10 36_02 37_01 38_01 39_01 43_01 45_01 46_01 47_01 49_01 55_04 69_01 81_02 82_08 82_11 91_29 91_31 91_36 91_27 105_29 111_34 104_35 26_01 27_01 29_01'.split()
DUNG = '40_10 40_11 111_28 113_21 77_02 82_08'.split(); N = 32; HZ = 12

def doc(p):
    L = open(p, encoding='latin1').read().split('\n'); ten, cha, off, kenh, ng, i, cur = [], [], [], [], [], 0, None
    while not L[i].startswith('MOTION'):
        t = L[i].split(); i += 1
        if not t: continue
        if t[0] in ('ROOT', 'JOINT'): ten.append(t[1]); cha.append(ng[-1] if ng else -1); off.append(None); kenh.append([]); cur = len(ten) - 1
        elif t[0] == 'End': cur = None
        elif t[0] == '{': ng.append(cur)
        elif t[0] == '}': ng.pop()
        elif t[0] == 'OFFSET' and cur is not None: off[cur] = [float(v) for v in t[1:4]]
        elif t[0] == 'CHANNELS': kenh[cur] = t[2:]
    n = int(L[i + 1].split()[1]); return ten, cha, np.array(off), kenh, float(L[i + 2].split()[2]), np.array([[float(v) for v in l.split()] for l in L[i + 3:i + 3 + n] if l.strip()])
def truc(a, t):
    c, s = np.cos(np.radians(t)), np.sin(np.radians(t)); o = np.tile(np.eye(3), (len(t), 1, 1)); i, j = {'X': (1, 2), 'Y': (2, 0), 'Z': (0, 1)}[a]; o[:, i, i] = c; o[:, j, j] = c; o[:, i, j] = -s; o[:, j, i] = s; return o
def chay(p, b=2):
    ten, cha, off, kenh, dt, D = doc(p); D = D[1:][::b]; n, m, k = len(D), len(ten), 0; R = np.zeros((n, m, 3, 3)); P = np.zeros((n, m, 3)); K = .0254 / .45
    for j in range(m):
        r = np.tile(np.eye(3), (n, 1, 1)); q = np.tile(off[j], (n, 1))
        for c in kenh[j]:
            v = D[:, k]; k += 1
            if c.endswith('position'): q[:, 'XYZ'.index(c[0])] = v
            else: r = r @ truc(c[0], v)
        R[:, j] = r if cha[j] < 0 else R[:, cha[j]] @ r; P[:, j] = q if cha[j] < 0 else P[:, cha[j]] + np.einsum('nij,nj->ni', R[:, cha[j]], q)
    I = [ten.index(x) for x in XUONG]; nghi = {}
    for a, c in (('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand'), ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot')): v = off[ten.index(c)]; nghi[XUONG.index(a)] = (v / np.linalg.norm(v)).tolist()
    return R[:, I], P[:, I] * K, dt * b, nghi
def sang_q(R): # ma trận -> quaternion (x, y, z, w)
    m = R.reshape(-1, 3, 3); q = np.zeros((len(m), 4)); K = np.zeros((len(m), 4, 4)); xx, yy, zz = m[:, 0, 0], m[:, 1, 1], m[:, 2, 2]
    K[:, 0, 0] = xx - yy - zz; K[:, 1, 1] = yy - xx - zz; K[:, 2, 2] = zz - xx - yy; K[:, 3, 3] = xx + yy + zz
    for (a, b), v in {(0, 1): m[:, 0, 1] + m[:, 1, 0], (0, 2): m[:, 0, 2] + m[:, 2, 0], (1, 2): m[:, 1, 2] + m[:, 2, 1], (0, 3): m[:, 2, 1] - m[:, 1, 2], (1, 3): m[:, 0, 2] - m[:, 2, 0], (2, 3): m[:, 1, 0] - m[:, 0, 1]}.items(): K[:, a, b] = K[:, b, a] = v
    w, v = np.linalg.eigh(K); return v[:, :, -1].reshape(R.shape[:-2] + (4,))
def sang_R(q): q = q / np.linalg.norm(q, axis=-1, keepdims=True); x, y, z, w = np.moveaxis(q, -1, 0); return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))
def lien(Q): # quaternion liền dấu theo thời gian
    Q = Q.copy()
    for i in range(1, len(Q)): s = np.sum(Q[i] * Q[i - 1], -1) < 0; Q[i][s] *= -1
    return Q
def quay_y(R, a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]) @ R
def muot(x, k):
    if k < 1: return x
    w = np.exp(-.5 * (np.arange(-3 * k, 3 * k + 1) / k) ** 2); w /= w.sum(); y = np.pad(x, [(3 * k, 3 * k)] + [(0, 0)] * (x.ndim - 1), mode='edge'); return np.apply_along_axis(lambda c: np.convolve(c, w, 'valid'), 0, y)
BAN = [15, 19]; NGON = [16, 20]
def ban_chan(R, P, dt): # chỉnh hướng bàn chân: lúc chân trụ đứng im thì lòng bàn chân nằm bằng
    R = R.copy()
    for b, n in zip(BAN, NGON):
        h = P[:, n, 1] + P[:, b, 1]; v = np.linalg.norm(np.gradient(P[:, n], dt, axis=0), axis=1) + np.linalg.norm(np.gradient(P[:, b], dt, axis=0), axis=1); I = np.argsort(v + 6 * (h - h.min()))[:max(6, len(h) // 8)]
        for k in (b, n):
            Q = lien(sang_q(R[I, k])); Q *= np.sign(np.sum(Q * Q[0], -1))[:, None]; m = sang_R(Q.mean(0)); f = m @ np.array([0, 0, 1.]); y = np.arctan2(f[0], f[2]); R[:, k] = R[:, k] @ (m.T @ quay_y(np.eye(3), y)) # bằng phẳng, giữ góc xoè của mũi chân
    return R
def dau_thang(R): # đầu và thân: giữ nhịp lắc, bỏ độ lệch do cách gắn điểm đo
    R = R.copy()
    for k, giu in ((4, .15), (3, .4), (2, .6), (1, .6), (0, .6)):
        Q = lien(sang_q(R[:, k])); m = sang_R(Q.mean(0)); f = m @ np.array([0, 0, 1.]); y = np.arctan2(f[0], f[2]); q0 = sang_q(m.T @ quay_y(np.eye(3), y * giu)); q0 *= np.sign(q0[3]) or 1; R[:, k] = R[:, k] @ sang_R(np.array([0, 0, 0, 1.]) * giu + q0 * (1 - giu))
    return R
def goi(Q): return base64.b64encode(np.clip(np.round(Q * 32000), -32767, 32767).astype('<i2').tobytes()).decode()

def chu_ky(ten):
    R, P, dt, nghi = chay(f'{S}/cmu/bvh/{ten}.bvh'); h = muot(P[:, 0], round(.25 / dt)); v = np.gradient(h, dt, axis=0); toc = np.hypot(v[:, 0], v[:, 2]); hg = np.unwrap(np.arctan2(v[:, 0], v[:, 2])); f = np.stack([np.sin(hg), np.cos(hg)], 1)
    d = np.sum((P[:, 15][:, [0, 2]] - P[:, 19][:, [0, 2]]) * f, 1); d = muot(d, 2); G = [i for i in range(2, len(d) - 2) if d[i] == d[max(0, i - int(.35 / dt)):i + int(.35 / dt)].max() and d[i] > .2 and toc[i] > .45]; tot = None
    Q = lien(sang_q(R))
    for a, b in zip(G, G[1:]):
        if not .8 < (b - a) * dt < 1.9: continue
        xoay = abs(hg[b] - hg[a]); ho = np.mean(1 - np.abs(np.sum(sang_q(quay_y(R[a], -hg[a])) * sang_q(quay_y(R[b], -hg[b])), -1))); lech = np.std(toc[a:b]) / toc[a:b].mean(); diem = ho * 60 + xoay * 1.2 + lech
        if tot is None or diem < tot[0]: tot = (diem, a, b, xoay, ho)
    if tot is None: return None
    diem, a, b, xoay, ho = tot; e = max(0, a - 12), min(len(R), b + 13); huong = lambda i: np.arctan2(*(h[min(b, len(h) - 1)] - h[a])[[0, 2]]); y = huong(0); R1 = ban_chan(quay_y(R, -y), P, dt); R1 = R1[a:b + 1]; R1 = dau_thang(R1); Q = lien(sang_q(R1)); n = b - a
    # khép vòng: chia độ lệch đầu cuối đều ra cả chu kỳ
    s = np.sign(np.sum(Q[0] * Q[-1], -1)); Q1 = Q.copy(); lech = Q[0] * s[:, None] - Q[-1]; t = np.linspace(0, 1, n + 1); Q1 += (t[:, None, None] - .5) * lech; Q1 /= np.linalg.norm(Q1, axis=-1, keepdims=True)
    # nếu dấu đảo sau một vòng thì vẫn nội suy được vì lúc chạy luôn chọn chiều gần
    u = np.arange(N) / N * n; i = np.floor(u).astype(int); k = (u - i)[:, None, None]; q = Q1[i] * (1 - k) + Q1[i + 1] * k; q /= np.linalg.norm(q, axis=-1, keepdims=True); buoc = np.linalg.norm((h[b] - h[a])[[0, 2]])
    # chân trụ: điểm nào (cổ chân trái, mũi trái, cổ chân phải, mũi phải) đang đứng im trên đất ở từng lúc của chu kỳ
    vc = np.stack([np.linalg.norm(np.gradient(muot(P[:, j], 1), dt, axis=0), axis=1) for j in (15, 16, 19, 20)], 1)[a:b + 1]; tr = np.exp(-(vc - vc.min(1, keepdims=True)) / .12); tr /= tr.sum(1, keepdims=True); tr = tr[i] * (1 - k[:, 0]) + tr[i + 1] * k[:, 0]
    return dict(ten=ten, T=round(n * dt, 3), v=round(buoc / (n * dt), 2), L=round(buoc, 2), diem=round(float(diem), 2), xoay=round(float(np.degrees(xoay)), 1), ho=round(float(ho), 4), q=q, tru=np.round(tr, 2).tolist(), nghi=nghi)
def dung(ten, dai=8.):
    R, P, dt, nghi = chay(f'{S}/cmu/bvh/{ten}.bvh'); v = sum(np.linalg.norm(np.gradient(muot(P[:, k], 4), dt, axis=0), axis=1) for k in BAN + NGON) / 4; n = int(dai / dt); ra = []
    if len(R) < n * .6: return ra
    n = min(n, len(R) - 2); C = np.cumsum(np.r_[0, np.maximum(v - .03, 0)]); D = [(C[i + n] - C[i]) * dt for i in range(0, len(R) - n, 6)]; dung_ = set()
    for i in np.argsort(D):
        a = int(i) * 6
        if D[i] > .5 or any(abs(a - x) < n * .8 for x in dung_) or len(dung_) > 1: continue
        dung_.add(a); f = R[a:a + n, 0].mean(0) @ np.array([0, 0, 1.]); y = np.arctan2(f[0], f[2]); R1 = dau_thang(ban_chan(quay_y(R, -y), P, dt)[a:a + n]); Q = muot(lien(sang_q(R1)), 3); m = int(n * dt * HZ); u = np.linspace(0, n - 1, m); i0 = np.floor(u).astype(int); k = (u - i0)[:, None, None]; q = Q[i0] * (1 - k) + Q[np.minimum(i0 + 1, n - 1)] * k; q /= np.linalg.norm(q, axis=-1, keepdims=True); ra.append(dict(ten=f'{ten}@{a * dt:.0f}', n=m, truot=round(float(D[i]), 2), q=q))
    return ra
CHON = '07_01 35_01 16_15 02_01 38_01 43_01 39_01 06_01 05_01 55_04 15_01 12_01 49_01 37_01 69_01 81_02 82_11 91_29 114_13 35_10 07_04 36_02 104_35 26_01 91_27'.split() # dáng đi đem dùng: đi thẳng, vòng lặp khép kín, không kiểu cách
if __name__ == '__main__':
    A = [c for c in map(chu_ky, DI if XEM else CHON) if c]; B = [c for t in DUNG for c in dung(t)]
    for c in A: print(c['ten'], 'chu kỳ', c['T'], 's', c['v'], 'm/s bước', c['L'], 'điểm', c['diem'], 'xoay', c['xoay'], 'hở', c['ho'])
    for c in B: print('đứng', c['ten'], c['n'], 'trượt', c['truot'])
    if XEM: sys.exit()
    ra = dict(N=N, HZ=HZ, nghi=A[0]['nghi'], di=[dict(ten=c['ten'], T=c['T'], tru=c['tru'], q=goi(c['q'])) for c in A], dung=[dict(ten=c['ten'], n=c['n'], q=goi(c['q'])) for c in B])
    s = '// Sinh tự động bằng tools/dang-nguoi.py, đừng sửa tay. Dáng đi, dáng đứng của người thật: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.\nwindow.DANGNGUOI = ' + json.dumps(ra, separators=(',', ':')) + ';\n'
    open('ma/nguoi-dang.js', 'w', encoding='utf-8', newline='').write(s); print(len(s) // 1024, 'KB')
