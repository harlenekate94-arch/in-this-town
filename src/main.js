import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd2f2);
scene.fog = new THREE.Fog(0x9bd2f2, 28, 75);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 150);
camera.position.set(12, 10, 17);
camera.lookAt(0, 2, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x78916b, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-8, 16, 10);
sun.castShadow = true;
scene.add(sun);

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), mat(0x75b96b));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
ground.receiveShadow = true;
scene.add(ground);

function block(w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function makeHouse(x, z, wallColor, roofColor) {
  block(5, 3.5, 4, wallColor, x, 0, z);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.2, 4), mat(roofColor));
  roof.position.set(x + 2.5, 4.6, z + 2);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);
  block(1.15, 2.1, 0.15, 0x75452f, x + 1.9, 0, z - 0.09);
  for (const wx of [x + 0.65, x + 3.35]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.12), mat(0x9ee5f5));
    window.position.set(wx, 2.1, z - 0.13);
    scene.add(window);
  }
}

makeHouse(-11, -7, 0xffdf9b, 0xd85d4a);
makeHouse(6, -8, 0xf2b6b6, 0x594c91);
makeHouse(-12, 7, 0xb8d8f0, 0x4c8c79);
makeHouse(7, 7, 0xf5e6bd, 0xc8793d);

// A simple town road and sidewalks
block(8, 0.12, 70, 0x555b63, 0, 0, -1);
block(10, 0.16, 70, 0xd8d1bd, 0, 0.02, -1);
block(7.5, 0.18, 70, 0x555b63, 0, 0.04, -1);
for (let z = -32; z <= 30; z += 6) {
  block(0.22, 0.025, 2.8, 0xf5e6a5, 0, 0.14, z);
}

// Low-poly trees
function tree(x, z) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 6), mat(0x805334));
  trunk.position.set(x, 0.75, z);
  trunk.castShadow = true;
  scene.add(trunk);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), mat(0x3f9659));
  leaves.position.set(x, 2.1, z);
  leaves.castShadow = true;
  scene.add(leaves);
}
[[-18,-13],[-18,0],[-18,15],[18,-13],[18,0],[18,15],[-5,15],[5,15]].forEach(([x,z]) => tree(x,z));

// Orbit-style touch and mouse controls, with no extra library
let dragging = false;
let lastX = 0;
let lastY = 0;
let yaw = Math.atan2(camera.position.x, camera.position.z);
let pitch = 0.42;
let distance = camera.position.length();
const target = new THREE.Vector3(0, 1.5, 0);

function updateCamera() {
  pitch = THREE.MathUtils.clamp(pitch, 0.12, 1.15);
  distance = THREE.MathUtils.clamp(distance, 10, 38);
  camera.position.set(
    target.x + distance * Math.sin(yaw) * Math.cos(pitch),
    target.y + distance * Math.sin(pitch),
    target.z + distance * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(target);
}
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
  distance += e.deltaY * 0.015; updateCamera();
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
