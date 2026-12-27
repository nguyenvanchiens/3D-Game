import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------- helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

function setShadow(m, cast) {
  m.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = !cast;
    }
  });
}

// ---------- scene ----------
const scene = new THREE.Scene();

// sky gradient texture
function createSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#6f9fd4');
  grad.addColorStop(0.6, '#a8c6e8');
  grad.addColorStop(1, '#dcebf7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}
scene.background = createSkyTexture();
scene.fog = new THREE.Fog(0x9fc3e0, 40, 130);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
camera.position.set(42, 30, 42);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 4, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 8;
controls.maxDistance = 220;

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0x9db4d0, 0x2a2418, 0.7));

const sun = new THREE.DirectionalLight(0xfff0d8, 2.2);
sun.position.set(40, 60, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50;
sun.shadow.camera.bottom = -50;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 150;
sun.shadow.bias = -0.0005;
scene.add(sun);

// ---------- ground ----------
const groundMat = new THREE.MeshStandardMaterial({ color: 0x5c5a52, roughness: 1 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(180, 36, 0x6a6a75, 0x3a3a44);
grid.position.y = 0.02;
scene.add(grid);

// ---------- roads ----------
const roadMat = new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: 1 });

function addRoadX(z) {
  const g = new THREE.PlaneGeometry(70, 5);
  g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, roadMat);
  m.position.set(0, 0.05, z);
  scene.add(m);
}
function addRoadZ(x) {
  const g = new THREE.PlaneGeometry(5, 70);
  g.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(g, roadMat);
  m.position.set(x, 0.05, 0);
  scene.add(m);
}
addRoadX(-14);
addRoadX(14);
addRoadZ(-14);
addRoadZ(14);

// road dashes (center lines)
const dashMat = new THREE.MeshStandardMaterial({ color: 0xcfd6dd, roughness: 0.9 });
function dash(x, z, size) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, 0.12, size), dashMat);
  m.position.set(x, 0.06, z);
  scene.add(m);
}
for (const x of [-24, -16, -8, 0, 8, 16, 24]) {
  dash(x, -14);
  dash(x, 14);
}
for (const z of [-24, -16, -8, 0, 8, 16, 24]) {
  dash(-14, z);
  dash(14, z);
}

// ---------- building ----------
const facadeColors = [0xe9d6a4, 0xf2e5bd, 0xdcc7a0, 0x0f8f6f, 0xe8e0d0, 0xd9c9a3];
const roofColors = [0x4a3728, 0x5d4a3a, 0x6b7280, 0x3a3a44];
const winMat = new THREE.MeshStandardMaterial({
  color: 0x223344,
  emissive: 0xffc46b,
  emissiveIntensity: 0.9,
  roughness: 0.4,
});

function createBuilding(x, z, yaw) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;

  const w = rand(2.2, 4.2); // local x (width)
  const d = rand(3.5, 5.5); // local z (depth); front faces -z
  const h = rand(7, 13);
  const roofH = rand(2, 4);

  // body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: pick(facadeColors), roughness: 0.85 })
  );
  body.position.y = h / 2;
  setShadow(body, true);
  g.add(body);

  // roof: pyramid (4-sided cone without caps)
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1, roofH, 4, 1, false),
    new THREE.MeshStandardMaterial({ color: pick(roofColors), roughness: 0.9 })
  );
  roof.position.y = h + roofH / 2;
  const s = Math.max(w, d) / 2;
  roof.scale.set(s, 1, s);
  roof.rotation.y = rand(0, Math.PI);
  setShadow(roof, true);
  g.add(roof);

  // windows on the front face (-z)
  const cols = [-d * 0.3, d * 0.3];
  for (const cx of cols) {
    for (const fy of [0.28, 0.52]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.12), winMat);
      win.position.set(cx, h * fy, -d / 2 + 0.06);
      setShadow(win, false);
      g.add(win);
    }
  }

  // balconies on the front
  for (const cx of cols) {
    const bal = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.22, 0.9),
      new THREE.MeshStandardMaterial({ color: pick(roofColors), roughness: 0.9 })
    );
    bal.position.set(cx, 0.5, -d / 2);
    setShadow(bal, true);
    g.add(bal);
  }

  // turret (some buildings)
  if (Math.random() < 0.5) {
    const tur = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.8 })
    );
    tur.position.y = h + 0.8;
    setShadow(tur, true);
    g.add(tur);
    const turRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 1.4, 6),
      new THREE.MeshStandardMaterial({ color: pick(roofColors), roughness: 0.9 })
    );
    turRoof.position.y = h + 1.6 + 0.7;
    setShadow(turRoof, true);
    g.add(turRoof);
  }

  // flag (some buildings)
  if (Math.random() < 0.5) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x888888 })
    );
    pole.position.set(0, h + roofH + 1.1, 0);
    setShadow(pole, true);
    g.add(pole);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.7, 0.06),
      new THREE.MeshStandardMaterial({ color: pick([0xc62828, 0xf9a825, 0x1565c0]), roughness: 0.8 })
    );
    flag.position.set(0, h + roofH + 1.1, 0.1);
    setShadow(flag, true);
    g.add(flag);
  }

  scene.add(g);
}

// ---------- shop houses (nhà cửa quán) ----------
const shopColors = [0xffd166, 0xff9f43, 0x06d6a0, 0x118ab2, 0xef476f, 0x073b4c];

function createShop(x, z, yaw) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;

  const w = 2.2;
  const d = 1.6;
  const h = 2.4;

  // body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: pick(shopColors), roughness: 0.8 })
  );
  body.position.y = h / 2;
  setShadow(body, true);
  g.add(body);

  // door on the front
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.1, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x3a3a44, roughness: 0.6 })
  );
  door.position.set(0, 0.55, -d / 2 - 0.01);
  setShadow(door, false);
  g.add(door);

  // sign on the front
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.5, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.4 })
  );
  sign.position.set(0, h - 0.5, -d / 2 - 0.01);
  setShadow(sign, false);
  g.add(sign);

  // windows on the front
  for (const cx of [-d * 0.3, d * 0.3]) {
    for (const fy of [0.35, 0.7]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.08), winMat);
      win.position.set(cx, h * fy, -d / 2 + 0.04);
      setShadow(win, false);
      g.add(win);
    }
  }

  scene.add(g);
}

// ---------- street lamps, trees, lake ----------
const poleMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6 });
const headMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffd77a, emissiveIntensity: 2.5 });

function streetLamp(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6, 6), poleMat);
  pole.position.set(x, 3, z);
  setShadow(pole, true);
  scene.add(pole);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), headMat);
  head.position.set(x, 6.2, z);
  setShadow(head, false);
  scene.add(head);
}

function tree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.4, 1.4, 6),
    new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 1 })
  );
  trunk.position.set(x, 0.7, z);
  setShadow(trunk, true);
  scene.add(trunk);
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 2.2 + i * 0.9, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x388e3c : 0x2e7d32, roughness: 1 })
    );
    c.position.set(x + rand(-0.8, 0.8), 1.4 + i * 0.9, z + rand(-0.8, 0.8));
    setShadow(c, true);
    scene.add(c);
  }
}

// lake
const lake = new THREE.Mesh(
  new THREE.CircleGeometry(13, 32),
  new THREE.MeshStandardMaterial({ color: 0x2f7fa8, roughness: 0.2, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
);
lake.rotation.x = -Math.PI / 2;
lake.position.set(-33, 0.05, -33);
scene.add(lake);

// ---------- layout: blocks between the 4 roads ----------
// roads at x = -14, 14, z = -14, 14
const blocks = [
  [-14, 0, -14, 0],
  [-14, 0, 0, 14],
  [0, 14, -14, 0],
  [0, 14, 0, 14],
];

const yaws = { south: 0, north: Math.PI, west: Math.PI / 2, east: -Math.PI / 2 };

for (const [x0, x1, z0, z1] of blocks) {
  // south side (inset from road at z = z0)
  for (let i = 0; i < 2; i++) {
    const t = (i + 0.5) / 2;
    createBuilding(x0 + (x1 - x0) * t, z0 + 2, yaws.south);
  }
  // north side (inset from road at z = z1)
  for (let i = 0; i < 2; i++) {
    const t = (i + 0.5) / 2;
    createBuilding(x0 + (x1 - x0) * t, z1 - 2, yaws.north);
  }
  // west side (inset from road at x = x0)
  for (let i = 0; i < 2; i++) {
    const t = (i + 0.5) / 2;
    createBuilding(x0 + 2, z0 + (z1 - z0) * t, yaws.west);
  }
  // east side (inset from road at x = x1)
  for (let i = 0; i < 2; i++) {
    const t = (i + 0.5) / 2;
    createBuilding(x1 - 2, z0 + (z1 - z0) * t, yaws.east);
  }
}

// shops along the roads
for (const x of [-28, -20, -12, -4, 4, 12, 20, 28]) {
  createShop(x, -14, 0);
  createShop(x, 14, Math.PI);
}
for (const z of [-28, -20, -12, -4, 4, 12, 20, 28]) {
  createShop(-14, z, Math.PI / 2);
  createShop(14, z, -Math.PI / 2);
}

// street lamps along roads
for (const x of [-28, -20, 0, 20, 28]) {
  streetLamp(x, -14);
  streetLamp(x, 14);
}
for (const z of [-28, -20, 0, 20, 28]) {
  streetLamp(-14, z);
  streetLamp(14, z);
}

// trees at block corners
for (const x of [-14, 14]) {
  for (const z of [-14, 14]) tree(x, z);
}

// ---------- resize ----------
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- loop ----------
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
