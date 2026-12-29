// ShelfCare site v9 · "Shelf wheel"
// Rainbow intro, a 3D fridge built in code (three.js 0.160), four shelves swinging on a giant wheel,
// and a pinned story ring where the fridge spins and its door opens. GSAP + ScrollTrigger + Lenis.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PI = Math.PI;
const mod = (n, m) => ((n % m) + m) % m;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const root = document.documentElement;

const W = innerWidth, H = innerHeight;
const MOBILE = W <= 600;
const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
scrollTo(0, 0);
addEventListener('resize', () => { if (Math.abs(innerWidth - W) > 80) location.reload(); });

const PALETTE = ['#E8553A', '#3E7CB1', '#D94F70', '#F3B33D', '#3F9C5A', '#F08A2E'];
const DARK = { '#E8553A': '#A8321D', '#3E7CB1': '#25557E', '#D94F70': '#9C2F4B', '#F3B33D': '#B37A12', '#3F9C5A': '#246A39', '#F08A2E': '#AE5A12' };

// ---------- The four shelves ----------
const SHELVES = [
  { name: 'Dairy', word: 'DAIRY', item: 'eggs', note: '4 left, use by Fri', tint: '#F1CF6E', sun: '#E8553A',
    L: [{ s: 'milk', w: 34, x: 5, b: 9, r: -8 }, { s: 'paneer', w: 28, x: 31, b: 3, r: 7 }],
    R: [{ s: 'eggs', w: 34, x: 6, b: 7, r: 8 }, { s: 'curd', w: 27, x: 32, b: 2, r: -6 }],
    cL: { t: 'paneer', n: '2 days left', x: 30, b: 33, r: -5 }, cR: { t: 'eggs', n: '4 left', x: 12, b: 41, r: 4 } },
  { name: 'Sabzi', word: 'SABZI', item: 'dhania', note: 'use it today', tint: '#A9D196', sun: '#F3B33D',
    L: [{ s: 'coriander', w: 30, x: 4, b: 12, r: -10 }, { s: 'tomato', w: 26, x: 26, b: 4, r: 6 }, { s: 'chilli', w: 22, x: 4, b: 2, r: -24 }],
    R: [{ s: 'brinjal', w: 34, x: 4, b: 6, r: 14 }, { s: 'onion', w: 25, x: 32, b: 3, r: -4 }],
    cL: { t: 'dhania', n: 'use today', x: 8, b: 42, r: -4 }, cR: { t: 'brinjal', n: '3 days left', x: 10, b: 40, r: 5 } },
  { name: 'Fruit', word: 'FRUIT', item: 'bananas', note: 'eat them now', tint: '#F5B08A', sun: '#D94F70',
    L: [{ s: 'banana', w: 36, x: 3, b: 8, r: -10 }, { s: 'lime', w: 19, x: 33, b: 3, r: 0 }],
    R: [{ s: 'carrot', w: 34, x: 4, b: 8, r: 14 }, { s: 'capsicum', w: 26, x: 31, b: 2, r: -6 }],
    cL: { t: 'banana', n: 'eat now', x: 10, b: 42, r: -5 }, cR: { t: 'carrots', n: '6 days left', x: 12, b: 41, r: 4 } },
  { name: 'Leftovers', word: 'DABBA', item: 'dosa batter', note: '1 day left', tint: '#A6C6E0', sun: '#F3B33D',
    L: [{ s: 'batter', w: 40, x: 5, b: 5, r: -6 }],
    R: [{ s: 'dabba', w: 40, x: 6, b: 4, r: 6 }],
    cL: { t: 'dosa batter', n: '1 day left', x: 12, b: 43, r: -4 }, cR: { t: 'sambar dabba', n: 'eat tonight', x: 12, b: 42, r: 4 } },
];

// ---------- Wheel markup: 8 steps, step i shows shelf i % 4 ----------
const wheel = $('#wheel');
const img = (it, side) => `<img src="assets/${it.s}.webp" alt="" width="320" height="320" style="width:calc(var(--u)*${it.w});${side}:calc(var(--u)*${it.x});bottom:calc(var(--u)*${it.b});transform:rotate(${it.r}deg)">`;
const chit = (c, side) => `<div class="chit" style="${side}:calc(var(--u)*${c.x});bottom:calc(var(--u)*${c.b});transform:rotate(${c.r}deg)">${c.t}<b>${c.n}</b></div>`;
const art = (s, L) => `<div class="art"><div class="sun"></div><div class="hill"></div>${(L ? s.L : s.R).map(it => img(it, L ? 'left' : 'right')).join('')}${chit(L ? s.cL : s.cR, L ? 'left' : 'right')}</div>`;
for (let i = 0; i < 8; i++) {
  const s = SHELVES[i % 4];
  const step = document.createElement('div');
  step.className = 'step';
  step.style.transform = `rotate(${45 * i}deg)`;
  const g = i === 0 ? `<div class="introG">${art(s, true)}</div>` : art(s, true);
  const d = i === 0 ? `<div class="introD">${art(s, false)}</div>` : art(s, false);
  step.innerHTML = `<div class="stepChild" style="--tint-s:${s.tint};--sun-s:${s.sun}"><div class="half g">${g}</div><div class="half d">${d}</div></div>`;
  wheel.appendChild(step);
}
const steps = $$('.step', wheel);

// ---------- 3D fridge ----------
const holder = $('#mainCanvas');
const canvas = $('#fridge');
const size = W >= 650 ? clamp(W / 2, 650, 900) : 0.9 * W;
const margin = (H - size) / 2;
canvas.style.width = canvas.style.height = size + 'px';
holder.style.width = size + 'px';

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(size, size, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('is-3d'); root.classList.add('no-3d'); renderer = null; });
} catch (e) { root.classList.add('no-3d'); renderer = null; }

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 1, 200);
camera.position.z = W < 650 ? 70 : 84;
if (W < 650) camera.position.y = 0.6;
if (renderer) scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.AmbientLight(0xffffff, 0.45));
const key = new THREE.DirectionalLight(0xffffff, 0.6); key.position.set(-30, 40, 60); scene.add(key);
const rim = new THREE.DirectionalLight(0xffd9a0, 0.9); rim.position.set(34, 12, -40); scene.add(rim);

const group = new THREE.Group();      // scroll + entrance
const groupMouse = new THREE.Group(); // mouse follow
const spinner = new THREE.Group();    // story spin
const fridge = new THREE.Group();     // shelf switch spin + door
fridge.scale.setScalar(1.3);
scene.add(group); group.add(groupMouse); groupMouse.add(spinner); spinner.add(fridge);

const FW = 18, FH = 34, FD = 13, YB = -21, YT = 13, YC = (YB + YT) / 2;
const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf5f2ea, roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.9 });
const liner = new THREE.MeshStandardMaterial({ color: 0xf7f7f2, roughness: 0.6, emissive: 0xfff1d0, emissiveIntensity: 0.05, side: THREE.BackSide });
const linerFront = new THREE.MeshStandardMaterial({ color: 0xf2f2ec, roughness: 0.6, emissive: 0xfff1d0, emissiveIntensity: 0.05 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, metalness: 1, roughness: 0.22 });
const glass = new THREE.MeshStandardMaterial({ color: 0xd9ecf2, roughness: 0.1, transparent: true, opacity: 0.5 });
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
const add = (parent, geo, m, x, y, z) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };

// cabinet shell, open at the front
add(fridge, new RoundedBoxGeometry(1, FH, FD, 3, 0.4), enamel, -FW / 2 + 0.5, YC, 0);
add(fridge, new RoundedBoxGeometry(1, FH, FD, 3, 0.4), enamel, FW / 2 - 0.5, YC, 0);
add(fridge, new RoundedBoxGeometry(FW, 1, FD, 3, 0.4), enamel, 0, YT - 0.5, 0);
add(fridge, new RoundedBoxGeometry(FW, 1, FD, 3, 0.4), enamel, 0, YB + 0.5, 0);
add(fridge, new THREE.BoxGeometry(FW - 0.4, FH - 0.4, 1), enamel, 0, YC, -FD / 2 + 0.5);
add(fridge, new THREE.BoxGeometry(FW - 2, FH - 2, FD - 1.6), liner, 0, YC, 0.3);
add(fridge, new THREE.BoxGeometry(FW - 2, 0.9, FD - 1), linerFront, 0, 3.9, 0.2);
// glass shelves and a crisper
[-13.2, -6.2].forEach((y) => add(fridge, new THREE.BoxGeometry(FW - 2.2, 0.25, FD - 2.6), glass, 0, y, 0.2));
add(fridge, new THREE.BoxGeometry(FW - 2.6, 3.8, FD - 3), mat(0xbfe0b0, { transparent: true, opacity: 0.7 }), 0, -18, 0.4);
// food on the shelves
const egg = new THREE.SphereGeometry(0.72, 20, 14);
add(fridge, new THREE.BoxGeometry(5, 0.7, 2.6), mat(0xe9d4a6), -4.2, -12.7, 1.2);
[-5.8, -4.7, -3.6, -2.5].forEach((x) => add(fridge, egg, mat(0xf3e6d0), x + 0.05, -11.8, 1.2).scale.set(1, 1.25, 1));
add(fridge, new THREE.BoxGeometry(2.6, 4.2, 1.8), mat(0xffffff), 3.4, -11, 0.4);
add(fridge, new THREE.BoxGeometry(2.6, 1, 1.82), mat(0x3e7cb1), 3.4, -10.4, 0.4);
const tom = new THREE.SphereGeometry(1.15, 24, 16);
[[-5, 0.8], [-2.8, 1.6], [-3.9, -0.6]].forEach(([x, z]) => add(fridge, tom, mat(0xe8553a, { roughness: 0.35 }), x, -4.9, z));
add(fridge, new THREE.BoxGeometry(3.2, 1.6, 2.4), mat(0xf7f2e4), 1.6, -5.2, 1.2);
add(fridge, new THREE.CylinderGeometry(0.9, 0.9, 5, 24), mat(0x3f9c5a, { transparent: true, opacity: 0.85, roughness: 0.15 }), 5.2, -3.6, -1.5);
[[-3, -17.2], [0, -17.5], [3.2, -17.1]].forEach(([x, y], i) => add(fridge, new THREE.SphereGeometry(1.3, 20, 14), mat(i === 1 ? 0xf08a2e : 0x6aa84f), x, y, 0.6));

// doors (hinged on the left)
const mainPivot = new THREE.Group(); mainPivot.position.set(-FW / 2, -8.75, FD / 2); fridge.add(mainPivot);
const freezerPivot = new THREE.Group(); freezerPivot.position.set(-FW / 2, 8.55, FD / 2); fridge.add(freezerPivot);
add(mainPivot, new RoundedBoxGeometry(FW, 24.5, 1.2, 4, 0.45), enamel, FW / 2, 0, 0.6);
add(freezerPivot, new RoundedBoxGeometry(FW, 8.9, 1.2, 4, 0.45), enamel, FW / 2, 0, 0.6);
const decalMat = new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const freezerMat = new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 });
add(mainPivot, new THREE.PlaneGeometry(FW - 0.9, 24.5 - 0.9), decalMat, FW / 2, 0, 1.21);
add(freezerPivot, new THREE.PlaneGeometry(FW - 0.9, 8.9 - 0.9), freezerMat, FW / 2, 0, 1.21);
const inner = add(mainPivot, new THREE.PlaneGeometry(FW - 0.9, 24.5 - 0.9), linerFront, FW / 2, 0, -0.01); inner.rotation.y = PI;
[-2, -9].forEach((y) => {
  add(mainPivot, new THREE.BoxGeometry(FW - 3, 1.6, 0.25), mat(0xffffff, { transparent: true, opacity: 0.8 }), FW / 2, y, -1.6);
  add(mainPivot, new THREE.BoxGeometry(FW - 3, 0.3, 1.6), mat(0xffffff), FW / 2, y - 0.8, -0.8);
});
[[5, 0x3f9c5a], [8, 0xf3b33d], [11, 0xd94f70]].forEach(([x, c]) => add(mainPivot, new THREE.CylinderGeometry(0.7, 0.7, 3.4, 18), mat(c, { roughness: 0.2 }), x, -7.4, -0.9));
add(mainPivot, new THREE.CylinderGeometry(0.42, 0.42, 9, 24), chrome, FW - 1.7, 6.5, 2.2);
[2.5, 10.5].forEach((y) => add(mainPivot, new THREE.BoxGeometry(0.5, 0.5, 1.2), chrome, FW - 1.7, y, 1.7));
add(freezerPivot, new THREE.CylinderGeometry(0.42, 0.42, 4.4, 24), chrome, FW - 1.7, -1.6, 2.2);
[-3.4, 0.2].forEach((y) => add(freezerPivot, new THREE.BoxGeometry(0.5, 0.5, 1.2), chrome, FW - 1.7, y, 1.7));

// soft contact shadow
const sc = document.createElement('canvas'); sc.width = sc.height = 128;
{ const g = sc.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(31,38,32,.45)'); gr.addColorStop(1, 'rgba(31,38,32,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false });
const shadow = add(fridge, new THREE.PlaneGeometry(34, 20), shadowMat, 0, YB - 0.2, 0.5); shadow.rotation.x = -PI / 2;

const open = { p: 0 };
function poseDoor() {
  mainPivot.rotation.y = -1.85 * open.p;
  liner.emissiveIntensity = linerFront.emissiveIntensity = 0.05 + 0.85 * open.p;
}

// door art: magnet letters plus a pinned chit, drawn once per shelf
const doorTex = [];
let freezerTex = null;
function texFrom(c) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function enamelBg(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#f7f4ec'); gr.addColorStop(1, '#e9e4d8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function drawDoor(s) {
  const k = 1.5, c = document.createElement('canvas'); c.width = 512 * k; c.height = 707 * k;
  const g = c.getContext('2d'); g.scale(k, k); enamelBg(g, 512, 707);
  const fs = s.word.length > 5 ? 92 : 108;
  g.font = `700 ${fs}px Fredoka`; g.textBaseline = 'middle';
  const gap = 6, ws = [...s.word].map((ch) => g.measureText(ch).width);
  let x = 256 - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
  [...s.word].forEach((ch, i) => {
    const col = PALETTE[(i + SHELVES.indexOf(s)) % 6];
    g.save(); g.translate(x + ws[i] / 2, 210); g.rotate(((i * 37) % 9 - 4) * 0.018);
    g.fillStyle = DARK[col]; for (let d = 6; d > 0; d--) g.fillText(ch, -ws[i] / 2 + d * 0.5, d);
    g.fillStyle = col; g.fillText(ch, -ws[i] / 2, 0); g.restore();
    x += ws[i] + gap;
  });
  g.save(); g.translate(256, 430); g.rotate(-0.05);
  g.shadowColor = 'rgba(31,38,32,.22)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  g.fillStyle = '#fff'; g.fillRect(-160, -74, 320, 156); g.shadowColor = 'transparent';
  g.fillStyle = '#E8553A'; g.beginPath(); g.arc(0, -74, 15, 0, PI * 2); g.fill();
  g.textAlign = 'center'; g.fillStyle = '#1F2620'; g.font = '700 46px Kalam'; g.fillText(s.item, 0, -8);
  g.fillStyle = '#6a6f68'; g.font = '400 34px Kalam'; g.fillText(s.note, 0, 44); g.restore();
  return texFrom(c);
}
function drawFreezer() {
  const k = 1.5, c = document.createElement('canvas'); c.width = 512 * k; c.height = 239 * k;
  const g = c.getContext('2d'); g.scale(k, k); enamelBg(g, 512, 239);
  g.fillStyle = '#1F2620'; g.font = '700 58px Fredoka'; g.textBaseline = 'middle'; g.fillText('ShelfCare', 44, 122);
  g.beginPath(); g.roundRect(352, 92, 104, 60, 12); g.fill();
  g.fillStyle = '#7fd69a'; g.font = '600 34px Fredoka'; g.textAlign = 'center'; g.fillText('4°C', 404, 124);
  return texFrom(c);
}
function setShelfTex(i) { if (doorTex[i]) { decalMat.map = doorTex[i]; decalMat.needsUpdate = true; } }

function render() { if (renderer) renderer.render(scene, camera); }
gsap.ticker.add(() => { poseDoor(); render(); });

// ---------- Smooth scroll ----------
let lenis = null;
if (!TOUCH && !REDUCE && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), autoRaf: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

// header: hide the wordmark on the way down, show it on the way up
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (y > lastY + 2 && y > 60) gsap.to('.gauche', { y: -100, duration: 0.3, ease: 'power3.in', overwrite: true });
  else if (y < lastY - 2) gsap.to('.gauche', { y: 0, duration: 0.3, ease: 'power3.out', overwrite: true });
  lastY = y;
}, { passive: true });

// ---------- Initial states ----------
gsap.set(holder, { xPercent: -50 });
gsap.set('.pillWrap', { xPercent: -50 });
gsap.set('.allBulles', { xPercent: 20, yPercent: -50 });
if (!REDUCE) {
  gsap.set('.header', { y: -160 });
  gsap.set('.arrows', { xPercent: 140 });
  gsap.set('.pillWrap', { yPercent: 260 });
  gsap.set(holder, { y: H });
}

// ---------- Mouse follow ----------
if (!TOUCH && !REDUCE) {
  const q = (o, p) => gsap.quickTo(o, p, { duration: 0.6, ease: 'power3' });
  const px = q(groupMouse.position, 'x'), py = q(groupMouse.position, 'y');
  const ry = q(groupMouse.rotation, 'y'), rx = q(groupMouse.rotation, 'x'), rz = q(groupMouse.rotation, 'z');
  addEventListener('mousemove', (e) => {
    const nx = e.clientX / W - 0.5, ny = e.clientY / H - 0.5;
    px(2 * nx); py(-4 * ny); ry(nx / 2); rx(ny * PI / 12); rz(nx / 10);
  });
}

// ---------- Idle sway ----------
const swayOK = !TOUCH && !REDUCE && !MOBILE;
let swayOn = false, currentStep = 0;
function sway(on) {
  swayOn = on;
  steps.forEach((s, i) => s.classList.toggle('playing', swayOK && on && i === mod(currentStep, 8)));
}

// ---------- Shelf change ----------
let current = 0, rotationHome = 0, busy = false, fly = [];
const pillSpan = $('.btnOmbre span'), sizer = $('.btnOmbre .sizer'), lbl = $('.btnOmbre .lbl');
function updateCan(dir) {
  if (busy) return;
  busy = true; setTimeout(() => { busy = false; }, 1000);
  current = mod(current + dir, 4);
  const s = SHELVES[current];

  const oldW = pillSpan.offsetWidth, oldBg = getComputedStyle(pillSpan).backgroundColor;
  sizer.textContent = s.name; lbl.textContent = s.name;
  document.body.dataset.shelf = current;
  gsap.from(pillSpan, { width: oldW, backgroundColor: oldBg, duration: 0.5, ease: 'power4.inOut', clearProps: 'width,backgroundColor' });
  gsap.fromTo(lbl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, delay: 0.2, ease: 'power2.in' });
  $('meta[name="theme-color"]').setAttribute('content', getComputedStyle(document.body).getPropertyValue('--hero').trim());

  gsap.killTweensOf(fridge.rotation);
  gsap.timeline({ onComplete: () => { fridge.rotation.y = 0; } })
    .to(fridge.rotation, { y: 0.6 * PI * dir, duration: 0.3, ease: 'power2.in' })
    .to(fridge.rotation, { y: 2 * PI * dir, duration: 1.3, ease: 'elastic.out(0.34, 0.26)' });
  gsap.to(fridge.position, { x: -3 * dir, duration: 0.5, yoyo: true, repeat: 1, ease: 'power1.inOut' });
  gsap.delayedCall(0.3, () => setShelfTex(current));

  rotationHome -= 45 * dir;
  killFly();
  currentStep += dir;
  sway(swayOn);
  if (scrollReady) buildFly();
  gsap.timeline()
    .to(wheel, { rotation: rotationHome + 30 * dir, duration: 0.4, ease: 'power2.in', overwrite: true })
    .to(wheel, { rotation: rotationHome, duration: 1.2, ease: 'elastic.out(0.34, 0.26)' });
}
function killFly() {
  fly.forEach((t) => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
  if (fly.length) gsap.set(fly.map((t) => t.targets()[0]), { clearProps: 'transform' });
  fly = [];
}
function buildFly() {
  if (MOBILE) return;
  const step = steps[mod(currentStep, 8)];
  const st = () => ({ trigger: '.part1', start: 'top top', end: 'bottom bottom', scrub: true });
  fly = [
    gsap.to($('.half.g', step), { xPercent: -60, yPercent: -115, rotation: -28, ease: 'none', scrollTrigger: st() }),
    gsap.to($('.half.d', step), { xPercent: 60, yPercent: -115, rotation: 28, ease: 'none', scrollTrigger: st() }),
  ];
}

// ---------- Autoplay ----------
let autoT = 0;
function armAuto(sec) {
  clearTimeout(autoT);
  if (REDUCE) return;
  autoT = setTimeout(() => {
    if (document.hidden || busy || scrollY > 0.15 * H) { armAuto(2); return; }
    updateCan(1); armAuto(3.6);
  }, sec * 1000);
}
$('.heroNext').addEventListener('click', () => { updateCan(1); armAuto(3.6); });
$('.heroPrev').addEventListener('click', () => { updateCan(-1); armAuto(3.6); });

// ---------- Story bubbles ----------
const bulles = $('#bulles');
const tip = new THREE.Vector3();
function bubbles() {
  if (W <= 768 || REDUCE) return;
  tip.set(FW / 2, 1, FD / 2); fridge.localToWorld(tip); tip.project(camera);
  const r = canvas.getBoundingClientRect(), hr = holder.getBoundingClientRect();
  const sx = r.left - hr.left + (tip.x + 1) / 2 * r.width, sy = r.top - hr.top + (1 - tip.y) / 2 * r.height;
  bulles.innerHTML = '';
  for (let k = 0; k < 9; k++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', rand(4, 14).toFixed(1)); c.setAttribute('cx', sx); c.setAttribute('cy', sy); bulles.appendChild(c);
    gsap.timeline({ delay: 0.1 + 0.08 * k })
      .fromTo(c, { attr: { cx: sx, cy: sy }, opacity: 0, scale: 0.3, transformOrigin: 'center' },
        { attr: { cx: sx + rand(-80, 80), cy: sy - rand(90, 280) }, opacity: 1, scale: 1, duration: rand(1.1, 2), ease: 'power2.out' })
      .to(c, { opacity: 0, duration: 0.35 });
  }
}

// ---------- Scroll scenes (built once the hero has landed) ----------
let scrollReady = false;
function setupScroll() {
  if (scrollReady) return;
  scrollReady = true;
  const section = $('.sectionCercle');

  gsap.to('.arc', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: section, start: `top bottom-=${0.06 * W}`, end: 'top top', scrub: true } });

  if (MOBILE) {
    ScrollTrigger.create({ trigger: '.part1', start: 'top top', end: 'bottom top',
      onUpdate: (self) => gsap.to(open, { p: self.progress > 0.08 ? 0.7 : 0, duration: 0.6, ease: 'power3.out', overwrite: true }) });
    $$('.etapeBenefice .data').forEach((card) => {
      gsap.fromTo(card, { yPercent: 40, x: rand(-20, 20), rotation: rand(-5, 5) },
        { yPercent: 0, x: rand(-20, 20), rotation: rand(-5, 5), ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom 30%', scrub: true } });
    });
    ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', toggleClass: { targets: section, className: 'live' } });
    ScrollTrigger.refresh();
    return;
  }

  gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: '.part1', start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(group.rotation, { x: 1.12 * PI, y: -PI, z: -PI }, 0)
    .to(holder, { y: 0.03 * H + 12.9 * size / 55.3 }, 0)
    .to(group.position, { z: 8 }, 0)
    .to(camera.position, { y: 4 }, 0)
    .to(shadowMat, { opacity: 0, duration: 0.3 }, 0);
  buildFly();

  ScrollTrigger.create({
    start: H, end: 'max',
    onEnter: () => gsap.to('.pillWrap', { yPercent: 260, duration: 0.4, ease: 'power4.in', overwrite: true }) && gsap.to('.arrows', { xPercent: 140, duration: 0.4, ease: 'power4.in', overwrite: true }),
    onLeaveBack: () => gsap.to('.pillWrap', { yPercent: 0, duration: 0.6, ease: 'elastic.out(1.1, 0.75)', overwrite: true }) && gsap.to('.arrows', { xPercent: 0, duration: 0.6, ease: 'elastic.out(1.1, 0.75)', overwrite: true }),
  });

  const dist = 1.8 * W;
  gsap.to('#ring', { rotation: -130, ease: 'power1.inOut', scrollTrigger: {
    trigger: section, start: 'top top', end: '+=' + dist, scrub: true, pin: true, anticipatePin: 1,
    onToggle: (self) => section.classList.toggle('live', self.isActive),
    onEnter: () => { sway(false); bubbles(); gsap.to(open, { p: 1, duration: 0.7, delay: 0.1, ease: 'elastic.out(1, 0.75)', overwrite: true }); },
    onLeaveBack: () => { sway(true); gsap.to(open, { p: 0, duration: 0.5, delay: 0.1, ease: 'power4.in', overwrite: true }); },
  } });
  gsap.to(spinner.rotation, { y: 2 * PI, ease: 'power1.inOut', scrollTrigger: { trigger: section, start: 'top top', end: '+=' + dist, scrub: true } });
  gsap.to('.allBulles', { xPercent: 0, ease: 'power1.out', scrollTrigger: { trigger: section, start: 'top -=' + dist / 2, end: '+=' + dist / 2, scrub: true } });
  ScrollTrigger.refresh();
}

// ---------- Hero entrance ----------
function unlock() {
  document.body.classList.remove('locked');
  if (lenis) lenis.start();
  setupScroll();
  armAuto(2);
}
function heroIn() {
  if (REDUCE) { unlock(); return; }
  const tl = gsap.timeline();
  tl.from(group.rotation, { x: 0.3 * PI, y: 2 * PI, z: 0.2 * PI, duration: 1.1, ease: 'power2.out' }, 0.3);
  tl.to(holder, { y: 0, duration: 1.1, ease: 'elastic.out(1, 0.75)', onComplete: unlock }, 0.3);
  tl.from('.introG', { xPercent: -100, rotation: -40, duration: 1.2, ease: 'elastic.out(0.8, 0.75)', onStart: () => sway(true) }, 0.8);
  tl.from('.introD', { xPercent: 100, rotation: 40, duration: 1.2, ease: 'elastic.out(0.8, 0.75)' }, 0.9);
  tl.to('.header', { y: 0, duration: 0.6, ease: 'elastic.out(1.1, 0.75)' }, 1.1);
  tl.to('.arrows', { xPercent: 0, duration: 0.6, ease: 'elastic.out(1.1, 0.75)' }, 1.1);
  tl.to('.pillWrap', { yPercent: 0, duration: 0.6, ease: 'elastic.out(1.1, 0.75)' }, 1.1);
}

// ---------- Load intro ----------
function splitLetters(el) {
  const out = [];
  $$('.ln', el).forEach((ln) => {
    const t = ln.textContent; ln.textContent = '';
    [...t].forEach((ch) => { const s = document.createElement('span'); s.className = 'lettre'; s.textContent = ch === ' ' ? ' ' : ch; ln.appendChild(s); out.push(s); });
  });
  return out;
}
function finalWord() {
  $$('#finalWord .ln').forEach((ln) => {
    const t = ln.textContent; ln.textContent = '';
    [...t].forEach((ch) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; ln.appendChild(s); });
  });
}
function intro() {
  const introEl = $('#intro'), wipe = $('#wipe');
  if (REDUCE || location.hash) { root.classList.add('no-intro'); introEl.remove(); wipe.remove(); heroIn(); return; }
  const letters = splitLetters($('#rainbow'));
  const tl = gsap.timeline();
  tl.to(letters, { scale: 1, duration: 0.6, ease: 'elastic.out(2, 0.5)', stagger: 0.07 }, 0.8);
  letters.forEach((l, i) => { for (let k = 1; k <= 7; k++) tl.call(() => { l.className = 'lettre k' + k; }, null, 0.8 + 0.07 * i + (k - 1) * 0.07); });
  tl.to('.sideTags span', { autoAlpha: 1, y: 0, duration: 1, ease: 'elastic.out(0.8, 0.35)', stagger: 0.1 }, 1.7);

  const sp = $('#sparkles'), iw = introEl.clientWidth, ih = introEl.clientHeight;
  for (let k = 0; k < 12; k++) {
    const star = k % 3 === 0;
    sp.insertAdjacentHTML('beforeend', star
      ? '<svg viewBox="0 0 40 40"><path d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0Z" fill="#1F2620"/></svg>'
      : '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="#1F2620" stroke-width="2.4"/></svg>');
    const el = sp.lastElementChild, x = rand(0.1, 0.9) * iw, y = rand(0.1, 0.9) * ih;
    tl.fromTo(el, { x, y: y + 200, rotation: rand(-360, 360), scale: 0.5, opacity: 0 },
      { y, rotation: 0, scale: 1 - Math.random() * 0.4, opacity: 1, duration: 1.5, ease: 'elastic.out(0.8, 0.35)' }, 2 + 0.1 * k);
  }

  const diag = Math.hypot(W, H);
  const pts = [[.5, 1.05, 1.1], [.15, 1, .55], [.85, 1.02, .6], [.32, .78, .45], [.7, .8, .5], [.05, .6, .4], [.95, .55, .42], [.5, .5, .9], [.25, .3, .5], [.78, .25, .55], [.5, .05, .7]];
  const blobs = pts.map(([x, y, s]) => {
    const i = document.createElement('i'), d = diag * s;
    Object.assign(i.style, { width: d + 'px', height: d + 'px', left: x * W - d / 2 + 'px', top: y * H - d / 2 + 'px' });
    wipe.appendChild(i); return i;
  });
  tl.to(blobs, { scale: 1, duration: 0.55, ease: 'power3.out', stagger: 0.035 }, 3.4);
  tl.call(() => {
    introEl.remove(); heroIn();
    gsap.to(wipe, { opacity: 0, duration: 0.25, onComplete: () => wipe.remove() });
  }, null, 4.3);
  const skip = () => { if (tl.progress() < 0.75) tl.timeScale(4); };
  introEl.addEventListener('pointerdown', skip, { once: true });
  addEventListener('keydown', skip, { once: true });
}

// ---------- Start ----------
(async () => {
  finalWord();
  try {
    await Promise.race([
      Promise.all(['700 100px Fredoka', '700 46px Kalam', '400 34px Kalam', '800 100px Archivo'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* fonts are optional */ }
  SHELVES.forEach((s, i) => { doorTex[i] = drawDoor(s); });
  freezerTex = drawFreezer(); freezerMat.map = freezerTex; freezerMat.needsUpdate = true;
  setShelfTex(0);
  if (renderer) { render(); root.classList.add('is-3d'); }
  intro();
})();
