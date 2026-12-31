import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d24);
scene.fog = new THREE.Fog(0x080d24, 90, 250);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
camera.position.set(42, 34, 52);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x91baff, 0x17152d, 1.8));
const moon = new THREE.DirectionalLight(0xc3d9ff, 2.1);
moon.position.set(-45, 90, 35);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
scene.add(moon);

const mat = (color, emissive = 0x000000, intensity = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.28, emissive, emissiveIntensity: intensity });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(230, 230), mat(0x171d35));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

function box(w, h, d, material, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function glowLine(w, h, d, color, x, y, z) {
  return box(w, h, d, mat(color, color, 1.8), x, y, z, false);
}

// A wide city grid with glowing boulevards and smaller side streets.
const roadMat = mat(0x242b43);
const sidewalkMat = mat(0x48506b);
for (let p = -90; p <= 90; p += 30) {
  box(12, 0.12, 220, roadMat, p - 6, 0, -110, false);
  box(220, 0.12, 12, roadMat, -110, 0, p - 6, false);
  box(0.35, 0.035, 220, mat(0x25d9ff, 0x25d9ff, 1.3), p - 0.25, 0.13, -110, false);
  box(220, 0.035, 0.35, mat(0xff4fc8, 0xff4fc8, 1.3), -110, 0.13, p - 0.25, false);
  for (let k = -100; k < 110; k += 10) {
    box(0.22, 0.025, 3.5, mat(0xb6c9ff), p - 6, 0.14, k, false);
    box(3.5, 0.025, 0.22, mat(0xb6c9ff), k, 0.14, p - 6, false);
  }
}

// Futuristic towers, each with glass walls, illuminated edges and rooftop details.
const glassColors = [0x243d70, 0x26345f, 0x30436c, 0x3b315f, 0x244e62, 0x343c70];
const neonColors = [0x20dfff, 0xff4fc8, 0x9b75ff, 0x70ffe0, 0xffb84d];
function tower(x, z, w, d, h, index) {
  const baseY = 0.1;
  const body = box(w, h, d, mat(glassColors[index % glassColors.length], 0x101c42, 0.35), x, baseY, z);
  const neon = neonColors[index % neonColors.length];
  glowLine(0.16, h + 0.15, 0.16, neon, x - w / 2 + 0.12, baseY, z - d / 2 + 0.12);
  glowLine(0.16, h + 0.15, 0.16, neon, x + w / 2 - 0.12, baseY, z + d / 2 - 0.12);
  // Repeating luminous window bands on the front face.
  for (let y = 2; y < h - 1; y += 3.2) {
    glowLine(w * 0.72, 0.11, 0.08, index % 2 ? 0x66cfff : 0x9e8cff, x, baseY + y, z - d / 2 - 0.045);
  }
  box(w * 0.48, 1.2, d * 0.48, mat(0x52658d, neon, 0.7), x, baseY + h, z, false);
  if (h > 22) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 5, 6), mat(neon, neon, 1.4));
    mast.position.set(x, baseY + h + 3.7, z);
    scene.add(mast);
  }
  body.userData.building = true;
}

// Dense downtown core; keep the central cross boulevard open.
let seed = 37;
function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
let buildingIndex = 0;
for (let x = -82; x <= 82; x += 15) {
  for (let z = -82; z <= 82; z += 15) {
    if (Math.abs(x) < 10 || Math.abs(z) < 10) continue;
    const w = 7 + rand() * 5;
    const d = 7 + rand() * 5;
    const distanceFromCenter = Math.hypot(x, z);
    const h = distanceFromCenter < 48 ? 22 + rand() * 34 : 9 + rand() * 22;
    tower(x + (rand() - 0.5) * 3, z + (rand() - 0.5) * 3, w, d, h, buildingIndex++);
  }
}

// Smaller futuristic homes and shops around the outer neighbourhood.
function podHouse(x, z, color, accent) {
  box(8, 3.8, 7, mat(color, 0x101a30, 0.25), x, 0.1, z);
  box(8.8, 0.45, 7.8, mat(0x46577c), x, 3.9, z);
  box(2.2, 2.1, 0.12, mat(0x79eaff, 0x27cfff, 0.8), x, 1, z - 3.58, false);
  glowLine(7.5, 0.12, 0.12, accent, x, 3.25, z - 3.66);
  box(1.4, 2.6, 0.18, mat(0x1a2440), x - 2.6, 0.1, z - 3.6);
}
for (let x = -82; x <= 82; x += 28) {
  for (let z = -98; z <= 98; z += 28) {
    if (Math.abs(x) < 22 && Math.abs(z) < 22) continue;
    if (rand() > 0.45) podHouse(x + 7, z + 7, glassColors[Math.floor(rand() * glassColors.length)], neonColors[Math.floor(rand() * neonColors.length)]);
  }
}

// Elevated transit line and stations.
box(3.2, 1, 190, mat(0x394765), 18, 7, -95, false);
glowLine(0.18, 0.18, 190, 0x23dfff, 16.3, 8, -95);
glowLine(0.18, 0.18, 190, 0xff4fc8, 19.7, 8, -95);
for (let z = -85; z <= 85; z += 20) {
  box(0.65, 7, 0.65, mat(0x65718e), 18, 0, z, false);
}

// Parks, geometric trees, and glowing garden paths.
function tree(x, z, size = 1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * size, 0.3 * size, 1.8 * size, 6), mat(0x52617d));
  trunk.position.set(x, 0.9 * size, z);
  scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15 * size, 1), mat(0x28a98e, 0x08765f, 0.5));
  crown.position.set(x, 2.15 * size, z);
  crown.castShadow = true;
  scene.add(crown);
}
for (const [px, pz] of [[-45,-45],[45,-45],[-45,45],[45,45]]) {
  box(18, 0.16, 18, mat(0x214d52), px - 9, 0.02, pz - 9, false);
  for (let i = 0; i < 7; i++) tree(px - 7 + rand() * 14, pz - 7 + rand() * 14, 0.8 + rand() * 0.5);
  glowLine(0.22, 0.04, 15, 0x54f4cf, px, 0.2, pz - 8);
  glowLine(15, 0.04, 0.22, 0x54f4cf, px - 8, 0.2, pz);
}

// A bright central landmark tower.
tower(0, 0, 11, 11, 58, 99);
const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), mat(0xff4fc8, 0xff168e, 2));
beacon.position.set(0, 62, 0);
scene.add(beacon);

// Orbit controls: drag to rotate, pinch/wheel to zoom.
let dragging = false;
let lastX = 0;
let lastY = 0;
let yaw = Math.atan2(camera.position.x, camera.position.z);
let pitch = 0.48;
let distance = camera.position.length();
const target = new THREE.Vector3(0, 8, 0);
function updateCamera() {
  pitch = THREE.MathUtils.clamp(pitch, 0.12, 1.25);
  distance = THREE.MathUtils.clamp(distance, 18, 145);
  camera.position.set(
    target.x + distance * Math.sin(yaw) * Math.cos(pitch),
    target.y + distance * Math.sin(pitch),
    target.z + distance * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(target);
}
updateCamera();
renderer.domElement.addEventListener('pointerdown', (e) => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.006;
  pitch += (e.clientY - lastY) * 0.004;
  lastX = e.clientX; lastY = e.clientY;
  updateCamera();
});
renderer.domElement.addEventListener('pointerup', () => dragging = false);
renderer.domElement.addEventListener('pointercancel', () => dragging = false);
renderer.domElement.addEventListener('wheel', (e) => {
  distance += e.deltaY * 0.06; updateCamera();
}, { passive: true });

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
