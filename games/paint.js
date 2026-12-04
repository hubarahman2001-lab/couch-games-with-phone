/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Paint Wars: roll around painting the ground your colour. Most ground after 60 seconds wins.
import { THREE, COLORS, rbox, cloud, person, makeFx, clamp, lerp, rand, at } from '../kit.js';

const BOTS = ['Splat', 'Drip', 'Blot'];
const GW = 26, GH = 16, CELL = 2, TIME = 60;

export default {
  id: 'paint',
  title: 'Paint Wars',
  blurb: 'Paint the most ground your colour in a minute.',
  layout: 'pad',
  hint: 'Stick moves. A or B dashes.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#7cc8ff', skyBottom: '#fff2d9', fogNear: 160, fogFar: 340, shadowSize: 34 });
    const fx = makeFx(scene);
    const W = GW * CELL, D = GH * CELL;
    scene.add(at(rbox(W + 3, 2, D + 3, 0xffffff, 0.6), 0, -1.05, 0));
    const geo = new THREE.BoxGeometry(CELL * 0.94, 0.2, CELL * 0.94);
    const tiles = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.6 }), GW * GH);
    tiles.receiveShadow = true;
    const owner = new Int8Array(GW * GH).fill(-1);
    const m4 = new THREE.Object3D(), base = new THREE.Color(0xe9eef7);
    for (let i = 0; i < GW * GH; i++) {
      m4.position.set((i % GW - (GW - 1) / 2) * CELL, 0, (Math.floor(i / GW) - (GH - 1) / 2) * CELL);
      m4.updateMatrix(); tiles.setMatrixAt(i, m4.matrix); tiles.setColorAt(i, base);
    }
    scene.add(tiles);
    for (let i = 0; i < 4; i++) { const c = cloud(); c.position.set(rand(-70, 70), rand(25, 34), rand(-70, -30)); scene.add(c); }

    const humans = ctx.players, used = new Set(humans.map(p => p.slot)), list = [...humans];
    let bn = 0;
    while (list.length < Math.max(2, Math.min(4, humans.length + 2))) {
      const slot = [0, 1, 2, 3].find(s => !used.has(s)); used.add(slot);
      list.push({ slot, name: BOTS[bn++], color: COLORS[slot], input: { x: 0, y: 0 }, bot: true });
    }
    const corners = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
    const ps = list.map((p, i) => {
      const m = person(p.color.c, 'chef');
      scene.add(m.root);
      const tag = tags.add(m.root, p.name + (p.bot ? ' <small>(CPU)</small>' : ''), '', 4.1);
      tag.el.style.setProperty('--pc', p.color.hex);
      return { p, m, i, x: corners[i][0] * (W / 2 - 3), z: corners[i][1] * (D / 2 - 3), vx: 0, vz: 0, face: 0, dash: 0, cool: 0, score: 0, tx: 0, tz: 0, wait: 0, walk: 0 };
    });
    hud.innerHTML = `<div class="pill timer">1:00</div><div class="race-board"></div>`;
    const timerEl = hud.querySelector('.timer'), board = hud.querySelector('.race-board');
    const rows = ps.map(f => { const r = document.createElement('div'); r.className = 'race-row'; r.style.setProperty('--pc', f.p.color.hex); r.innerHTML = `<span class="pos">0</span><span>${f.p.name}</span><span class="lap">0%</span>`; board.appendChild(r); return r; });
    stage.onResize = () => stage.frame(0, 0, W + 6, D + 8, 1.0, 1.02);
    stage.onResize();
    const G = { t: 0, phase: 'count', shown: -1, left: TIME };
    const col = new THREE.Color();
    function paint(f) {
      const c = Math.round(f.x / CELL + (GW - 1) / 2), r = Math.round(f.z / CELL + (GH - 1) / 2);
      if (c < 0 || r < 0 || c >= GW || r >= GH) return;
      const i = r * GW + c;
      if (owner[i] === f.i) return;
      if (owner[i] >= 0) ps[owner[i]].score--;
      owner[i] = f.i; f.score++;
      tiles.setColorAt(i, col.setHex(f.p.color.c));
      tiles.instanceColor.needsUpdate = true;
      if (Math.random() < 0.25) fx.spawn('puff', f.x, 0.3, f.z, f.p.color.c, 1);
    }
    function dash(f) { if (f.cool > 0) return; f.dash = 0.3; f.cool = 1.2; SFX.pop(); }
    function end() {
      G.phase = 'over';
      const order = [...ps].sort((a, b) => b.score - a.score);
      banner(`${order[0].p.name} wins!`, true);
      setTimeout(() => finish({ title: `${order[0].p.name} wins!`, rows: order.map((f, i) => ({ p: f.p, n: i + 1, v: Math.round((f.score / (GW * GH)) * 100) + '%' })) }), 1500);
    }
    return {
      fx,
      press(p) { if (G.phase !== 'play') return; const f = ps.find(q => q.p === p); if (f) dash(f); },
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== G.shown && k < 3) { G.shown = k; banner(['3', '2', '1'][k]); SFX.tick(); }
          if (G.t >= 3) { G.phase = 'play'; banner('Paint!'); SFX.go(); humans.forEach(p => buzz(p, 150)); }
        } else if (G.phase === 'play') {
          G.left -= dt;
          const s = Math.max(0, Math.ceil(G.left));
          timerEl.textContent = `0:${String(s).padStart(2, '0')}`;
          timerEl.classList.toggle('low', G.left < 10);
          if (G.left <= 0) end();
        }
        ps.forEach((f, k) => {
          if (G.phase === 'play') {
            let ix, iz;
            if (f.p.bot) {
              f.wait -= dt;
              if (f.wait <= 0 || Math.hypot(f.tx - f.x, f.tz - f.z) < 1) { f.wait = rand(1, 2.5); f.tx = rand(-W / 2 + 2, W / 2 - 2); f.tz = rand(-D / 2 + 2, D / 2 - 2); }
              ix = f.tx - f.x; iz = f.tz - f.z; const n = Math.hypot(ix, iz) || 1; ix /= n; iz /= n; ix *= 0.85; iz *= 0.85;
              if (Math.random() < dt * 0.4) dash(f);
            } else { ix = f.p.input.x; iz = -f.p.input.y; if (Math.hypot(ix, iz) < 0.15) { ix = 0; iz = 0; } }
            const sp = f.dash > 0 ? 22 : 11;
            if (f.dash > 0) { ix = Math.sin(f.face); iz = Math.cos(f.face); }
            f.vx = lerp(f.vx, ix * sp, Math.min(1, dt * 12)); f.vz = lerp(f.vz, iz * sp, Math.min(1, dt * 12));
            if (Math.hypot(ix, iz) > 0.15) f.face = Math.atan2(ix, iz);
            f.x = clamp(f.x + f.vx * dt, -W / 2 + 0.8, W / 2 - 0.8); f.z = clamp(f.z + f.vz * dt, -D / 2 + 0.8, D / 2 - 0.8);
            f.walk += Math.hypot(f.vx, f.vz) * dt;
            paint(f);
          }
          if (f.dash > 0) f.dash -= dt;
          if (f.cool > 0) f.cool -= dt;
          const sp = clamp(Math.hypot(f.vx, f.vz) / 8, 0, 1);
          f.m.root.position.set(f.x, 0.1, f.z);
          f.m.root.rotation.y = lerp(f.m.root.rotation.y, f.face, Math.min(1, dt * 12));
          f.m.body.position.y = Math.abs(Math.sin(f.walk * 1.1)) * 0.25 * sp;
          f.m.body.rotation.x = f.dash > 0 ? 0.4 : sp * 0.12;
          const r = rows[k];
          r.querySelector('.lap').textContent = Math.round((f.score / (GW * GH)) * 100) + '%';
        });
        const order = [...ps].sort((a, b) => b.score - a.score);
        order.forEach((f, i) => { rows[f.i].style.order = i; rows[f.i].querySelector('.pos').textContent = i + 1; });
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
