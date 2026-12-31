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

const solidAreas = [];
function addSolid(x,z,w,d) { solidAreas.push({x,z,halfW:w/2,halfD:d/2}); }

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
  addSolid(x,z,w+1.2,d+1.2);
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
// Buildings sit on orderly block-centre lots, aligned to the street grid.
// Keeping every tower inside its own lot leaves the avenues and intersections clear.
const lotCentres = [-79.5, -43.5, -7.5, 28.5, 64.5, 100.5];
for (const x of lotCentres) {
  for (const z of lotCentres) {
    if (Math.abs(x) < 17 || Math.abs(z) < 17) continue;
    const distance = Math.hypot(x, z);
    const w = 10.5 + rand() * 2.5;
    const d = 10.5 + rand() * 2.5;
    const h = distance < 58 ? 24 + rand() * 30 : 13 + rand() * 20;
    tower(x, z, w, d, h, index++);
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
  addSolid(x,z,10.2,8.2);
  box(9,5,7,mat(0x586080),x,0.2,z);
  box(9.4,0.45,7.4,mat(0x313a5d),x,5.2,z);
  box(6.8,2.5,0.14,mat(0x9ceaff,0x38cfff,0.55),x,1.2,z-3.58,false);
  line(7.8,0.16,0.15,accent,x,4.4,z-3.72);
  box(3.2,1.05,0.2,mat(0x252945,accent,0.8),x,5.7,z-3.7,false);
}
shop(-34,-34,0xff62d5); shop(34,-34,0x28e7ff); shop(-34,34,0xffb45e); shop(34,34,0x8d8aff);

// Low-rise neighbourhoods: compact homes, cafes and corner stores around the skyline.
const houseColors = [0x8b7790, 0x6d8790, 0xa17d78, 0x7885a5, 0x9a8b72];
const shopColors = [0xff62d5, 0x28e7ff, 0xffb45e, 0x8d8aff, 0x70f5d0];

function smallHouse(x, z, color, accent, facing = 'front') {
  const width = 8 + rand() * 2.5;
  const depth = 7 + rand() * 2;
  const height = 3.8 + rand() * 1.1;
  const style = Math.floor(rand() * 4);
  addSolid(x,z,width+2.2,depth+2.2);
  const frontZ = facing === 'front' ? z - depth / 2 - 0.09 : z + depth / 2 + 0.09;
  const wallMat = mat(color);
  const roofMat = mat([0x343b5d,0x48506f,0x59465f,0x3d5368][style]);
  const trimMat = mat(0xeee2d3);
  if (style === 3) {
    // Octagonal cottage with a turret-like roof.
    const body = new THREE.Mesh(new THREE.CylinderGeometry(width*0.48,width*0.53,height,8),wallMat);
    body.position.set(x,0.22+height/2,z); body.castShadow=true; body.receiveShadow=true; scene.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(width*0.62,2.7,8),roofMat);
    roof.position.set(x,height+1.55,z); roof.castShadow=true; scene.add(roof);
  } else {
    box(width,height,depth,wallMat,x,0.22,z);
    if (style === 0) {
      // Classic pitched gable roof: two visibly sloping roof panels.
      const angle = Math.atan2(1.9,width/2);
      const panelW = Math.sqrt((width/2)*(width/2)+1.9*1.9)+0.35;
      for (const side of [-1,1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(panelW,0.32,depth+0.85),roofMat);
        panel.position.set(x+side*width*0.25,height+0.22+0.92,z);
        panel.rotation.z=side*angle; panel.castShadow=true; panel.receiveShadow=true; scene.add(panel);
      }
      box(0.22,0.35,depth+0.9,trimMat,x,height+1.95,z,false);
    } else if (style === 1) {
      // Four-sided hip roof instead of a flat rectangular cap.
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width,depth)*0.72,2.5,4),roofMat);
      roof.rotation.y=Math.PI/4; roof.position.set(x,height+1.42,z); roof.castShadow=true; scene.add(roof);
    } else {
      // Modern split-level home with a raised roof section and a side wing.
      box(width+0.65,0.35,depth+0.65,roofMat,x,height+0.22,z);
      box(width*0.42,1.15,depth*0.48,mat(0x69728e),x+width*0.28,height+0.45,z+depth*0.12);
      box(width*0.5,0.28,depth*0.54,mat(0x252d4b),x+width*0.28,height+1.58,z+depth*0.12);
    }
    // Small front porch canopy and supports add a second silhouette.
    if (style === 0 || style === 2) {
      box(2.6,0.22,1.65,roofMat,x,3.05,frontZ-0.65,false);
      for (const side of [-1,1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,2.8,8),trimMat);
        post.position.set(x+side*1.05,1.62,frontZ-1.25); scene.add(post);
      }
    }
  }
  // Varied window shapes and a clear entrance on the street-facing side.
  for (const side of [-1,1]) {
    if ((style+side) % 2 === 0) {
      const window = new THREE.Mesh(new THREE.CircleGeometry(0.58,12),mat(0xffd9a8,0xffb65c,0.75));
      window.position.set(x+side*2.35,2.35,frontZ-0.08); scene.add(window);
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.59,0.07,6,16),trimMat);
      frame.position.copy(window.position); scene.add(frame);
    } else {
      box(1.55,1.45,0.12,mat(0xffd9a8,0xffb65c,0.75),x+side*2.35,1.55,frontZ,false);
      box(0.09,1.55,0.1,trimMat,x+side*2.35,1.5,frontZ-0.08,false);
    }
  }
  box(1.25,2.15,0.18,mat(0x34304e),x,0.22,frontZ-0.03,false);
  box(0.14,0.14,0.12,mat(0xffd36c,0xffb83e,1.4),x+0.38,1.2,frontZ-0.15,false);
  line(width+0.2,0.16,0.14,accent,x,height-0.25,frontZ-0.13);
  // Small garden wall and planter keep the house frontage cosy.
  box(width+1.4,0.6,0.35,mat(0x58617b),x,0.22,frontZ-2.1,false);
  box(1.5,0.45,1.1,mat(0x315d58),x-3.4,0.22,z-1,false);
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

// Straight, evenly spaced neighbourhood rows: homes and stores follow the avenue
// instead of sitting at random angles or spilling into the road.
const avenueRows = [
  { x: -108, zs: [-96,-72,-48,48,72,96] },
  { x: 108, zs: [-96,-72,-48,48,72,96] }
];
let frontageIndex = 0;
for (const row of avenueRows) {
  for (const z of row.zs) {
    const i = frontageIndex++;
    if (i % 3 === 1) cornerStore(row.x, z, shopColors[i % shopColors.length]);
    else smallHouse(row.x, z, houseColors[i % houseColors.length], shopColors[i % shopColors.length]);
  }
}
// A second neat row of small shops and homes along the far edge of town.
for (const x of [-84,-60,-36,36,60,84]) {
  cornerStore(x, -108, shopColors[frontageIndex % shopColors.length]);
  frontageIndex++;
}

// Animated street life: compact electric cars, pedestrians and visible shop interiors.
const animatedCars = [];
function makeCar(x, z, color, axis = 'x', speed = 7, direction = 1) {
  const car = new THREE.Group();
  const bodyMat = mat(color, color, 0.16);
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.35, 2.25), bodyMat);
  body.position.y = 1.05; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.05, 1.85), mat(0x9deaff, 0x397da8, 0.4));
  cabin.position.set(-0.25, 2.05, 0); car.add(cabin);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18,0.28,2.2),mat(0xeafaff,0xeafaff,0.5));
  bumper.position.set(2.42,0.85,0); car.add(bumper);
  for (const wx of [-1.55,1.55]) for (const wz of [-1.12,1.12]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.48,0.28,12),mat(0x171b2b));
    wheel.rotation.x = Math.PI/2; wheel.position.set(wx,0.55,wz); car.add(wheel);
  }
  const head = new THREE.PointLight(0xfff0bd,1.4,10); head.position.set(2.4,1.1,0); car.add(head);
  car.position.set(x,0,z); if(axis==='z') car.rotation.y=Math.PI/2;
  scene.add(car); animatedCars.push({car,axis,speed,direction});
}
makeCar(-112,-7,0xff62d5,'x',8,1);
makeCar(112,29,0x28e7ff,'x',6,-1);
makeCar(-7,-112,0xffb45e,'z',7,1);
makeCar(29,112,0x8d8aff,'z',6,-1);

const pedestrians = [];
const skinTones = [0xffd1b0,0xf2bd98,0xe5a47e,0xffdfc5,0xc98768];
const hairTones = [0x302238,0x5b3429,0x171b2b,0x8a4f35,0x3c294d,0x76523b];
function makePerson(x,z,shirt,phase=0,look={}) {
  const person = new THREE.Group();
  const skin = mat(look.skin ?? skinTones[Math.floor(rand()*skinTones.length)]);
  const hairColor = mat(look.hair ?? hairTones[Math.floor(rand()*hairTones.length)]);
  const outfit = mat(shirt);
  const trim = mat(look.trim ?? 0xffd5a1);
  const pants = mat(look.pants ?? 0x343b5d);
  const shoeMat = mat(look.shoes ?? 0xf4e9df);
  const capsule = (radius,length,material,x,y,z) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,10),material);
    m.position.set(x,y,z); m.castShadow=true; person.add(m); return m;
  };
  // Big rounded head and soft cheeks for a cute toy-like silhouette.
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.57,20,16),skin);
  head.scale.set(0.94,1.04,0.88); head.position.set(0,2.78,0); head.castShadow=true; person.add(head);
  const cheekMat = mat(0xff9caa,0xff718d,0.18);
  for (const side of [-1,1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.13,12,10),cheekMat);
    cheek.position.set(side*0.34,2.58,-0.43); person.add(cheek);
  }
  // Eyes, highlights, brows and a tiny smile face toward the street.
  for (const side of [-1,1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075,12,10),mat(0x292236));
    eye.scale.set(0.82,1.25,0.55); eye.position.set(side*0.19,2.86,-0.49); person.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022,8,8),mat(0xffffff));
    glint.position.set(side*0.19-0.018,2.89,-0.526); person.add(glint);
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),hairColor);
    brow.scale.set(1.7,0.28,0.4); brow.position.set(side*0.19,3.04,-0.47); person.add(brow);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.105,0.022,6,14,Math.PI),mat(0x874f55));
  smile.position.set(0,2.58,-0.49); smile.rotation.z=Math.PI; person.add(smile);
  // Hair cap, back volume and individual fringe pieces; vary the silhouette.
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.59,16,12),hairColor);
  backHair.scale.set(1.02,0.95,0.92); backHair.position.set(0,3.05,0.12); person.add(backHair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.59,18,12),hairColor);
  cap.scale.set(1.02,0.58,0.94); cap.position.set(0,3.22,-0.04); person.add(cap);
  const hairStyle = look.hairStyle ?? Math.floor(rand()*4);
  if (hairStyle === 0 || hairStyle === 2) {
    for (let i=-2;i<=2;i++) {
      const bang = new THREE.Mesh(new THREE.SphereGeometry(0.19,10,8),hairColor);
      bang.scale.set(1,1.35,0.72); bang.position.set(i*0.18,3.14,-0.43); bang.rotation.z=-i*0.13; person.add(bang);
    }
  } else if (hairStyle === 1) {
    for (const side of [-1,1]) {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.2,12,10),hairColor);
      lock.scale.set(0.8,1.8,0.8); lock.position.set(side*0.48,2.72,0.02); person.add(lock);
    }
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.28,12,10),hairColor);
    fringe.scale.set(1.4,0.55,0.75); fringe.position.set(0,3.17,-0.42); person.add(fringe);
  } else {
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.3,12,10),hairColor);
    fringe.scale.set(1.5,0.65,0.7); fringe.position.set(0.08,3.18,-0.42); person.add(fringe);
  }
  // Outfit: rounded torso, collar detail, sleeves and hands.
  capsule(0.39,0.68,outfit,0,1.72,0);
  const collar = new THREE.Mesh(new THREE.ConeGeometry(0.25,0.22,4),trim);
  collar.rotation.y=Math.PI/4; collar.position.set(0,2.13,-0.02); person.add(collar);
  const leftArm = capsule(0.16,0.52,outfit,-0.48,1.77,0);
  const rightArm = capsule(0.16,0.52,outfit,0.48,1.77,0);
  leftArm.rotation.z=-0.16; rightArm.rotation.z=0.16;
  capsule(0.13,0.12,skin,-0.5,1.39,-0.01);
  capsule(0.13,0.12,skin,0.5,1.39,-0.01);
  // Small outfit accents: tie, bow, or cross-body strap.
  if (look.accessory === 'tie') {
    const tie = new THREE.Mesh(new THREE.ConeGeometry(0.1,0.42,4),trim);
    tie.position.set(0,1.84,-0.35); tie.rotation.x=Math.PI; person.add(tie);
  } else if (look.accessory === 'bow') {
    for (const side of [-1,1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.15,10,8),trim);
      loop.scale.set(1.3,0.75,0.45); loop.position.set(side*0.17,3.52,-0.05); person.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),trim);
    knot.position.set(0,3.52,-0.08); person.add(knot);
  } else if (look.accessory === 'strap') {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12,1.1,0.1),trim);
    strap.position.set(0.12,1.76,-0.34); strap.rotation.z=-0.42; person.add(strap);
  }
  // Short legs and chunky shoes complete the toy-like proportions.
  const leftLeg = capsule(0.17,0.43,pants,-0.21,0.65,0);
  const rightLeg = capsule(0.17,0.43,pants,0.21,0.65,0);
  for (const side of [-1,1]) {
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.2,12,10),shoeMat);
    shoe.scale.set(1.15,0.62,1.5); shoe.position.set(side*0.21,0.28,-0.1); person.add(shoe);
  }
  // Optional skirt overlay makes the cast more varied.
  if (look.skirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.48,0.42,12),trim);
    skirt.position.set(0,1.12,0); person.add(skirt);
  }
  person.position.set(x,0,z); scene.add(person);
  pedestrians.push({person,phase,originX:x,originZ:z,leftArm,rightArm,leftLeg,rightLeg});
  return person;
}
makePerson(-18,5,0xff8acb,0,{hair:0x302238,hairStyle:1,accessory:'bow',skirt:true,trim:0xffd2e6,pants:0x76516d});
makePerson(18,7,0x6ee5ff,1.8,{hair:0x171b2b,hairStyle:0,accessory:'strap',trim:0xe8faff,pants:0x394a70});
makePerson(-20,-34,0xffc46e,3.2,{hair:0x5b3429,hairStyle:2,accessory:'tie',trim:0xfff0c9,pants:0x4d536b});
makePerson(20,36,0x9c8aff,4.4,{hair:0x76523b,hairStyle:1,accessory:'bow',skirt:true,trim:0xf4dcff,pants:0x54466e});
makePerson(-94,12,0x70f5d0,2.4,{hair:0x3c294d,hairStyle:3,accessory:'strap',trim:0xe2fff6,pants:0x344b58});
makePerson(94,-16,0xff9cbe,5.1,{hair:0x8a4f35,hairStyle:0,accessory:'bow',skirt:true,trim:0xffe3ec,pants:0x694b62});
makePerson(-60,18,0xffd36c,6.2,{hair:0x171b2b,hairStyle:2,accessory:'tie',trim:0xfff0c9,pants:0x38465f});
makePerson(46,-18,0xb8a0ff,7.1,{hair:0x5b3429,hairStyle:3,accessory:'strap',trim:0xf0eaff,pants:0x46415d});

// Extra plaza crowd for cinematic scenes: a busier, lived-in town square.
const plazaCrowdLooks = [
  {hair:0x302238,hairStyle:0,accessory:'bow',skirt:true,trim:0xffd2e6,pants:0x76516d},
  {hair:0x5b3429,hairStyle:1,accessory:'tie',trim:0xfff0c9,pants:0x4d536b},
  {hair:0x171b2b,hairStyle:2,accessory:'strap',trim:0xe8faff,pants:0x394a70},
  {hair:0x76523b,hairStyle:3,accessory:'bow',skirt:true,trim:0xf4dcff,pants:0x54466e}
];
const plazaCrowdPositions = [
  [-29,10],[-25,15],[-22,20],[-8,12],[-5,17],[2,11],[7,17],[12,22],
  [-31,-1],[-24,-5],[-7,-2],[4,-5],[13,1],[-14,23],[0,26],[18,12],
  [-35,19],[20,-3]
];
plazaCrowdPositions.forEach(([x,z],i) => {
  const look = plazaCrowdLooks[i % plazaCrowdLooks.length];
  makePerson(x,z,[0xff8acb,0x6ee5ff,0xffc46e,0x9c8aff,0x70f5d0,0xff9cbe][i % 6],i*0.73,look);
});

// Episode 01 lead actors: reuse the same cute character builder, but keep
// these two out of the town's ambient pedestrian wandering.
const miaActor = makePerson(-18,5,0xff8acb,0,{hair:0x302238,hairStyle:1,accessory:'bow',skirt:true,trim:0xffd2e6,pants:0x76516d});
const miaMotion = pedestrians.pop();
const strangerActor = makePerson(15,5,0x6ee5ff,1.8,{hair:0x171b2b,hairStyle:0,accessory:'strap',trim:0xe8faff,pants:0x394a70});
const strangerMotion = pedestrians.pop();
miaActor.visible = false;
strangerActor.visible = false;
// Shelves and counter silhouettes visible through the big shop windows.
function addShopInterior(x,z) {
  for (let row=0;row<2;row++) {
    box(0.22,2.2,0.5,mat(0x343b5d),x-2.5+row*2.2,0.55,z-2.9,false);
    for (let level=0;level<3;level++) {
      box(1.65,0.12,0.55,mat(0xb7c4df),x-2.5+row*2.2,0.85+level*0.62,z-2.9,false);
      for (let item=0;item<3;item++) {
        const colors=[0xffb45e,0x70f5d0,0xff62d5];
        box(0.28,0.42,0.28,mat(colors[(item+level)%3],colors[(item+level)%3],0.35),x-3.05+row*2.2+item*0.48,0.98+level*0.62,z-3.25,false);
      }
    }
  }
  box(2.5,0.85,1.0,mat(0x856b83),x+2.5,0.45,z-2.1,false);
}
addShopInterior(-34,-34);
addShopInterior(34,-34);
addShopInterior(-92,5);
addShopInterior(92,-5);

function animateStreetLife(time, delta) {
  for (const item of animatedCars) {
    const span = 230;
    if(item.axis==='x') {
      item.car.position.x += item.speed*item.direction*delta;
      if(item.car.position.x > 118) item.car.position.x=-118;
      if(item.car.position.x < -118) item.car.position.x=118;
    } else {
      item.car.position.z += item.speed*item.direction*delta;
      if(item.car.position.z > 118) item.car.position.z=-118;
      if(item.car.position.z < -118) item.car.position.z=118;
    }
  }
  for (let i=0;i<pedestrians.length;i++) {
    const p=pedestrians[i];
    const step=Math.sin(time*5+p.phase)*0.32;
    p.person.position.y=Math.abs(Math.sin(time*3+p.phase))*0.07;
    p.leftArm.rotation.x=step; p.rightArm.rotation.x=-step;
    p.leftLeg.rotation.x=-step*0.65; p.rightLeg.rotation.x=step*0.65;
    if (i===0 || i===1) {
      // Two friends pause on the plaza and face one another as they chat.
      const side=i===0?-1:1;
      p.person.position.x=-16+side*2.4;
      p.person.position.z=5.5+Math.sin(time*1.1)*0.12;
      p.person.rotation.y=i===0?-Math.PI/2:Math.PI/2;
      const gesture=Math.sin(time*2.1+p.phase)*0.28;
      p.leftArm.rotation.z=-0.18+gesture;
      p.rightArm.rotation.z=0.18-gesture;
      p.person.position.y=Math.abs(Math.sin(time*1.7+p.phase))*0.035;
    } else {
      // Other townspeople stroll around their own sidewalk spots.
      p.person.position.x=p.originX+Math.sin(time*0.45+p.phase)*2.2;
      p.person.position.z=p.originZ+Math.cos(time*0.38+p.phase)*1.8;
      p.person.rotation.y=Math.atan2(-Math.cos(time*0.38+p.phase),Math.sin(time*0.45+p.phase));
      p.leftArm.rotation.z=-0.16+step*0.25;
      p.rightArm.rotation.z=0.16-step*0.25;
    }
  }
}

// Central landmark tower, with a glowing crown.
tower(0, -5, 12, 12, 63, 101);
const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), mat(0xff62d5,0xff168e,2.4));
beacon.position.set(0, 68, -5); scene.add(beacon);

// Soft colored skyline glow.
const haze = new THREE.PointLight(0xff70ce, 65, 190);
haze.position.set(-65, 28, -80); scene.add(haze);

// Walkable town exploration: keyboard on desktop, touch joystick on mobile.
const player = new THREE.Vector3(0, 5.2, 22);
let insideStore = false;
const exteriorSpawn = new THREE.Vector3();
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

// Shared enterable convenience-store interior, built away from the exterior town.
const interiorOrigin = new THREE.Vector3(300,0,0);
function interiorBox(w,h,d,material,x,y,z) { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(300+x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; scene.add(m); }
interiorBox(18,.35,16,mat(0x77758c),0,0,0);
interiorBox(18,7,.35,mat(0x5b5e7d),0,0,-8); interiorBox(.35,7,16,mat(0x5b5e7d),-9,0,0); interiorBox(.35,7,16,mat(0x5b5e7d),9,0,0); interiorBox(18,7,.35,mat(0x5b5e7d),0,0,8);
interiorBox(18,.25,16,mat(0x343b5d),0,7,0);
for (const side of [-1,1]) { for(let level=0;level<4;level++) { interiorBox(.5,.12,5.2,mat(0xb9c7df),side*5.65,.8+level*.9,-2.4); for(let item=0;item<5;item++){ const colors=[0xffb45e,0x70f5d0,0xff62d5,0x8d8aff]; const m=new THREE.Mesh(new THREE.BoxGeometry(.48,.55,.55),mat(colors[(item+level)%4],colors[(item+level)%4],.25)); m.position.set(300+side*5.65,1.15+level*.9,-4.6+item*1.05); scene.add(m); } } }
interiorBox(4.5,1.2,1.4,mat(0x8b6f83),0,.2,4.2);
const enterButton=document.createElement('button'); enterButton.className='town-action'; enterButton.textContent='ENTER SHOP';
const exitButton=document.createElement('button'); exitButton.className='town-action town-exit'; exitButton.textContent='EXIT SHOP'; app.append(enterButton,exitButton);
function nearShop(){ return [[-34,-34],[34,-34],[-34,34],[34,34],[-92,5],[92,-5]].some(([x,z])=>Math.hypot(player.x-x,player.z-z)<10); }
function syncShopButtons(){ enterButton.style.display=!insideStore&&nearShop()?'block':'none'; exitButton.style.display=insideStore?'block':'none'; }
enterButton.addEventListener('click',()=>{ if(!nearShop())return; exteriorSpawn.copy(player); insideStore=true; player.set(300,1.8,5.8); yaw=Math.PI; pitch=0; syncShopButtons(); updateWalkCamera(); });
exitButton.addEventListener('click',()=>{ insideStore=false; player.copy(exteriorSpawn); pitch=-.06; syncShopButtons(); updateWalkCamera(); });

// Walk at street level and keep the camera inside the town bounds.
const clock = new THREE.Clock();
function updateWalk(delta) {
  const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - move.y;
  const sideways = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + move.x;
  const forwardDir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const rightDir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const direction = forwardDir.multiplyScalar(forward).add(rightDir.multiplyScalar(sideways));
  if (direction.lengthSq() > 1) direction.normalize();
  const next = player.clone().addScaledVector(direction, delta * 13);
  if (!insideStore) {
    next.x = THREE.MathUtils.clamp(next.x, -122, 122);
    next.z = THREE.MathUtils.clamp(next.z, -122, 122);
    const r = 1.05;
    const blocked = solidAreas.some(a => next.x+r>a.x-a.halfW && next.x-r<a.x+a.halfW && next.z+r>a.z-a.halfD && next.z-r<a.z+a.halfD);
    if (!blocked) player.copy(next);
  } else {
    player.copy(next);
    player.x = THREE.MathUtils.clamp(player.x,292,308);
    player.z = THREE.MathUtils.clamp(player.z,-7,7);
  }
  updateWalkCamera();
  syncShopButtons();
}


// IN THIS TOWN — Episode 01 cinematic sequence.
// Play this mode to record the four scenes as a continuous 2:45 episode.
let cinematic = false;
let episodeTime = 0;
let episodePaused = false;
let episodeComplete = false;
const episodePeople = pedestrians.slice(0);
const episodeStart = document.createElement('section');
episodeStart.className = 'episode-start';
episodeStart.innerHTML = '<div class="episode-start-card"><p class="episode-kicker">IN THIS TOWN PRESENTS</p><h2>THE GIRL WHO<br>DOESN\'T EXIST</h2><p>EPISODE 01 · A CINEMATIC MYSTERY</p><button id="play-episode">PLAY EPISODE 01</button><small>Approx. 2 minutes 45 seconds</small></div>';
app.appendChild(episodeStart);
const episodeHud = document.createElement('div');
episodeHud.className = 'episode-hud';
episodeHud.innerHTML = '<div class="episode-top"><span id="episode-scene">SCENE 1 · JUST AN ORDINARY DAY</span><span id="episode-clock">00:00 / 02:45</span></div><div id="episode-caption" class="episode-caption"></div><div id="episode-alert" class="episode-alert"></div><div id="episode-phone" class="episode-phone"></div><div class="episode-controls"><button id="episode-pause">PAUSE</button><button id="episode-restart">RESTART</button><button id="episode-exit">EXIT CINEMATIC</button></div>';
app.appendChild(episodeHud);
const episodeEnd = document.createElement('section');
episodeEnd.className = 'episode-end';
episodeEnd.innerHTML = '<div class="episode-end-card"><p class="episode-kicker">IN THIS TOWN</p><h2>TO BE<br>CONTINUED...</h2><p>EPISODE 02 COMING SOON</p><button id="episode-replay">REPLAY EPISODE</button><button id="episode-back">BACK TO TOWN</button></div>';
app.appendChild(episodeEnd);
const sceneLabel = episodeHud.querySelector('#episode-scene');
const clockLabel = episodeHud.querySelector('#episode-clock');
const captionLabel = episodeHud.querySelector('#episode-caption');
const alertLabel = episodeHud.querySelector('#episode-alert');
const phoneLabel = episodeHud.querySelector('#episode-phone');
const pauseButton = episodeHud.querySelector('#episode-pause');
const lerp = (a,b,t) => a + (b-a)*THREE.MathUtils.clamp(t,0,1);
const subtitles = [
  [2,7,'Every town has its own stories.'],
  [8,14,'Some are about love. Some are about friendship.'],
  [15,23,'But in this town... some stories are never meant to be told.'],
  [25,34,'MIA: Another normal day. Same streets, same people... nothing ever changes around here.'],
  [39,45,'CITIZEN 1: Hey! Did you guys see that?'],
  [46,51,'CITIZEN 2: What is that supposed to mean?'],
  [57,72,'MIA: What...? That\'s impossible.'],
  [78,83,'STRANGER: Mia...'],
  [84,90,'MIA: Do I know you?'],
  [91,97,'STRANGER: You need to leave. Now.'],
  [98,104,'MIA: What? Why? What\'s happening?'],
  [106,116,'STRANGER: Because... you\'re not supposed to be alive.'],
  [118,124,'MIA: What did you just say?'],
  [132,140,'MIA: Who am I?!'],
  [143,153,'STRANGER: If you want to know the truth... come with me.'],
  [157,164,'Sometimes... the truth is more dangerous than a lie.']
];
function resetEpisodeActors() {
  miaActor.position.set(-18,0,5); miaActor.rotation.set(0,0,0); miaActor.visible=true;
  strangerActor.position.set(15,0,5); strangerActor.rotation.set(0,0,0); strangerActor.visible=true;
  miaMotion.leftArm.rotation.set(0,0,-0.16); miaMotion.rightArm.rotation.set(0,0,0.16);
  strangerMotion.leftArm.rotation.set(0,0,-0.16); strangerMotion.rightArm.rotation.set(0,0,0.16);
}
function startEpisode() {
  cinematic=true; episodeTime=0; episodePaused=false; episodeComplete=false;
  app.classList.add('cinematic-mode');
  episodeStart.classList.add('hidden'); episodeEnd.classList.remove('visible');
  episodeHud.classList.add('visible');
  episodePeople.forEach(p=>p.person.visible=true);
  resetEpisodeActors();
  player.set(0,5,25); yaw=0; pitch=0;
  pauseButton.textContent='PAUSE';
}
function exitEpisode() {
  cinematic=false; episodePaused=false; episodeComplete=false;
  app.classList.remove('cinematic-mode');
  episodeHud.classList.remove('visible'); episodeEnd.classList.remove('visible');
  episodeStart.classList.remove('hidden');
  episodePeople.forEach(p=>p.person.visible=true);
  miaActor.visible=false; strangerActor.visible=false;
  camera.position.set(0,12,48); camera.lookAt(0,2,0);
  updateWalkCamera();
}
function restartEpisode(){ startEpisode(); }
episodeStart.querySelector('#play-episode').addEventListener('click',startEpisode);
pauseButton.addEventListener('click',()=>{ episodePaused=!episodePaused; pauseButton.textContent=episodePaused?'RESUME':'PAUSE'; });
episodeHud.querySelector('#episode-restart').addEventListener('click',restartEpisode);
episodeHud.querySelector('#episode-exit').addEventListener('click',exitEpisode);
episodeEnd.querySelector('#episode-replay').addEventListener('click',startEpisode);
episodeEnd.querySelector('#episode-back').addEventListener('click',exitEpisode);
function updateEpisode(delta) {
  if (episodePaused || episodeComplete) return;
  episodeTime=Math.min(165,episodeTime+delta);
  const t=episodeTime;
  const smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
  let miaX=-18,miaZ=15,strangerX=15,strangerZ=4;
  let camX=0,camY=5,camZ=18,targetX=0,targetY=2,targetZ=0;
  let sceneName='SCENE 1 · JUST AN ORDINARY DAY';
  let shotName='ESTABLISHING SHOT';
  alertLabel.classList.remove('show'); phoneLabel.classList.remove('show');
  alertLabel.textContent=''; phoneLabel.textContent='';

  // SCENE 1: a moving follow shot, then a side profile and a gentle close-up.
  if(t<35){
    const walk=smooth(4,31,t);
    miaZ=lerp(15,-7,walk);
    const step=t*8.5;
    miaMotion.leftLeg.rotation.x=Math.sin(step)*0.52;
    miaMotion.rightLeg.rotation.x=-Math.sin(step)*0.52;
    miaMotion.leftArm.rotation.x=-Math.sin(step)*0.42;
    miaMotion.rightArm.rotation.x=Math.sin(step)*0.42;
    miaActor.position.y=Math.abs(Math.sin(step*2))*0.075;
    miaActor.rotation.y=0;
    if(t<10){
      shotName='WIDE ESTABLISHING SHOT';
      camX=lerp(-8,-12,smooth(0,10,t)); camY=7.5; camZ=lerp(28,23,smooth(0,10,t));
      targetX=-14; targetY=2.1; targetZ=5;
    } else if(t<23){
      shotName='SIDE TRACKING SHOT';
      camX=-11; camY=4.2; camZ=miaZ+7.5; targetX=miaX; targetY=2.0; targetZ=miaZ-1.5;
    } else {
      shotName='MIA SPEAKING · FACE-FOCUSED CLOSE-UP';
      // During Mia's line, hold the lens on her face instead of the town.
      camX=miaX-1.15; camY=3.25; camZ=miaZ-5.4;
      targetX=miaX; targetY=2.88; targetZ=miaZ;
    }
  }
  // SCENE 2: hard cinematic cuts between the warning, crowd and Mia's phone.
  else if(t<75){
    sceneName='SCENE 2 · THE WARNING';
    miaZ=-7; miaMotion.leftLeg.rotation.x=0; miaMotion.rightLeg.rotation.x=0;
    miaMotion.leftArm.rotation.x=0; miaMotion.rightArm.rotation.x=0;
    miaActor.position.y=0;
    if(t<45){
      shotName='LOW-ANGLE BILLBOARD SHOT';
      camX=-5; camY=3.1; camZ=-2; targetX=-4; targetY=9; targetZ=-13;
    } else if(t<54){
      shotName='REACTION TWO-SHOT';
      camX=-14; camY=4.2; camZ=1; targetX=-8; targetY=2.2; targetZ=-5;
    } else {
      shotName='PHONE INSERT / OVER-SHOULDER';
      camX=-11.5; camY=4.0; camZ=-11; targetX=-9; targetY=2.7; targetZ=-7;
    }
    alertLabel.innerHTML='⚠ WARNING<br><span>ONE PERSON IN THIS TOWN<br>DOES NOT EXIST.</span>';
    alertLabel.classList.add('show');
    if(t>53){ phoneLabel.textContent='IDENTITY NOT FOUND'; phoneLabel.classList.add('show'); }
    miaActor.rotation.y=t>53?Math.PI*0.9:0.18;
    miaActor.rotation.z=Math.sin(t*8)*0.018;
  }
  // SCENE 3: reveal the stranger, push in, then cut to an over-the-shoulder exchange.
  else if(t<125){
    sceneName='SCENE 3 · THE STRANGER';
    miaZ=-7; strangerZ=-7;
    const approach=smooth(83,111,t);
    strangerX=lerp(15,1.8,approach);
    miaActor.rotation.y=-Math.PI/2;
    strangerActor.rotation.y=Math.PI/2;
    if(t<88){
      shotName='MYSTERY REVEAL / LONG LENS';
      camX=8; camY=4.5; camZ=-16; targetX=8; targetY=2.4; targetZ=-7;
    } else if(t<104){
      shotName='SLOW DOLLY-IN TWO-SHOT';
      camX=lerp(4,0,approach); camY=4.1; camZ=-17; targetX=-2; targetY=2.2; targetZ=-7;
    } else {
      shotName='OVER-THE-SHOULDER CLOSE-UP';
      camX=-2.5; camY=4.1; camZ=-12.2; targetX=-6.5; targetY=2.8; targetZ=-7;
    }
    strangerMotion.leftArm.rotation.x=Math.sin(t*3)*0.1;
    strangerMotion.rightArm.rotation.x=-Math.sin(t*3)*0.1;
  }
  // SCENE 4: close-ups, phone insert, then dramatic pull-back to black/end card.
  else {
    sceneName='SCENE 4 · THE TWIST';
    miaZ=-7; strangerX=1.8; strangerZ=-7;
    miaMotion.leftArm.rotation.x=0.08; miaMotion.rightArm.rotation.x=-0.08;
    const close=smooth(126,136,t);
    if(t<139){
      shotName='MIA EMOTIONAL CLOSE-UP';
      camX=lerp(-10,-14,close); camY=lerp(4.2,3.45,close); camZ=-13.5;
      targetX=-7; targetY=2.85; targetZ=-7;
    } else if(t<153){
      shotName='PHONE MESSAGE INSERT';
      camX=-10.5; camY=3.4; camZ=-10.8; targetX=-8.2; targetY=2.4; targetZ=-7;
    } else {
      shotName='FINAL DRAMATIC TWO-SHOT';
      camX=lerp(-10, -19, smooth(153,164,t)); camY=lerp(4.2,7,smooth(153,164,t)); camZ=-17;
      targetX=-3; targetY=2.2; targetZ=-7;
    }
    alertLabel.innerHTML='SYSTEM ALERT<br><span>SUBJECT MIA: DELETION IN PROGRESS.</span>';
    alertLabel.classList.add('show');
    phoneLabel.textContent='SUBJECT MIA: DELETION IN PROGRESS'; phoneLabel.classList.add('show');
    miaActor.rotation.y=Math.PI; miaActor.rotation.z=Math.sin(t*13)*0.035;
    strangerActor.rotation.y=Math.PI/2;
    strangerMotion.rightArm.rotation.z=lerp(0.16,-0.65,smooth(140,150,t));
  }
  // Keep the plaza crowd alive while the episode camera is running.
  if (t < 35) {
    for (let i=0;i<episodePeople.length;i++) {
      const p=episodePeople[i];
      const phase=p.phase;
      const step=Math.sin(t*4.2+phase)*0.2;
      p.person.position.y=Math.abs(Math.sin(t*2.7+phase))*0.045;
      p.leftArm.rotation.x=step; p.rightArm.rotation.x=-step;
      p.leftLeg.rotation.x=-step*0.55; p.rightLeg.rotation.x=step*0.55;
      if (i >= 8) {
        p.person.position.x=p.originX+Math.sin(t*0.34+phase)*0.75;
        p.person.position.z=p.originZ+Math.cos(t*0.29+phase)*0.55;
      }
    }
  }
  miaActor.position.x=miaX; miaActor.position.z=miaZ;
  strangerActor.position.x=strangerX; strangerActor.position.z=strangerZ;
  camera.position.set(camX,camY,camZ);
  camera.lookAt(targetX,targetY,targetZ);
  const line=subtitles.find(item=>t>=item[0]&&t<=item[1]);
  captionLabel.textContent=line?line[2]:'';
  sceneLabel.textContent=sceneName+' · '+shotName;
  const secs=Math.floor(t);
  clockLabel.textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')+' / 02:45';
  if(t>=165){
    episodeComplete=true;
    episodeHud.classList.remove('visible');
    episodeEnd.classList.add('visible');
  }
}

function animate() { requestAnimationFrame(animate); const delta=clock.getDelta(); if(cinematic){updateEpisode(delta);} else {updateWalk(delta);animateStreetLife(clock.elapsedTime,delta);} renderer.render(scene,camera); }
animate();
addEventListener('resize', () => { camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
