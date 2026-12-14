/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Crane Tower: take turns dropping floors from a swinging crane. Build as high as you can together.
import { THREE, rbox, box, cyl, ball, at, group, mat, cloud, makeFx, clamp, lerp, rand, pick, easeOutBack } from '../kit.js';
import { ICON } from '../icons.js';

const W = 7, H = 3.2, LIVES = 3;
const FLOOR_COLORS = [0xff8a8a, 0x8cc8ff, 0xffd36b, 0x7ee0b5, 0xc7a8ff, 0xffb37a];

function floorBlock(color, roof = false) {
  const g = new THREE.Group();
  g.add(at(rbox(W, H, W, color, 0.25, { rough: 0.55 }), 0, H / 2, 0));
  g.add(at(box(W + 0.3, 0.35, W + 0.3, 0xffffff), 0, H - 0.1, 0));
  const win = mat(0xfff3c4, { emissive: 0xffd36b, ei: 0.25, rough: 0.3 });
  for (let i = -1; i <= 1; i++) for (const s of [1, -1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 0.1), win); a.position.set(i * 2.1, H / 2, s * (W / 2 + 0.02)); g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 1.3), win); b.position.set(s * (W / 2 + 0.02), H / 2, i * 2.1); g.add(b);
  }
  if (roof) { g.add(at(cyl(0.12, 0.12, 2.6, 0xffffff, 6), 2, H + 1.3, 2)); g.add(at(ball(0.3, 0xff5a5f, { emissive: 0xff2030, ei: 0.6 }, 8), 2, H + 2.7, 2)); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export default {
  id: 'crane',
  title: 'Crane Tower',
  blurb: 'Take turns dropping floors. Stack them straight.',
  layout: 'tap',
  tap: 'DROP',
  hint: 'Tap DROP when the floor is right above the tower.',
  make(ctx) {
    const { stage, hud, banner, buzz, status, finish, SFX } = ctx;
    const players = ctx.players;
    const scene = stage.newScene({ skyTop: '#4fa8ff', skyBottom: '#ffe3c4', fogNear: 140, fogFar: 420, shadowSize: 40 });
    const fx = makeFx(scene);
    // city around
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat(0x9bd37a, { rough: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    scene.add(at(box(14, 1, 14, 0xb9c3d6), 0, 0.5, 0));
    for (let i = 0; i < 60; i++) {
      const side = i % 3 === 0;
      const x = side ? (Math.random() < 0.5 ? -1 : 1) * rand(45, 110) : rand(-170, 170);
      const z = side ? rand(-60, 10) : rand(-60, -190);
      const h = rand(10, 60) * (side ? 0.7 : 1);
      const bw = rand(9, 18), bd = rand(9, 18);
      const b = rbox(bw, h, bd, pick([0xe7ecf5, 0xd4dcec, 0xffe3c4, 0xc9e4ff, 0xf6d1d9]), 0.5);
      b.position.set(x, h / 2, z);
      scene.add(b);
      for (let k = 2; k < h - 2; k += 4) { const w = box(bw - 2, 1.2, 0.2, 0xfff3c4, { emissive: 0xffd36b, ei: 0.15 }); w.castShadow = false; w.position.set(x, k, z + bd / 2 + 0.05); scene.add(w); }
    }
    for (let i = 0; i < 20; i++) { const t = cyl(0.3, 0.4, 2, 0x8a5a36, 6); const x = rand(-40, 40), z = rand(8, 40); if (Math.abs(x) < 12 && z < 20) continue; t.position.set(x, 1, z); scene.add(t); scene.add(at(ball(rand(1.6, 2.4), pick([0x5dbb55, 0x4aa84a]), {}, 8), x, 3.2, z)); }
    const clouds = [];
    for (let i = 0; i < 8; i++) { const c = cloud(); c.position.set(rand(-120, 120), rand(30, 140), rand(-120, -40)); c.userData.v = rand(1, 2.5); scene.add(c); clouds.push(c); }
    // crane: mast + jib + trolley + cable + hook
    const crane = new THREE.Group();
    const mast = new THREE.Group();
    for (let y = 0; y < 200; y += 3) { mast.add(at(box(2, 0.25, 2, 0xffc22e), 0, y, 0)); [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([x, z]) => mast.add(at(box(0.25, 3, 0.25, 0xffb000), x, y + 1.5, z))); }
    mast.position.set(-22, 0, -10);
    crane.add(mast);
    const jib = group(at(box(60, 1.4, 1.6, 0xffc22e), 14, 0, 0), at(rbox(4, 3.5, 3.5, 0x1f2a44, 0.4), -2, 1.5, 0), at(box(8, 3, 3, 0x9aa7c0), -12, -0.5, 0));
    crane.add(jib);
    scene.add(crane);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 6), mat(0x1f2a44));
    scene.add(cable);
    const hook = group(at(box(1.6, 0.5, 1.6, 0x1f2a44), 0, 0, 0));
    scene.add(hook);

    hud.innerHTML = `<div class="pill timer">0 floors</div><div class="pill clock">1:30</div><div class="pill score lives"></div><div class="crane-turn"></div>`;
    const floorsEl = hud.querySelector('.timer'), clockEl = hud.querySelector('.clock'), livesEl = hud.querySelector('.lives'), turnEl = hud.querySelector('.crane-turn');
    const G = { phase: 'intro', t: 0, turn: 0, lives: LIVES, stack: [], hang: null, fall: null, swingT: 0, camY: 10, perfect: 0, sway: 0, swayV: 0, left: 90 };
    const tower = new THREE.Group(); scene.add(tower);
    const base = floorBlock(0xe7ecf5); base.position.y = 1; tower.add(base);
    G.stack.push({ x: 0, m: base });
    function topY() { return 1 + G.stack.length * H; }
    function drawLives() { livesEl.innerHTML = Array.from({ length: LIVES }, (_, i) => i < G.lives ? ICON.heart : ICON.heart.replace('#ff5a7a', '#e7ecf5')).join(''); }
    drawLives();
    function who() { return players[G.turn % players.length]; }
    function newHang() {
      const m = floorBlock(FLOOR_COLORS[G.stack.length % FLOOR_COLORS.length]);
      scene.add(m);
      G.hang = { m, x: 0 };
      const p = who();
      turnEl.innerHTML = `<span style="--pc:${p.color.hex}">${p.name}</span>'s turn`;
      players.forEach(q => status(q, q === p ? 'Your turn! Tap DROP' : `${p.name} is dropping`, { meter: 0 }));
      buzz(p, 120);
    }
    function speed() { return 1.4 + Math.min(1.6, G.stack.length * 0.07); }
    function swingAmp() { return 7 + Math.min(6, G.stack.length * 0.25); }
    function drop(p) {
      if (G.phase !== 'play' || !G.hang || G.fall || p !== who()) return;
      G.fall = { m: G.hang.m, x: G.hang.x, y: G.hang.m.position.y, vy: 0 };
      G.hang = null; SFX.drop();
    }
    function land() {
      const f = G.fall; G.fall = null;
      const top = G.stack[G.stack.length - 1];
      const d = f.x - top.x;
      if (Math.abs(d) > W * 0.82) {
        // miss: tumble off
        G.lives--; drawLives();
        SFX.bad(); buzz(who(), 300); banner('Missed!', true);
        G.tumble = { m: f.m, vx: Math.sign(d || 1) * 6, vy: 4, r: 0 };
        if (G.lives <= 0) return gameOver('No floors left');
      } else {
        let x = f.x;
        const perfect = Math.abs(d) < 0.9;
        if (perfect) { x = top.x; G.perfect++; SFX.good(); fx.spawn('star', x, topY() + 2, 0, 0xffc22e, 16); banner(G.perfect > 1 ? `Perfect x${G.perfect}!` : 'Perfect!', true); }
        else { G.perfect = 0; SFX.pop(); fx.spawn('puff', x, topY(), 0, 0xffffff, 6); }
        f.m.position.set(x, topY(), 0);
        scene.remove(f.m); tower.add(f.m);
        f.m.userData.land = 0;
        G.stack.push({ x, m: f.m });
        G.swayV += d * 0.004;
        floorsEl.textContent = `${G.stack.length - 1} floor${G.stack.length === 2 ? '' : 's'}`;
        // balance: centre of mass of the floors above the base
        const xs = G.stack.slice(1).map(s => s.x), com = xs.reduce((a, b) => a + b, 0) / xs.length;
        if (Math.abs(com) > W * 0.62 && xs.length > 2) return gameOver('The tower toppled!');
        if (Math.abs(com) > W * 0.4) banner('Careful, it’s leaning!', true);
      }
      G.turn++;
      G.nextHang = 0.65;
    }
    function gameOver(msg) {
      G.phase = 'over';
      banner(msg, true);
      const floors = G.stack.length - 1;
      if (msg.includes('toppled')) G.topple = { a: 0, dir: Math.sign(G.stack.slice(1).reduce((a, s) => a + s.x, 0)) || 1 };
      const stars = floors >= 25 ? 3 : floors >= 14 ? 2 : floors >= 6 ? 1 : 0;
      players.forEach(q => status(q, `${floors} floors!`));
      setTimeout(() => finish({ title: stars >= 2 ? 'Sky-high!' : 'Nice building', stars, big: `${floors} floors · best perfect streak ${G.bestPerfect || G.perfect}` }), 2400);
    }
    stage.onResize = () => {};
    return {
      fx,
      G,
      press(p) { drop(p); },
      rejoin() { if (G.hang) newHang(); },
      update(dt, t) {
        G.t += dt;
        G.bestPerfect = Math.max(G.bestPerfect || 0, G.perfect);
        if (G.phase === 'play') { G.left -= dt; clockEl.textContent = `${Math.floor(Math.max(0, G.left) / 60)}:${String(Math.floor(Math.max(0, G.left) % 60)).padStart(2, '0')}`; clockEl.classList.toggle('low', G.left <= 10); if (G.left <= 0) return gameOver("Time's up!"); }
        if (G.phase === 'intro' && G.t > 1.5) { G.phase = 'play'; banner('Build!', true); SFX.go(); newHang(); }
        if (G.nextHang > 0) { G.nextHang -= dt; if (G.nextHang <= 0 && G.phase === 'play') newHang(); }
        const top = topY();
        const jibY = top + 16;
        crane.children[1].position.set(-22, jibY, -10);
        mast.children.forEach(c => { c.visible = c.position.y < jibY - 1; });
        // swinging
        G.swingT += dt * speed();
        const hx = Math.sin(G.swingT) * swingAmp();
        const trolleyX = hx;
        const hookY = top + 7.5;
        hook.position.set(trolleyX, hookY + 0.3, 0);
        cable.position.set(trolleyX, (jibY + hookY) / 2, -0); cable.scale.y = jibY - hookY;
        if (G.hang) { G.hang.x = trolleyX; G.hang.m.position.set(trolleyX, hookY - H - 0.1, 0); G.hang.m.rotation.z = Math.cos(G.swingT) * 0.05; }
        if (G.fall) {
          G.fall.vy -= 40 * dt; G.fall.y += G.fall.vy * dt;
          G.fall.m.position.set(G.fall.x, G.fall.y, 0); G.fall.m.rotation.z = 0;
          if (G.fall.y <= top) { G.fall.m.position.y = top; land(); }
        }
        if (G.tumble) {
          const u = G.tumble; u.vy -= 30 * dt; u.r += dt * 3;
          u.m.position.x += u.vx * dt; u.m.position.y += u.vy * dt; u.m.rotation.z = -Math.sign(u.vx) * u.r;
          if (u.m.position.y < -20) { scene.remove(u.m); G.tumble = null; }
        }
        // landing squash + tower sway
        tower.children.forEach(m => { if (m.userData.land !== undefined && m.userData.land < 1) { m.userData.land = Math.min(1, m.userData.land + dt * 4); const k = easeOutBack(m.userData.land); m.scale.set(1 + (1 - k) * 0.1, 0.9 + k * 0.1, 1 + (1 - k) * 0.1); } });
        const xs = G.stack.slice(1).map(s => s.x), com = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
        G.swayV += (-G.sway * 6 + com * 0.0015 * Math.sin(t * 1.3)) * dt; G.swayV *= Math.exp(-dt * 1.2); G.sway += G.swayV * dt;
        tower.rotation.z = G.topple ? (G.topple.a = Math.min(1.4, G.topple.a + dt * (0.2 + G.topple.a * 2))) * -G.topple.dir : G.sway + Math.sin(t * 1.3) * Math.min(0.03, G.stack.length * 0.0012) * (1 + Math.abs(com) / 3);
        // camera rises with the tower
        G.camY = lerp(G.camY, top + 4, Math.min(1, dt * 2));
        stage.camera.position.set(14, G.camY + 8, 48);
        stage.camera.lookAt(0, G.camY - 2, 0);
        stage.sun.position.set(-40, G.camY + 80, 50); stage.sun.target.position.set(0, G.camY, 0);
        // sky goes from day to sunset as you build higher
        const k = clamp((G.stack.length - 1) / 30, 0, 1);
        stage.hemi.intensity = 1.25 - k * 0.3;
        clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 140) c.position.x = -140; });
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
