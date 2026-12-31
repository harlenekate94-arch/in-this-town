import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7774bd);
scene.fog = new THREE.Fog(0x7774bd, 125, 310);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 600);
camera.position.set(0, 12, 48);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8d9ff, 0x55466f, 2.25));
const sunset = new THREE.DirectionalLight(0xffc7dc, 2.4);
sunset.position.set(-55, 85, 45);
sunset.castShadow = true;
sunset.shadow.mapSize.set(1536, 1536);
scene.add(sunset);
const fill = new THREE.PointLight(0x6b9dff, 95, 180);
fill.position.set(0, 38, -55);
scene.add(fill);

const mat = (color, emissive = 0x000000, intensity = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.12, emissive, emissiveIntensity: intensity });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(0x343b5c));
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
function line(w, h, d, color, x, y, z) {
  return box(w, h, d, mat(color, color, 2.1), x, y, z, false);
}

const road = mat(0x252a43);
const pavement = mat(0x72738e);
const lane = mat(0xe6e4ff, 0x9daaff, 0.25);

// Broad avenues and sidewalks, with clear markings.
for (let p = -90; p <= 90; p += 36) {
  box(15, 0.14, 250, road, p - 7.5, 0, -125, false);
  box(250, 0.14, 15, road, -125, 0, p - 7.5, false);
  box(4, 0.28, 250, pavement, p - 17, 0, -125, false);
  box(250, 0.28, 4, pavement, -125, 0, p - 17, false);
  line(0.24, 0.05, 250, 0x30eaff, p - 15.2, 0.16, -125);
  line(250, 0.05, 0.24, 0xff62d5, -125, 0.16, p - 15.2);
  for (let k = -112; k < 120; k += 12) {
    box(0.22, 0.035, 5.2, lane, p - 7.5, 0.17, k, false);
    box(5.2, 0.035, 0.22, lane, k, 0.17, p - 7.5, false);
  }
}

// Zebra crossings at the main intersections.
for (const s of [-1, 1]) {
  for (let i = 0; i < 9; i++) {
    box(0.85, 0.045, 7.8, mat(0xf5f2ff), s * (9 + i * 1.35), 0.19, -9, false);
    box(7.8, 0.045, 0.85, mat(0xf5f2ff), -9, 0.19, s * (9 + i * 1.35), false);
  }
}

const facadeColors = [0x465078, 0x55466f, 0x3c5876, 0x625078, 0x3c6374, 0x4d4c79];
const neonColors = [0x28e7ff, 0xff62d5, 0xffb45e, 0x8d8aff, 0x70f5d0];
const windowColors = [0xffd3a1, 0x8ceaff, 0xff9edc, 0xffe8b8];

function tower(x, z, w, d, h, index) {
  const base = 0.18;
  const color = facadeColors[index % facadeColors.length];
  const accent = neonColors[index % neonColors.length];
  box(w, h, d, mat(color), x, base, z);
  // Recessed-looking facade panels and many individual lit windows.
  box(w + 0.5, 0.55, d + 0.5, mat(0x252b4d), x, base + h, z, false);
  const cols = Math.max(3, Math.floor(w / 1.7));
  const rows = Math.max(4, Math.floor(h / 3.2));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r * 7 + c * 3 + index) % 5 === 0) continue;
      const wx = x - w / 2 + 0.85 + c * ((w - 1.5) / cols);
      const wy = base + 1.25 + r * ((h - 2) / rows);
      const winMat = mat(windowColors[(r + c + index) % windowColors.length], windowColors[(r + c + index) % windowColors.length], 1.15);
      box(0.72, 1.12, 0.07, winMat, wx, wy, z - d / 2 - 0.045, false);
      if (c % 2 === 0) box(0.07, 1.12, 0.07, mat(0x293454), wx + 0.5, wy, z - d / 2 - 0.08, false);
    }
  }
  for (let y = 2; y < h; y += 5.2) {
    line(w + 0.12, 0.12, 0.12, accent, x, base + y, z - d / 2 - 0.1);
  }
  line(0.18, h, 0.18, accent, x - w / 2 + 0.12, base, z - d / 2);
  line(0.18, h, 0.18, accent, x + w / 2 - 0.12, base, z - d / 2);
  if (h > 25) {
    box(w * 0.58, 2.1, d * 0.58, mat(0x6a7197), x, base + h, z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 5, 8), mat(accent, accent, 1.5));
    mast.position.set(x, base + h + 4, z);
    scene.add(mast);
  }
  // Large colorful billboard on selected street-facing buildings.
  if (index % 3 === 0) {
    const signColor = neonColors[(index + 2) % neonColors.length];
    box(w * 0.72, 2.8, 0.22, mat(0x222846, signColor, 0.55), x, base + Math.min(h - 5, 7), z - d / 2 - 0.2, false);
    line(w * 0.58, 0.13, 0.12, signColor, x, base + Math.min(h - 5, 7) + 2.2, z - d / 2 - 0.34);
    line(0.12, 1.7, 0.12, signColor, x - w * 0.25, base + Math.min(h - 5, 7) + 0.55, z - d / 2 - 0.34);
  }
}

let seed = 89;
function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
let index = 0;
// Irregular building heights and varied silhouettes make the skyline feel like a real city.
for (let x = -84; x <= 84; x += 18) {
  for (let z = -90; z <= 90; z += 18) {
    if (Math.abs(x) < 13 || Math.abs(z) < 13) continue;
    const distance = Math.hypot(x, z);
    const w = 9 + rand() * 5;
    const d = 9 + rand() * 5;
    const h = distance < 58 ? 24 + rand() * 34 : 12 + rand() * 23;
    tower(x + (rand() - 0.5) * 4, z + (rand() - 0.5) * 4, w, d, h, index++);
  }
}

// Street lamps and traffic signals around the central crossing.
function streetLamp(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6, 8), mat(0x343b5c));
  pole.position.set(x, 3, z); scene.add(pole);
  box(2.1, 0.12, 0.12, mat(0x454d72), x + 0.9, 5.8, z, false);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xffe2a4, 0xffc76b, 2));
  bulb.position.set(x + 1.8, 5.65, z); scene.add(bulb);
  const light = new THREE.PointLight(0xffc7a1, 5, 13); light.position.set(x + 1.8, 5.4, z); scene.add(light);
}
for (const [x,z] of [[-12,-12],[12,-12],[-12,12],[12,12],[-25,0],[25,0]]) streetLamp(x,z);

function trafficSignal(x,z) {
  box(0.16, 5, 0.16, mat(0x333b5a), x, 0.2, z, false);
  box(0.75, 1.8, 0.45, mat(0x20263e), x, 4.8, z, false);
  [0xff536f,0xffd05c,0x57f5ae].forEach((c,i) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.19,12,10), mat(c,c,1.8));
    bulb.position.set(x, 6.25 - i*0.52, z - 0.25); scene.add(bulb);
  });
}
trafficSignal(-13,-13); trafficSignal(13,13);

// A few low-rise storefronts add life to the street edge.
function shop(x,z,accent) {
  box(9,5,7,mat(0x586080),x,0.2,z);
  box(9.4,0.45,7.4,mat(0x313a5d),x,5.2,z);
  box(6.8,2.5,0.14,mat(0x9ceaff,0x38cfff,0.55),x,1.2,z-3.58,false);
  line(7.8,0.16,0.15,accent,x,4.4,z-3.72);
  box(3.2,1.05,0.2,mat(0x252945,accent,0.8),x,5.7,z-3.7,false);
}
shop(-26,-25,0xff62d5); shop(27,-25,0x28e7ff); shop(-26,26,0xffb45e); shop(27,26,0x8d8aff);

// Central landmark tower, with a glowing crown.
tower(0, -5, 12, 12, 63, 101);
const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), mat(0xff62d5,0xff168e,2.4));
beacon.position.set(0, 68, -5); scene.add(beacon);

// Soft colored skyline glow.
const haze = new THREE.PointLight(0xff70ce, 65, 190);
haze.position.set(-65, 28, -80); scene.add(haze);

// Drag to look around; pinch or wheel to zoom.
let dragging = false, lastX = 0, lastY = 0;
let yaw = 0, pitch = 0.2, distance = 49;
const target = new THREE.Vector3(0, 10, -13);
function updateCamera() {
  pitch = THREE.MathUtils.clamp(pitch, 0.08, 1.15);
  distance = THREE.MathUtils.clamp(distance, 22, 155);
  camera.position.set(target.x + distance*Math.sin(yaw)*Math.cos(pitch), target.y + distance*Math.sin(pitch), target.z + distance*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(target);
}
updateCamera();
renderer.domElement.addEventListener('pointerdown', e => { dragging=true; lastX=e.clientX; lastY=e.clientY; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', e => {
  if (!dragging) return;
  yaw -= (e.clientX-lastX)*0.006;
  pitch += (e.clientY-lastY)*0.004;
  lastX=e.clientX; lastY=e.clientY; updateCamera();
});
renderer.domElement.addEventListener('pointerup', () => dragging=false);
renderer.domElement.addEventListener('pointercancel', () => dragging=false);
renderer.domElement.addEventListener('wheel', e => { distance += e.deltaY*0.055; updateCamera(); }, {passive:true});

function animate() { requestAnimationFrame(animate); renderer.render(scene,camera); }
animate();
addEventListener('resize', () => { camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
