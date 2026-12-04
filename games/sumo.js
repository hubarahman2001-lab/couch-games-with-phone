/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Sumo Island: bump everyone off a shrinking island. Last one standing wins.
import { THREE, COLORS, cyl, ball, rock, tree, cloud, person, makeFx, clamp, lerp, rand, at } from '../kit.js';

const BOTS = ['Bonk', 'Wobble', 'Splash'];
const R0 = 17, RMIN = 6, SHRINK = 55;

export default {
  id: 'sumo',
  title: 'Sumo Island',
  blurb: 'Bump everyone off the shrinking island.',
  layout: 'pad',
  hint: 'Stick moves. A or B charges.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#55b4ff', skyBottom: '#e8f7ff', fogColor: '#bfe6ff', fogNear: 160, fogFar: 340, shadowSize: 30, hemiGround: 0x2f8fd0 });
    const fx = makeFx(scene);
    const sea = new THREE.Mesh(new THREE.CircleGeometry(300, 64), new THREE.MeshStandardMaterial({ color: 0x2ea8ff, roughness: 0.25, metalness: 0.1 }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -1.2; sea.receiveShadow = true;
    scene.add(sea);
    const island = new THREE.Group();
    const sand = cyl(R0 + 1.2, R0 + 2.2, 2.4, 0xf2d79b, 48); sand.position.y = -0.9;
    const grass = cyl(R0, R0 + 0.3, 0.6, 0x86c95f, 48); grass.position.y = 0.12;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R0, 0.18, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.46;
    island.add(sand, grass, ring);
    scene.add(island);
    for (let i = 0; i < 12; i++) { const a = rand(0, 6.28), r = rand(26, 60); scene.add(at(rock(rand(1, 2.4)), Math.cos(a) * r, -1.2, Math.sin(a) * r)); }
    for (let i = 0; i < 4; i++) { const c = cloud(); c.position.set(rand(-70, 70), rand(25, 34), rand(-70, -30)); scene.add(c); }

    const humans = ctx.players;
    const used = new Set(humans.map(p => p.slot));
    const list = [...humans];
    let bn = 0;
    while (list.length < Math.max(2, Math.min(4, humans.length + 2))) {
      const slot = [0, 1, 2, 3].find(s => !used.has(s)); used.add(slot);
      list.push({ slot, name: BOTS[bn++], color: COLORS[slot], input: { x: 0, y: 0 }, bot: true });
    }
    const fighters = list.map((p, i) => {
      const m = person(p.color.c, 'chef');
      m.root.scale.setScalar(1.25);
      scene.add(m.root);
      const a = (i / list.length) * Math.PI * 2;
      const tag = tags.add(m.root, p.name + (p.bot ? ' <small>(CPU)</small>' : ''), '', 4.6);
      tag.el.style.setProperty('--pc', p.color.hex);
      return { p, m, tag, x: Math.cos(a) * 9, z: Math.sin(a) * 9, vx: 0, vz: 0, y: 0, vy: 0, face: a + Math.PI, dash: 0, cool: 0, out: false, outAt: 0 };
    });
    hud.innerHTML = `<div class="pill timer">Push!</div>`;
    const timerEl = hud.querySelector('.timer');
    stage.onResize = () => stage.frame(0, 0, R0 * 2 + 10, R0 * 2 + 6, 0.95, 1.0);
    stage.onResize();
    const G = { t: 0, phase: 'count', shown: -1, play: 0, R: R0, outs: [] };

    function charge(f) {
      if (f.out || f.cool > 0) return;
      f.dash = 0.25; f.cool = 0.9;
      f.vx += Math.sin(f.face) * 22; f.vz += Math.cos(f.face) * 22;
      fx.spawn('puff', f.x, 0.5, f.z, 0xffffff, 4);
      SFX.pop();
    }
    function end() {
      G.phase = 'over';
      const alive = fighters.filter(f => !f.out);
      const order = [...alive, ...[...G.outs].reverse()];
      const win = order[0];
      banner(`${win.p.name} wins!`, true);
      setTimeout(() => finish({ title: `${win.p.name} wins!`, rows: order.map((f, i) => ({ p: f.p, n: i + 1, v: i === 0 ? 'Champion' : `Out at ${f.outAt.toFixed(0)}s` })) }), 1500);
    }
    return {
      fx,
      press(p) { if (G.phase !== 'play') return; const f = fighters.find(q => q.p === p); if (f) charge(f); },
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== G.shown && k < 3) { G.shown = k; banner(['3', '2', '1'][k]); SFX.tick(); }
          if (G.t >= 3) { G.phase = 'play'; banner('Push!'); SFX.go(); humans.forEach(p => buzz(p, 150)); }
        } else if (G.phase === 'play') {
          G.play += dt;
          G.R = Math.max(RMIN, R0 - (R0 - RMIN) * Math.min(1, G.play / SHRINK));
          timerEl.textContent = `${fighters.filter(f => !f.out).length} left`;
        }
        const s = G.R / R0;
        grass.scale.set(s, 1, s); sand.scale.set(s, 1, s); ring.scale.set(s, s, 1);
        fighters.forEach(f => {
          if (f.out) { f.vy -= 30 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.z += f.vz * dt; }
          else if (G.phase === 'play') {
            let ix, iz;
            if (f.p.bot) {
              const foes = fighters.filter(o => o !== f && !o.out);
              const tgt = foes.sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0];
              const home = Math.hypot(f.x, f.z) > G.R * 0.7;
              ix = home ? -f.x : (tgt ? tgt.x - f.x : 0); iz = home ? -f.z : (tgt ? tgt.z - f.z : 0);
              const n = Math.hypot(ix, iz) || 1; ix /= n; iz /= n;
              if (tgt && Math.hypot(tgt.x - f.x, tgt.z - f.z) < 5 && Math.random() < dt * 1.5) { f.face = Math.atan2(ix, iz); charge(f); }
            } else { ix = f.p.input.x; iz = -f.p.input.y; if (Math.hypot(ix, iz) < 0.15) { ix = 0; iz = 0; } }
            f.vx += ix * 34 * dt; f.vz += iz * 34 * dt;
            if (Math.hypot(ix, iz) > 0.15) f.face = Math.atan2(ix, iz);
            const fr = Math.exp(-dt * 2.6); f.vx *= fr; f.vz *= fr;
            f.x += f.vx * dt; f.z += f.vz * dt;
            if (Math.hypot(f.x, f.z) > G.R + 0.4) {
              f.out = true; f.vy = 8; f.outAt = G.play; G.outs.push(f);
              SFX.splash(); fx.spawn('puff', f.x, 0, f.z, 0xbfe9ff, 10); banner(`${f.p.name} is out!`, true);
              if (!f.p.bot) buzz(f.p, 400);
              if (fighters.filter(o => !o.out).length <= 1) end();
            }
          }
          if (f.dash > 0) f.dash -= dt;
          if (f.cool > 0) f.cool -= dt;
          f.m.root.position.set(f.x, f.y + (f.out ? 0 : Math.abs(Math.sin(t * 9 + f.x)) * 0.1 * clamp(Math.hypot(f.vx, f.vz) / 6, 0, 1)), f.z);
          f.m.root.rotation.y = lerp(f.m.root.rotation.y, f.face, Math.min(1, dt * 12));
          f.m.body.rotation.x = f.dash > 0 ? 0.45 : 0;
          f.m.root.visible = f.y > -6;
          f.tag.hide = f.out;
        });
        // bumps
        for (let a = 0; a < fighters.length; a++) for (let b = a + 1; b < fighters.length; b++) {
          const A = fighters[a], B = fighters[b];
          if (A.out || B.out) continue;
          const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz), D = 2.6;
          if (d > 0 && d < D) {
            const nx = dx / d, nz = dz / d, p = (D - d) / 2;
            A.x -= nx * p; A.z -= nz * p; B.x += nx * p; B.z += nz * p;
            const rv = (B.vx - A.vx) * nx + (B.vz - A.vz) * nz;
            if (rv < 0) {
              const k = 1.6 * (A.dash > 0 || B.dash > 0 ? 1.6 : 1);
              A.vx += nx * rv * k * 0.5; A.vz += nz * rv * k * 0.5; B.vx -= nx * rv * k * 0.5; B.vz -= nz * rv * k * 0.5;
              if (rv < -8) { SFX.bump(); fx.spawn('star', (A.x + B.x) / 2, 2, (A.z + B.z) / 2, 0xffffff, 6); [A, B].forEach(q => !q.p.bot && buzz(q.p, 80)); }
            }
          }
        }
        sea.material.color.setHSL(0.57, 0.9, 0.55 + Math.sin(t * 1.2) * 0.015);
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
