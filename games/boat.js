/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Dragon Boat: paddle in time with the drum. Swing your phone (or tap PADDLE) on the beat.
import { THREE, COLORS, rbox, box, cyl, ball, cone, at, group, mat, tree, pine, rock, cloud, makeFx, clamp, lerp, rand, pick } from '../kit.js';

const LEN = 320, LANE = 9, BOTS = ['Koi', 'Lotus', 'Tide'];

function dragonBoat(color) {
  const g = new THREE.Group();
  const hull = rbox(2.6, 1.0, 14, color, 0.45, { rough: 0.45 });
  hull.position.y = 0.3; g.add(hull);
  g.add(at(box(2.7, 0.18, 14.2, 0xffc22e), 0, 0.78, 0));
  // scales along the side
  for (let i = -5; i <= 5; i++) [-1.32, 1.32].forEach(x => { const s = ball(0.32, 0xffffff, { rough: 0.4 }, 8); s.scale.set(0.3, 1, 1); s.position.set(x, 0.35, i * 1.15); g.add(s); });
  // dragon head
  const neck = cyl(0.55, 0.75, 2.6, color, 10); neck.position.set(0, 1.5, 7.6); neck.rotation.x = 0.5; g.add(neck);
  const head = rbox(1.5, 1.2, 2.0, color, 0.4); head.position.set(0, 2.7, 8.5); g.add(head);
  g.add(at(rbox(1.2, 0.5, 1.3, 0xff8a5b, 0.2), 0, 2.35, 9.4));
  [-0.45, 0.45].forEach(x => { g.add(at(ball(0.22, 0xffffff, {}, 10), x, 3.15, 9.2)); g.add(at(ball(0.11, 0x1f2a44, {}, 8), x, 3.18, 9.38)); const h = cone(0.16, 0.9, 0xffc22e, 6); h.position.set(x, 3.6, 8.1); h.rotation.x = -0.6; g.add(h); });
  // tail
  const tail = cone(0.7, 2.4, color, 8); tail.rotation.x = -2.2; tail.position.set(0, 1.4, -7.6); g.add(tail);
  // rowers
  const rowers = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Group();
    r.add(at(cyl(0.35, 0.45, 1.0, 0xffffff, 10), 0, 0.5, 0));
    r.add(at(ball(0.34, 0xffd2ad, {}, 12), 0, 1.25, 0));
    r.add(at(cyl(0.38, 0.38, 0.14, color, 10), 0, 1.5, 0));
    const paddle = group(at(cyl(0.06, 0.06, 2.6, 0x8a5a36, 5), 0, 0, 0), at(rbox(0.12, 0.9, 0.5, 0xffc22e, 0.08), 0, -1.4, 0));
    paddle.position.set(i % 2 ? 0.75 : -0.75, 0.9, 0);
    r.add(paddle);
    r.position.set(0, 0.8, 4 - i * 2.6);
    r.userData = { paddle, side: i % 2 ? 1 : -1 };
    g.add(r); rowers.push(r);
  }
  // drummer at the front
  const dr = group(at(cyl(0.35, 0.45, 1.0, 0xffffff, 10), 0, 0.5, 0), at(ball(0.34, 0xffd2ad, {}, 12), 0, 1.25, 0));
  const drum = cyl(0.55, 0.55, 0.6, 0xff5a5f, 14); drum.rotation.x = Math.PI / 2; drum.position.set(0, 0.7, -0.7); dr.add(drum);
  dr.position.set(0, 0.8, 6.2); dr.rotation.y = Math.PI; g.add(dr);
  g.userData = { rowers, drum };
  return g;
}

export default {
  id: 'boat',
  title: 'Dragon Boat',
  blurb: 'Swing your phone like an oar on the drum beat.',
  layout: 'tap',
  tap: 'PADDLE',
  hint: 'Swing your phone like a paddle on every drum beat.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, status, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#62b8ff', skyBottom: '#ffe8cf', fogNear: 120, fogFar: 380, shadowSize: 60, hemiGround: 0x3e9ad6 });
    const fx = makeFx(scene);
    // animated water
    const wgeo = new THREE.PlaneGeometry(140, LEN + 260, 70, 150);
    wgeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(wgeo, new THREE.MeshStandardMaterial({ color: 0x2fa6e8, roughness: 0.18, metalness: 0.15, flatShading: true }));
    water.position.z = -LEN / 2; water.receiveShadow = true;
    scene.add(water);
    const wpos = wgeo.attributes.position, wbase = Float32Array.from(wpos.array);
    // banks with trees, rocks and a pagoda
    [-1, 1].forEach(side => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(60, 3, LEN + 260), mat(0x7cc35f, { rough: 1 }));
      bank.position.set(side * (36 + 30), 0.4, -LEN / 2); bank.receiveShadow = true; scene.add(bank);
      const sand = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, LEN + 260), mat(0xf2d79b, { rough: 1 }));
      sand.position.set(side * 36, 0.1, -LEN / 2); sand.receiveShadow = true; scene.add(sand);
      for (let z = 60; z > -LEN - 120; z -= rand(5, 11)) {
        const x = side * rand(40, 80);
        scene.add(at(Math.random() < 0.5 ? pine(rand(1, 1.8)) : tree(rand(1, 1.6)), x, 1.9, z));
        if (Math.random() < 0.25) scene.add(at(rock(rand(1, 2)), side * rand(33.5, 37), 0.5, z));
      }
    });
    // lane buoys
    const buoyM = [mat(0xff5a5f), mat(0xffffff)];
    const buoyGeo = new THREE.SphereGeometry(0.45, 10, 8);
    for (let l = 0; l <= 4; l++) for (let z = 0; z > -LEN - 10; z -= 6) {
      const b = new THREE.Mesh(buoyGeo, buoyM[(z / 6) % 2 ? 1 : 0]);
      b.position.set((l - 2) * LANE, 0.15, z); scene.add(b);
    }
    // start and finish gates
    function gate(z, color, label) {
      const g = group(at(rbox(1.4, 14, 1.4, 0xff5a5f, 0.3), -22, 7, z), at(rbox(1.4, 14, 1.4, 0xff5a5f, 0.3), 22, 7, z), at(rbox(50, 1.6, 2, 0x1f2a44, 0.3), 0, 14, z), at(rbox(47, 1, 1.6, color, 0.3), 0, 12.4, z));
      for (let i = 0; i < 9; i++) g.add(at(cyl(0.6, 0.6, 1.2, 0xffc22e, 12, { emissive: 0xffa000, ei: 0.25 }), -18 + i * 4.5, 11.2, z));
      scene.add(g);
    }
    gate(2, 0xffffff); gate(-LEN, 0xffc22e);
    // distant mountains
    for (let i = 0; i < 9; i++) { const m = cone(rand(30, 55), rand(40, 70), pick([0x8fb8d9, 0x9cc3e0, 0x84afd2]), 6, { flat: true }); m.position.set(rand(-180, 180), 10, -LEN - rand(140, 220)); scene.add(m); }
    for (let i = 0; i < 7; i++) { const c = cloud(); c.position.set(rand(-150, 150), rand(40, 70), rand(-LEN - 100, 0)); scene.add(c); }

    // boats
    const humans = ctx.players, used = new Set(humans.map(p => p.slot)), list = [...humans];
    let bn = 0;
    while (list.length < 4) { const slot = [0, 1, 2, 3].find(s => !used.has(s)); used.add(slot); list.push({ slot, name: BOTS[bn++], color: COLORS[slot], bot: true }); }
    const boats = list.map((p, i) => {
      const m = dragonBoat(p.color.c);
      m.rotation.y = Math.PI; // face -z
      scene.add(m);
      const tag = tags.add(m, p.name + (p.bot ? ' <small>(CPU)</small>' : ''), '', 5);
      tag.el.style.setProperty('--pc', p.color.hex);
      return { p, m, x: (i - 1.5) * LANE, z: -2, v: 0, stroke: 0, combo: 0, last: -9, done: false, time: 0, skill: rand(0.55, 0.75), hits: 0, total: 0 };
    });

    hud.innerHTML = `<div class="race-board"></div><div class="pill timer">0:00.0</div><div class="beat"><i></i><span>Paddle on the beat</span></div>`;
    const board = hud.querySelector('.race-board'), timerEl = hud.querySelector('.timer'), beatEl = hud.querySelector('.beat i');
    const rows = boats.map(b => { const r = document.createElement('div'); r.className = 'race-row'; r.style.setProperty('--pc', b.p.color.hex); r.innerHTML = `<span class="pos">1</span><span>${b.p.name}</span><span class="lap">0m</span>`; board.appendChild(r); return r; });

    const G = { t: 0, phase: 'count', shown: -1, raceT: 0, beatT: 0, period: 0.85, beats: 0, first: 0, ended: false };
    const ordinal = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');

    function paddle(b) {
      if (G.phase !== 'race' || b.done) return;
      const now = G.raceT;
      if (now - b.last < 0.22) return;
      b.last = now;
      // distance to nearest beat
      const ph = (G.beatT % G.period), off = Math.min(ph, G.period - ph);
      const good = off < 0.2;
      b.total++;
      if (good) { b.hits++; b.combo = Math.min(10, b.combo + 1); } else b.combo = 0;
      b.v += (good ? 5.2 + b.combo * 0.35 : 2.2);
      b.stroke = 1;
      if (!b.p.bot) {
        buzz(b.p, good ? 30 : 10);
        status(b.p, good ? (b.combo >= 3 ? `In rhythm! x${b.combo}` : 'On the beat!') : 'Off the beat', { meter: b.combo / 10 });
        if (good && b.combo >= 3 && b.combo % 3 === 0) { fx.spawn('star', b.x, 3, b.z, 0xffc22e, 6); SFX.pop(); }
      }
      if (Math.random() < 0.5) fx.spawn('puff', b.x + (Math.random() < 0.5 ? -2 : 2), 0.3, b.z + rand(-3, 3), 0xffffff, 1);
    }
    function finishRace() {
      if (G.ended) return; G.ended = true;
      const order = [...boats].sort((a, b) => (a.done && b.done) ? a.time - b.time : a.done ? -1 : b.done ? 1 : a.z - b.z);
      finish({ title: `${order[0].p.name} wins!`, rows: order.map((b, i) => ({ p: b.p, n: i + 1, v: b.done ? `${b.time.toFixed(1)}s · ${b.total ? Math.round((b.hits / b.total) * 100) : 0}% on beat` : `${Math.round(-b.z)}m` })) });
    }
    let camZ = 20, statT = 0;
    return {
      fx,
      press(p) { const b = boats.find(q => q.p === p); if (b) paddle(b); },
      shake(p) { const b = boats.find(q => q.p === p); if (b) paddle(b); },
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== G.shown && k < 3) { G.shown = k; banner(['3', '2', '1'][k]); SFX.tick(); }
          if (G.t >= 3) { G.phase = 'race'; banner('Paddle!'); SFX.go(); humans.forEach(p => buzz(p, 150)); }
        }
        if (G.phase === 'race' || G.phase === 'over') {
          G.raceT += dt;
          G.beatT += dt;
          G.period = Math.max(0.55, 0.85 - G.raceT * 0.006);
          if (G.beatT >= G.period * (G.beats + 1)) {
            G.beats++;
            SFX.tone(G.beats % 4 ? 110 : 82, 0.16, 'sine', 0.35, -30);
            boats.forEach(b => { b.m.userData.drum.scale.setScalar(1.25); });
            beatEl.style.transform = 'scale(1.35)';
          }
        }
        beatEl.style.transform = `scale(${lerp(parseFloat(beatEl.style.transform.replace(/[^0-9.]/g, '')) || 1, 1, Math.min(1, dt * 8))})`;
        boats.forEach((b, i) => {
          if (b.p.bot && G.phase === 'race' && !b.done) {
            const ph = G.beatT % G.period;
            if (ph < dt * 1.5 && Math.random() < b.skill) paddle(b);
            else if (Math.random() < dt * 0.5) paddle(b);
          }
          b.v *= Math.exp(-dt * 0.9);
          if (G.phase !== 'count') b.z -= b.v * dt;
          if (!b.done && b.z <= -LEN) {
            b.done = true; b.time = G.raceT;
            fx.spawn('star', b.x, 4, b.z, b.p.color.c, 26);
            if (!G.first) { G.first = G.raceT; banner(`${b.p.name} wins!`, true); SFX.win(); }
            if (!b.p.bot) { buzz(b.p, 300); status(b.p, 'Finished!'); }
          }
          const { rowers, drum } = b.m.userData;
          b.stroke = Math.max(0, b.stroke - dt * 2.5);
          rowers.forEach((r, k) => { const s = Math.sin((1 - b.stroke) * Math.PI); r.userData.paddle.rotation.x = -0.9 + s * 1.5; r.rotation.x = s * 0.25; });
          drum.scale.setScalar(lerp(drum.scale.x, 1, Math.min(1, dt * 10)));
          b.m.position.set(b.x, 0.25 + Math.sin(t * 2 + i) * 0.12, b.z);
          b.m.rotation.z = Math.sin(t * 1.6 + i) * 0.03;
          if (b.v > 8 && Math.random() < dt * 5) fx.spawn('puff', b.x + rand(-1.2, 1.2), 0.2, b.z + 7.5, 0xe8f7ff);
        });
        if (G.phase === 'race') {
          const left = boats.filter(b => !b.p.bot && !b.done).length;
          if (G.first && (left === 0 || G.raceT - G.first > 20)) { G.phase = 'over'; setTimeout(finishRace, 1500); }
        }
        // waves
        for (let k = 0; k < wpos.count; k++) {
          const x = wbase[k * 3], z = wbase[k * 3 + 2];
          wpos.array[k * 3 + 1] = Math.sin(x * 0.25 + t * 1.6) * 0.18 + Math.cos(z * 0.18 + t * 1.2) * 0.22;
        }
        wpos.needsUpdate = true; wgeo.computeVertexNormals();
        // order + hud
        const order = [...boats].sort((a, b) => (a.done && b.done) ? a.time - b.time : a.done ? -1 : b.done ? 1 : a.z - b.z);
        order.forEach((b, i) => { const r = rows[boats.indexOf(b)]; r.style.order = i; r.querySelector('.pos').textContent = i + 1; r.querySelector('.lap').textContent = b.done ? 'Done' : `${Math.max(0, Math.round(LEN + b.z))}m to go`; });
        timerEl.textContent = `${Math.floor(G.raceT / 60)}:${(G.raceT % 60).toFixed(1).padStart(4, '0')}`;
        // camera follows the pack from behind and above
        const lead = Math.min(...boats.map(b => b.z)), back = Math.max(...boats.map(b => b.z));
        const target = clamp((lead + back) / 2, -LEN + 10, 0);
        camZ = lerp(camZ, target + 46, Math.min(1, dt * 2));
        stage.camera.position.set(0, 30, camZ);
        stage.camera.lookAt(0, 0, camZ - 46);
        stage.sun.position.set(-40, 90, camZ + 20); stage.sun.target.position.set(0, 0, camZ - 40);
        statT += dt;
        if (statT > 0.5) { statT = 0; boats.forEach((b, i) => { if (!b.p.bot && !b.done && G.phase === 'race') status(b.p, `${ordinal(order.indexOf(b) + 1)} · ${Math.max(0, Math.round(LEN + b.z))}m to go`, { meter: b.combo / 10 }); }); }
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
