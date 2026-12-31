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

// Low-rise neighbourhoods: compact homes, cafes and corner stores around the skyline.
const houseColors = [0x8b7790, 0x6d8790, 0xa17d78, 0x7885a5, 0x9a8b72];
const shopColors = [0xff62d5, 0x28e7ff, 0xffb45e, 0x8d8aff, 0x70f5d0];

function smallHouse(x, z, color, accent, facing = 'front') {
  const width = 8 + rand() * 2.5;
  const depth = 7 + rand() * 2;
  const height = 3.8 + rand() * 1.1;
  const frontZ = facing === 'front' ? z - depth / 2 - 0.09 : z + depth / 2 + 0.09;
  box(width, height, depth, mat(color), x, 0.22, z);
  // Sloped-looking roof made from a broad roof cap and raised ridge.
  box(width + 0.7, 0.42, depth + 0.7, mat(0x343b5d), x, height + 0.22, z);
  box(width * 0.52, 0.22, 0.38, mat(0x596080), x, height + 0.57, z);
  // Warm front windows and a clearly visible entrance.
  for (const side of [-1, 1]) {
    box(1.55, 1.45, 0.12, mat(0xffd9a8, 0xffb65c, 0.75), x + side * 2.35, 1.55, frontZ, false);
    box(0.09, 1.55, 0.1, mat(0x343b5d), x + side * 2.35, 1.5, frontZ - 0.08, false);
  }
  box(1.25, 2.15, 0.18, mat(0x34304e), x, 0.22, frontZ - 0.03, false);
  box(0.14, 0.14, 0.12, mat(0xffd36c, 0xffb83e, 1.4), x + 0.38, 1.2, frontZ - 0.15, false);
  line(width + 0.2, 0.16, 0.14, accent, x, height - 0.25, frontZ - 0.13);
  // Small garden wall and planter.
  box(width + 1.4, 0.6, 0.35, mat(0x58617b), x, 0.22, frontZ - 2.1, false);
  box(1.5, 0.45, 1.1, mat(0x315d58), x - 3.4, 0.22, z - 1, false);
}

function cornerStore(x, z, accent) {
  box(10, 4.8, 8, mat(0x69728e), x, 0.22, z);
  box(10.5, 0.5, 8.5, mat(0x343b5d), x, 5.02, z);
  // Wide shopfront glazing, door and striped awning.
  box(7.8, 2.65, 0.13, mat(0x9ceaff, 0x38cfff, 0.65), x, 1.25, z - 4.08, false);
  box(1.25, 2.7, 0.18, mat(0x30334f), x + 3.55, 1.2, z - 4.17, false);
  box(9.4, 0.38, 1.05, mat(accent, accent, 0.45), x, 4.25, z - 4.35, false);
  for (let i = -3; i <= 3; i++) {
    box(0.08, 0.38, 1.08, mat(0xfff0dc), x + i * 1.25, 4.25, z - 4.4, false);
  }
  box(5.2, 1.05, 0.18, mat(0x242b48, accent, 0.8), x, 5.65, z - 4.12, false);
  line(4.3, 0.1, 0.12, accent, x, 6.18, z - 4.24);
  // Side wall windows make the store feel like a real corner building.
  box(0.12, 1.8, 2.4, mat(0xffd9a8, 0xffb65c, 0.55), x + 5.08, 1.8, z + 1.2, false);
}

// Two small residential and retail pockets at the edge of downtown.
const neighbourhoodSpots = [
  [-108,-92],[-108,-72],[-108,-50],[-108,48],[-108,70],[-108,92],
  [108,-92],[108,-70],[108,-48],[108,48],[108,70],[108,92],
  [-88,-108],[-62,-108],[-36,-108],[36,-108],[62,-108],[88,-108],
  [-88,108],[-62,108],[-36,108],[36,108],[62,108],[88,108]
];
neighbourhoodSpots.forEach(([x,z], i) => {
  if (i % 4 === 1) cornerStore(x, z, shopColors[i % shopColors.length]);
  else smallHouse(x, z, houseColors[i % houseColors.length], shopColors[i % shopColors.length]);
});

// A few standalone kiosks and cafes soften the transition from skyscrapers to homes.
cornerStore(-92, 5, 0xff62d5);
cornerStore(92, -5, 0x28e7ff);
smallHouse(-92, 27, 0x8c819f, 0xffb45e);
smallHouse(92, -28, 0x7b8e9b, 0x70f5d0);

// Central landmark tower, with a glowing crown.
tower(0, -5, 12, 12, 63, 101);
const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), mat(0xff62d5,0xff168e,2.4));
beacon.position.set(0, 68, -5); scene.add(beacon);

// Soft colored skyline glow.
const haze = new THREE.PointLight(0xff70ce, 65, 190);
haze.position.set(-65, 28, -80); scene.add(haze);

// Walkable town exploration: keyboard on desktop, touch joystick on mobile.
const player = new THREE.Vector3(0, 5.2, 22);
let yaw = 0;
let pitch = -0.06;
const keys = {};
const move = { x: 0, y: 0 };
let lookPointer = null;
let lastLookX = 0, lastLookY = 0;

function updateWalkCamera() {
  camera.position.copy(player);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}
updateWalkCamera();

addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { Object.keys(keys).forEach(k => keys[k] = false); move.x = 0; move.y = 0; });

renderer.domElement.addEventListener('pointerdown', e => {
  // Drag anywhere on the scene to look around. Joystick is a separate overlay.
  lookPointer = e.pointerId;
  lastLookX = e.clientX;
  lastLookY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (lookPointer !== e.pointerId) return;
  yaw -= (e.clientX - lastLookX) * 0.0045;
  pitch -= (e.clientY - lastLookY) * 0.0035;
  pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
  lastLookX = e.clientX;
  lastLookY = e.clientY;
});
renderer.domElement.addEventListener('pointerup', () => lookPointer = null);
renderer.domElement.addEventListener('pointercancel', () => lookPointer = null);

// Touch joystick for walking on phones and tablets.
const joystick = document.createElement('div');
joystick.className = 'joystick';
joystick.innerHTML = '<div class="joystick-ring"><div class="joystick-knob"></div></div><div class="joystick-label">MOVE</div>';
app.appendChild(joystick);
const ring = joystick.querySelector('.joystick-ring');
const knob = joystick.querySelector('.joystick-knob');
let joystickPointer = null;
function setJoystick(e) {
  const rect = ring.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const max = rect.width * 0.32;
  const length = Math.min(max, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  const x = Math.cos(angle) * length;
  const y = Math.sin(angle) * length;
  knob.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  move.x = x / max;
  move.y = y / max;
}
ring.addEventListener('pointerdown', e => {
  joystickPointer = e.pointerId;
  ring.setPointerCapture(e.pointerId);
  setJoystick(e);
});
ring.addEventListener('pointermove', e => { if (e.pointerId === joystickPointer) setJoystick(e); });
function releaseJoystick() {
  joystickPointer = null;
  move.x = 0; move.y = 0;
  knob.style.transform = 'translate(0px,0px)';
}
ring.addEventListener('pointerup', releaseJoystick);
ring.addEventListener('pointercancel', releaseJoystick);

// Walk at street level and keep the camera inside the town bounds.
const clock = new THREE.Clock();
function updateWalk(delta) {
  const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - move.y;
  const sideways = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + move.x;
  const forwardDir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const rightDir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const direction = forwardDir.multiplyScalar(forward).add(rightDir.multiplyScalar(sideways));
  if (direction.lengthSq() > 1) direction.normalize();
  player.addScaledVector(direction, delta * 13);
  player.x = THREE.MathUtils.clamp(player.x, -122, 122);
  player.z = THREE.MathUtils.clamp(player.z, -122, 122);
  updateWalkCamera();
}

function animate() { requestAnimationFrame(animate); updateWalk(clock.getDelta()); renderer.render(scene,camera); }
animate();
addEventListener('resize', () => { camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
