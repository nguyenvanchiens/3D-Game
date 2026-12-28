# Sinh người mẫu cho phố: python tools/nguoi.py <thư mục nháp> [ten]  ->  ma/nguoi-mau.js
# Cơ thể gốc: MakeHuman (bản quyền CC0). Lần đầu tự tải vào <thư mục nháp>/makehuman. Quần áo, tóc, giày, nón đều tự dựng ở đây.
import sys, os, json, base64, subprocess
import numpy as np
from collections import defaultdict
sys.stdout.reconfigure(encoding='utf-8')
G_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); NHAP = sys.argv[1]; SRC = os.path.join(NHAP, 'makehuman'); D = os.path.join(SRC, 'makehuman', 'data')
if not os.path.exists(D):
    subprocess.run(['git', 'clone', '--depth', '1', '--filter=blob:none', '--sparse', 'https://github.com/makehumancommunity/makehuman.git', SRC], check=True)
    subprocess.run(['git', '-C', SRC, 'sparse-checkout', 'set', 'makehuman/data/3dobjs', 'makehuman/data/rigs', 'makehuman/data/targets'], check=True)
import fast_simplification

# ---------- cơ thể gốc ----------
V0, G, g = [], {}, ''
for l in open(os.path.join(D, '3dobjs', 'base.obj')):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V0.append([float(a) for a in p[1:4]])
    elif p[0] == 'g': g = p[1]
    elif p[0] == 'f': G.setdefault(g, []).append([int(a.split('/')[0]) - 1 for a in p[1:]])
V0 = np.array(V0); NV = len(V0)
TRI = {n: np.array([t for q in G[n] for t in ([q[0], q[1], q[2]], [q[0], q[2], q[3]]) if len(set(t)) == 3]) for n in G if not n.startswith('joint')}
_t = {}
def target(n):
    if n not in _t:
        I, X = [], []
        for l in open(os.path.join(D, 'targets', n + '.target')):
            if l[0] == '#' or not l.strip(): continue
            a = l.split(); I.append(int(a[0])); X.append([float(b) for b in a[1:4]])
        _t[n] = (np.array(I, int), np.array(X, float).reshape(-1, 3))
    return _t[n]
SK = json.load(open(os.path.join(D, 'rigs', 'default.mhskel'))); WT = json.load(open(os.path.join(D, 'rigs', 'default_weights.mhw')))['weights']
XUONG = ['hong', 'bung', 'nguc', 'co', 'dau', 'vaiL', 'tayL', 'cangL', 'banL', 'vaiR', 'tayR', 'cangR', 'banR', 'duiL', 'ongL', 'chanL', 'ngonL', 'duiR', 'ongR', 'chanR', 'ngonR']
def gop(b):
    s = b[-1] if b[-2:] in ('.L', '.R') else ''; n = b[:-2] if s else b
    if n in ('root', 'pelvis', 'spine05'): return 'hong'
    if n in ('spine04', 'spine03'): return 'bung'
    if n in ('spine02', 'spine01', 'breast'): return 'nguc'
    if n in ('clavicle', 'shoulder01'): return 'vai' + s
    if n.startswith('upperarm'): return 'tay' + s
    if n.startswith('lowerarm'): return 'cang' + s
    if n == 'wrist' or n.startswith(('metacarpal', 'finger')): return 'ban' + s
    if n.startswith('neck'): return 'co'
    if n.startswith('upperleg'): return 'dui' + s
    if n.startswith('lowerleg'): return 'ong' + s
    if n == 'foot': return 'chan' + s
    if n.startswith('toe'): return 'ngon' + s
    return 'dau'
W0 = np.zeros((NV, 21))
for b, L in WT.items():
    k = XUONG.index(gop(b)); a = np.array(L); W0[a[:, 0].astype(int), k] += a[:, 1]
W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9)
MOI = np.zeros(NV) # mặt nạ môi
for b, L in WT.items():
    if b.startswith('oris'):
        for i, w in L: MOI[int(i)] += w
TAI = np.zeros(NV, bool)
import glob
for f in glob.glob(os.path.join(D, 'targets', 'ears', '*.target')):
    I, X = target('ears/' + os.path.basename(f)[:-7]); TAI[I[np.linalg.norm(X, axis=1) > .02]] = True
khop = lambda V, n: V[SK['joints'][n]].mean(0)
dau_ = lambda V, b: khop(V, SK['bones'][b]['head'])
duoi_ = lambda V, b: khop(V, SK['bones'][b]['tail'])
def quay(truc, a):
    x, y, z = truc / np.linalg.norm(truc); c, s = np.cos(a), np.sin(a); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
KE = {b: [c for c in SK['bones'] if SK['bones'][c]['parent'] == b] for b in SK['bones']}
def conchau(b): return [b] + [y for c in KE[b] for y in conchau(c)]

def cothe(mon):
    V = V0.copy()
    for n, k in mon: I, X = target(n); V[I] += k * X
    V *= .1
    # bàn tay thả lỏng: gập nhẹ các đốt ngón
    for s, d in (('L', 1), ('R', -1)):
        for f in (2, 3, 4, 5):
            for dot, a in ((1, .30 + .05 * (f - 2)), (2, .5), (3, .34)):
                b = f'finger{f}-{dot}.{s}'; p = dau_(V, b); q = duoi_(V, b); truc = np.cross(q - p, np.cross(q - p, dau_(V, f'finger5-1.{s}') - dau_(V, f'finger2-1.{s}'))); truc = dau_(V, f'finger5-1.{s}') - dau_(V, f'finger2-1.{s}')
                R = quay(truc, a * d * (-1)); w = np.zeros(NV)
                for c in conchau(b):
                    for i, k in WT.get(c, []): w[int(i)] += k
                w = np.clip(w, 0, 1)[:, None]; m = w[:, 0] > 0; V[m] = V[m] * (1 - w[m]) + ((V[m] - p) @ R.T + p) * w[m]
                for c in conchau(b):
                    for e in ('head', 'tail'):
                        I = SK['joints'][SK['bones'][c][e]]
                        if c == b and e == 'head': continue
                        if W0[I].sum() == 0: V[I] = (V[I] - p) @ R.T + p
    for s in 'LR': # bàn tay nhỏ lại một chút, các ngón khép vào nhau
        c = dau_(V, 'wrist.' + s); w = W0[:, XUONG.index('ban' + s)][:, None]; V += (c - V) * w * .08; a, b = dau_(V, 'finger2-1.' + s), dau_(V, 'finger5-1.' + s); ngang = (b - a) / np.linalg.norm(b - a); doc = dau_(V, 'finger3-1.' + s) - c; doc /= np.linalg.norm(doc); goc = dau_(V, 'finger3-1.' + s)
        for f in (2, 4, 5):
            w = np.zeros(NV)
            for c_ in conchau(f'finger{f}-1.{s}'):
                for i, k in WT.get(c_, []): w[int(i)] += k
            p = dau_(V, f'finger{f}-1.{s}'); q = duoi_(V, f'finger{f}-3.{s}'); d = (q - p) @ ngang / max(1e-3, (q - p) @ doc); m = w > 0; t = np.clip((V[m] - p) @ doc, 0, None); V[m] -= ngang * (d * .75 * t * np.clip(w[m], 0, 1))[:, None]
    for s, sx in (('L', 1), ('R', -1)): # tay buông: các ngón cong nhẹ vào lòng, ngón út cong hơn; ngón cái khép lại
        def xoay_quanh(V, ten, truc, goc): # quay mọi đỉnh thuộc đốt này và các đốt sau quanh khớp
            w = np.zeros(NV)
            for c_ in conchau(ten):
                for i, k in WT.get(c_, []): w[int(i)] += k
            w = np.clip(w, 0, 1); m = w > 0; p = dau_(V, ten); d = V[m] - p; t = truc / np.linalg.norm(truc); a = (goc * w[m])[:, None]; V[m] = p + d * np.cos(a) + np.cross(t, d) * np.sin(a) + t * (d @ t)[:, None] * (1 - np.cos(a))
        long = np.array([-sx * .75, -.65, 0.])
        for f in (2, 3, 4, 5):
            for j, g in ((1, 16), (2, 24), (3, 16)):
                ngang = dau_(V, 'finger5-1.' + s) - dau_(V, 'finger2-1.' + s); d = duoi_(V, f'finger{f}-3.{s}') - dau_(V, f'finger{f}-{j}.{s}'); chieu = np.sign(np.cross(ngang, d) @ long); xoay_quanh(V, f'finger{f}-{j}.{s}', ngang * chieu, np.radians(g * (1 + .16 * (f - 2))))
        c = dau_(V, 'finger1-1.' + s); d = duoi_(V, 'finger1-3.' + s) - c; e = dau_(V, 'finger3-1.' + s) - dau_(V, 'wrist.' + s); xoay_quanh(V, 'finger1-1.' + s, np.cross(d, e), np.radians(20)); xoay_quanh(V, 'finger1-2.' + s, np.cross(duoi_(V, 'finger1-3.' + s) - dau_(V, 'finger1-2.' + s), e), np.radians(14))
    V[:, 1] -= V[np.unique(TRI['body'])][:, 1].min(); return V
def khung(V):
    J = {'hong': (dau_(V, 'pelvis.L') + dau_(V, 'pelvis.R')) / 2 if 'pelvis.L' in SK['bones'] else dau_(V, 'root'), 'bung': dau_(V, 'spine04'), 'nguc': dau_(V, 'spine02'), 'co': dau_(V, 'neck01'), 'dau': dau_(V, 'head')}
    for s in 'LR':
        J.update({'vai' + s: dau_(V, 'clavicle.' + s), 'tay' + s: dau_(V, 'upperarm01.' + s), 'cang' + s: dau_(V, 'lowerarm01.' + s), 'ban' + s: dau_(V, 'wrist.' + s), 'dui' + s: dau_(V, 'upperleg01.' + s), 'ong' + s: dau_(V, 'lowerleg01.' + s), 'chan' + s: dau_(V, 'foot.' + s), 'ngon' + s: dau_(V, 'toe2-1.' + s)})
    return J

# ---------- phép dựng ----------
def phap(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], n)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def canh(F): # cạnh kề để làm mượt
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); return np.unique(np.sort(E, 1), axis=0)
def muot(X, F, lan, k=.5, m=None):
    E = canh(F); d = np.zeros(len(X)); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1); d = np.maximum(d, 1)[:, None] if X.ndim > 1 else np.maximum(d, 1)
    for _ in range(lan):
        S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]]); Y = X + k * (S / d - X); X = Y if m is None else np.where(m[:, None] if X.ndim > 1 else m, Y, X)
    return X
class M: # mảnh hình: P đỉnh, W trọng số xương, F mặt, A mặt nạ riêng của từng đỉnh, id chất
    gau = 0
    def __init__(s, P, W, F, id, A=None, N=None): s.P, s.W, s.F, s.id = P, W, F, id; s.A = np.zeros(len(P)) if A is None else A; s.N = N
    def gon(s):
        u, v = np.unique(s.F, return_inverse=True); s.P, s.W, s.A = s.P[u], s.W[u], s.A[u]; s.N = None if s.N is None else s.N[u]; s.F = v.reshape(-1, 3); return s
    def cat(s, f): # giữ phần f > 0, cắt gọn qua tam giác
        f = np.where(np.abs(f) < 1e-6, 1e-6, f); P, W, A = [s.P], [s.W], [s.A]; n = len(s.P); moi = {}; F = []
        def giua(a, b):
            nonlocal n
            k = (min(a, b), max(a, b))
            if k not in moi: t = f[a] / (f[a] - f[b]); P.append((s.P[a] * (1 - t) + s.P[b] * t)[None]); W.append((s.W[a] * (1 - t) + s.W[b] * t)[None]); A.append(np.array([s.A[a] * (1 - t) + s.A[b] * t])); moi[k] = n; n += 1
            return moi[k]
        for t in s.F:
            d = [f[i] > 0 for i in t]
            if all(d): F.append(t); continue
            if not any(d): continue
            q = []
            for i in range(3):
                a, b = t[i], t[(i + 1) % 3]
                if f[a] > 0: q.append(a)
                if (f[a] > 0) != (f[b] > 0): q.append(giua(a, b))
            for k in range(2, len(q)): F.append([q[0], q[k - 1], q[k]])
        s.P, s.W, s.A = np.vstack(P), np.vstack(W), np.concatenate(A); s.F = np.array(F); return s.gon()
    def vien(s, day=.006, sau=.018): # gấp mép vào trong cho vải có bề dày
        c = defaultdict(int)
        for t in s.F:
            for i in range(3): c[(t[i], t[(i + 1) % 3])] += 1
        B = [(a, b) for a, b in c if (b, a) not in c]
        if not B: return s
        N = phap(s.P, s.F); I = sorted({i for e in B for i in e}); ke = defaultdict(list)
        for t in s.F:
            for i in t: ke[i].extend(t)
        n = len(s.P); m1 = {i: n + k for k, i in enumerate(I)}; m2 = {i: n + len(I) + k for k, i in enumerate(I)}; vao = []
        for i in I: d = s.P[ke[i]].mean(0) - s.P[i]; d /= np.linalg.norm(d) + 1e-9; vao.append(d)
        vao = np.array(vao); s.P = np.vstack([s.P, s.P[I] - N[I] * day, s.P[I] - N[I] * day + vao * sau]); s.W = np.vstack([s.W, s.W[I], s.W[I]]); s.A = np.concatenate([s.A, s.A[I], s.A[I]])
        F = []
        for a, b in B:
            for x, y in ((lambda i: i, lambda i: m1[i]), (lambda i: m1[i], lambda i: m2[i])): F += [[b, a, x(a)] if 0 else [x(b), x(a), y(a)], [x(b), y(a), y(b)]]
        s.F = np.vstack([s.F, F]); return s
def truc(P, a, b): # toạ độ dọc trục a->b và véc-tơ vuông góc
    d = b - a; l = np.linalg.norm(d); d = d / l; t = (P - a) @ d; return t / l, P - a - t[:, None] * d
xi = XUONG.index
def tong(W, *n): return W[:, [xi(k) for k in n]].sum(1)

def vai_vai(V, J, kieu, day, rong): # áo phủ từ tấm bó sát của cơ thể mẫu
    F = TRI['helper-tights']; u = np.unique(F); r = np.full(NV, -1); r[u] = np.arange(len(u)); F = r[F]; P = V[u].copy(); W = W0[u].copy(); return P, W, F
def ao(V, J, tay=.62, dai=0., day=.011, rong=.94, co=None, id=1):
    co = (-.03 if tay < .5 else -.004) if co is None else co
    P, W, F = vai_vai(V, J, 0, 0, 0); than = np.clip(tong(W, 'hong', 'bung', 'nguc', 'duiL', 'duiR', 'vaiL', 'vaiR'), 0, 1); Q = muot(P, F, 5); N = phap(Q, F); P = Q + N * day
    # vải rủ từ ngực, vai xuống: chỗ eo không thắt vào
    yn = J['nguc'][1] + .04; tam = np.array([0, 0, P[(np.abs(P[:, 1] - yn) < .05) & (than > .9)][:, 2].mean()]); a = np.arctan2(P[:, 0], P[:, 2] - tam[2]); R = np.hypot(P[:, 0], P[:, 2] - tam[2])
    m = (np.abs(P[:, 1] - yn) < .035) & (than > .9); K = 36; H = np.array([np.max(np.where(m & (np.abs((a - k * 2 * np.pi / K + np.pi) % (2 * np.pi) - np.pi) < .2), R, 0)) for k in range(K)]); H = np.array([(H[k - 1] + 2 * H[k] + H[(k + 1) % K]) / 4 for k in range(K)])
    h = np.interp((a % (2 * np.pi)) / (2 * np.pi) * K, np.arange(K + 1), np.append(H, H[0])) * rong; xuong = np.clip((yn - P[:, 1]) / .12, 0, 1); k = np.where(than > .5, np.maximum(R, h * xuong) / np.maximum(R, 1e-6), 1); P[:, 0] *= k; P[:, 2] = tam[2] + (P[:, 2] - tam[2]) * k
    for s in 'LR': # ống tay
        for x, y, r0, r1 in (('tay', 'cang', .058, .062), ('cang', 'ban', .055, .043)):
            t, v = truc(P, J[x + s], J[y + s]); l = np.linalg.norm(v, axis=1); w = W[:, xi(x + s)]; rr = (r0 + (r1 - r0) * np.clip(t, 0, 1)) * (J['dau'][1] / 1.38) * (1.05 if day > .011 else .95); k = 1 + (np.maximum(l, rr) / np.maximum(l, 1e-6) - 1) * np.clip(w * 1.2 - .2, 0, 1); P = P + v * (k - 1)[:, None]
    P = muot(P, F, 3); m = M(P, W, F, id); m.cat(P[:, 1] - (J['duiL'][1] - .075 - dai)) # gấu áo
    c = J['co'] + np.array([0, .035, .01]); P = m.P; m.cat(np.where(np.abs(P[:, 0]) < .13, c[1] + co - P[:, 1] + (P[:, 2] - c[2]) * -.55, 1)) # cổ áo
    for s in 'LR':
        e = tay * 2; x, y, t0 = (('tay', 'cang', e) if e < 1 else ('cang', 'ban', e - 1)); t, _ = truc(m.P, J[x + s], J[y + s]); w = tong(m.W, 'tay' + s, 'cang' + s, 'ban' + s); m.cat(np.where(w > .5, t0 - t, 1))
    I = np.unique(TRI['helper-tights']); L_ = V[I]; day_quan = L_[(np.abs(L_[:, 0]) < .02) & (L_[:, 1] > J['ongL'][1]) & (L_[:, 1] < J['bung'][1])][:, 1].min(); m.gau = max(J['duiL'][1] - .055 - dai, day_quan + .012); return m
def quan(V, J, dai=.97, day=.007, om=(.088, .066, .058), id=2):
    P, W, F = vai_vai(V, J, 0, 0, 0); Q = muot(P, F, 4); N = phap(Q, F); P = Q + N * day; q = J['dau'][1] / 1.38
    for s in 'LR':
        for x, y, r0, r1 in (('dui', 'ong', om[0], om[1]), ('ong', 'chan', om[1], om[2])):
            t, v = truc(P, J[x + s], J[y + s]); l = np.linalg.norm(v, axis=1); w = W[:, xi(x + s)]; rr = (r0 + (r1 - r0) * np.clip(t, 0, 1)) * q; k = 1 + (np.maximum(l, rr) / np.maximum(l, 1e-6) - 1) * np.clip(w * 1.2 - .2, 0, 1) * (np.clip((t - .12) / .2, 0, 1) if x == 'dui' else 1); P = P + v * (k - 1)[:, None]
    P = muot(P, F, 5); m = M(P, W, F, id); m.cat(J['bung'][1] + .03 - P[:, 1])
    for s in 'LR':
        e = dai * 2; x, y, t0 = (('dui', 'ong', e) if e < 1 else ('ong', 'chan', e - 1)); t, _ = truc(m.P, J[x + s], J[y + s]); w = tong(m.W, 'dui' + s, 'ong' + s, 'chan' + s, 'ngon' + s); m.cat(np.where(w > .5, t0 - t, 1))
    return m.vien()
def vay(V, J, dai=.5, day=.014, id=2):
    F = TRI['helper-skirt']; u = np.unique(F); r = np.full(NV, -1); r[u] = np.arange(len(u)); F = r[F]; P = V[u].copy(); W = W0[u].copy(); P = muot(P, F, 3); P += phap(P, F) * day; m = M(P, W, F, id); y = J['duiL'][1] + (J['chanL'][1] - J['duiL'][1]) * dai; m.cat(P[:, 1] - y); return m.vien()
def da(V, J, giu): # da: mặt, cổ, tay, chân lộ ra
    F = TRI['body']; m = M(V.copy(), W0.copy(), F, 0, A=MOI.copy(), N=phap(V, F)); return m
def giay(V, J, co=.045, day=.008, id=3):
    y0 = 0.; P, W, F = vai_vai(V, J, 0, 0, 0); m = M(P, W, F, id); w = tong(m.W, 'chanL', 'chanR', 'ngonL', 'ngonR', 'ongL', 'ongR'); m.cat(np.where(w > .5, J['chanL'][1] + co - P[:, 1], -1)); Q = muot(m.P, m.F, 2, .5); N = phap(Q, m.F); P = Q + N * day
    P[:, 1] = np.where(P[:, 1] < y0 + .012, y0 - .012, P[:, 1]); m.P = P; return m.vien(.004, .02)
def toc(V, J, day=.018, gay=.0, tran=.045, id=4, mai=1., ho=0): # tóc ôm đầu: lấy da đầu phía trên đường chân tóc, tai được san phẳng
    F = TRI['body']; mat = V[np.unique(TRI['helper-l-eye'])].mean(0); mat2 = V[np.unique(TRI['helper-r-eye'])].mean(0); tamd = np.array([0, mat[1] + .035, (mat[2] - .085)]); q = J['dau'][1] / 1.38; tai = V[TAI].mean(0) if 0 else np.array([abs(V[TAI][:, 0]).mean(), V[TAI][:, 1].mean(), V[TAI][:, 2].mean()])
    m = M(V.copy(), W0.copy(), F, id, A=TAI.astype(float)); m.F = F[(W0[F, xi('dau')].min(1) + W0[F, xi('co')].min(1)) > .5]; m.gon(); P = m.P; P[:] = muot(P, m.F, 260, .9, m.A > 0); P[:] = muot(P, m.F, 12, .5); m.A = m.A * 0
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; yt = mat[1] + tran * q + .014 * q - np.clip(x / (.06 * q), 0, 1) ** 3 * .028 * q # chân tóc trước trán, hõm xuống hai thái dương
    truoc = np.clip((z - tai[2] - .012 * q) / (.03 * q), 0, 1); mai_ = mat[1] - .012 * q * mai; sau = tai[1] - .035 * q - gay; gan = np.clip((z - tai[2]) / (.02 * q) + .5, 0, 1); L = np.where(z > tai[2] + .012 * q, mai_ + (yt - mai_) * truoc, sau + (mai_ - sau) * gan)
    L = np.where(ho * (np.abs(z - tai[2] - .004 * q) < .03 * q), np.maximum(L, tai[1] + .03 * q - ((z - tai[2] - .004 * q) / (.03 * q)) ** 2 * .02 * q), L); f = (y - L) * 1.; d = np.clip(f / (.028 * q), 0, 1) ** .6 * (np.clip((y - mat[1]) / (.075 * q), .32, 1) if ho else 1); N = phap(P, m.F); rng = np.sin(P[:, 0] * 190 + P[:, 2] * 60) * np.sin(P[:, 2] * 170 + P[:, 1] * 90) * .0022; m.P = P + N * (.003 + (day + rng) * d)[:, None] + np.array([0, .4, 0]) * (day * d * np.clip(N[:, 1], 0, 1))[:, None]; m.A = np.clip(f / (.02 * q), 0, 1); m.cat(f); m.vien(.004, .006); return m
def ong_(tam, rx, rz, W, id, K=14, kin=True): # ống loft qua các tâm
    P, WW, F = [], [], []; n = len(tam)
    for i in range(n):
        for k in range(K): a = k / K * 2 * np.pi; P.append(tam[i] + np.array([np.cos(a) * rx[i], 0, np.sin(a) * rz[i]])); WW.append(W[i])
    for i in range(n - 1):
        for k in range(K): a, b, c, d = i * K + k, i * K + (k + 1) % K, (i + 1) * K + k, (i + 1) * K + (k + 1) % K; F += [[a, b, d], [a, d, c]]
    if kin:
        for i, dao in ((0, 1), (n - 1, 0)):
            c = len(P); P.append(np.array(tam[i])); WW.append(W[i]); F += [[c, i * K + (k + 1) % K, i * K + k] if dao else [c, i * K + k, i * K + (k + 1) % K] for k in range(K)]
    return M(np.array(P, float), np.array(WW), np.array(F), id, A=np.ones(len(P)))
def nang(**k): w = np.zeros(21); [w.__setitem__(xi(a), b) for a, b in k.items()]; return w / w.sum()
def toc_dai(V, J, dai=.24, day=.03): # mái tóc dài xoã sau lưng
    q = J['dau'][1] / 1.38; c = J['dau'] + np.array([0, .075, -.02]) * q; L = []; rx, rz, W = [], [], []
    tl = np.linspace(0, 1, 9)
    for t in tl: y = c[1] - t * (dai + .13) * q; L.append([0, y, c[2] - (.03 + .026 * np.sin(t * np.pi * .8)) * q - .012 * t]); rx.append((.052 + .022 * np.sin(min(1, t * 1.5) * np.pi / 2) - .016 * t * t) * q * (1 if t < .92 else .86)); rz.append((.05 - .024 * t) * q); k = np.clip((t - .25) / .6, 0, 1); W.append(nang(dau=1 - k + 1e-6, nguc=k))
    m = ong_(L, rx, rz, W, 4, 18); m.P[:, 2] += -np.abs(m.P[:, 0]) * .1; return m
def duoi_ngua(V, J, dai=.2): q = J['dau'][1] / 1.38; c = J['dau'] + np.array([0, .1, -.105]) * q; tl = np.linspace(0, 1, 9); return ong_([c + np.array([0, .012 * np.sin(t * 3) - dai * t * t ** .2, -.045 * np.sin(min(1, t * 1.6) * np.pi * .62)]) * q for t in tl], [(.012 + .02 * np.sin(np.pi * min(1, t + .12) ** .7)) * q for t in tl], [(.012 + .017 * np.sin(np.pi * min(1, t + .12) ** .7)) * q for t in tl], [nang(dau=1 - .35 * t, nguc=.35 * t + 1e-6) for t in tl], 4, 12)
def bui(V, J): q = J['dau'][1] / 1.38; c = J['dau'] + np.array([0, .075, -.115]) * q; tl = np.linspace(0, np.pi, 8); return ong_([c + np.array([0, np.cos(t) * .03, 0]) * q for t in tl], [max(.002, np.sin(t) * .036) * q for t in tl], [max(.002, np.sin(t) * .03) * q for t in tl], [nang(dau=1)] * 8, 4, 12)
def dinh_dau(V): I = np.unique(TRI['body']); return V[I][V[I][:, 1].argmax()]
def non(V, J, r=.205, h=.16): # nón lá
    c = dinh_dau(V) + np.array([0, .062, -.022]); tl = np.linspace(0, 1, 7); L = [c + np.array([0, -t * h, t * .012]) for t in tl]; m = ong_(L + [L[-1] + np.array([0, .004, 0])] + [c + np.array([0, -t * h - .004, t * .012]) for t in tl[::-1]], [max(.003, t * r) for t in tl] + [r - .003] + [max(.002, t * (r - .004)) for t in tl[::-1]], [max(.003, t * r) for t in tl] + [r - .003] + [max(.002, t * (r - .004)) for t in tl[::-1]], [nang(dau=1)] * 15, 6, 28, False); return m
def mu(V, J): # mũ lưỡi trai
    m = toc(V, J, day=.02, tran=.035, id=6); c = V[np.unique(TRI['helper-l-eye'])].mean(0); m.cat(m.P[:, 1] - (c[1] + .032)); y = c[1] + .04; P, F = [], []
    for dy, dz, dr in ((.036, .017, 0), (0, .019, 0), (-.014, .012, .066)):
        for i in range(11): a = (i / 10 - .5) * 2.1; r = .5 + .5 * np.cos(a); P.append([np.sin(a) * .08, y + dy - .012 * np.sin(a) ** 2, c[2] - .035 + np.cos(a) * .05 + dz + dr * r])
    for i in (*range(10), *range(11, 21)): F += [[i, i + 11, i + 12], [i, i + 12, i + 1]]
    v = M(np.array(P), np.tile(nang(dau=1), (33, 1)), np.array(F), 6).vien(.004, .001); return [m, v]
def balo(V, J, k=1.): # ba lô: thân bo góc và hai quai
    q = J['dau'][1] / 1.38 * k; I = np.unique(TRI['helper-tights']); L = V[I]; m = np.abs(L[:, 1] - J['nguc'][1]) < .05; lung = L[m & (np.abs(L[:, 0]) < .06)][:, 2].min(); c = np.array([0, J['nguc'][1] - .03, lung - .075 * q]); W = nang(nguc=.8, bung=.2); n = 9; T = np.linspace(-1, 1, n); R = []
    for t in T: s = (1 - abs(t) ** 5) ** .35 * .25 + .75 if abs(t) < 1 else .72; R.append(s)
    K = 24; P, F = [], []
    for j, t in enumerate(T):
        for i in range(K): a = i / K * 2 * np.pi; ca, sa = np.cos(a), np.sin(a); e = .45; P.append(c + np.array([np.sign(ca) * abs(ca) ** e * .135 * R[j], t * .2, np.sign(sa) * abs(sa) ** e * (.068 + .012 * (1 - t) * (sa < 0)) * R[j]]) * q)
    for j in range(n - 1):
        for i in range(K): a, b, d, e = j * K + i, j * K + (i + 1) % K, (j + 1) * K + i, (j + 1) * K + (i + 1) % K; F += [[a, e, b], [a, d, e]]
    for j, s in ((0, 1), (n - 1, -1)):
        o = len(P); P.append(np.mean(P[j * K:j * K + K], 0)); F += [[o, j * K + i, j * K + (i + 1) % K][::s] for i in range(K)]
    than = M(np.array(P), np.tile(W, (len(P), 1)), np.array(F), 7); ra = [than]
    A = M(*vai_vai(V, J, 0, 0, 0), 7); A.P = muot(A.P, A.F, 5) + phap(A.P, A.F) * .0215 # quai: dải cắt từ thân áo
    for s in (1, -1):
        b = M(A.P.copy(), A.W.copy(), A.F.copy(), 7); x0 = J['tayL'][0] * .62; b.F = b.F[(tong(b.W, 'hong', 'bung', 'nguc', 'vaiL', 'vaiR', 'co')[b.F] > .5).all(1)]; b.gon(); xq = lambda P: x0 + np.where(P[:, 2] > J['nguc'][2] - .02, np.clip(J['nguc'][1] + .0 * q - P[:, 1], 0, None) * .75, 0); b.cat(b.P[:, 0] * s - xq(b.P) + .021 * q); b.cat(xq(b.P) + .021 * q - b.P[:, 0] * s); b.cat(b.P[:, 1] - (J['nguc'][1] - .16 * q)); ra.append(b.vien(.008, .002))
    return ra

def mat_nguoi(V, J, nu=1): # con ngươi, lông mi
    ra = []
    for s in 'lr': F = TRI[f'helper-{s}-eye']; ra.append(M(V.copy(), np.tile(nang(dau=1), (NV, 1)), F, 5).gon()); F = TRI[f'helper-{s}-eyelashes-1']; ra += [M(V.copy(), np.tile(nang(dau=1), (NV, 1)), F, 8).gon()] if nu else []
    return ra
def cat_da(m, J, kieu): # bỏ phần da nằm dưới quần áo
    P, W = m.P, m.W; giu = tong(W, 'dau') > .02; co = J['co'][1] - .095; giu |= (tong(W, 'co', 'dau', 'nguc', 'vaiL', 'vaiR') > .5) & (P[:, 1] > co) & (np.hypot(P[:, 0], P[:, 2] - J['co'][2] - .01) < .08); f = np.where(giu, 1., -1.)
    for s in 'LR':
        e = kieu['tay'] * 2; x, y, t0 = (('tay', 'cang', e) if e < 1 else ('cang', 'ban', e - 1)); t, _ = truc(P, J[x + s], J[y + s]); w = tong(W, 'tay' + s, 'cang' + s, 'ban' + s); f = np.where((w > .5) & (t > t0 - .12), 1, f)
        e = kieu['quan'] * 2; x, y, t0 = (('dui', 'ong', e) if e < 1 else ('ong', 'chan', e - 1)); t, _ = truc(P, J[x + s], J[y + s]); w = tong(W, 'dui' + s, 'ong' + s); f = np.where((w > .5) & (t > t0 - .12), 1, f)
    F = m.F; m.F = F[(f[F] > 0).all(1)]
    # trong miệng, hốc mắt không ai thấy
    y = J['dau']; m.F = m.F[~((m.N[m.F].mean(1)[:, 2] < -.2) & (P[m.F].mean(1)[:, 2] > J['dau'][2] + .045) & (np.abs(P[m.F].mean(1)[:, 0]) < .045) & (W[m.F][:, :, xi('dau')].min(1) > .9) & (P[m.F].mean(1)[:, 1] < J['dau'][1] + .09))]; return m.gon()

mac = lambda gt, tuoi, dan='asian', co='averagemuscle', can='averageweight', cao=.0, k=1.: [(f'macrodetails/{dan}-{gt}-{tuoi}', k), (f'macrodetails/universal-{gt}-{tuoi}-{co}-{can}', k)] + ([(f'macrodetails/height/{gt}-{tuoi}-{co}-{can}-' + ('maxheight' if cao > 0 else 'minheight'), abs(cao) * k)] if cao else [])
tron = lambda a, b, t: [(n, k * (1 - t)) for n, k in a] + [(n, k * t) for n, k in b]
MAU = {
 'nam-tre': dict(than=lambda: tron(mac('male', 'young', cao=.12), mac('male', 'young', can='minweight', cao=.12), .45), tay=.34, quan=.965, do=lambda V, J: [ao(V, J, .34, .02, rong=.96), quan(V, J), giay(V, J), toc(V, J, .024, mai=-.6, ho=1, gay=-.012)]),
 'nam-trung-nien': dict(than=lambda: tron(tron(mac('male', 'young'), mac('male', 'old'), .45), mac('male', 'young', can='maxweight'), .22), tay=.93, quan=.97, do=lambda V, J: [ao(V, J, .93, .05, .015, 1.0), quan(V, J, om=(.095, .078, .07)), giay(V, J, .03), toc(V, J, .014, tran=.052, mai=-.6, ho=1, gay=-.012)]),
 'nu-tre': dict(than=lambda: tron(mac('female', 'young', cao=.14), mac('female', 'young', can='minweight', cao=.14), .5), tay=.3, quan=.93, do=lambda V, J: [ao(V, J, .3, 0, .009, .88), quan(V, J, .93, .006, (.08, .056, .046)), giay(V, J, .02), toc(V, J, .016, .03), toc_dai(V, J)]),
 'nu-ao-khoac': dict(than=lambda: tron(mac('female', 'young', cao=.2), mac('female', 'young', can='minweight', cao=.2), .3), tay=.96, quan=.95, do=lambda V, J: [ao(V, J, .96, .06, .019, .98), quan(V, J, .95, .006, (.08, .058, .05)), giay(V, J), toc(V, J, .013, .01), duoi_ngua(V, J)]),
 'nu-non-la': dict(than=lambda: tron(mac('female', 'young'), mac('female', 'old'), .5), tay=.86, quan=.93, do=lambda V, J: [ao(V, J, .86, .08, .014, .98), quan(V, J, .93, .009, (.094, .084, .088)), giay(V, J, .008), toc(V, J, .012, .03), bui(V, J), non(V, J)]),
 'ba-cu': dict(than=lambda: tron(mac('female', 'old'), mac('female', 'old', can='minweight'), .3), tay=.9, quan=.94, do=lambda V, J: [ao(V, J, .9, .07, .015, 1.0), quan(V, J, .94, .009, (.1, .09, .088)), giay(V, J, .008), toc(V, J, .011, .0), bui(V, J)]),
 'ong-cu': dict(than=lambda: tron(mac('male', 'old'), mac('male', 'old', can='minweight'), .4), tay=.95, quan=.965, do=lambda V, J: [ao(V, J, .95, .05, .015, 1.0), quan(V, J, om=(.098, .082, .078)), giay(V, J, .02), toc(V, J, .009, tran=.062, mai=-.6, ho=1, gay=-.012), *mu(V, J)]),
 'khach-nam': dict(than=lambda: mac('male', 'young', 'caucasian', cao=.25), tay=.36, quan=.56, do=lambda V, J: [ao(V, J, .36, .03, .012, .98), quan(V, J, .56, .01, (.1, .085, .08)), giay(V, J, .05), toc(V, J, .02, mai=-.6, ho=1, gay=-.012), *balo(V, J)]),
 'khach-nu': dict(than=lambda: mac('female', 'young', 'caucasian', cao=.3), tay=.3, quan=.96, do=lambda V, J: [ao(V, J, .3, .03, .012, .95), quan(V, J, .96, .009, (.095, .085, .085)), giay(V, J, .02), toc(V, J, .014, .01), duoi_ngua(V, J, .24), *balo(V, J, .8)]),
 'hoc-sinh': dict(than=lambda: mac('male', 'child'), tay=.93, quan=.96, do=lambda V, J: [ao(V, J, .93, .04, .013, 1.0), quan(V, J, .96, .008, (.092, .075, .07)), giay(V, J), toc(V, J, .02, mai=-.6, ho=1, gay=-.012), *balo(V, J, 1.05)]),
}
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def dong(L): # gộp các mảnh thành một khối đỉnh
    P, N, W, A, ID, F = [], [], [], [], [], []; o = 0
    for m in L: P.append(m.P); N.append(phap(m.P, m.F)); W.append(m.W); A.append(m.A); ID.append(np.full(len(m.P), m.id)); F.append(m.F + o); o += len(m.P)
    return [np.vstack(P), np.vstack(N), np.vstack(W), np.concatenate(A), np.concatenate(ID), np.vstack(F)]
def nhe(L, ti, toi=24): # bản nhẹ: giảm mặt từng mảnh, thuộc tính lấy theo đỉnh gốc gần nhất
    from scipy.spatial import cKDTree
    ra = []
    for m in L:
        if m.id in (5, 8) and ti < .2: continue
        t = ti * (1.6 if m.id in (6, 7) else .55 if m.id == 0 else 1); n = max(toi, int(len(m.F) * t))
        if n >= len(m.F): ra.append(m); continue
        P, F = fast_simplification.simplify(m.P.astype(np.float32), m.F.astype(np.int32), target_count=n); _, k = cKDTree(m.P).query(P); ra.append(M(np.array(P, float), m.W[k], np.array(F), m.id, m.A[k]).gon())
    return ra
def xuat(P, N, W, A, ID, F):
    # giữ bốn xương nặng nhất
    k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1); assert len(P) < 65536
    return dict(p=b64(np.round(P * 16000).astype('<i2')), n=b64(np.round(N * 127).astype('i1')), k=b64(k.astype('u1')), w=b64(w.astype('u1')), m=b64(np.stack([ID, np.clip(A, 0, 1) * 255], 1).round().astype('u1')), i=b64(F.astype('<u2')))
def ngoai(a, q, kc=.008): # đẩy vạt áo ra ngoài mặt quần
    from scipy.spatial import cKDTree
    N = phap(q.P, q.F); T = cKDTree(q.P); m = a.P[:, 1] < q.P[:, 1].max() + .01; m &= tong(a.W, 'tayL', 'tayR', 'cangL', 'cangR', 'banL', 'banR') < .3
    for _ in range(4): d, k = T.query(a.P); s = ((a.P - q.P[k]) * N[k]).sum(1); day = np.where(m & (d < .09) & (s < kc), kc - s, 0); day = muot(day, a.F, 1, .4) * m; a.P += N[k] * day[:, None]
def thua(m, ti):
    P, F = fast_simplification.simplify(m.P.astype(np.float32), m.F.astype(np.int32), target_count=int(len(m.F) * ti)); from scipy.spatial import cKDTree; _, k = cKDTree(m.P).query(P); return M(np.array(P, float), m.W[k], np.array(F), m.id, m.A[k]).gon()
def dung(ten):
    c = MAU[ten]; V = cothe(c['than']()); J = khung(V); L = c['do'](V, J); a, q = L[0], L[1]; ngoai(a, q); a.cat(np.where(tong(a.W, 'tayL', 'tayR', 'cangL', 'cangR', 'banL', 'banR') > .5, 1, a.P[:, 1] - a.gau)); a.vien(); day_ = a.gau + .07; q.cat(day_ - q.P[:, 1])
    d = cat_da(da(V, J, 0), J, c); toc_ = [m for m in L if m.id == 4][0]; e = V[np.unique(TRI['helper-l-eye'])].mean(0); tm = d.P[d.F].mean(1); d.F = d.F[~((tong(d.W, 'dau')[d.F].min(1) > .9) & ((tm[:, 1] > e[1] + .085) | (tm[:, 2] < e[2] - .115) & (tm[:, 1] > e[1] - .01)) & (d.N[d.F].mean(1)[:, 2] < .75))]; d.gon(); tm = d.P[d.F].mean(1); mt = (tm[:, 1] > J['co'][1] - .1) & (np.abs(tm[:, 0]) < .1); x, y = M(d.P, d.W, d.F[mt], 0, d.A).gon(), M(d.P, d.W, d.F[~mt], 0, d.A).gon()
    return V, J, [x, thua(y, .28), *mat_nguoi(V, J, ten.startswith(('nu-tre', 'nu-ao', 'khach-nu'))), *[thua(m, .45) if m.id == 4 and len(m.F) > 2500 else m for m in L]]
if __name__ == '__main__':
    ra = []
    for ten in MAU:
        V, J, L = dung(ten); mat = [V[np.unique(TRI[f'helper-{s}-eye'])].mean(0).round(4).tolist() for s in 'lr']; I = np.unique(TRI['body']); g = V[I]; ch = g[(g[:, 0] > 0) & (g[:, 1] < .05)]
        lo = [dong(L), dong(nhe(L, .34)), dong(nhe(L, .075, 12))]; print(ten, 'cao', g[:, 1].max().round(2), 'mặt', [len(q[5]) for q in lo], 'đỉnh', [len(q[0]) for q in lo])
        ra.append(dict(ten=ten, J=[np.round(J[b], 4).tolist() for b in XUONG], mat=mat, got=[float(ch[:, 2].min().round(3)), float(ch[:, 2].max().round(3))], cao=float(g[:, 1].max().round(3)), lo=[xuat(*q) for q in lo]))
    f = os.path.join(G_, 'ma', 'nguoi-mau.js'); open(f, 'w', encoding='utf-8', newline='').write('// Tạo bởi tools/nguoi.py từ cơ thể mẫu MakeHuman (CC0), đừng sửa tay.\nwindow.MAUNGUOI=' + json.dumps(ra, separators=(',', ':')) + ';\n'); print(round(os.path.getsize(f) / 1024), 'KB')
