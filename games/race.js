/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Turbo Track: up to 4 phones race toy cars round a sunny track. Tilt to steer.
import { THREE, COLORS, rbox, box, cyl, ball, at, group, mat, ground, tufts, tree, pine, bush, rock, flower, cloud, makeFx, clamp, lerp, rand, pick, angLerp } from '../kit.js';
import { ICON } from '../icons.js';

const LAPS = 3;
const W = 13;            // road width
const N = 720;           // samples round the track
const MAXV = 31, BOOSTV = 44, OFFV = 13;
const BOT_NAMES = ['Zippy', 'Nugget', 'Rocket'];

export function carModel(color) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  body.add(at(rbox(2.3, 0.8, 4.2, color, 0.35, { rough: 0.35, metal: 0.1 }), 0, 0.85, 0));
  body.add(at(rbox(1.9, 0.75, 1.9, 0xd9f0ff, 0.3, { rough: 0.1, metal: 0.2 }), 0, 1.55, -0.3));
  body.add(at(rbox(1.96, 0.18, 1.6, color, 0.08, { rough: 0.35 }), 0, 1.98, -0.35));
  body.add(at(box(0.5, 0.06, 4.24, 0xffffff), 0, 1.26, 0));
  body.add(at(box(2.2, 0.12, 0.5, 0x1f2a44), 0, 1.6, -2.0));
  [-0.85, 0.85].forEach(x => body.add(at(box(0.12, 0.5, 0.2, 0x1f2a44), x, 1.35, -2.0)));
  [-0.7, 0.7].forEach(x => body.add(at(ball(0.2, 0xfff3b0, { emissive: 0xfff0a0, ei: 0.6 }, 10), x, 0.95, 2.08)));
  [-0.7, 0.7].forEach(x => body.add(at(box(0.4, 0.18, 0.06, 0xff3344, { emissive: 0xff2030, ei: 0.4 }), x, 1.0, -2.11)));
  const wheels = [];
  [[-1.15, 1.35], [1.15, 1.35], [-1.15, -1.35], [1.15, -1.35]].forEach(([x, z]) => {
    const w = new THREE.Group();
    const tyre = cyl(0.55, 0.55, 0.5, 0x262a33, 14, { rough: 0.9 });
    tyre.rotation.z = Math.PI / 2;
    const hub = cyl(0.26, 0.26, 0.52, 0xe8ecf3, 8, { metal: 0.4, rough: 0.3 });
    hub.rotation.z = Math.PI / 2;
    w.add(tyre, hub);
    w.position.set(x, 0.55, z);
    g.add(w);
    wheels.push(w);
  });
  g.userData = { body, wheels };
  return g;
}

function buildTrack() {
  const P = [[-8, -37], [34, -40], [60, -32], [72, -8], [66, 16], [44, 22], [24, 26], [12, 40], [-10, 50], [-40, 46], [-60, 28], [-64, 0], [-54, -28], [-30, -38]];
  const curve = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const pts = curve.getSpacedPoints(N).slice(0, N);
  const S = pts.map((p, i) => {
    const q = pts[(i + 1) % N], o = pts[(i - 1 + N) % N];
    const tx = q.x - o.x, tz = q.z - o.z, l = Math.hypot(tx, tz) || 1;
    return { x: p.x, z: p.z, tx: tx / l, tz: tz / l, nx: -tz / l, nz: tx / l };
  });
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  S.forEach(s => { minX = Math.min(minX, s.x); maxX = Math.max(maxX, s.x); minZ = Math.min(minZ, s.z); maxZ = Math.max(maxZ, s.z); });
  return { S, box: { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, w: maxX - minX, d: maxZ - minZ } };
}

function ribbon(S, off0, off1, y, colorFn) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const s = S[i % N];
    pos.push(s.x + s.nx * off0, y, s.z + s.nz * off0, s.x + s.nx * off1, y, s.z + s.nz * off1);
    const c = colorFn(i);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}

function nearest(S, x, z, from, span) {
  let best = from, bd = 1e18;
  for (let k = -span; k <= span; k++) {
    const i = (from + k + N * 4) % N, s = S[i];
    const d = (s.x - x) ** 2 + (s.z - z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return { i: best, d: Math.sqrt(bd) };
}

export default {
  id: 'race',
  title: 'Turbo Track',
  blurb: 'Three laps. Tilt to steer, shake for turbo.',
  layout: 'race',
  hint: 'Tilt to steer. Hold GO. Shake for turbo.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, status, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#5fb8ff', skyBottom: '#fff0d6', fogNear: 200, fogFar: 460, shadowSize: 85 });
    const fx = makeFx(scene);
    const T = buildTrack();
    const { S } = T;
    const B = T.box;
    stage.sun.position.set(B.cx - 70, 130, B.cz + 60);
    stage.sun.target.position.set(B.cx, 0, B.cz);

    // ---- world ----
    const far = (x, z, m) => { const r = nearest(S, x, z, 0, N / 2); return r.d > W / 2 + m; };
    const grass = ground(420, 320, 0x79c25a);
    grass.position.set(B.cx, 0, B.cz);
    scene.add(grass);
    const asphalt = new THREE.Color(0x596480), asphalt2 = new THREE.Color(0x5f6a86);
    scene.add(ribbon(S, -W / 2, W / 2, 0.06, i => (Math.floor(i / 6) % 2 ? asphalt : asphalt2)));
    const red = new THREE.Color(0xff4d5a), white = new THREE.Color(0xffffff);
    scene.add(ribbon(S, -W / 2 - 1.3, -W / 2, 0.1, i => (Math.floor(i / 5) % 2 ? red : white)));
    scene.add(ribbon(S, W / 2, W / 2 + 1.3, 0.1, i => (Math.floor(i / 5) % 2 ? red : white)));
    // centre dashes
    const dashGeo = new THREE.BoxGeometry(0.35, 0.02, 2.2);
    const dashes = new THREE.InstancedMesh(dashGeo, mat(0xffffff), Math.ceil(N / 12));
    const dm = new THREE.Object3D();
    let dn = 0;
    for (let i = 0; i < N; i += 12) { const s = S[i]; dm.position.set(s.x, 0.08, s.z); dm.rotation.y = Math.atan2(s.tx, s.tz); dm.updateMatrix(); dashes.setMatrixAt(dn++, dm.matrix); }
    dashes.count = dn;
    scene.add(dashes);
    // start line: checkers + gantry
    const s0 = S[0];
    const ang0 = Math.atan2(s0.tx, s0.tz);
    const checker = new THREE.Group();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) {
      const t = box(W / 10, 0.04, 0.9, (r + c) % 2 ? 0x1f2a44 : 0xffffff);
      t.receiveShadow = true; t.castShadow = false;
      t.position.set(-W / 2 + W / 20 + c * W / 10, 0.1, r * 0.9 - 0.45);
      checker.add(t);
    }
    const gantry = group(
      at(rbox(0.8, 7, 0.8, 0xffffff, 0.2), -W / 2 - 2, 3.5, 0), at(rbox(0.8, 7, 0.8, 0xffffff, 0.2), W / 2 + 2, 3.5, 0),
      at(rbox(W + 5.5, 1.6, 0.9, 0xff5a5f, 0.3), 0, 7.2, 0));
    for (let c = 0; c < 12; c++) gantry.add(at(box(0.9, 0.5, 0.1, c % 2 ? 0x1f2a44 : 0xffffff), -5 + c * 0.9, 7.2, 0.5));
    checker.add(gantry);
    checker.position.set(s0.x, 0, s0.z);
    checker.rotation.y = ang0;
    scene.add(checker);
    // lake in the infield
    const lakeAt = [[-24, -6], [-30, 10], [-14, 4]].find(([x, z]) => far(x, z, 12)) || [-24, -6];
    const lake = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0x47b4ff, roughness: 0.15, metalness: 0.1 }));
    lake.rotation.x = -Math.PI / 2; lake.scale.set(1.3, 0.9, 1); lake.position.set(lakeAt[0], 0.04, lakeAt[1]); lake.receiveShadow = true;
    const shore = new THREE.Mesh(new THREE.CircleGeometry(10.2, 40), mat(0xf2d79b, { rough: 1 }));
    shore.rotation.x = -Math.PI / 2; shore.scale.set(1.3, 0.9, 1); shore.position.set(lakeAt[0], 0.03, lakeAt[1]); shore.receiveShadow = true;
    scene.add(shore, lake);
    // grandstand by the start
    const stand = new THREE.Group();
    for (let r = 0; r < 3; r++) {
      stand.add(at(box(16, 0.8, 2, 0xe7ecf5), 0, 0.4 + r * 0.8, -r * 2));
      for (let c = 0; c < 9; c++) {
        const fan = ball(0.42, pick([0xff5a5f, 0x3b9dff, 0xffc22e, 0x22c993, 0xb48cff, 0xff8a2b]), {}, 10);
        fan.position.set(-7 + c * 1.75 + rand(-0.2, 0.2), 1.3 + r * 0.8, -r * 2);
        fan.userData.base = fan.position.y; fan.userData.ph = rand(0, 6);
        stand.add(fan);
      }
    }
    stand.add(at(rbox(17, 0.4, 7.5, 0xff5a5f, 0.15), 0, 4.6, -2.4));
    const standOff = W / 2 + 9;
    stand.position.set(s0.x - s0.nx * standOff, 0, s0.z - s0.nz * standOff);
    stand.rotation.y = Math.atan2(s0.nx, s0.nz) + Math.PI;
    scene.add(stand);
    const fans = stand.children.filter(c => c.userData.base);
    // tyre stacks on corners and props
    for (let i = 0; i < N; i += 60) {
      const s = S[i], side = (i / 60) % 2 ? 1 : -1, off = W / 2 + 3.2;
      const x = s.x + s.nx * off * side, z = s.z + s.nz * off * side;
      if (!far(x, z, 2.2)) continue;
      const stack = group();
      for (let k = 0; k < 3; k++) {
        const t = cyl(0.8, 0.8, 0.5, 0x2a2f3a, 12);
        t.position.y = 0.25 + k * 0.5;
        stack.add(t);
        const band = cyl(0.81, 0.81, 0.12, k % 2 ? 0xff5a5f : 0xffffff, 12);
        band.position.y = 0.25 + k * 0.5;
        stack.add(band);
      }
      scene.add(at(stack, x, 0, z));
    }
    // trees, bushes, rocks, flowers
    let placed = 0;
    for (let k = 0; k < 900 && placed < 150; k++) {
      const x = B.cx + rand(-150, 150), z = B.cz + rand(-110, 95);
      if (!far(x, z, 5)) continue;
      if (Math.hypot((x - lakeAt[0]) / 1.3, (z - lakeAt[1]) / 0.9) < 11) continue;
      if (Math.hypot(x - stand.position.x, z - stand.position.z) < 12) continue;
      const r = Math.random();
      scene.add(at(r < 0.4 ? pine(rand(0.9, 1.5)) : r < 0.75 ? tree(rand(0.8, 1.3)) : r < 0.92 ? bush(rand(0.9, 1.5)) : rock(rand(0.7, 1.6)), x, 0, z));
      placed++;
    }
    for (let k = 0; k < 120; k++) { const x = B.cx + rand(-90, 90), z = B.cz + rand(-60, 60); if (far(x, z, 2)) scene.add(at(flower(), x, 0, z)); }
    scene.add(tufts(1400, [B.cx - 130, B.cx + 130, B.cz - 90, B.cz + 90], (x, z) => !far(x, z, 1.5)));
    const clouds = [];
    for (let i = 0; i < 7; i++) { const c = cloud(); c.position.set(B.cx + rand(-160, 160), rand(40, 60), B.cz + rand(-140, -40)); c.userData.v = rand(1, 2.4); scene.add(c); clouds.push(c); }

    // ---- cars ----
    const cars = [];
    const humans = ctx.players;
    const total = 4; // empty seats are filled by CPU cars
    const used = new Set(humans.map(p => p.slot));
    let botN = 0;
    for (let k = 0; k < total; k++) {
      let p = humans[k];
      let bot = false;
      if (!p) {
        const slot = [0, 1, 2, 3].find(s => !used.has(s));
        used.add(slot);
        p = { slot, name: BOT_NAMES[botN++], color: COLORS[slot], input: { x: 0, y: 0, a: false, b: false, tilt: 0 }, bot: true };
        bot = true;
      }
      const m = carModel(p.color.c);
      scene.add(m);
      const row = Math.floor(k / 2), lane = k % 2 ? 1 : -1;
      const si = (N - 10 - row * 14) % N, s = S[si];
      const x = s.x + s.nx * lane * 3.1, z = s.z + s.nz * lane * 3.1;
      const car = { p, m, bot, x, z, vx: 0, vz: 0, h: Math.atan2(s.tx, s.tz), steer: 0, idx: si, prog: si - N, lap: 0, done: false, time: 0, turbo: 0, boost: 0, run: 0, skill: rand(0.86, 0.93), offroad: false, place: k + 1, lastLap: 0 };
      m.position.set(x, 0, z);
      m.rotation.y = car.h;
      car.tag = tags.add(m, p.name + (bot ? ' <small>(CPU)</small>' : ''), '', 3.2);
      car.tag.el.style.setProperty('--pc', p.color.hex);
      cars.push(car);
    }

    // ---- HUD ----
    hud.innerHTML = `<div class="race-board"></div><div class="pill timer">0:00.0</div>`;
    const board = hud.querySelector('.race-board');
    const timerEl = hud.querySelector('.timer');
    const rows = new Map();
    cars.forEach(c => {
      const r = document.createElement('div');
      r.className = 'race-row';
      r.style.setProperty('--pc', c.p.color.hex);
      r.innerHTML = `<span class="pos">1</span><span class="nm">${c.p.name}</span><span class="turbo"><i style="width:0%"></i></span><span class="lap">Lap 1/${LAPS}</span>`;
      board.appendChild(r);
      rows.set(c, r);
    });

    // ---- camera ----
    let camT = 0;
    stage.onResize = () => stage.frame(B.cx, B.cz + 2, B.w + 24, B.d + 22, 0.98, 1.0);
    stage.onResize();
    const camBase = stage.camera.position.clone();

    const G = { phase: 'count', t: 0, raceT: 0, firstDone: 0, ended: false };
    const counts = ['3', '2', '1'];
    let shown = -1;

    function finishRace() {
      if (G.ended) return;
      G.ended = true;
      const order = [...cars].sort((a, b) => (a.done && b.done) ? a.time - b.time : a.done ? -1 : b.done ? 1 : b.prog - a.prog);
      const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
      const human = order.filter(c => !c.bot);
      finish({
        title: `${order[0].p.name} wins!`,
        rows: order.map((c, i) => ({ p: c.p, n: i + 1, v: c.done ? fmt(c.time) : `Lap ${Math.min(LAPS, c.lap + 1)}` })),
        big: human.length && order[0].bot ? 'The CPU took this one. Rematch?' : '',
      });
      order.forEach((c, i) => !c.bot && status(c.p, i === 0 ? 'You won!' : `You came ${ordinal(i + 1)}`));
    }
    const ordinal = n => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n / 10) === 1 ? 0 : n % 10] || 'th');

    function drive(c, dt) {
      const i = c.p.input;
      let steer, gas, brake;
      if (c.bot) {
        const ahead = S[(c.idx + 22) % N];
        const want = Math.atan2(ahead.x - c.x, ahead.z - c.z);
        const d = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h));
        steer = clamp(d * 2.2, -1, 1);
        const leaderHuman = Math.max(...cars.filter(q => !q.bot).map(q => q.prog), -1e9);
        const band = c.prog - leaderHuman > 120 ? 0.82 : c.prog - leaderHuman < -200 ? 1.05 : 1;
        gas = c.skill * band; brake = 0;
        if (Math.random() < dt * 0.3) c.turbo = Math.min(1, c.turbo + 0.25);
      } else {
        const useTilt = i.useTilt && Math.abs(i.tilt) > 0.02;
        steer = useTilt ? i.tilt : i.x;
        steer = Math.sign(steer) * Math.pow(Math.abs(steer), 1.3);
        steer = -steer;
        if (ctx.workout) { gas = clamp(c.run, 0, 1); c.run = Math.max(0, c.run - dt * 0.9); }
        else gas = i.a ? 1 : 0;
        brake = i.b ? 1 : 0;
        if (c.p.gone) { gas = 0; brake = 0.5; steer = 0; }
      }
      if (c.done) { gas = 0.25; brake = 0; }
      // turbo
      if (c.turbo >= 1 && c.boost <= 0) { c.turbo = 0; c.boost = 2.4; if (!c.bot) { buzz(c.p, 120); SFX.go(); } }
      if (c.boost > 0) c.boost -= dt;
      // physics
      const fx_ = Math.sin(c.h), fz = Math.cos(c.h);
      let fwd = c.vx * fx_ + c.vz * fz;
      let side = c.vx * fz - c.vz * fx_;
      const near = nearest(S, c.x, c.z, c.idx, 40);
      c.offroad = near.d > W / 2 + 0.6;
      const top = c.boost > 0 ? BOOSTV : c.offroad ? OFFV : MAXV;
      if (gas > 0) fwd += 30 * gas * dt * (c.boost > 0 ? 1.6 : 1);
      if (brake > 0) fwd -= (fwd > 0 ? 45 : 16) * brake * dt;
      fwd -= fwd * (c.offroad ? 1.6 : 0.45) * dt;
      if (fwd > top) fwd = lerp(fwd, top, Math.min(1, dt * 4));
      if (fwd < -10) fwd = -10;
      side *= Math.exp(-dt * (c.offroad ? 9 : 6));
      const turn = steer * 2.3 * clamp(Math.abs(fwd) / 12, 0, 1) * Math.sign(fwd || 1);
      c.steer = lerp(c.steer, steer, Math.min(1, dt * 10));
      c.h += turn * dt;
      const nfx = Math.sin(c.h), nfz = Math.cos(c.h);
      c.vx = nfx * fwd + nfz * side;
      c.vz = nfz * fwd - nfx * side;
      c.x += c.vx * dt; c.z += c.vz * dt;
      // stay in the world
      const lim = 30;
      c.x = clamp(c.x, B.minX - lim, B.maxX + lim); c.z = clamp(c.z, B.minZ - lim, B.maxZ + lim);
      // progress
      const n2 = nearest(S, c.x, c.z, c.idx, 40);
      let d = n2.i - c.idx;
      if (d > N / 2) d -= N; else if (d < -N / 2) d += N;
      c.prog += d; c.idx = n2.i;
      const lap = Math.floor(c.prog / N);
      if (lap > c.lap && !c.done) {
        c.lap = lap;
        if (c.lap >= LAPS) {
          c.done = true; c.time = G.raceT;
          if (!G.firstDone) { G.firstDone = G.raceT; banner(`${c.p.name} wins!`, true); SFX.win(); }
          fx.spawn('star', c.x, 2, c.z, c.p.color.c, 24);
          if (!c.bot) { buzz(c.p, 300); status(c.p, 'Finished!'); }
        } else if (!c.bot) {
          banner(c.lap === LAPS - 1 ? 'Final lap!' : `Lap ${c.lap + 1}`, true);
          SFX.good(); buzz(c.p, 80);
        }
      }
      c.speed = fwd;
      return fwd;
    }

    function collide() {
      for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
        const A = cars[a], C = cars[b];
        const dx = C.x - A.x, dz = C.z - A.z, d = Math.hypot(dx, dz), R = 3.3;
        if (d > 0 && d < R) {
          const nx = dx / d, nz = dz / d, push = (R - d) / 2;
          A.x -= nx * push; A.z -= nz * push; C.x += nx * push; C.z += nz * push;
          const rv = (C.vx - A.vx) * nx + (C.vz - A.vz) * nz;
          if (rv < 0) {
            A.vx += nx * rv * 0.6; A.vz += nz * rv * 0.6; C.vx -= nx * rv * 0.6; C.vz -= nz * rv * 0.6;
            if (rv < -6) { SFX.bump(); fx.spawn('star', (A.x + C.x) / 2, 1.5, (A.z + C.z) / 2, 0xffffff, 6); [A, C].forEach(q => !q.bot && buzz(q.p, 60)); }
          }
        }
      }
    }

    let statT = 0;
    const game = {
      fx,
      shake(p, n) {
        const c = cars.find(q => q.p === p);
        if (!c || G.phase !== 'race') return;
        if (ctx.workout) c.run = Math.min(1.3, c.run + 0.34 * n);
        else c.turbo = Math.min(1, c.turbo + 0.07 * n);
      },
      press(p, btn) {},
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== shown && k < 3) { shown = k; banner(counts[k]); SFX.tick(); }
          if (G.t >= 3) { G.phase = 'race'; banner('GO!'); SFX.go(); humans.forEach(p => buzz(p, 150)); }
        } else if (G.phase === 'race') {
          G.raceT += dt;
          cars.forEach(c => drive(c, dt));
          collide();
          const humansLeft = cars.filter(c => !c.bot && !c.done && !c.p.gone).length;
          if (G.firstDone && (humansLeft === 0 || G.raceT - G.firstDone > 25)) { G.phase = 'over'; setTimeout(finishRace, 1800); }
        } else {
          cars.forEach(c => { if (!c.done) drive(c, dt); else drive(c, dt); });
          collide();
        }
        // place order
        const order = [...cars].sort((a, b) => (a.done && b.done) ? a.time - b.time : a.done ? -1 : b.done ? 1 : b.prog - a.prog);
        order.forEach((c, i) => { c.place = i + 1; });
        // visuals
        cars.forEach(c => {
          const { body, wheels } = c.m.userData;
          c.m.position.set(c.x, 0, c.z);
          c.m.rotation.y = c.h;
          body.rotation.z = -c.steer * clamp(Math.abs(c.speed || 0) / MAXV, 0, 1) * 0.12;
          body.rotation.x = -clamp((c.speed || 0) / MAXV, -1, 1) * 0.03;
          body.position.y = c.offroad ? Math.abs(Math.sin(t * 30)) * 0.08 : 0;
          wheels.forEach((w, k) => { w.children.forEach(m => { m.rotation.x += (c.speed || 0) * dt / 0.55; }); if (k < 2) w.rotation.y = c.steer * 0.45; });
          const sp = Math.abs(c.speed || 0);
          if (c.offroad && sp > 6 && Math.random() < dt * 30) fx.spawn('puff', c.x - Math.sin(c.h) * 2, 0.5, c.z - Math.cos(c.h) * 2, 0xc9a97a);
          if (c.boost > 0 && Math.random() < dt * 40) fx.spawn('puff', c.x - Math.sin(c.h) * 2.4, 0.8, c.z - Math.cos(c.h) * 2.4, pick([0xffc22e, 0xff8a2b, 0xff5a5f]));
          const r = rows.get(c);
          r.style.order = c.place;
          r.querySelector('.pos').textContent = c.place;
          r.querySelector('.lap').textContent = c.done ? 'Done' : `Lap ${Math.min(LAPS, c.lap + 1)}/${LAPS}`;
          r.querySelector('.turbo i').style.width = (c.boost > 0 ? 100 : (ctx.workout ? clamp(c.run, 0, 1) : c.turbo) * 100) + '%';
        });
        fans.forEach(f => { f.position.y = f.userData.base + Math.max(0, Math.sin(t * 8 + f.userData.ph)) * 0.35; });
        clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > B.cx + 180) c.position.x = B.cx - 180; });
        lake.material.color.setHSL(0.56, 0.85, 0.6 + Math.sin(t * 1.5) * 0.02);
        timerEl.textContent = `${Math.floor(G.raceT / 60)}:${(G.raceT % 60).toFixed(1).padStart(4, '0')}`;
        // gentle camera sway towards the leader
        camT += dt;
        const lead = order[0];
        const tx = camBase.x + (lead.x - B.cx) * 0.04, tz = camBase.z + (lead.z - B.cz) * 0.03;
        stage.camera.position.x = lerp(stage.camera.position.x, tx, dt);
        stage.camera.position.z = lerp(stage.camera.position.z, tz, dt);
        // phone status 3x a second
        statT += dt;
        if (statT > 0.33) {
          statT = 0;
          cars.forEach(c => { if (!c.bot && !c.done) status(c.p, G.phase === 'count' ? 'Get ready…' : `Lap ${Math.min(LAPS, c.lap + 1)}/${LAPS}  ·  ${ordinal(c.place)}`, { meter: c.boost > 0 ? 1 : ctx.workout ? clamp(c.run, 0, 1) : c.turbo }); });
        }
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
    return game;
  },
};
