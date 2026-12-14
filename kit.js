/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared 3D toolkit: stage, lights, materials, little low-poly models, effects and sound.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export { THREE };

export const COLORS = [
  { name: 'Coral', hex: '#ff5a5f', c: 0xff5a5f },
  { name: 'Sky', hex: '#3b9dff', c: 0x3b9dff },
  { name: 'Sun', hex: '#ffc22e', c: 0xffc22e },
  { name: 'Mint', hex: '#22c993', c: 0x22c993 },
];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const easeOutBack = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
export function angLerp(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

// ---------------- stage ----------------
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 1, 900);
  const S = { renderer, camera, scene: null, sun: null, hemi: null, onResize: null };

  // soft bloom so bright colours, lights and confetti glow — one place, lifts every game
  let composer = null, renderPass = null;
  try {
    composer = new EffectComposer(renderer);
    renderPass = new RenderPass(new THREE.Scene(), camera);
    composer.addPass(renderPass);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.4, 0.95));
    composer.addPass(new OutputPass());
  } catch (e) { composer = null; }

  S.newScene = function (opts = {}) {
    const scene = new THREE.Scene();
    const top = opts.skyTop || '#7cc8ff', bottom = opts.skyBottom || '#fff2d9';
    scene.background = gradientTexture(top, bottom);
    if (opts.fog !== false) scene.fog = new THREE.Fog(opts.fogColor || bottom, opts.fogNear || 160, opts.fogFar || 420);
    const hemi = new THREE.HemisphereLight(opts.hemiSky || 0xdff1ff, opts.hemiGround || 0x6b8f4e, opts.hemiI ?? 1.25);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(opts.sunColor || 0xfff1d6, opts.sunI ?? 2.4);
    sun.position.set(-60, 110, 70);
    sun.castShadow = true;
    const r = opts.shadowSize || 90;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 400 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.4;
    scene.add(sun); scene.add(sun.target);
    S.scene = scene; S.sun = sun; S.hemi = hemi;
    return scene;
  };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer && composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    S.onResize && S.onResize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();
  S.resize = resize;
  S.render = () => { if (!S.scene) return; if (composer) { renderPass.scene = S.scene; renderPass.camera = camera; composer.render(); } else renderer.render(S.scene, camera); };
  // Put the camera so a box of size (w x d) around (cx, cz) fits the screen, looking down at an angle.
  S.frame = function (cx, cz, w, d, tilt = 0.95, extra = 1.08) {
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const hFit = (d * Math.sin(tilt) * 0.5 + 6) / Math.tan(fov / 2);
    const wFit = (w * 0.5) / (Math.tan(fov / 2) * camera.aspect);
    const dist = Math.max(hFit, wFit) * extra;
    camera.position.set(cx, Math.sin(tilt) * dist, cz + Math.cos(tilt) * dist);
    camera.lookAt(cx, 0, cz);
  };
  return S;
}

export function gradientTexture(top, bottom) {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------- materials & shapes ----------------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, flatShading: o.flat ?? false, transparent: !!o.opacity, opacity: o.opacity ?? 1, emissive: o.emissive || 0x000000, emissiveIntensity: o.ei ?? 1 });
  matCache.set(key, m);
  return m;
}
function shadowy(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }
export function rbox(w, h, d, color, r = 0.2, o) {
  return shadowy(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat(color, o)));
}
export function box(w, h, d, color, o) { return shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o))); }
export function cyl(rt, rb, h, color, seg = 16, o) { return shadowy(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o))); }
export function ball(r, color, o, seg = 16) { return shadowy(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.75)), mat(color, o))); }
export function blob(r, color, detail = 1) { return shadowy(new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(color, { flat: true, rough: 0.9 }))); }
export function cone(r, h, color, seg = 8, o) { return shadowy(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color, o))); }
export function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }
export function group(...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; }

// ---------------- nature ----------------
export function tree(scale = 1) {
  const g = group(at(cyl(0.35, 0.5, 2.4, 0x8a5a36, 7, { flat: true }), 0, 1.2, 0));
  const greens = [0x5dbb55, 0x4aa84a, 0x76c95c];
  const n = 3;
  for (let i = 0; i < n; i++) {
    const b = blob(rand(1.3, 1.8), pick(greens), 1);
    b.position.set(rand(-0.7, 0.7), 2.8 + i * 0.7, rand(-0.7, 0.7));
    b.rotation.set(rand(0, 3), rand(0, 3), 0);
    g.add(b);
  }
  g.scale.setScalar(scale);
  g.rotation.y = rand(0, 6.28);
  return g;
}
export function pine(scale = 1) {
  const g = group(at(cyl(0.25, 0.35, 1.4, 0x7a4b2a, 6, { flat: true }), 0, 0.7, 0));
  const c = pick([0x2f8f5b, 0x34a065, 0x2a7f50]);
  [[1.9, 2.2, 1.9], [1.5, 1.9, 3.1], [1.0, 1.6, 4.2]].forEach(([r, h, y]) => g.add(at(cone(r, h, c, 7, { flat: true }), 0, y, 0)));
  g.scale.setScalar(scale);
  g.rotation.y = rand(0, 6.28);
  return g;
}
export function bush(scale = 1, color) {
  const g = group();
  const c = color || pick([0x61b85a, 0x4fa651, 0x7acb62]);
  for (let i = 0; i < 3; i++) g.add(at(blob(rand(0.6, 0.9), c, 1), rand(-0.6, 0.6), 0.5, rand(-0.4, 0.4)));
  g.scale.setScalar(scale);
  return g;
}
export function rock(scale = 1) {
  const r = blob(1, pick([0xa7a9b4, 0x9497a3, 0xb9b6ad]), 0);
  r.scale.set(scale * rand(0.9, 1.4), scale * rand(0.5, 0.8), scale * rand(0.8, 1.2));
  r.position.y = scale * 0.3;
  r.rotation.y = rand(0, 6);
  return r;
}
export function flower(color) {
  const g = group(at(cyl(0.04, 0.04, 0.6, 0x3f9a45, 4), 0, 0.3, 0));
  const c = color || pick([0xff7aa8, 0xffd23f, 0xffffff, 0xb48cff, 0xff8a3d]);
  for (let i = 0; i < 5; i++) {
    const p = ball(0.14, c, {}, 8);
    p.position.set(Math.cos(i * 1.256) * 0.16, 0.62, Math.sin(i * 1.256) * 0.16);
    p.scale.y = 0.5;
    g.add(p);
  }
  g.add(at(ball(0.1, 0xffb020, {}, 8), 0, 0.66, 0));
  return g;
}
export function cloud() {
  const g = group();
  const m = mat(0xffffff, { rough: 1 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(2.2, 3.6), 1), m);
    s.position.set(i * 2.6 - 5, rand(-0.6, 0.8), rand(-1, 1));
    g.add(s);
  }
  g.scale.y = 0.6;
  return g;
}
// Grass ground with gentle colour variation.
export function ground(w, d, color = 0x7cc35f) {
  const geo = new THREE.PlaneGeometry(w, d, 40, 40);
  geo.rotateX(-Math.PI / 2);
  const base = new THREE.Color(color), col = [];
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const n = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.5 + Math.sin(x * 0.031 + z * 0.047) * 0.5;
    const c = base.clone().offsetHSL(n * 0.02, n * 0.04, n * 0.045);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  m.receiveShadow = true;
  return m;
}
// Scatter grass tufts with one instanced mesh.
export function tufts(count, area, avoid) {
  const geo = new THREE.ConeGeometry(0.12, 0.7, 4);
  geo.translate(0, 0.35, 0);
  const im = new THREE.InstancedMesh(geo, mat(0x5aa846, { flat: true }), count);
  const d = new THREE.Object3D();
  let n = 0;
  for (let i = 0; i < count * 4 && n < count; i++) {
    const x = rand(area[0], area[1]), z = rand(area[2], area[3]);
    if (avoid && avoid(x, z)) continue;
    d.position.set(x, 0, z);
    d.rotation.set(rand(-0.3, 0.3), rand(0, 6), rand(-0.3, 0.3));
    d.scale.setScalar(rand(0.6, 1.3));
    d.updateMatrix();
    im.setMatrixAt(n++, d.matrix);
  }
  im.count = n;
  im.receiveShadow = true;
  return im;
}

// ---------------- characters ----------------
// A round toy person. kind: 'chef' or 'farmer'. Returns {root, body, hand}
export function person(color, kind = 'chef') {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const torso = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.55, 6, 16), mat(color, { rough: 0.6 })));
  torso.position.y = 1.15;
  body.add(torso);
  if (kind === 'chef') {
    const apron = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.66, 0.8, 16, 1, true, -0.9, 1.8), mat(0xffffff, { rough: 0.9 })));
    apron.position.set(0, 0.95, 0.02);
    apron.material.side = THREE.DoubleSide;
    body.add(apron);
  } else {
    body.add(at(box(0.18, 0.7, 0.05, 0x3d63a8), -0.32, 1.35, 0.58));
    body.add(at(box(0.18, 0.7, 0.05, 0x3d63a8), 0.32, 1.35, 0.58));
  }
  const head = ball(0.5, 0xffd2ad, { rough: 0.55 }, 20);
  head.position.y = 2.2;
  body.add(head);
  const eye = new THREE.SphereGeometry(0.07, 10, 8), em = mat(0x2b2233, { rough: 0.3 });
  [-0.17, 0.17].forEach(x => { const e = new THREE.Mesh(eye, em); e.position.set(x, 2.27, 0.45); e.scale.z = 0.6; body.add(e); });
  const cheekM = mat(0xff9e9e, { rough: 1 });
  [-0.3, 0.3].forEach(x => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), cheekM); c.position.set(x, 2.12, 0.4); c.scale.z = 0.4; body.add(c); });
  if (kind === 'chef') {
    body.add(at(cyl(0.42, 0.38, 0.35, 0xffffff, 16), 0, 2.66, 0));
    [[0, 2.98, 0], [-0.25, 2.92, 0.08], [0.25, 2.92, 0.08], [0, 2.92, -0.22]].forEach(p => body.add(at(ball(0.28, 0xffffff, { rough: 0.9 }, 12), ...p)));
  } else {
    body.add(at(cyl(0.95, 0.95, 0.08, 0xe9c46a, 20), 0, 2.52, 0));
    body.add(at(cyl(0.42, 0.5, 0.42, 0xe9c46a, 16), 0, 2.72, 0));
    body.add(at(cyl(0.505, 0.505, 0.12, color, 16), 0, 2.6, 0));
  }
  const hm = mat(0xffd2ad, { rough: 0.6 });
  const hands = [-0.72, 0.72].map(x => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), hm); h.castShadow = true; h.position.set(x, 1.15, 0.2); body.add(h); return h; });
  const hand = new THREE.Group();
  hand.position.set(0, 1.35, 0.95);
  body.add(hand);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  root.add(ring);
  return { root, body, hand, hands, ring };
}

// ---------------- animals ----------------
export function chicken() {
  const g = group();
  const b = ball(0.55, 0xfffaf0, {}, 14); b.position.y = 0.7; b.scale.set(1, 0.9, 1.2); g.add(b);
  g.add(at(ball(0.34, 0xfffaf0, {}, 12), 0, 1.25, 0.35));
  g.add(at(cone(0.1, 0.25, 0xffa41b, 6), 0, 1.22, 0.7)).children.at(-1).rotation.x = Math.PI / 2;
  g.add(at(ball(0.12, 0xe63946, {}, 8), 0, 1.6, 0.35));
  [-0.13, 0.13].forEach(x => g.add(at(ball(0.05, 0x222222, {}, 6), x, 1.32, 0.63)));
  [-0.2, 0.2].forEach(x => g.add(at(cyl(0.04, 0.04, 0.35, 0xffa41b, 5), x, 0.18, 0)));
  return g;
}
export function cow() {
  const g = group();
  const b = rbox(1.6, 1.1, 2.4, 0xffffff, 0.4); b.position.y = 1.35; g.add(b);
  [[0.81, 1.5, 0.3, 0.7], [-0.81, 1.3, -0.5, 0.6], [0.3, 1.91, -0.6, 0.5]].forEach(([x, y, z, s]) => { const p = ball(s * 0.6, 0x2b2b2b, {}, 10); p.position.set(x, y, z); p.scale.set(x ? 0.15 : 1, x ? 1 : 0.15, 1); g.add(p); });
  const h = rbox(1.0, 0.9, 0.9, 0xffffff, 0.3); h.position.set(0, 1.85, 1.45); g.add(h);
  const nose = rbox(1.02, 0.45, 0.4, 0xffb4b4, 0.15); nose.position.set(0, 1.6, 1.85); g.add(nose);
  [-0.25, 0.25].forEach(x => g.add(at(ball(0.07, 0x222222, {}, 6), x, 2.0, 1.9)));
  [-0.4, 0.4].forEach(x => { const c = cone(0.1, 0.35, 0xf3e5c0, 6); c.position.set(x, 2.4, 1.35); g.add(c); });
  [[-0.5, -0.8], [0.5, -0.8], [-0.5, 0.8], [0.5, 0.8]].forEach(([x, z]) => g.add(at(cyl(0.2, 0.2, 0.85, 0xffffff, 8), x, 0.42, z)));
  return g;
}
export function pig() {
  const g = group();
  const b = ball(0.9, 0xffa9c2, { rough: 0.6 }, 16); b.position.y = 0.95; b.scale.set(1, 0.85, 1.25); g.add(b);
  const sn = cyl(0.3, 0.3, 0.2, 0xff8fb0, 14); sn.rotation.x = Math.PI / 2; sn.position.set(0, 1.0, 1.15); g.add(sn);
  [-0.1, 0.1].forEach(x => g.add(at(ball(0.05, 0xc2557a, {}, 6), x, 1.0, 1.26)));
  [-0.3, 0.3].forEach(x => g.add(at(ball(0.07, 0x222222, {}, 6), x, 1.35, 0.98)));
  [-0.45, 0.45].forEach(x => { const e = cone(0.2, 0.35, 0xff8fb0, 6); e.position.set(x, 1.65, 0.5); e.rotation.z = x > 0 ? -0.4 : 0.4; g.add(e); });
  [[-0.4, -0.6], [0.4, -0.6], [-0.4, 0.6], [0.4, 0.6]].forEach(([x, z]) => g.add(at(cyl(0.16, 0.16, 0.4, 0xff9db8, 8), x, 0.2, z)));
  return g;
}
export function bunny() {
  const g = group();
  const b = ball(0.5, 0xf1e6da, {}, 14); b.position.y = 0.55; b.scale.set(1, 0.9, 1.2); g.add(b);
  g.add(at(ball(0.36, 0xf1e6da, {}, 12), 0, 1.0, 0.4));
  [-0.13, 0.13].forEach(x => { const e = ball(0.11, 0xf1e6da, {}, 8); e.position.set(x, 1.55, 0.3); e.scale.set(0.8, 3, 0.5); g.add(e); });
  [-0.13, 0.13].forEach(x => g.add(at(ball(0.05, 0x222222, {}, 6), x, 1.07, 0.72)));
  g.add(at(ball(0.05, 0xff8fa8, {}, 6), 0, 0.97, 0.76));
  g.add(at(ball(0.18, 0xffffff, {}, 8), 0, 0.6, -0.6));
  return g;
}
export function sheep() {
  const g = group();
  for (let i = 0; i < 7; i++) g.add(at(ball(0.45, 0xfbfbf6, { rough: 1 }, 10), Math.cos(i) * 0.45, 1.05 + (i % 2) * 0.2, Math.sin(i * 1.7) * 0.55));
  const h = ball(0.36, 0x3b3340, {}, 12); h.position.set(0, 1.1, 0.95); h.scale.z = 1.2; g.add(h);
  [-0.4, 0.4].forEach(x => g.add(at(cyl(0.1, 0.1, 0.7, 0x3b3340, 6), x, 0.35, x > 0 ? 0.4 : -0.4)));
  [-0.4, 0.4].forEach(x => g.add(at(cyl(0.1, 0.1, 0.7, 0x3b3340, 6), x, 0.35, x > 0 ? -0.4 : 0.4)));
  return g;
}

// ---------------- effects ----------------
// Small pooled puffs: dust, steam, sparkles, hearts.
export function makeFx(scene) {
  const list = [];
  const geoPuff = new THREE.IcosahedronGeometry(0.4, 0);
  const geoStar = new THREE.OctahedronGeometry(0.28, 0);
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.35); heartShape.bezierCurveTo(-0.6, 0.05, -0.35, 0.5, 0, 0.22); heartShape.bezierCurveTo(0.35, 0.5, 0.6, 0.05, 0, -0.35);
  const geoHeart = new THREE.ExtrudeGeometry(heartShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  function spawn(kind, x, y, z, color, n = 1) {
    for (let i = 0; i < n; i++) {
      const geo = kind === 'star' ? geoStar : kind === 'heart' ? geoHeart : geoPuff;
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, transparent: true, roughness: 0.6, emissive: kind === 'star' ? color : 0, emissiveIntensity: 0.4 }));
      m.position.set(x + rand(-0.3, 0.3), y, z + rand(-0.3, 0.3));
      const sp = kind === 'puff' ? 1.5 : 4;
      list.push({ m, kind, t: 0, life: kind === 'heart' ? 1.3 : kind === 'puff' ? rand(0.5, 0.9) : 0.8, vx: rand(-sp, sp), vy: kind === 'puff' ? rand(0.5, 1.5) : rand(3, 6), vz: rand(-sp, sp), s: kind === 'puff' ? rand(0.6, 1.1) : 1 });
      scene.add(m);
    }
  }
  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.t += dt;
      const k = p.t / p.life;
      if (k >= 1) { scene.remove(p.m); p.m.material.dispose(); list.splice(i, 1); continue; }
      if (p.kind === 'heart') { p.m.position.y += dt * 2.2; p.m.rotation.y += dt * 3; p.m.scale.setScalar(easeOutBack(Math.min(1, k * 3)) * 1.4); }
      else {
        p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
        if (p.kind === 'star') p.vy -= 12 * dt; else { p.vx *= 0.94; p.vz *= 0.94; }
        p.m.rotation.x += dt * 4; p.m.rotation.y += dt * 3;
        p.m.scale.setScalar(p.s * (p.kind === 'puff' ? 0.6 + k : 1 - k * 0.6));
      }
      p.m.material.opacity = 1 - k * k;
    }
  }
  function clear() { list.forEach(p => scene.remove(p.m)); list.length = 0; }
  return { spawn, update, clear };
}

// ---------------- sound ----------------
let AC = null;
export const SFX = {
  on: true,
  ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; },
  tone(f, d = 0.12, type = 'sine', v = 0.12, slide = 0) {
    if (!this.on) return;
    const a = this.ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  },
  pop() { this.tone(520, 0.09, 'triangle', 0.14, 300); },
  drop() { this.tone(330, 0.1, 'triangle', 0.12, -120); },
  chop() { this.tone(180, 0.05, 'square', 0.06, -60); },
  good() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 'triangle', 0.13), i * 70)); },
  bad() { this.tone(220, 0.3, 'sawtooth', 0.07, -90); },
  tick() { this.tone(660, 0.12, 'square', 0.08); },
  go() { this.tone(990, 0.4, 'square', 0.09); },
  join() { this.tone(440, 0.1, 'triangle', 0.12, 440); },
  bump() { this.tone(120, 0.12, 'square', 0.08, -40); },
  splash() { for (let i = 0; i < 4; i++) setTimeout(() => this.tone(rand(900, 1500), 0.06, 'sine', 0.05, -500), i * 35); },
  moo() { this.tone(160, 0.6, 'sawtooth', 0.05, -40); },
  win() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.14), i * 120)); },
};

// ---------------- labels that follow 3D objects ----------------
export function makeTags(layer, camera) {
  const tags = [];
  const v = new THREE.Vector3();
  function add(obj, html, cls = '', y = 3.6) {
    const el = document.createElement('div');
    el.className = 'tag ' + cls;
    el.innerHTML = html;
    layer.appendChild(el);
    const t = { obj, el, y, hide: false };
    tags.push(t);
    return t;
  }
  function update() {
    const w = layer.clientWidth, h = layer.clientHeight;
    for (const t of tags) {
      if (t.hide) { t.el.style.display = 'none'; continue; }
      t.obj.getWorldPosition(v); v.y += t.y; v.project(camera);
      t.el.style.display = v.z < 1 ? '' : 'none';
      t.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
    }
  }
  function clear() { tags.forEach(t => t.el.remove()); tags.length = 0; }
  return { add, update, clear };
}
