// Bauhaus room — a small interior built from primitives, lit by a sun that crosses
// the window over a day. Drag to look around; the slider scrubs the time of day.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const embedded = new URLSearchParams(location.search).has('embed');
if (embedded) document.documentElement.classList.add('embed');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const palette = {
  red: 0xd8352a, yellow: 0xf2b927, blue: 0x1f4fa0, black: 0x1c1c1e,
  wall: 0xebe5d8, floor: 0xc9b89c, linen: 0xf4f1ea, steel: 0xc9ccd1,
};

// Renderer, scene, camera
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-label', 'A 3D Bauhaus-style bedroom. Drag to look around.');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14161a);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(8.2, 5.4, 8.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-0.2, 1.4, -0.2);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 7; controls.maxDistance = 15;
controls.minPolarAngle = 0.7; controls.maxPolarAngle = 1.38;
controls.minAzimuthAngle = 0.12; controls.maxAzimuthAngle = 1.45;
controls.update();
// Embedded on a scrolling page: keep vertical swipes for the page, horizontal ones orbit.
if (embedded) renderer.domElement.style.touchAction = 'pan-y';

// Helpers
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });
function box(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  scene.add(m); return m;
}
function disc(r, h, material, x, y, z, rotX = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), material);
  m.position.set(x, y, z); m.rotation.x = rotX; m.castShadow = true; m.receiveShadow = true;
  scene.add(m); return m;
}

// Shell: floor, back wall, and a left wall with a window opening
const wallMat = mat(palette.wall);
box(8, 0.2, 8, mat(palette.floor, { roughness: 0.7 }), 0, -0.1, 0);
box(8, 4.6, 0.2, wallMat, 0, 2.3, -4.1);
const W = { y0: 1.3, y1: 3.5, z0: -1.6, z1: 1.4 };
box(0.2, W.y0, 8, wallMat, -4.1, W.y0 / 2, 0);
box(0.2, 4.6 - W.y1, 8, wallMat, -4.1, (4.6 + W.y1) / 2, 0);
box(0.2, W.y1 - W.y0, W.z0 + 4, wallMat, -4.1, (W.y0 + W.y1) / 2, (W.z0 - 4) / 2);
box(0.2, W.y1 - W.y0, 4 - W.z1, wallMat, -4.1, (W.y0 + W.y1) / 2, (W.z1 + 4) / 2);
const frameMat = mat(palette.black, { roughness: 0.5 });
box(0.08, W.y1 - W.y0, 0.06, frameMat, -4.02, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2);
box(0.08, 0.06, W.z1 - W.z0, frameMat, -4.02, 2.55, (W.z0 + W.z1) / 2);
box(0.5, 0.06, W.z1 - W.z0 + 0.2, frameMat, -3.8, W.y0 - 0.03, (W.z0 + W.z1) / 2);

// Sky seen through the window
const skyMat = new THREE.MeshBasicMaterial({ color: 0xbcd3e8 });
const sky = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.4), skyMat);
sky.position.set(-4.6, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2); sky.rotation.y = Math.PI / 2; scene.add(sky);

// Bed: black platform, linen mattress, blue blanket, two pillows
box(2.6, 0.32, 3.4, frameMat, -1.2, 0.16, -2.3);
box(2.4, 0.28, 3.2, mat(palette.linen), -1.2, 0.46, -2.3);
box(2.46, 0.08, 1.9, mat(palette.blue, { roughness: 0.95 }), -1.2, 0.62, -1.6);
box(0.95, 0.16, 0.5, mat(palette.linen), -1.72, 0.68, -3.55);
box(0.95, 0.16, 0.5, mat(palette.linen), -0.68, 0.68, -3.55);
box(2.6, 1.1, 0.12, frameMat, -1.2, 0.55, -3.96);

// Wall composition: yellow circle above the bed, a red bar, a black line
disc(0.95, 0.04, mat(palette.yellow, { roughness: 0.6 }), -1.2, 2.75, -3.98, Math.PI / 2);
box(1.6, 0.22, 0.03, mat(palette.red), 0.55, 2.05, -3.985);
box(0.035, 2.2, 0.03, frameMat, 0.95, 2.6, -3.985);

// Side table with a globe lamp
disc(0.32, 0.04, mat(palette.linen), 0.55, 0.62, -3.35);
disc(0.035, 0.6, frameMat, 0.55, 0.31, -3.35);
disc(0.26, 0.03, frameMat, 0.55, 0.015, -3.35);
const globeMat = new THREE.MeshStandardMaterial({ color: 0xfff1dc, emissive: 0xffb066, emissiveIntensity: 0, roughness: 0.3 });
const globe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), globeMat);
globe.position.set(0.55, 0.86, -3.35); scene.add(globe);
const lamp = new THREE.PointLight(0xffb066, 0, 0, 2);
lamp.position.copy(globe.position); lamp.castShadow = true;
lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -0.002;
scene.add(lamp);

// Shelf grid on the back wall, a few cubbies filled with colour
const shelfX = 2.6, shelfMat = mat(palette.linen, { roughness: 0.6 });
for (let i = 0; i <= 3; i++) box(0.04, 1.8, 0.4, shelfMat, shelfX - 0.9 + i * 0.6, 1.9, -3.8);
for (let j = 0; j <= 3; j++) box(1.84, 0.04, 0.4, shelfMat, shelfX, 1.0 + j * 0.6, -3.8);
[[0, 0, palette.red], [2, 1, palette.blue], [1, 2, palette.yellow], [0, 2, palette.black]].forEach(([c, r, col]) => {
  box(0.44, 0.44, 0.3, mat(col, { roughness: 0.7 }), shelfX - 0.6 + c * 0.6, 1.3 + r * 0.6, -3.78);
});

// Red rug and a tubular cantilever chair
disc(1.35, 0.02, mat(palette.red, { roughness: 1 }), 1.3, 0.01, 1.1);
const steel = mat(palette.steel, { metalness: 0.7, roughness: 0.3 });
const chair = new THREE.Group();
const profile = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.45, 0.02, 0), new THREE.Vector3(-0.3, 0.02, 0), new THREE.Vector3(-0.36, 0.08, 0),
  new THREE.Vector3(-0.1, 0.42, 0), new THREE.Vector3(0.35, 0.44, 0), new THREE.Vector3(0.42, 0.5, 0),
  new THREE.Vector3(0.44, 0.95, 0),
], false, 'catmullrom', 0.2);
[-0.26, 0.26].forEach(z => {
  const tube = new THREE.Mesh(new THREE.TubeGeometry(profile, 80, 0.022, 10), steel);
  tube.position.z = z; tube.castShadow = true; chair.add(tube);
});
const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.54), mat(palette.black, { roughness: 0.6 }));
seat.position.set(0.12, 0.45, 0); seat.castShadow = true; chair.add(seat);
const back = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.32, 0.54), mat(palette.black, { roughness: 0.6 }));
back.position.set(0.44, 0.78, 0); back.castShadow = true; chair.add(back);
chair.position.set(1.4, 0.02, 1.2); chair.rotation.y = -2.4;
scene.add(chair);

// Lighting: sun through the window, sky fill, and the lamp at night
const hemi = new THREE.HemisphereLight(0xcfd8e6, 0x8a7458, 0.6);
const bounce = new THREE.AmbientLight(0xfff1e0, 0.5);
scene.add(hemi, bounce);
const sun = new THREE.DirectionalLight(0xfff4e0, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -7; sun.shadow.camera.right = 7;
sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
sun.target.position.set(0, 0, 0);
scene.add(sun, sun.target);

// Time of day: 0..0.7 is daylight, the rest is night
const c = (hex) => new THREE.Color(hex);
const skyDay = c(0xbcd3e8), skyDusk = c(0xf0a46a), skyNight = c(0x1b2238);
const sunLow = c(0xff9150), sunHigh = c(0xfff3e2);
const hemiDay = c(0xcfd8e6), hemiNight = c(0x2a3552);
const tmp = new THREE.Color();
let phase = 0.3;

function applyTime(p) {
  const dayT = Math.min(p / 0.7, 1);
  const isDay = p < 0.7;
  const height = isDay ? Math.sin(Math.PI * dayT) : 0;
  const elev = THREE.MathUtils.degToRad(6 + 44 * height);
  const dir = new THREE.Vector3(-Math.cos(elev), Math.sin(elev), THREE.MathUtils.lerp(-0.75, 0.75, dayT)).normalize();
  sun.position.copy(dir.multiplyScalar(18));
  const up = THREE.MathUtils.smoothstep(height, 0, 0.18);
  sun.intensity = 4.2 * up;
  sun.color.copy(sunLow).lerp(sunHigh, THREE.MathUtils.smoothstep(height, 0.1, 0.7));

  // night is 0 in daylight and rises to 1 shortly after sunset
  const night = isDay ? 1 - up : 1;
  hemi.color.copy(hemiDay).lerp(hemiNight, night);
  hemi.intensity = THREE.MathUtils.lerp(1.6, 0.25, night);
  bounce.intensity = THREE.MathUtils.lerp(0.7, 0.08, night) * (0.6 + 0.4 * height);
  if (isDay) tmp.copy(skyDusk).lerp(skyDay, THREE.MathUtils.smoothstep(height, 0.05, 0.45));
  else tmp.copy(skyNight);
  skyMat.color.copy(tmp).lerp(skyNight, isDay ? night * 0.8 : 0);

  lamp.intensity = 7 * night;
  globeMat.emissiveIntensity = 2.2 * night;
  renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 1.3, night);
}

// Sizing, playback, input
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 52 : 38;
  camera.updateProjectionMatrix();
  render();
}
function render() { renderer.render(scene, camera); }

const slider = document.getElementById('time');
let running = !reduce.matches, last = 0;
function loop(now) {
  if (last) phase = (phase + Math.min((now - last) / 1000, 0.05) / 36) % 1;
  last = now;
  applyTime(phase);
  if (slider) slider.value = String(Math.round(phase * 1000));
  controls.update();
  render();
}
function sync() {
  if (running && !document.hidden) renderer.setAnimationLoop(loop);
  else { renderer.setAnimationLoop(null); last = 0; }
}
controls.addEventListener('change', () => { if (!running) render(); });
slider?.addEventListener('input', () => { phase = Number(slider.value) / 1000; applyTime(phase); if (!running) render(); });
addEventListener('message', (e) => {
  if (e.origin !== location.origin) return;
  if (e.data === 'lab:pause') running = false;
  if (e.data === 'lab:play') running = !reduce.matches;
  sync();
});
reduce.addEventListener('change', () => { running = !reduce.matches; sync(); });
document.addEventListener('visibilitychange', sync);
addEventListener('resize', resize);

applyTime(phase);
resize();
sync();
