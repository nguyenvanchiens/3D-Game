// Bản đồ 3D phố cổ Hà Nội. Toạ độ: 1 đơn vị = 1 mét, x về đông, z về nam.
(async () => {
const $ = s => document.querySelector(s), step = t => { $('#step').textContent = t; return new Promise(r => setTimeout(r, 30)); };
let THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass;
try {
  THREE = await import('three');
  [{ OrbitControls }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all(['controls/OrbitControls', 'postprocessing/EffectComposer', 'postprocessing/RenderPass', 'postprocessing/UnrealBloomPass', 'postprocessing/OutputPass'].map(p => import(`three/addons/${p}.js`)));
} catch (e) { console.error(e); $('#step').textContent = 'Không tải được thư viện 3D. Hãy kiểm tra mạng rồi mở lại trang.'; return; }

const D = window.PHOCO, PHO = window.PHO, DIEM = window.DIEM_DEN;
const mobile = matchMedia('(max-width:760px)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { PI, sin, cos, abs, min, max, floor, hypot, atan2 } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = a => a[floor(rnd() * a.length)], C = h => new THREE.Color(h), cols = a => a.map(C);
const pairs = (a, o = 0) => { const r = []; for (let i = o; i < a.length; i += 2) r.push([a[i] / 10, a[i + 1] / 10]); return r; };

/* ================= Khung cảnh ================= */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: false, powerPreference: 'high-performance' }); }
catch (e) { $('#step').textContent = 'Trình duyệt này chưa bật WebGL nên không vẽ được bản đồ 3D.'; return; }
const gpu = (() => { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })();
const low = mobile || /Intel(?!.*Arc)|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Basic Render/i.test(gpu); // card yếu: vẽ nhẹ hơn
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 2, 9000);
scene.fog = new THREE.Fog(0xffffff, 1400, 6500);
const nz = new Uint8Array(256 * 256 * 4); for (let i = 0; i < nz.length; i++) nz[i] = rnd() * 256;
const nzT = new THREE.DataTexture(nz, 256, 256); nzT.wrapS = nzT.wrapT = THREE.RepeatWrapping; nzT.magFilter = THREE.LinearFilter; nzT.minFilter = THREE.LinearMipmapLinearFilter; nzT.generateMipmaps = true; nzT.needsUpdate = true;
const U = { uNz: { value: nzT }, uT: { value: 0 }, uN: { value: 0 }, uG: { value: calm ? 1 : 0 }, uAO: { value: null }, uLM: { value: null }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: C('#fff') }, uZen: { value: C('#5da9de') }, uHor: { value: scene.fog.color } };

// Sương ở rìa bản đồ, dùng chung cho mọi vật liệu
const S = THREE.ShaderChunk, FOG = `
float fogAll(float dep,vec3 w){vec2 q=vec2(w.x-40.,w.z-20.);q/=vec2(q.x>0.?1750.:900.,mix(980.,1500.,smoothstep(150.,800.,w.x)));float a=smoothstep(fogNear,fogFar,dep)*.85,b=smoothstep(.86,1.12,length(q));return 1.-(1.-a)*(1.-b);}`;
S.fog_pars_vertex = 'varying float vFogDepth;varying vec3 vW;';
S.fog_vertex = 'vFogDepth=-mvPosition.z;vW=cameraPosition+transpose(mat3(viewMatrix))*mvPosition.xyz;';
S.fog_pars_fragment = 'uniform vec3 fogColor;uniform float fogNear,fogFar;varying float vFogDepth;varying vec3 vW;' + FOG;
S.fog_fragment = 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogAll(vFogDepth,vW));';

const NOISE = `
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
uniform sampler2D uNz;
float ns(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(uNz,(i+f*f*(3.-2.*f)+.5)/256.).r;}
float bx(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}`;
const GROW = `
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
wp.y*=smoothstep(0.,.55,uG*2.4-length(wp.xz-vec2(0.,-60.))/1150.);
vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`;
// Vá vật liệu: mọc nhà lúc mở trang, tối dần ở chân tường, hắt đèn đường ban đêm
function patch(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uG,uT;' + (o.vp || '')).replace('#include <project_vertex>', GROW).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vm || ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uN;uniform sampler2D uAO,uLM;' + NOISE + (o.fp || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 glow=vec3(0.);vec2 mUv=(vW.xz+1024.)/2048.;' + (o.fm || '') + (o.flat ? '' : 'diffuseColor.rgb*=mix(.58,1.,smoothstep(-1.,9.,vW.y));'))
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=glow+diffuseColor.rgb*texture2D(uLM,mUv).rgb*uN*exp(-max(vW.y,0.)/6.)*${o.flat ? '3.2' : '2.6'};`);
  };
  m.customProgramCacheKey = () => o.key || 'thuong'; return m;
}
const lam = p => new THREE.MeshLambertMaterial(p);

const sun = new THREE.DirectionalLight(0xffffff, 3), hemi = new THREE.HemisphereLight(0xffffff, 0x887766, 1);
sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .5; sun.shadow.radius = 2;
scene.add(sun, sun.target, hemi);

const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 uZen,uHor,uSun,uSunC;uniform float uN,uT;${NOISE}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.42,y),.6));
  float s=max(dot(n,uSun),0.);c+=uSunC*(pow(s,900.)*mix(6.,1.4,uN)+pow(s,14.)*.16*(1.-uN*.8));
  float cl=ns(n.xz/(y+.12)*2.2+uT*.004)*.55+ns(n.xz/(y+.12)*5.+uT*.006)*.3+ns(n.xz/(y+.12)*11.)*.15;c=mix(c,mix(c,uHor*1.12+uSunC*.05,.75),smoothstep(.5,.8,cl)*smoothstep(.03,.3,y)*(1.-uN*.7));
  vec2 g=floor(n.xz/(n.y+.4)*260.);c+=step(.9975,h2(g))*uN*smoothstep(.1,.4,y)*.7;
  gl_FragColor=vec4(c,1.);}` }));
sky.renderOrder = 1; sky.frustumCulled = false; sky.layers.enable(1); scene.add(sky);

/* ================= Hình khối dùng chung ================= */
class Geo { // gom nhiều khối tô màu vào một hình
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.m = new THREE.Matrix4(); }
  at(x, z, ang = 0, y = 0) { this.m.makeRotationY(-ang).setPosition(x, y, z); return this; }
  add(g, col, x = 0, y = 0, z = 0, o = {}) {
    g = g.index ? g.toNonIndexed() : g; const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(1, 1, 1)).premultiply(this.m), N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), P = g.attributes.position, Q = g.attributes.normal, k = C(col);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b); this.e.push(o.e || 0); }
    return this;
  }
  box(x, y, z, w, h, d, col, o) { return this.add(new THREE.BoxGeometry(w, h, d), col, x, y + h / 2, z, o); } // y là đáy
  cyl(x, y, z, r1, r0, h, col, n = 12, o) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n), col, x, y + h / 2, z, o); }
  arch(x, y, z, w, h, d, holes, col, o) { // tường có vòm, dày theo z
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(q => new THREE.Vector2(...q)));
    for (const [cx, hw, hh, pt, y0 = .01] of holes) { const p = new THREE.Path(), top = hh - hw * (pt ? 1.5 : 1); p.moveTo(cx - hw, y0); p.lineTo(cx - hw, top); if (pt) { p.quadraticCurveTo(cx - hw * .9, top + hw * .95, cx, hh); p.quadraticCurveTo(cx + hw * .9, top + hw * .95, cx + hw, top); } else p.absarc(cx, top, hw, PI, 0, true); p.lineTo(cx + hw, y0); s.holes.push(p); }
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -d / 2); return this.add(g, col, x, y, z, o);
  }
  roof(x, y, z, w, d, h, ov, col, o = {}) { // mái cong đầu đao
    const W = w / 2 + ov, Z = d / 2 + ov, rl = max(0, w / 2 - d * .32), g = new THREE.PlaneGeometry(2, 2, 24, 14), P = g.attributes.position, lift = o.lift ?? h * .34;
    for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = -P.getY(i), t = max(abs(b), (abs(a) * W - rl) / (W - rl), 0); P.setXYZ(i, a * W * (1 + .03 * abs(a * b) ** 6), h * (1 - t) ** 1.35 + lift * abs(a * b) ** 7, b * Z * (1 + .03 * abs(a * b) ** 6)); }
    g.computeVertexNormals(); this.add(g, col, x, y, z, o);
    if (rl > .4) { this.box(x, y + h - .1, z, rl * 2 + .5, h * .1 + .15, .3, '#c9b48f', o); if (!o.ry) for (const s of [-1, 1]) this.box(x + s * (rl + .15), y + h, z, .35, h * .22 + .3, .3, '#c9b48f'); }
    return this;
  }
  gable(x, y, z, w, d, h, col, wall, o) { // mái dốc, sống mái theo x
    const v = [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, h, 0], [-w / 2, h, 0], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2]], f = (i, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(i.flatMap(k => v[k]), 3)); g.computeVertexNormals(); this.add(g, c, x, y, z, o); };
    f([0, 1, 2, 0, 2, 3, 4, 5, 3, 4, 3, 2], col); f([1, 4, 2, 5, 0, 3], wall); return this;
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(this.e, 1)); return g; }
}
const EMI = { vp: 'attribute float aE;varying float vE;', vm: 'vE=aE;', fp: 'varying float vE;' };
const matGeo = patch(lam({ vertexColors: true, side: THREE.DoubleSide }), { ...EMI, key: 'geo', fm: 'diffuseColor.rgb*=.86+.24*ns(vec2(vW.x+vW.z*.8,vW.y*1.1)*.9);glow=diffuseColor.rgb*vE*uN;' });
const matMov = patch(lam({ vertexColors: true }), { ...EMI, key: 'mov', fm: 'glow=diffuseColor.rgb*vE*uN;' });
const shade = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; return m; };
const O3 = new THREE.Object3D();
const chunks = [];
class Inst { // gom vị trí rồi dựng một InstancedMesh
  constructor(g, m) { this.g = g; this.mat = m; this.M = []; this.C = []; }
  put(x, y, z, sx, sy, sz, ang, col, rx = 0, rz = 0) { O3.position.set(x, y, z); O3.rotation.set(rx, -ang, rz, 'YXZ'); O3.scale.set(sx, sy, sz); O3.updateMatrix(); this.M.push(...O3.matrix.elements); const c = col.isColor ? col : C(col); this.C.push(c.r, c.g, c.b); }
  beam(a, b, t, col) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hypot(dx, dy, dz); this.put((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, l, t, t, atan2(dz, dx), col, 0, Math.asin(dy / l)); }
  // chia ô để bỏ qua phần ngoài khung nhìn; far: xa hơn thì không vẽ; lo: hình giản lược khi ở xa hơn near
  done(cast, layer, far = 1e9, lo, near = 0, nt = 0) {
    const G = new Map(), n = this.C.length / 3, S = 240; for (let i = 0; i < n; i++) { const k = floor(this.M[i * 16 + 12] / S) + ',' + floor(this.M[i * 16 + 14] / S); G.has(k) ? G.get(k).push(i) : G.set(k, [i]); }
    for (const id of G.values()) { const M = new Float32Array(id.length * 16), K = new Float32Array(id.length * 3); id.forEach((q, j) => { for (let t = 0; t < 16; t++) M[j * 16 + t] = this.M[q * 16 + t]; for (let t = 0; t < 3; t++) K[j * 3 + t] = this.C[q * 3 + t]; });
      const im = new THREE.InstancedBufferAttribute(M, 16), ic = new THREE.InstancedBufferAttribute(K, 3), mk = g => { const m = new THREE.InstancedMesh(g, this.mat, 0); m.count = id.length; m.instanceMatrix = im; m.instanceColor = ic; m.computeBoundingSphere(); const c = m.boundingSphere.center; if (layer && c.x > -260 && c.x < 620 && c.z > 90) m.layers.enable(1); shade(m, cast); scene.add(m); return m; };
      const hi = mk(this.g), c = hi.boundingSphere; chunks.push({ hi, lo: lo && mk(lo), c: c.center, r: c.radius, far, near, nt }); }
    this.M = this.C = null; }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), V3 = new THREE.Vector3();
const boxes = new Inst(BOX, patch(lam({}))), glows = new Inst(BOX, patch(lam({}), { key: 'glow', fm: 'glow=diffuseColor.rgb*uN*1.5;' })), steel = new Inst(BOX, boxes.mat), tops = new Inst(BOX, boxes.mat);

/* ================= Bề mặt đất ================= */
await step('Đang trải đường và hồ…');
const canvasTex = (draw, srgb) => { const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'); draw(x); const t = new THREE.CanvasTexture(c); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const poly2 = (x, p) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] + 1024, q[1] + 1024)); x.closePath(); };
U.uAO.value = canvasTex(x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 2048); for (const [r, a] of [[7, .5], [2.5, .55]]) { x.filter = `blur(${r}px)`; x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); for (const b of D.b) { for (let i = 5; i < b.length; i += 2) x[i > 5 ? 'lineTo' : 'moveTo'](b[i] / 10 + 1024, b[i + 1] / 10 + 1024); x.closePath(); } x.fill(); } });
const HOT = { 'Phố Hàng Mã': '255,70,40', 'Phố Tạ Hiện': '255,120,50', 'Phố Lương Ngọc Quyến': '255,140,60', 'Phố Mã Mây': '255,150,70', 'Phố Đào Duy Từ': '255,140,60', 'Phố Hàng Buồm': '255,130,60', 'Phố Hàng Đào': '255,165,90', 'Phố Hàng Ngang': '255,150,80', 'Phố Hàng Đường': '255,150,80', 'Phố Đồng Xuân': '255,140,70', 'Phố Hàng Lược': '255,110,50' };
const walk = (p, st, f) => { let r = st / 2; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = hypot(b[0] - a[0], b[1] - a[1]), an = atan2(b[1] - a[1], b[0] - a[0]); while (r < l) { f(a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l, an); r += st; } r -= l; } };
const roads = D.roads.map(r => ({ w: r[0] / 10, n: D.names[r[1]] || '', up: r[2], foot: r[3], p: r[2] ? null : pairs(r, 4), p3: r[2] ? r.slice(4).reduce((a, v, i) => (i % 3 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), []) : null }));
U.uLM.value = canvasTex(x => {
  x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2048); x.globalCompositeOperation = 'lighter';
  const spot = (X, Z, r, c, a) => { const g = x.createRadialGradient(X + 1024, Z + 1024, 0, X + 1024, Z + 1024, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.4, `rgba(${c},${a * .4})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X + 1024 - r, Z + 1024 - r, r * 2, r * 2); };
  for (const r of roads) if (r.p && !r.foot) { const hot = HOT[r.n]; walk(r.p, hot ? 11 : r.w < 5 ? 34 : 24, (X, Z) => spot(X, Z, hot ? 17 : 19, hot || (r.w > 9 ? '255,190,120' : '255,165,85'), hot ? .62 : r.w < 5 ? .22 : .4)); }
}, true);

const open = p => { const a = p[0], b = p[p.length - 1]; return hypot(a[0] - b[0], a[1] - b[1]) < .06 ? p.slice(0, -1) : p; }; // bỏ điểm khép kín bị trùng
const tri2 = (out, p, holes = [], y = 0) => { p = open(p); holes = holes.map(open); const v = a => a.map(q => new THREE.Vector2(q[0], q[1])), all = [p, ...holes].flat(); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v(p), holes.map(v))) { const A = all[a], B = all[b], E = all[c], s = (B[0] - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (B[1] - A[1]); for (const q of s > 0 ? [A, E, B] : [A, B, E]) out.push(q[0], y, q[1]); } };
const ribbon = (out, p, h, cap = h > 1.4) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * h, nz = (b[0] - a[0]) / l * h, y0 = a[2] || 0, y1 = b[2] || 0; out.push(a[0] - nx, y0, a[1] - nz, a[0] + nx, y0, a[1] + nz, b[0] + nx, y1, b[1] + nz, a[0] - nx, y0, a[1] - nz, b[0] + nx, y1, b[1] + nz, b[0] - nx, y1, b[1] - nz); } if (cap) for (const q of p) for (let k = 0; k < 10; k++) { const s = k * PI / 5, t = s + PI / 5; out.push(q[0], q[2] || 0, q[1], q[0] + cos(t) * h, q[2] || 0, q[1] + sin(t) * h, q[0] + cos(s) * h, q[2] || 0, q[1] + sin(s) * h); } };
const flat = (pos, mat, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const n = new Float32Array(pos.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); const m = new THREE.Mesh(g, mat); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
const gmat = (col, key, fm) => patch(lam({ color: col, depthWrite: false, side: THREE.DoubleSide }), { flat: 1, key, fm: `float px=fwidth(vW.x)+fwidth(vW.z);${fm}diffuseColor.rgb*=mix(1.,texture2D(uAO,mUv).r,.8);` });
flat([-7000, 0, -7000, -7000, 0, 7000, 7000, 0, 7000, -7000, 0, -7000, 7000, 0, 7000, 7000, 0, -7000], gmat('#a8a297', 'dat', 'float gr=smoothstep(-12.,12.,vW.x-840.-(vW.z+345.)*(vW.z<-345.?.6:.3)+50.*(ns(vW.xz*.02)-.5));vec2 fd=floor(vW.xz*mat2(.0148,.0061,-.0061,.0148));vec3 gc=mix(vec3(.13,.19,.055),vec3(.27,.25,.10),h2(fd))*(.75+.5*ns(vW.xz*.3));diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.24*ns(vW.xz*.12)*(.6+.8*ns(vW.xz*.7))),gc,gr);'), 2);
const waters = D.water.map(w => ({ k: w[0], o: pairs(w[1]), h: w.slice(2).map(a => pairs(a)) })), lake = waters.find(w => w.k === 2);
const area = p => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s / 2; };
{ const g = []; for (const p of D.parks) tri2(g, pairs(p)); for (const w of waters) for (const h of w.h) tri2(g, h); flat(g, gmat('#6d8447', 'co', 'diffuseColor.rgb*=.7+.55*ns(vW.xz*.35)*(.5+ns(vW.xz*2.));'), 3); }
{ const g = []; ribbon(g, [...lake.o, lake.o[0]], 5.5); for (const h of lake.h) ribbon(g, [...h, h[0]], 1.6); flat(g, gmat('#b89b80', 'gach', 'vec2 q=abs(fract(vW.xz/.9)-.5);diffuseColor.rgb*=(.86+.2*h2(floor(vW.xz/.9))*(1.-smoothstep(.3,1.,px)))*(.9+.2*ns(vW.xz*.3));'), 4); }
{ const g = [], r = [], m = [], up = [];
  for (const q of roads) if (q.p) { if (q.foot) ribbon(g, q.p, q.w / 2, false); else { if (q.w > 5) ribbon(g, q.p, q.w / 2 + (q.w > 9 ? 3.5 : 2.4)); ribbon(r, q.p, q.w / 2); if (q.w > 7.5) walk(q.p, 7, (x, z, a) => ribbon(m, [[x - cos(a) * 1.4, z - sin(a) * 1.4], [x + cos(a) * 1.4, z + sin(a) * 1.4]], .1, false)); } }
    else { ribbon(up, q.p3, q.w / 2); for (const s of [-1, 1]) { const e = q.p3.map((a, i) => { const b = q.p3[min(i + 1, q.p3.length - 1)], c = q.p3[max(i - 1, 0)], l = hypot(b[0] - c[0], b[1] - c[1]) || 1; return [a[0] - (b[1] - c[1]) / l * q.w / 2 * s, a[2], a[1] + (b[0] - c[0]) / l * q.w / 2 * s]; }); for (let i = 1; i < e.length; i++) { const a = e[i - 1], b = e[i], n = max(1, Math.ceil(hypot(b[0] - a[0], b[2] - a[2]) / 40)); for (let k = 0; k < n; k++) { const f = t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - .1, mix(a[2], b[2], t)]; steel.beam(f(k / n), f((k + 1) / n), 1, '#b3aa9b'); } } } walk(q.p3.map(a => [a[0], a[1]]), 34, (x, z) => { const h = q.p3.reduce((a, b) => hypot(b[0] - x, b[1] - z) < hypot(a[0] - x, a[1] - z) ? b : a)[2]; if (h > 2) steel.put(x, h / 2 - .5, z, 1.6, h - 1, 1.6, 0, '#a59c8d'); }); }
  flat(g, gmat('#bdb2a3', 'via', 'vec2 t=vW.xz/.6;diffuseColor.rgb*=(.84+.22*h2(floor(t))*(1.-smoothstep(.3,.9,px)))*(.88+.24*ns(vW.xz*.25));'), 6);
  flat(r, gmat('#666462', 'nhua', 'diffuseColor.rgb*=.8+.3*ns(vW.xz*.2)*(.6+.7*ns(vW.xz*1.7));'), 7);
  flat(m, gmat('#d8d2c2', 'vach', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.14,.13),smoothstep(.2,1.4,px));'), 8);
  const um = flat(up, patch(lam({ color: '#726c66', side: THREE.DoubleSide }), { flat: 1 }), 0); um.castShadow = true; }

/* ================= Nước ================= */
const mir = { rt: new THREE.WebGLRenderTarget(low ? 512 : 1024, low ? 512 : 1024, { type: THREE.HalfFloatType }), cam: new THREE.PerspectiveCamera(), m: new THREE.Matrix4() };
mir.cam.layers.set(1);
const waterMat = k => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, depthWrite: false, fog: true,
  uniforms: { ...U, fogColor: { value: scene.fog.color }, fogNear: { value: 0 }, fogFar: { value: 1 }, uM: { value: mir.m }, uR: { value: mir.rt.texture }, uC: { value: C(k === 2 ? '#4a7a4e' : k ? '#b98d6c' : '#5d7a63') }, uL: { value: C('#fff') } },
  vertexShader: `uniform mat4 uM;varying vec4 vR;varying vec3 vW;varying float vFogDepth;void main(){vW=position;vR=uM*vec4(position,1.);vec4 mvPosition=viewMatrix*vec4(position,1.);vFogDepth=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;}`,
  fragmentShader: `uniform vec3 fogColor,uZen,uHor,uSun,uSunC,uC,uL;uniform float fogNear,fogFar,uT,uN;uniform sampler2D uR,uLM;varying vec4 vR;varying vec3 vW;varying float vFogDepth;${NOISE}${FOG}
  float w(vec2 p){return ns(p*.35+uT*vec2(.22,.13))*.6+ns(p*.9-uT*vec2(.2,.34))*.28+ns(p*2.3+uT*vec2(.5,.3))*.12;}
  void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz*${k === 1 ? '.35' : '.8'};float a=w(p),f=1./(1.+vFogDepth*.0035);
  vec3 n=normalize(vec3((a-w(p+vec2(.35,0)))*.5*f,1.,(a-w(p+vec2(0,.35)))*.5*f));
  float fr=.04+.96*pow(1.-max(dot(V,n),0.),4.);vec3 R=reflect(-V,n);
  vec3 s=mix(uHor,uZen,pow(smoothstep(0.,.42,max(R.y,0.)),.6));
  ${k === 2 ? 'vec2 q=vR.xy/vR.w+n.xz*.11;s=texture2D(uR,clamp(q,.002,.998)).rgb;fr=clamp(fr*1.1+.1,0.,.86);s=max(s,uC*uL*.22);' : ''}
  ${k === 1 ? 'fr*=.6;' : ''}vec3 c=uC*uL*(.84+.16*ns(vW.xz*.031+uT*.01)+.14*ns(vW.zx*mat2(.8,.6,-.6,.8)*.013));c=mix(c,s,min(fr,.92));
  c+=uSunC*pow(max(dot(R,uSun),0.),${k === 1 ? '220.' : '420.'})*2.2*(1.-uN*.6);
  gl_FragColor=vec4(mix(c,fogColor,fogAll(vFogDepth,vW)),1.);}` });
const wmats = [0, 1, 2].map(waterMat), waterMesh = [];
for (const k of [0, 1, 2]) { const g = []; for (const w of waters) if ((w.k || (abs(area(w.o)) > 5000 ? 1 : 0)) === k) tri2(g, w.o, w.h); waterMesh[k] = flat(g, wmats[k], 5); }
{ const kerb = new Geo(); kerb.m.identity(); // bờ kè đá quanh hồ
  for (const p of [lake.o, ...lake.h]) p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l > .1) kerb.box((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, l + .5, .55, .7, '#a99f8f', { ry: -atan2(b[1] - a[1], b[0] - a[0]) }); });
  const m = shade(new THREE.Mesh(kerb.build(), matGeo)); m.layers.enable(1); scene.add(m); }

/* ================= Nhà ================= */
await step(`Đang dựng ${D.b.length.toLocaleString('vi')} ngôi nhà…`);
const FA = cols(['#e3b04f', '#dda03c', '#ecc46c', '#f0d592', '#e7bd62', '#f1e2ba', '#efe6d2', '#d8c39c', '#b9c7ae', '#a7bfbe', '#cf9470', '#c98f86', '#e9ddc6', '#ddd6c8']), SIDE = cols(['#cfc6b4', '#bdb5a6', '#ddd3bd', '#b3aca0', '#d3bd93', '#c9b9a4']), TILE = cols(['#a4553a', '#8f4630', '#b5684a', '#7f4433', '#96583f']), TON = cols(['#5f86a6', '#9a4a38', '#7d9384', '#a9adac', '#3f6f86', '#b56b4a']), DECK = cols(['#bdb8ae', '#aaa59b', '#cbc5b8', '#a3998c', '#b98d74', '#8f9a94']), PALE = C('#d5ccbd');
const AWN = cols(['#b5382b', '#2f6a57', '#2c5a94', '#d8c9a6', '#d98a2b', '#8f3b2e', '#d9d3c4']), GRN = cols(['#4f7a35', '#6b8f3d', '#3f6630']), SIGN = cols(['#e04a2b', '#f2b632', '#3f8fd6', '#e9e2d0', '#37a36b', '#d83a6a']);
const tiles = new Map(), tileOf = (x, z) => { const k = floor(x / 320) + ',' + floor(z / 320); if (!tiles.has(k)) tiles.set(k, { p: [], n: [], c: [], u: [], k: [], i: [] }); return tiles.get(k); };
let T; const vec = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = hypot(...n) || 1; return n.map(q => q / l); };
const vert = (e, n, col, u, v, w, h, kind, sd) => { T.p.push(...e); T.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); T.c.push(col.r * 255, col.g * 255, col.b * 255, 255); T.u.push(u * 50, v * 50, w * 50, h * 50); T.k.push(kind, sd % 1 * 65535); };
const quad = (a, b, c, d, col, kind, sd, w, h, ua, up) => { let n = vec(a, b, c), q = ua || [[0, 0], [w, 0], [w, h], [0, h]], t = [0, 1, 2, 0, 2, 3]; if (up && n[1] < 0) { n = n.map(x => -x); t = [0, 2, 1, 0, 3, 2]; } const o = T.p.length / 3; [a, b, c, d].forEach((e, i) => vert(e, n, col, q[i][0], q[i][1], w, h, kind, sd)); for (const i of t) T.i.push(o + i); };
const wall = (a, b, y0, y1, col, kind, sd) => { const w = hypot(b[0] - a[0], b[1] - a[1]); quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], col, kind, sd, w, y1 - y0); };
const lid = (p, y, col, sd) => { const o = T.p.length / 3; for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), [])) { const A = p[a], B = p[b], E = p[c], s = (B[0] - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (B[1] - A[1]); T.i.push(o + a, o + (s > 0 ? c : b), o + (s > 0 ? b : c)); } for (const q of p) vert([q[0], y, q[1]], [0, 1, 0], col, 0, 0, 9, 9, 3, sd); };
const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const flagG = new Geo(); flagG.cyl(0, 0, 0, .03, .03, 2.6, '#c9c4b8', 5); flagG.add(new THREE.PlaneGeometry(1.5, 1), '#d3201f', .78, 2.05, 0);
{ const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .12 : .3, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } for (const z of [.012, -.012]) flagG.add(new THREE.ShapeGeometry(s), '#ffd43a', .78, 2.05, z); }
const flags = new Inst(flagG.build(), matGeo), tanks = new Inst(new THREE.CylinderGeometry(.5, .5, 1, 8).rotateZ(PI / 2), patch(new THREE.MeshPhongMaterial({ shininess: 90, specular: 0xffffff }), { key: 'bon' })), templ = new Geo();

for (const b of D.b) {
  const [kind, fl, mask, ref, q] = b, p = pairs(b, 5), n = p.length, sd = rnd(), H = (kind === 4 ? 3.7 : 3.3) * fl + (kind === 3 ? .6 : .55); T = tileOf(...p[0]);
  const base = (kind === 4 ? pick(rnd() < .4 ? [FA[5], FA[6], FA[12], FA[13]] : FA) : pick(rnd() < .62 ? FA.slice(0, 6) : FA)).clone(), side = pick(SIDE).clone().lerp(base, rnd() * .35); base.lerp(PALE, kind === 4 ? .34 : .1); if (!q) { base.lerp(PALE, .22); side.lerp(PALE, .35); }
  const A = p[ref], B2 = p[(ref + 1) % n], L = hypot(B2[0] - A[0], B2[1] - A[1]), ux = (B2[0] - A[0]) / L, uz = (B2[1] - A[1]) / L, P = (u, v, y) => [ux * u - uz * v, y, uz * u + ux * v];
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const s of p) { const u = s[0] * ux + s[1] * uz, v = -s[0] * uz + s[1] * ux; u0 = min(u0, u); u1 = max(u1, u); v0 = min(v0, v); v1 = max(v1, v); }
  const W = u1 - u0, Dp = v1 - v0, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, ang = atan2(uz, ux);
  if (kind === 3) { // đền, đình, chùa
    p.forEach((a, i) => wall(a, p[(i + 1) % n], 0, 3.9, C('#d9b98c'), 6, sd)); const along = W > Dp * 1.25, len = along ? W : Dp, wid = along ? Dp : W, k = max(1, Math.round(len / 10.5));
    for (let i = 0; i < k; i++) { const s = (i + .5) / k, c = along ? P(u0 + W * s, vm, 0) : P(um, v0 + Dp * s, 0); templ.at(c[0], c[2], ang).roof(0, 3.7, 0, along ? min(wid * 1.25, len / k) : wid, along ? wid : len / k, 3 + min(wid, 14) * .13, .9, '#8f4a35'); }
    lid(p, 3.7, DECK[1], sd); continue;
  }
  p.forEach((a, i) => { const c = p[(i + 1) % n], f = i < 30 && mask >> i & 1; wall(a, c, 0, H, f || kind === 4 ? base : side, kind === 4 ? 5 : f ? 1 : 0, sd + i * .013); });
  if (kind === 1) { // mái ngói, sống mái chạy song song mặt phố, nhiều lớp mái nối nhau
    const col = pick(TILE).clone(); if (!q) col.lerp(PALE, .22); const k = max(1, Math.round(Dp / 6.8)), sl = Dp / k; lid(p, H - .05, DECK[1], sd);
    for (let i = 0; i < k; i++) { const a = v0 + sl * i - (i ? 0 : .5), e = v0 + sl * (i + 1) + (i === k - 1 ? .3 : 0), m = (a + e) / 2, r = min(3.1, sl * .3) * (.85 + rnd() * .3), s = hypot(m - a, r);
      quad(P(u0, a, H - .1), P(u1, a, H - .1), P(u1, m, H + r), P(u0, m, H + r), col, 2, sd + i * .1, W, s, null, 1); quad(P(u0, e, H - .1), P(u1, e, H - .1), P(u1, m, H + r), P(u0, m, H + r), col, 2, sd + i * .1, W, s, null, 1);
      quad(P(u0, e, H - .1), P(u0, a, H - .1), P(u0, m, H + r), P(u0, m, H + r), side, 6, sd, 1, 1); quad(P(u1, a, H - .1), P(u1, e, H - .1), P(u1, m, H + r), P(u1, m, H + r), side, 6, sd, 1, 1); }
  } else if (kind === 2) { // mái tôn chống nóng trên sân thượng
    lid(p, H - .6, pick(DECK), sd); const col = pick(TON).clone(); if (!q) col.lerp(PALE, .25); const a = v0 + (Dp > 9 ? Dp * .22 : 0), y = H + 1.7, r = min(1.2, W * .16);
    quad(P(u0, a, y), P(u0, v1, y), P(um, v1, y + r), P(um, a, y + r), col, 4, sd, Dp, W, null, 1); quad(P(u1, a, y), P(u1, v1, y), P(um, v1, y + r), P(um, a, y + r), col, 4, sd, Dp, W, null, 1);
    for (const [u, v] of [[u0 + .15, a + .2], [u1 - .15, a + .2], [u0 + .15, v1 - .2], [u1 - .15, v1 - .2]]) { const c = P(u, v, 0); boxes.put(c[0], H + .55, c[2], .12, 2.3, .12, ang, '#8b8780'); }
  } else {
    lid(p, H - .75, pick(DECK), sd); const cx = P(um, vm + Dp * (rnd() * .4 - .1), 0);
    if (inPoly(p, cx[0], cx[2]) && min(W, Dp) > 3) { if (rnd() < .6) { const h = kind === 4 ? 3.6 : 2.7; tops.put(cx[0], H - .75 + h / 2, cx[2], min(W * .72, 5), h, min(Dp * .4, 4.4), ang, side); if (rnd() < .5) tops.put(cx[0], H - .7 + h, cx[2], min(W * .72, 5) + .5, .14, min(Dp * .4, 4.4) + .7, ang, pick(TON)); }
      const t = P(um + W * (rnd() - .5) * .35, vm - Dp * .25, 0); if (rnd() < .5 && inPoly(p, t[0], t[2])) { tanks.put(t[0], H + 1.1, t[2], 1.9, 1.15, 1.15, ang + (rnd() < .5 ? PI / 2 : 0), '#dfe4e6'); tops.put(t[0], H - .1, t[2], 1.4, 1.3, .9, ang, '#7f7a72'); }
      if (rnd() < .35) for (let i = 0; i < 3; i++) { const g = P(u0 + W * (.2 + i * .3), v0 + 1, 0); if (inPoly(p, g[0], g[2])) boxes.put(g[0], H - .2, g[2], .9, .9 + rnd(), .8, rnd() * 3, pick(GRN)); } }
  }
  if (kind !== 4) for (let i = 0; i < min(n, 30); i++) if (mask >> i & 1) { // chi tiết mặt tiền
    const a = p[i], c = p[(i + 1) % n], w = hypot(c[0] - a[0], c[1] - a[1]); if (w < 2.3) continue; const an = atan2(c[1] - a[1], c[0] - a[0]), nx = sin(an), nz = -cos(an), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, at = (t, o) => [mx + cos(an) * t + nx * o, mz + sin(an) * t + nz * o];
    if (rnd() < (q ? .62 : .3)) { const d = 1 + rnd() * .9, s = at(0, d / 2); boxes.put(s[0], 2.95, s[1], w * .94, .07, d, an, pick(AWN), -.3); }
    if (q && rnd() < .2 && fl > 1) { const s = at((rnd() - .5) * w * .7, .55); glows.put(s[0], 4.6 + rnd() * 1.4, s[1], .14, 1.9, .75, an, pick(SIGN)); }
    if (rnd() < .07) { const s = at(w * .3, .1); flags.put(s[0], 3.6, s[1], 1, 1, 1, an + rnd() - .5, '#ffffff', -.5); }
    for (let f = 1; f < min(fl, 5); f++) if (rnd() < (q ? .5 : .28)) { const y = f * 3.3, s = at(0, .42), r = at(0, .8), bw = w * (rnd() < .6 ? .95 : .6); boxes.put(s[0], y, s[1], bw, .16, .85, an, base); const rc = rnd() < .5 ? '#3b3f3c' : '#e8e0cf'; boxes.put(r[0], y + .95, r[1], bw, .07, .07, an, rc); boxes.put(r[0], y + .5, r[1], bw, .05, .05, an, rc); if (rnd() < .45) { const g = at((rnd() - .5) * bw * .6, .75); boxes.put(g[0], y + .5, g[1], bw * (.25 + rnd() * .35), .5 + rnd() * .5, .5, an, pick(GRN)); } }
  }
}

/* ---------- Đường tàu trên vòm đá ---------- */
const rail = pairs(D.rail), RL = [0]; for (let i = 1; i < rail.length; i++) RL.push(RL[i - 1] + hypot(rail[i][0] - rail[i - 1][0], rail[i][1] - rail[i - 1][1]));
const railH = p => p[0] < -505 || p[1] > -60 ? .15 + 5.2 * ss(260, -70, p[1]) : 5.35 + 3.6 * ss(-10, 170, p[0]);
const railAt = s => { s = clamp(s, 0, RL.at(-1) - .01); let i = 1; while (RL[i] < s) i++; const a = rail[i - 1], b = rail[i], t = (s - RL[i - 1]) / (RL[i] - RL[i - 1]), p = [mix(a[0], b[0], t), mix(a[1], b[1], t)]; return [p[0], railH(p), p[1], atan2(b[1] - a[1], b[0] - a[0])]; };
const sEnd = RL.at(-1), sBridge = (() => { let s = 0; while (railAt(s)[0] < 40) s += 2; return s; })(), sFar = (() => { let s = sBridge; while (railAt(s)[0] < 1580) s += 2; return s; })();
{ const st = C('#a2978a'), deck = C('#8a8078'); let prev = null;
  for (let s = 0; s < min(sFar + 300, sEnd); s += 4) { const r = railAt(s), n = [-sin(r[3]), cos(r[3])], h = s < sBridge ? 3.4 : 1.6, e = [[r[0] + n[0] * h, r[2] + n[1] * h], [r[0] - n[0] * h, r[2] - n[1] * h]];
    if (prev && r[0] > -760) { T = tileOf(r[0], r[2]); const y0 = prev.r[1], y1 = r[1], s0 = (s - 4) % 320, s1 = s0 + 4; quad([prev.e[0][0], y0, prev.e[0][1]], [e[0][0], y1, e[0][1]], [e[1][0], y1, e[1][1]], [prev.e[1][0], y0, prev.e[1][1]], deck, 8, .3, 4, 6.8, [[0, 0], [4, 0], [4, h * 2], [0, h * 2]], 1);
      if (s < sBridge + 4 && y1 > .6) for (const [k, o] of [[0, 1], [1, -1]]) { const a = prev.e[k], b = e[k], uv = [[s0, 0], [s1, 0], [s1, y1], [s0, y0]]; o > 0 ? quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y1, b[1]], [a[0], y0, a[1]], st, 7, .5, 4, y1, uv) : quad([b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], y0, a[1]], [b[0], y1, b[1]], st, 7, .5, 4, y1, [uv[1], uv[0], uv[3], uv[2]]); } }
    for (const o of [-.5, .5]) if (prev && r[0] > -760) steel.beam([prev.r[0] + n[0] * o, prev.r[1] + .15, prev.r[2] + n[1] * o], [r[0] + n[0] * o, r[1] + .15, r[2] + n[1] * o], .1, '#6d6a68');
    prev = { r, e }; } }

const BUILD_GLSL = `varying vec4 vU;varying vec2 vK;
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}`;
const matB = patch(lam({ vertexColors: true, side: THREE.DoubleSide }), {
  key: 'nha', vp: 'attribute vec4 aU;attribute vec2 aK;varying vec4 vU;varying vec2 vK;', vm: 'vU=aU*.02;vK=vec2(aK.x,aK.y/65535.);', fp: BUILD_GLSL,
  fm: `{float K=floor(vK.x+.5),sd=vK.y,u=vU.x,v=vU.y,w=vU.z,hh=vU.w;float e=clamp((fwidth(u)+fwidth(v))*.5,.012,.6),far=smoothstep(.35,1.1,e);vec3 c=diffuseColor.rgb;
  if((K<1.5||K==5.||K==6.)&&e<.5){c*=.88+.2*ns(vec2(u*.6+sd*50.,v*.22));c*=1.-.3*smoothstep(1.8,0.,hh-v)*ns(vec2(u*2.6,sd*9.));}
  if(K==1.){float fh=3.3,fl=floor(v/fh),fv=v-fl*fh;
    if(fl<.5){float o=bx(u,.22,w-.22,e)*bx(v,-.5,2.62,e),shut=step(h1(sd*5.3),.24);
      vec3 goods=pal(h1(floor(u*2.4)+floor(v*2.1)*17.+sd*91.))*step(.5,h1(floor(u*2.4)*3.+floor(v*2.1)*7.+sd*31.))*smoothstep(2.5,.3,v);goods=mix(vec3(dot(goods,vec3(.33))),goods,.45)*vec3(.34,.27,.21)*(.35+.65*smoothstep(.08,.2,fract(v*2.1)));
      vec3 inn=mix(vec3(.075,.05,.035)+goods,vec3(.12,.09,.07),far);vec3 door=(h1(sd*8.)<.5?vec3(.2,.1,.05):vec3(.38,.38,.36))*(.8+.2*sin(u*18.)*(1.-far));
      c=mix(c,mix(inn,door,shut),o);float lit=(1.-shut)*step(h1(sd*2.2),.86);glow+=o*lit*(goods*2.6+vec3(1.,.55,.22)*(.34+.4*smoothstep(1.,2.6,v)));
      vec3 sc=mix(pal(h1(sd*13.)),vec3(.8,.75,.65),.3)*vec3(.8,.55,.5);float s=bx(u,.18,w-.18,e)*bx(v,2.7,3.24,e);float tx=bx(v,2.84,3.1,e)*step(.3,h1(floor(u*4.6)+sd*7.))*bx(u,.7,w-.7,e)*(1.-far);
      vec3 sg=mix(sc,vec3(.95,.92,.8),tx);c=mix(c,sg,s);glow+=s*sg*.55*step(h1(sd*4.4),.6);
    }else if(v<hh-.7){float n=max(1.,floor(w/2.05+.3)),bw=w/n,bi=floor(u/bw),bu=u-bi*bw-bw*.5,r=h1(sd*3.1+bi*5.7+fl*11.),st=h1(sd*2.7),ww=min(.58,bw*.33);float lo=st<.5?.12:.85,hi=st<.5?2.4:2.3;
      if(st>.72)hi-=pow(abs(bu)/ww,2.)*.4;
      float fr=bx(bu,-ww-.14,ww+.14,e)*bx(fv,lo-.12,hi+.14,e),o=bx(bu,-ww,ww,e)*bx(fv,lo,hi,e);
      float sc=h1(sd*6.1);vec3 sh=sc<.45?vec3(.05,.17,.11):sc<.62?vec3(.10,.2,.27):sc<.82?vec3(.2,.09,.045):vec3(.62,.6,.54);
      vec3 lou=sh*(.72+.4*mix(step(.45,fract(fv*7.)),.55,smoothstep(.04,.12,e)));vec3 gl=mix(vec3(.05,.065,.075),vec3(.25,.33,.38),ns(vec2(bi*3.+sd*20.,fv*.7+fl)));
      gl=mix(gl,sh,(1.-smoothstep(.02,.045,abs(bu)))*.9);float shut=step(r,.42);float on=step(.52,h1(r*9.7+sd))*(1.-shut);
      c=mix(c,c*1.18+.02,fr);c=mix(c,mix(gl,lou,shut),o);
      float sw=.0;if(shut<.5){sw=(bx(abs(bu),ww+.02,ww*1.9,e))*bx(fv,lo,hi,e)*step(ww*1.9,bw*.5+.12);c=mix(c,lou,sw);}
      glow+=o*on*mix(vec3(1.,.55,.2),vec3(1.,.8,.52),h1(r*3.))*(.55+.5*h1(r*5.));
      c*=1.+.14*bx(fv,-.05,.16,e)-.22*bx(fv,3.08,3.32,e);}
    else c*=1.12-.3*bx(v,hh-.72,hh-.6,e);
  }else if(K==0.){float bi=floor(u/3.1),fl=floor(v/3.3),r=h1(bi*7.+fl*13.+sd*97.),o=bx(fract(u/3.1)*3.1,1.15,1.95,e)*bx(fract(v/3.3)*3.3,1.1,2.1,e)*step(r,.2)*step(v,hh-.8);c=mix(c,vec3(.06,.07,.075),o);glow+=o*step(r,.09)*vec3(1.,.6,.28)*.8;c*=.97+.04*step(.5,fract(v/3.3+.02));}
  else if(K==5.){float fl=floor(v/3.7),fv=v-fl*3.7,cw=h1(sd*3.)<.4?3.2:1.75,bi=floor(u/cw),bu=fract(u/cw)*cw,r=h1(bi*5.1+fl*9.+sd*41.);float o=bx(bu,cw*.16,cw*.84,e)*bx(fv,.95,3.,e)*step(v,hh-.9)*bx(u,.3,w-.3,e);
    vec3 gl=mix(vec3(.06,.09,.11),vec3(.3,.42,.48),ns(vec2(bi+sd*9.,fl*1.7)));c=mix(c,gl,o);glow+=o*step(.6,r)*mix(vec3(1.,.62,.3),vec3(.8,.9,1.),step(.86,r))*.6;c*=1.+.1*bx(fv,-.05,.3,e);}
  else if(K==2.){float a=.5+.5*sin(u*20.);c*=mix(.72+.42*a,.93,smoothstep(.05,.2,e));c*=mix(.86+.2*step(.25,fract(v*2.7)),.99,smoothstep(.08,.3,e));c*=.7+.55*ns(vW.xz*.55+sd*9.);c=mix(c,vec3(.17,.16,.11),.42*smoothstep(.5,.85,ns(vW.xz*.32+7.)));}
  else if(K==3.){c*=.9+.16*ns(vW.xz*1.3+sd*30.)*ns(vW.xz*.23);}
  else if(K==4.){c*=mix(.78+.32*(.5+.5*sin(u*9.)),.94,smoothstep(.12,.45,e));c=mix(c,vec3(.24,.13,.08),.4*smoothstep(.52,.8,ns(vW.xz*.7+sd*20.)));}
  else if(K==6.){float o=bx(abs(fract(u/2.6)*2.6-1.3),-1.,.85,e)*bx(v,.1,2.7,e)*step(3.,w);c=mix(c,vec3(.24,.075,.04)*(.8+.3*step(.5,fract(u*2.6))),o);glow+=o*vec3(1.,.45,.15)*.28;}
  else if(K==7.){float a=u/8.,bi=floor(a),bu=(fract(a)-.5)*8.,top=min(hh-.9,3.9),o=1.-smoothstep(-e,e,max(abs(bu)-2.75,v-top+pow(abs(bu)/2.75,2.6)*2.1));
    vec2 br=vec2(u/.9+floor(v/.42)*.5,v/.42);c*=(.8+.3*h2(floor(br))*(1.-far)+.12*far)*(1.-.25*(1.-smoothstep(.04,.1,abs(fract(br.y)-.5)))*0.);
    bool mu=vW.z<-385.&&vW.z>-545.&&vW.x<-335.;float hu=h1(bi*3.7);vec3 art=mix(vec3(.78,.66,.42),mix(pal(hu),vec3(.6,.7,.7),.45),v/4.);art=mix(vec3(.85,.35,.12),art,smoothstep(.42,.5,length(vec2(bu-1.6+hu*3.,v-2.5))));for(float k=0.;k<3.;k++){float y=2.1-k*.62+.38*sin(bu*(1.1+k*.5)+hu*20.+k*2.);art=mix(art,mix(pal(hu+.18+k*.21),vec3(.3,.2,.12),.45)*(.75-.14*k),smoothstep(e,-e,v-y));}float rf=abs(fract(bu*.55+hu*3.)-.5);art=mix(art,vec3(.36,.1,.06),smoothstep(e,-e,v-1.05+rf*.7)*step(.3,h1(floor(bu*.55+hu*3.)+bi)));vec3 inn=mu?art*.9:vec3(.1,.085,.07)+.06*ns(vec2(bu,v)*2.);c=mix(c,inn,o);glow+=o*(mu?art*.5:vec3(0.));
    float ring=smoothstep(-.45-e,-.45,-abs(max(abs(bu)-2.75,v-top+pow(abs(bu)/2.75,2.6)*2.1)-.22)-.2);c*=1.+.16*ring*(1.-o);c*=1.+.2*bx(v,hh-.45,hh,e);}
  else if(K==8.){c*=.8+.4*mix(step(.4,fract(u*1.6)),.6,far);}
  diffuseColor.rgb=c;glow*=uN*1.35;}` });
await step('Đang lợp mái…');
{ for (const t of tiles.values()) { const g = new THREE.BufferGeometry(), f = (n, A, a, s, z) => g.setAttribute(n, new THREE.BufferAttribute(new A(a), s, z)); f('position', Float32Array, t.p, 3); f('normal', Int8Array, t.n, 4, true); f('color', Uint8Array, t.c, 4, true); f('aU', Int16Array, t.u, 4); f('aK', Uint16Array, t.k, 2); g.setIndex(new THREE.BufferAttribute(new Uint32Array(t.i), 1)); g.computeBoundingSphere(); const m = shade(new THREE.Mesh(g, matB)); const c = g.boundingSphere.center; if (c.x > -260 && c.x < 620 && c.z > 90) m.layers.enable(1); scene.add(m); t.p = t.n = t.c = t.u = t.k = t.i = null; } tiles.clear(); }

/* ================= Công trình ================= */
await step('Đang dựng đền, chùa, chợ và cầu…');
const L = new Geo();
{ // Tháp Rùa (phóng to 1,5 lần cho dễ thấy)
  const g = '#b9ad93', dk = '#3a3128'; L.at(186.3, 677.9, PI / 2); const f = 1.5;
  L.box(0, 0, 0, 9.4 * f, .7, 7.6 * f, '#9b917f').box(0, .7, 0, 8 * f, .5, 6.2 * f, '#a89d89');
  const tier = (y, w, d, h, a, b) => { const hw = .52 * f, ho = h * .82; for (const s of [-1, 1]) { L.arch(0, y, s * d / 2, w, h, .45, [...Array(a)].map((_, i) => [(i - (a - 1) / 2) * w / a, hw, ho, 1]), g); L.arch(s * w / 2, y, 0, d, h, .45, [...Array(b)].map((_, i) => [(i - (b - 1) / 2) * d / b, hw, ho, 1]), g, { ry: PI / 2 }); } L.box(0, y, 0, w * .55, h, d * .5, dk, { e: 0 }).box(0, y + h, 0, w + .8, .35, d + .8, '#cfc4aa'); };
  tier(1.2, 6.3 * f, 4.6 * f, 3.1 * f, 3, 2); tier(1.2 + 3.3 * f, 4.8 * f, 3.6 * f, 2.4 * f, 3, 2); tier(1.2 + 5.9 * f, 2.9 * f, 2.3 * f, 1.8 * f, 1, 1); L.roof(0, 1.2 + 7.9 * f, 0, 2.9 * f, 2.4 * f, 1.5 * f, .8, '#6f5a48', { lift: 1 });
}
{ // Cầu Thê Húc
  const [a, b] = pairs(D.theHuc), len = hypot(b[0] - a[0], b[1] - a[1]), an = atan2(b[1] - a[1], b[0] - a[0]), red = '#cf2f1c', n = 32, y = t => .9 + 2.1 * sin(PI * t); L.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, an);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = (t - .5) * len, s = len / n, rz = Math.atan(2.1 * PI * cos(PI * t) / len); L.box(x, y(t) - .15, 0, s + .1, .2, 3, '#b3462c', { rz }); for (const k of [-1.45, 1.45]) { L.box(x, y(t) + 1, k, s + .1, .13, .13, red, { rz, e: .9 }).box(x, y(t) + .5, k, s + .1, .08, .08, red, { rz, e: .9 }); if (i % 2 === 0) L.box(x, y(t), k, .16, 1.25, .16, red, { e: .9 }); } if (i % 2 === 0 && i > 0) for (const k of [-1.15, 1.15]) L.cyl(x, 0, k, .15, .17, y(t), red, 6); }
  L.at(a[0] + 9, a[1] + 1, an).arch(0, 0, 0, 5.6, 4.4, 1, [[0, 1.25, 3.1]], '#d7c49c', { ry: PI / 2 }).roof(0, 4.4, 0, 1.6, 5.4, 1.3, .5, '#7a4434', { lift: .7 }); for (const s of [-4.6, 4.6]) L.box(0, 0, s, 1.1, 5.8, 1.1, '#e2d0a6').box(0, 5.8, s, 1.5, .4, 1.5, '#cdb98e');
  // Đắc Nguyệt lâu ở đầu đảo
  L.at(b[0] - 5, b[1], an).arch(0, 0, 0, 5.4, 4, 4.6, [[0, 1.2, 3]], '#dcc593', { ry: PI / 2 }).roof(0, 4, 0, 4.6, 5.4, 1.2, .8, '#8f4a35').box(0, 4.7, 0, 3, 2.1, 3.6, '#8a2c1d').roof(0, 6.7, 0, 3, 3.8, 1.8, .9, '#8f4a35');
}
const mk = n => { const p = pairs(D.marks[n]); let best; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .5) return; const c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const q of p) { const u = q[0] * c + q[1] * s, v = -q[0] * s + q[1] * c; u0 = min(u0, u); u1 = max(u1, u); v0 = min(v0, v); v1 = max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { A, x: u * c - v * s, z: u * s + v * c, w: u1 - u0, d: v1 - v0, a: atan2(s, c) }; } }); return best; };
const face = (m, tx, tz) => { let b = null; for (let k = 0; k < 4; k++) { const a = m.a + k * PI / 2, d = cos(a) * tx + sin(a) * tz; if (!b || d > b.d) b = { d, a, w: k % 2 ? m.d : m.w, t: k % 2 ? m.w : m.d }; } return { x: m.x, z: m.z, a: b.a, w: b.w, d: b.t }; }; // xoay để trục +x nhìn về hướng cho trước
{ // Đền Ngọc Sơn: ba lớp nhà, và đình Trấn Ba
  const m = face(mk('Đền Ngọc Sơn'), 0, 1), r = '#7d2a1c', t = '#96492f'; L.at(m.x, m.z, m.a); for (const [x, d, w] of [[-m.w * .32, 8, m.d * .95], [0, 7, m.d * .8], [m.w * .33, 7.5, m.d * .95]]) { L.box(x, 0, 0, d + 1.2, .6, w + 1, '#a79d8c').box(x, .6, 0, d - 1.4, 3.6, w - 1.2, r, { e: .25 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) L.cyl(x + s * (d / 2 - .2), .6, (i / 5 - .5) * (w - 1), .2, .2, 3.6, '#5a2015', 7); L.roof(x, 4, 0, d, w, 3.3, 1, t, {}); }
  const b = mk('Đình Trấn Ba'); L.at(b.x, b.z, b.a).box(0, 0, 0, 8.4, .7, 8.4, '#a79d8c'); for (const s of [-1, 1]) for (const k of [-1, 1]) L.cyl(s * 3, .7, k * 3, .24, .24, 3.4, '#c9bda5', 8).cyl(s * 1.6, .7, k * 1.6, .2, .2, 4.6, '#6d2417', 8); L.roof(0, 4, 0, 6.6, 6.6, 1.5, .9, t).box(0, 5, 0, 3.6, 1, 3.6, r).roof(0, 5.9, 0, 3.6, 3.6, 1.7, .8, t);
}
{ // Tháp Bút
  const b = mk('Tháp Bút'); L.at(b.x, b.z, b.a); L.cyl(0, 0, 0, 2.6, 5, 2.6, '#8d8576', 9).cyl(0, 2.6, 0, 1.7, 2.6, 1, '#9a917f', 8); let y = 3.6, w = 2.2; for (let i = 0; i < 5; i++) { const h = 1.9 - i * .14; L.box(0, y, 0, w, h, w, '#bdb199').box(0, y + h, 0, w + .35, .16, w + .35, '#d3c8af'); y += h + .16; w *= .86; } L.cyl(0, y, 0, .5, .32, .7, '#bdb199', 8).cyl(0, y + .7, 0, .02, .5, 1.3, '#bdb199', 8);
}
{ // Nhà thờ Lớn
  const m = face(mk('Nhà thờ Lớn'), 1, -.55), st = '#8f8c86', dk = '#25262b', l2 = '#a5a29b', X = m.w / 2, W = m.d; L.at(m.x, m.z, m.a);
  L.box(-4, 0, 0, m.w - 9, 12.5, W * .92, st).box(-4, 12, 0, m.w - 9, 6.5, W * .46, l2).gable(-4, 18.5, 0, m.w - 9, W * .5, 5.2, '#7d4636', st); for (const s of [-1, 1]) L.box(-4, 12.4, s * W * .345, m.w - 9, .5, W * .24, '#7d4636', { rx: s * .32 });
  for (let i = 0; i < 9; i++) { const x = -X + 5 + i * (m.w - 16) / 8; for (const s of [-1, 1]) { L.box(x, 0, s * W * .47, 1.1, 13.5, 1.5, l2).cyl(x, 13.5, s * W * .47, .05, .7, 2, l2, 4); if (i < 8) { const c = x + (m.w - 16) / 16; L.box(c, 3.5, s * W * .461, 1.7, 5.4, .15, dk, { e: 5 }).add(new THREE.CylinderGeometry(.85, .85, .15, 12), dk, c, 8.9, s * W * .461, { rx: PI / 2, e: 5 }); } } }
  L.cyl(-X + 3, 0, 0, W * .3, W * .3, 15, st, 8).cyl(-X + 3, 15, 0, .1, W * .32, 5, '#7d4636', 8);
  const tw = W * .34, tx = X - tw / 2 - .4; for (const s of [-1, 1]) { const z = s * (W / 2 - tw / 2); L.box(tx, 0, z, tw, 31, tw, st); for (const y of [9.5, 19, 30.6]) L.box(tx, y, z, tw + .7, .7, tw + .7, l2); for (const a of [-1, 1]) for (const b of [-1, 1]) L.box(tx + a * tw * .47, 0, z + b * tw * .47, 1.2, 32.4, 1.2, l2).cyl(tx + a * tw * .47, 32.4, z + b * tw * .47, .05, .62, 1.9, l2, 4);
    for (const [y, h, w] of [[2, 6, 1.9], [11.6, 5.2, 1.5], [21.2, 7.4, 1.25]]) for (const o of y > 20 ? [-1.15, 1.15] : [0]) { L.box(tx + tw / 2 + .04, y, z + o, .12, h, w, dk, { e: 3 }).add(new THREE.CylinderGeometry(w / 2, w / 2, .12, 12), dk, tx + tw / 2 + .04, y + h, z + o, { rz: PI / 2, e: 3 }); L.box(tx + o, y, z + s * (tw / 2 + .04), w, h, .12, dk, { e: 3 }); } }
  const fx = X - 1.6; L.box(fx - 1, 0, 0, 2.4, 20.5, W * .36, l2).gable(fx - 1, 20.5, 0, 2.4, W * .36, 4.4, st, l2).box(fx + .1, 25, 0, .3, 3.4, .3, '#d9d6cd').box(fx + .1, 27, 0, .3, .3, 1.7, '#d9d6cd').box(fx + .22, .4, 0, .15, 6, 3.2, '#4a2f20').add(new THREE.CylinderGeometry(1.6, 1.6, .15, 16), '#4a2f20', fx + .22, 6.4, 0, { rz: PI / 2 });
  L.add(new THREE.TorusGeometry(2.35, .3, 6, 24), '#c5c1b6', fx + .3, 14, 0, { ry: PI / 2 }).add(new THREE.CylinderGeometry(2.25, 2.25, .12, 24), '#4b3a55', fx + .24, 14, 0, { rz: PI / 2, e: 6 }); for (let i = 0; i < 6; i++) L.add(new THREE.BoxGeometry(.1, 4.4, .13), '#c5c1b6', fx + .34, 14, 0, { rx: i * PI / 6 });
  L.at(-119.5, 563.7, m.a).cyl(0, 0, 0, 2.2, 2.6, 1, '#b5afa2', 10).cyl(0, 1, 0, .8, 1, 2.6, '#cfcac0', 8).cyl(0, 3.6, 0, .22, .5, 2, '#e8e5dc', 8, { e: .6 });
}
{ // Chợ Đồng Xuân
  const m = face(mk('Chợ Đồng Xuân'), -1, .2), X = m.w / 2, W = m.d, c = '#e2c78d', tr = '#f1e4c2', dk = '#3d4a46', n = 5, bw = W / n; L.at(m.x, m.z, m.a); L.box(-2, 0, 0, m.w - 4, 10.5, W, '#d9c49a');
  for (let i = 0; i < 6; i++) L.gable(-X + 6 + i * (m.w - 12) / 5.5, 10.5, 0, W, (m.w - 12) / 5.6, 3.1, '#8d5a48', '#cdb68c', { ry: PI / 2 });
  for (let i = 0; i < n; i++) { const z = (i - 2) * bw, big = i > 0 && i < 4, h = big ? 12 : 9.5; L.box(X - 2, 0, z, 4.4, h, bw * .97, c); const sh = new THREE.Shape([[-bw / 2, 0], [bw / 2, 0], [bw * .2, 5.2], [0, 6.6], [-bw * .2, 5.2]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false }); if (big) L.add(g, c, X - 1.2, h, z, { ry: PI / 2 }); else L.box(X - 2, h, z, 4.8, .7, bw, tr);
    L.box(X + .25, h - .3, z, .35, .5, bw, tr).box(X + .25, 4.6, z, .5, .4, bw, tr); for (const s of [-1, 1]) L.box(X + .3, 0, z + s * bw * .47, .8, h + 1.6, .9, tr);
    const r = big ? 4.6 : 3; L.add(new THREE.CylinderGeometry(r, r, .2, 20, 1, false, 0, PI), dk, X + .24, big ? 7.2 : 5.6, z, { rz: PI / 2, e: 5 }); for (let k = 1; k < 6; k++) L.add(new THREE.BoxGeometry(.14, r, .14), tr, X + .36, (big ? 7.2 : 5.6) + sin(k * PI / 6) * r / 2, z - cos(k * PI / 6) * r / 2, { rx: PI / 2 - k * PI / 6 }); for (const k of [-1, 0, 1]) L.box(X + .24, .2, z + k * bw * .27, .2, 3.9, bw * .2, '#40362b', { e: 6 }); }
}
{ // Ô Quan Chưởng
  const m = face(mk('Ô Quan Chưởng'), 1, 0), b = '#a5694a', W = m.d; L.at(m.x, m.z, m.a); L.arch(0, 0, 0, W, 6.2, m.w * .72, [[0, 1.75, 4.5], [-W * .34, .95, 2.9], [W * .34, .95, 2.9]], b, { ry: PI / 2 }); for (const s of [-1, 1]) L.box(s * m.w * .34, 6.2, 0, .5, 1, W, '#b87c5a'); for (const s of [-1, 1]) L.box(0, 6.2, s * W * .485, m.w * .7, 1, .5, '#b87c5a');
  L.box(0, 6.2, 0, 3.4, 3.4, 5.4, '#b98660', { e: .3 }); for (const z of [-1.6, 0, 1.6]) for (const s of [-1, 1]) L.box(s * 1.72, 6.5, z, .1, 2.2, .9, '#4d2517', { e: 2 }); L.roof(0, 9.4, 0, 3.8, 6, 2.1, 1, '#7d4331');
}
{ // Tháp nước Hàng Đậu
  const m = mk('Tháp nước Hàng Đậu'), s = '#a49a88', d = '#33302c', R = 9.6; L.at(m.x, m.z); L.cyl(0, 0, 0, R, R + .4, 17, s, 40).cyl(0, 17, 0, R + .7, R + .3, .9, '#bfb5a2', 40).cyl(0, 17.9, 0, R - .3, R - .3, 3.8, '#8c8375', 40).cyl(0, 21.7, 0, .7, R + .9, 4.2, '#6f5a50', 40).cyl(0, 25.9, 0, .7, .7, 1.4, '#8c8375', 12).cyl(0, 27.3, 0, .05, 1, 1, '#6f5a50', 12);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; for (const [y, h] of [[1, 3], [6.6, 3], [12, 2.6]]) { L.box(cos(a) * (R + .16), y, sin(a) * (R + .16), .35, h, 1.35, d, { ry: -a, e: 2.5 }).add(new THREE.CylinderGeometry(.68, .68, .35, 10), d, cos(a) * (R + .16), y + h, sin(a) * (R + .16), { ry: -a, rz: PI / 2, e: 2.5 }); } const b = a + PI / 18; L.box(cos(b) * (R + .15), 0, sin(b) * (R + .15), .9, 17, .7, '#b3a996', { ry: -b }); L.box(cos(a) * R, 18.5, sin(a) * R, .3, 2.3, .9, d, { ry: -a }); }
}
{ const m = shade(new THREE.Mesh(L.build(), matGeo)); m.layers.enable(1); scene.add(m); if (templ.p.length) { const t = shade(new THREE.Mesh(templ.build(), matGeo)); t.layers.enable(1); scene.add(t); } }
{ // Cầu Long Biên: giàn thép kiểu công xon, đỉnh cao ở trụ
  const col = cols(['#5f4a40', '#6b5347', '#54443d']), pan = 7.6, span = pan * 12, H = s => { const q = ((s - sBridge) / span) % 1, t = 1 - 2 * min(q, 1 - q); return 5.6 + 12 * max(0, t * 1.45 - .45) ** 1.2; }; let pr = null, i = 0;
  for (let s = sBridge; s < sFar; s += pan, i++) { const r = railAt(s), n = [-sin(r[3]), cos(r[3])], y = r[1], h = H(s), q = o => [[r[0] + n[0] * 2.7 * o, y - .4, r[2] + n[1] * 2.7 * o], [r[0] + n[0] * 2.7 * o, y + h, r[2] + n[1] * 2.7 * o]], cur = [q(-1), q(1)];
    for (const k of [0, 1]) { steel.beam(cur[k][0], cur[k][1], .34, col[i % 3]); if (pr) { steel.beam(pr[k][0], cur[k][0], .55, col[0]); steel.beam(pr[k][1], cur[k][1], .5, col[1]); steel.beam(i % 2 ? pr[k][0] : pr[k][1], i % 2 ? cur[k][1] : cur[k][0], .3, col[2]); if (h > 9) steel.beam(i % 2 ? pr[k][1] : pr[k][0], i % 2 ? cur[k][0] : cur[k][1], .22, col[2]); } }
    steel.beam(cur[0][1], cur[1][1], .3, col[1]); if (pr) steel.beam(pr[0][1], cur[1][1], .2, col[2]); const an = r[3]; for (const o of [-1, 1]) { const cx = r[0] + n[0] * 5 * o + cos(an) * pan / 2, cz = r[2] + n[1] * 5 * o + sin(an) * pan / 2; steel.put(cx, y - .35, cz, pan + .1, .3, 4, an, '#8d857b'); steel.put(cx + n[0] * 2 * o, y + .7, cz + n[1] * 2 * o, pan + .1, .1, .1, an, col[0]); if (i % 4 === 0) glows.put(cx + n[0] * 1.9 * o, y + 4, cz + n[1] * 1.9 * o, .35, .25, .35, an, '#ffd08a'); }
    if (i % 12 === 0) { steel.put(r[0], y / 2 - .6, r[2], 3.4, y - .9, 9, an, '#b3a48e'); steel.put(r[0], .9, r[2], 5, 1.8, 11, an, '#9c8f7c'); }
    pr = cur; } }
await step('Đang trồng cây và thắp đèn…');

/* ================= Cây, đèn ================= */
{ const mk = (v, det) => { const g = new Geo(); seed = 40 + v; g.cyl(0, 0, 0, .16, .3, 3.6, '#5b4a3a', det ? 6 : 3); const n = v === 2 ? 3 : 4; for (let i = 0; i < n; i++) { const r = 1.45 + rnd() * .7, a = i / n * 6.28 + rnd(), d = i ? 1.25 : 0, s = new THREE.IcosahedronGeometry(det ? r : r * 1.12, det), P = s.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), f = 1 + .17 * sin(x * 3.1 + i) * cos(z * 3.7 + y * 2.3); P.setXYZ(k, x * f, y * f * .82, z * f); } { const N = s.attributes.normal; for (let k = 0; k < P.count; k++) { V3.fromBufferAttribute(P, k).normalize(); N.setXYZ(k, V3.x, V3.y, V3.z); } } g.add(s, '#ffffff', cos(a) * d, 4.2 + (i ? rnd() * 1.1 : 1.5), sin(a) * d); } const o = g.build(), c = o.attributes.color, p = o.attributes.position; for (let i = 0; i < c.count; i++) if (c.getX(i) > .9) { const s = .45 + .6 * ss(2.8, 6.6, p.getY(i)); c.setXYZ(i, s, s, s); } else c.setXYZ(i, .55, .4, .3); return o; };
  const mt = patch(lam({ vertexColors: true }), { key: 'cay', vm: 'float sw=sin(uT*1.3+instanceMatrix[3].x*.2+instanceMatrix[3].z*.13+position.y);transformed.xz+=sw*.035*max(position.y-2.,0.);', fm: 'diffuseColor.rgb*=.8+.4*ns(vW.xz*1.6+vW.y);' });
  const G = cols(['#6f8f3a', '#5d8033', '#7c9a45', '#547331', '#86a04c', '#62863e']), F = cols(['#c4583a', '#c9a043', '#b0703c']), V = [0, 1, 2].map(v => new Inst(mk(v, 1), mt)), t = D.trees; seed = 99;
  for (let i = 0; i < t.length; i += 3) { const k = t[i + 2], s = k === 2 ? 1.5 + rnd() * .5 : k ? 1.15 + rnd() * .65 : .95 + rnd() * .55; V[floor(rnd() * 3)].put(t[i] / 10, 0, t[i + 1] / 10, s, s * (.9 + rnd() * .3), s, rnd() * 6, k && rnd() < .035 ? pick(F) : pick(G)); }
  V.forEach((v, i) => v.done(true, 1, 1e9, mk(i, 0), 260)); }
{ const lan = new Inst(new THREE.SphereGeometry(.34, 7, 5).scale(1, .85, 1), glows.mat), LC = cols(['#e8331f', '#e8331f', '#f2a024', '#f4c63c', '#e2468b']);
  for (const r of roads) { if (!r.p || r.foot) continue; const hot = HOT[r.n]; let k = 0;
    if (r.w > 5) walk(r.p, 30, (x, z, a) => { const s = k++ % 2 ? 1 : -1, o = r.w / 2 + 1, X = x - sin(a) * o * s, Z = z + cos(a) * o * s; boxes.put(X, 3.3, Z, .13, 6.6, .13, a, '#5d6660'); boxes.put(X + sin(a) * .8 * s, 6.6, Z - cos(a) * .8 * s, .1, .1, 1.7, a, '#5d6660'); glows.put(X + sin(a) * 1.6 * s, 6.5, Z - cos(a) * 1.6 * s, .6, .14, .3, a, '#ffc27a'); });
    if (hot) walk(r.p, r.n === 'Phố Hàng Mã' ? 5 : 9, (x, z, a) => { if (hypot(x - 176, z + 368) < 26) return; const n = 7; for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, o = t * (r.w + 3.4); lan.put(x - sin(a) * o, 6.2 - cos(t * PI) * 1.05, z + cos(a) * o, 1, 1, 1, 0, pick(LC)); } }); }
  lan.done(false, 1, 1500, null, 0, 1); }
boxes.done(true, 0, 430); tops.done(true, 0, 850); steel.done(true, 1); glows.done(false, 1, 1400, null, 0, 1); flags.done(false, 0, 480); tanks.done(false, 0, 520);

/* ================= Xe cộ, tàu, thuyền ================= */
const edges = D.graph.map(g => { const p = pairs(g, 4), l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { a: g[0], b: g[1], one: g[2], w: g[3], p, l, L: l.at(-1) }; }).filter(e => e.L > 1), adj = Array.from({ length: D.nodes }, () => []);
edges.forEach((e, i) => { adj[e.a].push([i, 1]); if (!e.one) adj[e.b].push([i, -1]); });
class Fleet {
  constructor(g, n, sp, wide) { this.m = new THREE.InstancedMesh(g, matMov, n); this.m.frustumCulled = false; this.m.receiveShadow = true; scene.add(this.m); const pool = edges.map((e, i) => i).filter(i => edges[i].w >= wide && edges[i].p.some(q => q[0] < 800 && abs(q[1]) < 950)), W = []; let t = 0; for (const i of pool) W.push(t += edges[i].L * (edges[i].w > 9 ? 1.6 : 1)); this.wide = wide; this.v = Array.from({ length: n }, () => { const r = rnd() * t, e = pool[W.findIndex(x => x > r)], d = edges[e].one || rnd() < .5 ? 1 : -1; return { e, d, s: rnd() * edges[e].L, v: sp * (.7 + rnd() * .6), o: .15 + rnd() * .28, y: null, i: 1 }; }); }
  tick(dt) { const M = this.m.instanceMatrix.array; this.v.forEach((c, k) => { let e = edges[c.e]; c.s += c.v * dt;
      if (c.s >= e.L) { const nd = c.d > 0 ? e.b : e.a; let op = adj[nd].filter(q => q[0] !== c.e && edges[q[0]].w >= this.wide); if (!op.length) { if (e.one) { const s = this.v[floor(Math.random() * this.v.length)]; c.e = s.e; c.d = s.d; c.s = 0; } else { c.d *= -1; c.s = 0; } } else { const q = op[floor(Math.random() * op.length)]; c.e = q[0]; c.d = q[1]; c.s = 0; } e = edges[c.e]; c.i = 1; }
      const s = c.d > 0 ? c.s : e.L - c.s; let i = 1; while (i < e.l.length - 1 && e.l[i] < s) i++; const a = e.p[i - 1], b = e.p[i], t = clamp((s - e.l[i - 1]) / (e.l[i] - e.l[i - 1] || 1)), an = atan2((b[1] - a[1]) * c.d, (b[0] - a[0]) * c.d);
      if (c.y === null) c.y = an; let da = an - c.y; da = atan2(sin(da), cos(da)); c.y += da * min(1, dt * 6); const o = e.w * c.o, X = mix(a[0], b[0], t) - sin(an) * o, Z = mix(a[1], b[1], t) + cos(an) * o; c.x = c.x === undefined || abs(c.x - X) + abs(c.z - Z) > 25 ? X : mix(c.x, X, min(1, dt * 9)); c.z = c.z === undefined || abs(c.z - Z) > 25 ? Z : mix(c.z, Z, min(1, dt * 9));
      const C0 = cos(c.y), S0 = sin(c.y), j = k * 16; M[j] = C0; M[j + 1] = 0; M[j + 2] = S0; M[j + 3] = 0; M[j + 4] = 0; M[j + 5] = 1; M[j + 6] = 0; M[j + 7] = 0; M[j + 8] = -S0; M[j + 9] = 0; M[j + 10] = C0; M[j + 11] = 0; M[j + 12] = c.x; M[j + 13] = .05; M[j + 14] = c.z; M[j + 15] = 1; }); this.m.instanceMatrix.needsUpdate = true; }
}
const moto = (body, shirt, hat) => { const g = new Geo(); g.at(0, 0); g.cyl(.75, 0, 0, .32, .32, .14, '#1c1c1c', 8, { rx: PI / 2 }).cyl(-.75, 0, 0, .32, .32, .14, '#1c1c1c', 8, { rx: PI / 2 }); g.p = g.p.map((v, i) => i % 3 === 1 ? v + .25 : v); g.box(0, .4, 0, 1.5, .42, .36, body).box(.72, .5, 0, .2, .65, .5, body).box(-.25, .8, 0, .85, .14, .36, '#222').box(-.15, .9, 0, .34, .68, .46, shirt).box(.2, .72, 0, .6, .2, .4, '#39404f'); g.add(new THREE.SphereGeometry(.2, 7, 5), hat, -.12, 1.76, 0); g.box(.84, .85, 0, .1, .2, .24, '#fff3cf', { e: 5 }).box(-.86, .62, 0, .08, .14, .26, '#ff2a1a', { e: 3 }); return g.build(); };
const car = c => { const g = new Geo(); g.at(0, 0); g.box(0, .35, 0, 4.2, .75, 1.75, c).box(-.2, 1.1, 0, 2.3, .6, 1.55, '#2c343b'); for (const x of [-1.3, 1.3]) g.box(x, 0, 0, .65, .6, 1.8, '#1a1a1a'); for (const z of [-.6, .6]) g.box(2.08, .65, z, .1, .2, .35, '#fff3cf', { e: 6 }).box(-2.08, .7, z, .1, .2, .35, '#ff2a1a', { e: 4 }); return g.build(); };
const cyclo = (() => { const g = new Geo(); g.at(0, 0); g.box(.75, .45, 0, .9, .16, .95, '#a3241b').box(.35, .5, 0, .14, .95, .95, '#a3241b').box(.7, 1.55, 0, 1.15, .08, 1.05, '#c8312a').box(-.4, .5, 0, 1.3, .1, .1, '#444').box(-.55, .95, 0, .3, .7, .42, '#e8e0cc').cyl(-.5, 1.72, 0, .02, .34, .2, '#dcc48e', 9); for (const z of [-.5, .5]) g.box(.8, 0, z, .62, .62, .06, '#222'); g.box(-1, 0, 0, .66, .66, .06, '#222'); return g.build(); })();
seed = 1234; const q = mobile ? .5 : 1;
const fleets = [[moto('#a32a22', '#d8d2c2', '#d23b2b'), 210], [moto('#27405f', '#8f3b34', '#efe9da'), 210], [moto('#d9d6cd', '#35516e', '#2c67a8'), 190], [moto('#2a2c2e', '#3f7a53', '#3f9a58'), 170]].map(([g, n]) => new Fleet(g, floor(n * q), 7.5, 5)).concat([['#e9e6df', 34], ['#2f3338', 26], ['#9c2a24', 14]].map(([c, n]) => new Fleet(car(c), floor(n * q), 9.5, 8)), [new Fleet(cyclo, floor(30 * q), 2.6, 5)]);
let trainCars; const train = (() => { const c = new Geo(); c.at(0, 0); c.box(0, .9, 0, 15.5, 2.7, 2.7, '#2b4d8c').box(0, 1.7, 0, 16.5, 1, 2.74, '#e8e2d2').box(0, 3.6, 0, 16, .3, 2.3, '#8b8f94').box(0, .3, 0, 13, .6, 2, '#26282b'); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) c.box(-6.6 + i * 1.88, 1.8, s * 1.38, 1.1, .8, .06, '#27333d', { e: 14 }); const l = new Geo(); l.at(0, 0); l.box(0, .9, 0, 13, 3, 2.7, '#b3271e').box(0, 1.7, 0, 13.1, .5, 2.76, '#f1c94b').box(4.6, 2.8, 0, 2.8, 1.3, 2.6, '#b3271e').box(6.02, 3, 0, .06, .8, 2, '#1f272d').box(0, .3, 0, 11, .6, 2, '#26282b').box(6.55, 1.7, 0, .1, .4, 1.2, '#fff3cf', { e: 9 }); const cars = [l.build(), ...Array(7).fill(c.build())].map(g => { const m = new THREE.Mesh(g, matMov); m.receiveShadow = true; scene.add(m); return m; }); trainCars = cars; let s = 420; return dt => { s += dt * 11; if (s > sFar + 420) s = 40; cars.forEach((m, i) => { const r = railAt(s - i * 17.3), r2 = railAt(s - i * 17.3 + 6); m.visible = s - i * 17.3 > 5 && r[0] > -760; m.position.set(r[0], r[1] + .15, r[2]); m.rotation.set(0, -r[3], atan2(r2[1] - r[1], 6), 'YXZ'); }); }; })();
const boats = (() => { const g = new Geo(); g.at(0, 0); g.box(0, -.4, 0, 34, 2.2, 7, '#4b4a48').box(2, 1.8, 0, 22, .9, 5.6, '#b98d5b').box(-13.5, 1.8, 0, 5, 3.4, 5, '#d8d3c6').box(-13.5, 5.2, 0, 5.6, .3, 5.6, '#3e6d8c'); const h = g.build(); return [[1180, -700, 1], [1290, 260, -1], [1120, 60, 1]].map(b => { const m = shade(new THREE.Mesh(h, matMov), false); scene.add(m); return { m, b }; }); })();

/* ================= Giờ trong ngày ================= */
//        giờ  đêm  nắng      mạnh  trời(trên) chân trời  hắt trên   hắt dưới  mạnh  phơi
const KEY = [[5, 1, '#8ea6da', .55, '#0f1a3e', '#4a4a6e', '#5a6aa0', '#3a3444', .85, 1.05], [5.7, .55, '#ffb08a', .7, '#3d5a94', '#e2a18c', '#a9a5c4', '#6d5a50', 1.2, 1], [6.8, .04, '#ffd2a0', 2.5, '#4a8ad4', '#fbdcb8', '#bcd0e6', '#a08a6c', 1.35, .95], [9, 0, '#fff0d6', 3.5, '#2f84d6', '#d6e8f2', '#c4dcf0', '#ac9876', 1.45, .9], [12.5, 0, '#fff8ea', 3.9, '#2478d2', '#cfe6f4', '#cbe1f3', '#b09c7c', 1.5, .86], [15.5, 0, '#ffeccb', 3.8, '#2f84d8', '#d8e8ee', '#c5daea', '#ae987a', 1.4, .9], [16.4, .01, '#ffdfae', 3.9, '#2f7fd6', '#f3e2c6', '#bcd2ea', '#ae9474', 1.32, .92], [17.1, .06, '#ffc688', 3.8, '#4a86c6', '#f6cf9d', '#b3c1d6', '#a8855e', 1.2, .95], [17.8, .3, '#ff8a4a', 2.4, '#4a6aa6', '#f0a06c', '#9c93b8', '#8a6250', 1.05, 1.02], [18.3, .7, '#ff6a4a', .5, '#2c3f7e', '#b8708a', '#776fa4', '#5f4a4e', .95, 1.1], [19.2, 1, '#93aee6', .5, '#0f1a44', '#34375f', '#4a5a94', '#4c3a3a', .8, 1.12], [24, 1, '#8ea6da', .55, '#080f2b', '#1c2344', '#3c4c86', '#3c3034', .7, 1.12]].map(k => k.map(v => typeof v === 'string' ? C(v) : v));
let hour = 15.5, shK = ''; const sunDir = new THREE.Vector3();
function setHour(h) {
  hour = h; let i = 1; while (i < KEY.length - 1 && KEY[i][0] < h) i++; const a = KEY[i - 1], b = KEY[i], t = clamp((h - a[0]) / (b[0] - a[0])), g = (j, c) => c ? c.copy(a[j]).lerp(b[j], t) : mix(a[j], b[j], t);
  U.uN.value = g(1); g(2, sun.color); U.uSunC.value.copy(sun.color).multiplyScalar(clamp(g(3), 0, 1.6)); sun.intensity = g(3); g(4, U.uZen.value); g(5, scene.fog.color); g(6, hemi.color); g(7, hemi.groundColor); hemi.intensity = g(8); renderer.toneMappingExposure = g(9) * 1.16;
  const an = (h - 5.6) / 12.75 * PI; if (h > 5.55 && h < 18.35) sunDir.set(cos(an), sin(an) * .95 + .03, .42); else sunDir.set(-.45, .62, .5); sunDir.normalize(); U.uSun.value.copy(sunDir);
  for (const m of wmats) m.uniforms.uL.value.copy(hemi.color).multiplyScalar(hemi.intensity * .5).add(C('#000').copy(sun.color).multiplyScalar(sun.intensity * max(sunDir.y, .1) * .16));
  bloom.strength = .1 + U.uN.value * .42; bloom.threshold = mix(1.1, .55, U.uN.value); shK = '';
  const m = Math.round(h * 60) % 1440; $('#clock').textContent = `${floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; $('#hour').value = h; $('#hour').setAttribute('aria-valuetext', $('#clock').textContent);
}
let shT = 0; function shadows(now) { // vùng đổ bóng bám theo chỗ đang nhìn
  const d = camera.position.distanceTo(ctl.target), r = clamp(d * .95, 170, 1000), st = r * .3, x = Math.round(ctl.target.x / st) * st, z = Math.round(ctl.target.z / st) * st, R = 170 * 1.25 ** Math.ceil(Math.log(r / 170) / Math.log(1.25)), k = [x | 0, z | 0, R | 0, hour].join(); if (k === shK) return; shK = k; shT = now;
  sun.target.position.set(x, 0, z); sun.position.set(x, 0, z).addScaledVector(sunDir, 1500); const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 200; c.far = 3000; c.updateProjectionMatrix(); sun.shadow.normalBias = R / 700; renderer.shadowMap.needsUpdate = true; }

/* ================= Máy quay ================= */
const ctl = new OrbitControls(camera, $('#view')); Object.assign(ctl, { enableDamping: true, dampingFactor: .07, minDistance: 28, maxDistance: 1900, maxPolarAngle: 1.5, screenSpacePanning: false, zoomToCursor: true, rotateSpeed: .55, zoomSpeed: 1.1 });
const place = o => { const a = o.a * PI / 180, e = o.e * PI / 180, k = innerWidth < innerHeight ? 1.45 : 1, d = o.d * k; return [new THREE.Vector3(o.x, o.y, o.z), new THREE.Vector3(o.x + cos(a) * cos(e) * d, o.y + sin(e) * d, o.z + sin(a) * cos(e) * d)]; };
const HOME = { x: 30, z: 40, y: 0, d: 1060, a: 113, e: 20 };
let fly = null; const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const goTo = (o, T0 = 2.6) => { const [t, p] = place(o), d = ctl.target.distanceTo(t); if (calm) { ctl.target.copy(t); camera.position.copy(p); fly = null; return; } fly = { t0: ctl.target.clone(), p0: camera.position.clone(), t, p, k: 0, T: T0, up: min(d * .22, 170) }; };
ctl.addEventListener('start', () => { fly = null; if (touring) stopTour(); });

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: low ? 2 : 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .1, .55, 1); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());
let dpr = min(devicePixelRatio || 1, mobile ? 1.4 : low ? 1 : 1.75);
const resize = () => { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); bloom.setSize(w * dpr / 2, h * dpr / 2); }; addEventListener('resize', resize);

function reflect() { // soi bóng cây, cầu, tháp xuống mặt hồ
  const c = mir.cam, f = new THREE.Vector3(); camera.getWorldDirection(f); f.add(camera.position); c.position.set(camera.position.x, -camera.position.y, camera.position.z); c.up.set(0, 1, 0).applyQuaternion(camera.quaternion); c.up.y *= -1; c.lookAt(f.x, -f.y, f.z); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); c.updateMatrixWorld();
  mir.m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); sky.position.copy(c.position); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(mir.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); renderer.toneMapping = tm; }
const lakeBox = new THREE.Box3(new THREE.Vector3(20, -1, 330), new THREE.Vector3(330, 3, 960)), fr = new THREE.Frustum(), PM = new THREE.Matrix4();

/* ================= Giao diện ================= */
const card = $('#card'), hl = flat([0, 0, 0, 0, 0, 0, 0, 0, 0], new THREE.MeshBasicMaterial({ color: '#f0b92c', depthWrite: false, fog: true, side: THREE.DoubleSide }), 9); hl.visible = false;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const show = (title, body, dt) => { card.className = dt ? 'dt' : ''; card.replaceChildren(el('header', {}, el('h2', { textContent: title })), el('button', { className: 'x', type: 'button', textContent: '×', ariaLabel: 'Đóng', onclick: clear }), el('div', { className: 'in' }, ...body)); card.scrollTop = 0; };
const P1 = t => el('p', { textContent: t });
function clear() { card.replaceChildren(); hl.visible = false; mark(null); }
const labels = []; let sel = null; const mark = n => { sel = n; for (const l of labels) l.e.classList.toggle('sel', l.n === n && l.k !== 'dt'); };
const light = n => { const g = []; for (const r of roads) if (r.n === n && r.p) ribbon(g, r.p, r.w / 2 + .4); hl.geometry.dispose(); hl.geometry = new THREE.BufferGeometry(); hl.geometry.setAttribute('position', new THREE.Float32BufferAttribute(g.map((v, i) => i % 3 === 1 ? .12 : v), 3)); hl.visible = g.length > 0; };
const street = (n, move = true) => { const s = D.streets.find(q => q[0] === n); if (!s) return; if (touring) stopTour(); mark(n); light(n); const w = PHO[n], dl = el('dl'); if (w) dl.append(el('dt', { textContent: 'Xưa' }), el('dd', { textContent: w[0] }), el('dt', { textContent: 'Nay' }), el('dd', { textContent: w[1] })); dl.append(el('dt', { textContent: 'Dài' }), el('dd', { textContent: `khoảng ${Math.round(s[4] / 10) * 10} m` })); show(n, [dl]); if (move) { let a = s[3] * 180 / PI; const cur = atan2(camera.position.z - ctl.target.z, camera.position.x - ctl.target.x) * 180 / PI; if (cos((a - cur) * PI / 180) < 0) a += 180; goTo({ x: s[1], z: s[2], y: 5, d: clamp(s[4] * .75, 130, 300), a: a + 16, e: 33 }); } };
let hourTo = null; const point = (d, tour) => { if (!tour && touring) stopTour(); d.pho ? light(d.pho) : hl.visible = false; if (d.pho) hl.visible = false; mark(d.ten); show(d.ten, [P1(d.loi)], true); goTo(d, tour ? 4.2 : 2.6); if (d.gio) hourTo = d.gio; else if (hour > 18 || hour < 9) hourTo = 15.5; };
let touring = null; const stopTour = () => { touring = null; hourTo = null; $('#tour').textContent = 'Dạo một vòng'; };
$('#tour').onclick = () => { if (touring) return stopTour(); touring = { i: -1, t: 99 }; $('#tour').textContent = 'Dừng lại'; };
$('#home').onclick = () => { stopTour(); clear(); goTo(HOME); };
$('#names').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $('#labels').hidden = !on; };
$('#hour').oninput = e => { hourTo = null; if (touring) stopTour(); setHour(+e.target.value); };

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), list = $('#list'), inp = $('#q'); let cur = -1;
const NAMED = D.named.filter((n, i, a) => a.findIndex(m => m[0] === n[0]) === i && n[0] !== 'Đền Bạch Mã');
const temple = n => { if (touring) stopTour(); hl.visible = false; mark(n[0]); show(n[0], [P1('Vị trí theo OpenStreetMap. Hình dáng trên bản đồ là mô phỏng.')], true); goTo({ x: n[1], z: n[2], y: 6, d: 100, a: 100, e: 38 }); };
const all = [...DIEM.map(d => ({ g: 'Điểm đến', n: d.ten, s: '', f: () => point(d) })), ...D.streets.filter(s => PHO[s[0]]).sort((a, b) => a[0].localeCompare(b[0], 'vi')).map(s => ({ g: 'Phố nghề', n: s[0], s: 'Xưa: ' + PHO[s[0]][0], f: () => street(s[0]) })), ...NAMED.map(n => ({ g: 'Đền, đình, chùa', n: n[0], s: '', f: () => temple(n) })), ...D.streets.filter(s => !PHO[s[0]]).map(s => ({ g: 'Phố và ngõ khác', n: s[0], s: '', f: () => street(s[0]), more: 1 }))].map(o => ({ ...o, k: fold(o.n + ' ' + o.s) }));
const close = () => { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); cur = -1; };
const draw = () => { const t = fold(inp.value.trim()), r = all.filter(o => t ? o.k.includes(t) : !o.more).sort((a, b) => t ? fold(b.n).includes(t) - fold(a.n).includes(t) : 0).slice(0, 90); let g = ''; list.replaceChildren(...r.flatMap(o => { const b = el('button', { type: 'button', onclick: () => { inp.value = ''; inp.blur(); close(); o.f(); } }, o.n); b.setAttribute('role', 'option'); if (o.s) b.append(el('small', { textContent: o.s })); const h = !t && o.g !== g ? [el('h3', { textContent: g = o.g })] : []; return [...h, b]; })); if (!r.length) list.append(P1('Không có tên này trên bản đồ. Thử gõ một phần tên, ví dụ “hàng b”.')); list.hidden = false; inp.setAttribute('aria-expanded', 'true'); cur = -1; };
inp.onfocus = inp.oninput = draw; inp.onkeydown = e => { const b = [...list.querySelectorAll('button')]; if (e.key === 'Escape') { inp.blur(); close(); } else if (e.key === 'Enter') b[max(cur, 0)]?.click(); else if (/Arrow(Up|Down)/.test(e.key) && b.length) { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length; b.forEach((x, i) => x.classList.toggle('on', i === cur)); b[cur].scrollIntoView({ block: 'nearest' }); } };
addEventListener('pointerdown', e => { if (!$('#find').contains(e.target)) close(); });

// Nhãn: ưu tiên điểm đến, rồi phố nghề, rồi phố khác
const addL = (k, n, txt, x, y, z, pr, f) => { const e = el('button', { type: 'button', className: k, textContent: txt, tabIndex: -1, onclick: f }); $('#labels').append(e); labels.push({ k, n, e, p: new THREE.Vector3(x, y, z), pr, v: false, w: 0, h: 0 }); };
DIEM.forEach((d, i) => { if (!d.pho) addL('dt', d.ten, d.ten, d.x, { 'Nhà thờ Lớn': 40, 'Cầu Long Biên': 32, 'Tháp nước Hàng Đậu': 33, 'Chợ Đồng Xuân': 24, 'Hồ Hoàn Kiếm và Tháp Rùa': 23 }[d.ten] || 18, d.z, 200 - i, () => point(d)); });
for (const s of D.streets) { const own = !!PHO[s[0]]; addL(s[5] || own ? '' : 'o', s[0], s[0].replace(/^Phố /, ''), s[1], 15, s[2], (own ? 100 : s[5] ? 50 : 10) + min(s[4], 400) / 20, () => street(s[0])); }
for (const n of NAMED) addL('den', n[0], n[0], n[1], 11, n[2], 30, () => temple(n));
labels.sort((a, b) => b.pr - a.pr); const measure = () => labels.forEach(l => { l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; }); let boxesUI = [];
function layLabels(full) {
  const W = innerWidth, H = innerHeight, d = camera.position.distanceTo(ctl.target), used = full ? [...boxesUI] : null, cap = mobile ? 14 : 34; let n = 0;
  for (const l of labels) { V3.copy(l.p).project(camera); const x = (V3.x + 1) / 2 * W, y = (1 - V3.y) / 2 * H, dist = camera.position.distanceTo(l.p);
    if (full) { const s = l.n === sel, r = [x - l.w / 2 - 5, y - l.h - 4, x + l.w / 2 + 5, y + 4]; let v = V3.z < 1 && x > 0 && x < W && y > 20 && y < H && dist < (l.k === 'dt' ? 3500 : l.k === 'den' ? 420 : l.k === 'o' ? 620 : max(900, d * 1.25)) && (n < cap || s); if (v && !s) v = !used.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); if (v) { used.push(r); n++; } if (v !== l.v) { l.v = v; l.e.classList.toggle('v', v); } }
    if (l.v) { l.e.style.transform = `translate(${(x - l.w / 2).toFixed(1)}px,${(y - l.h).toFixed(1)}px)`; } } }
const uiBoxes = () => { boxesUI = [...document.querySelectorAll('.plate,#q,#card,#bar')].filter(e => !e.closest('#load') && e.offsetHeight).map(e => { const r = e.getBoundingClientRect(); return [r.left - 4, r.top - 4, r.right + 4, r.bottom + 4]; }); };

// Bấm xuống đường để xem tên phố
let dn = null; const cv = $('#view'); cv.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]); cv.addEventListener('pointerup', e => { if (!dn || hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); const o = r.ray.origin, v = r.ray.direction; if (v.y > -.02) return; const t = -o.y / v.y, x = o.x + v.x * t, z = o.z + v.z * t; let b = null; for (const q of roads) if (q.p && q.n) for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], c = q.p[i], dx = c[0] - a[0], dz = c[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = hypot(a[0] + dx * k - x, a[1] + dz * k - z); if (d < 16 && (!b || d < b.d)) b = { d, n: q.n }; } if (b) street(b.n, false); });

/* ================= Vòng lặp ================= */
scene.updateMatrixWorld(); { const dyn = new Set([sky, sun, sun.target, ...boats.map(b => b.m), ...trainCars]); scene.children.forEach(m => { if (!dyn.has(m) && m !== hemi) m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; }); }
resize(); setHour(15.5);
{ const [t, p] = place(calm ? HOME : { ...HOME, d: 2050, e: 52, a: 80 }); ctl.target.copy(t); camera.position.copy(p); }
await step('Sắp xong…'); ctl.update(); await document.fonts?.ready; measure(); addEventListener('resize', measure);
const welcome = () => show('36 phố phường', [P1('Bấm vào một biển tên phố để xem phố ấy xưa làm nghề gì. Kéo để xoay, cuộn để phóng to, kéo chuột phải để đi chỗ khác.'), P1('Mặt bằng nhà, đường và hồ lấy từ OpenStreetMap. Chiều cao, màu tường và kiểu mái phần lớn là ước đoán.')]);
let last = performance.now(), fc = 0, slow = 0, intro = calm ? 1 : 0, first = true;
function frame(now) {
  const gap = (now - last) / 1000, dt = min(gap, .1); last = now; U.uT.value += dt; fc++;
  if (intro < 1) { intro = min(1, intro + dt / 5); U.uG.value = intro; sun.shadow.intensity = ss(.8, 1, intro); if (intro >= 1) { shK = ''; } }
  else if (hourTo !== null) { const d = hourTo - hour, s = Math.sign(d) * dt * 1.5; if (abs(d) <= abs(s)) { setHour(hourTo); hourTo = null; } else setHour(hour + s); }
  if (touring) { touring.t += dt; if (touring.t > 10.5) { touring.t = 0; touring.i = (touring.i + 1) % DIEM.length; point(DIEM[touring.i], true); } else if (!fly && !calm) { V3.copy(camera.position).sub(ctl.target).applyAxisAngle(camera.up, dt * .045); camera.position.copy(ctl.target).add(V3); } }
  if (fly) { fly.k = min(1, fly.k + dt / fly.T); const e = ease(fly.k); ctl.target.lerpVectors(fly.t0, fly.t, e); camera.position.lerpVectors(fly.p0, fly.p, e); camera.position.y += sin(e * PI) * fly.up; if (fly.k >= 1) fly = null; }
  ctl.target.x = clamp(ctl.target.x, -750, 1500); ctl.target.z = clamp(ctl.target.z, -1000, 1000); ctl.target.y = clamp(ctl.target.y, 0, 60); ctl.update(); if (camera.position.y < 3) camera.position.y = 3;
  camera.near = clamp(camera.position.y * .05, .6, 12); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (!calm) { if (camera.position.distanceTo(ctl.target) < 1500) for (const f of fleets) if (f.m.visible) f.tick(dt); train(dt); for (const { m, b } of boats) { b[1] += b[2] * dt * 3; if (abs(b[1]) > 900) b[2] *= -1; m.position.set(b[0], 0, b[1]); m.rotation.y = -b[2] * PI / 2; } }
  if (fc % 4 === 1 || fly) for (const k of chunks) { const d = (camera.position.distanceTo(k.c) - k.r) * (low ? 1.35 : .9), v = d < (k.nt ? mix(480, k.far, min(1, U.uN.value * 2)) : k.far), h = !k.lo || d < k.near; k.hi.visible = v && h; if (k.lo) k.lo.visible = v && !h; }
  { const far = camera.position.distanceTo(ctl.target) > 800; fleets.forEach((f, i) => f.m.visible = !far || (i > 3 && i < 7)); }
  if (sun.shadow.intensity > 0 && now - shT > 140) shadows(now);
  fr.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (fr.intersectsBox(lakeBox) && (fc % (camera.position.distanceTo(ctl.target) > 700 ? 5 : low ? 3 : 2) === 0 || first)) reflect();
  sky.position.copy(camera.position); for (const m of wmats) { m.uniforms.fogNear.value = scene.fog.near; m.uniforms.fogFar.value = scene.fog.far; }
  bloom.enabled = U.uN.value > .04; composer.render(dt);
  if (!$('#labels').hidden && intro > .8) { if (fc % 12 === 0) uiBoxes(); layLabels(fc % 6 === 0); }
  if (fc > 12 && gap < .3) { slow = mix(slow, dt, .05); if (slow > 1 / 25 && dpr > .75 && fc % 24 === 0) { dpr = max(.75, dpr * .84); slow = 1 / 32; resize(); } } // máy yếu thì hạ độ nét
  if (first) { first = false; $('#load').classList.add('off'); if (!calm) goTo(HOME, 5.4); welcome(); }
  window.__f = fc; if (!window.__stop) requestAnimationFrame(frame);
}
if (calm) { for (const f of fleets) f.tick(.01); train(.01); }
window.PC = { frame, THREE, scene, camera, ctl, renderer, goTo, setHour, point, street, DIEM, D, stats: () => ({ ...renderer.info.render, dpr, slow }) };
window.__ready = true; requestAnimationFrame(t => { last = t; frame(t); });
})().catch(e => { console.error(e); document.querySelector('#step').textContent = 'Bản đồ gặp lỗi khi dựng: ' + e.message; });
