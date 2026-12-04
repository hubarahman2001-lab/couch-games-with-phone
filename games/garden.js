/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Animal Garden: grow crops together and keep the animals happy until sunset.
import { THREE, rbox, box, cyl, ball, blob, cone, at, group, mat, ground, tufts, tree, pine, bush, rock, flower, cloud, person, chicken, cow, pig, bunny, makeFx, clamp, lerp, rand, pick } from '../kit.js';
import { ICON } from '../icons.js';
import { makeGrid } from './grid.js';

const T = 3;
const MAP = [
  'aaa#bbb#ccc#ddd#',
  'aFa#bFb#cFc#dFd#',
  '................',
  '................',
  '..oooo...oooo..w',
  '..oooo...oooo..w',
  '................',
  '................',
  'X.C.N.K....h..h.',
];
const ROWS = MAP.length, COLS = MAP[0].length;
const DAY = 180, GROW = 10, WILT = 35;
const CROPS = { carrot: 0xff8a2b, corn: 0xffd23f, pumpkin: 0xff7a1a };

function cropModel(kind, stage) {
  const g = new THREE.Group();
  if (stage === 0) { g.add(at(blob(0.18, 0x6cc24a, 0), 0, 0.15, 0)); return g; }
  if (stage === 1) { [0, 2.1, 4.2].forEach(a => { const l = cone(0.18, 0.8, 0x5db84a, 4); l.position.set(Math.cos(a) * 0.15, 0.4, Math.sin(a) * 0.15); l.rotation.z = Math.cos(a) * 0.4; g.add(l); }); return g; }
  if (stage === 3) { const l = cone(0.3, 0.6, 0x9b7b4a, 5); l.position.y = 0.3; l.rotation.z = 0.8; g.add(l); return g; }
  if (kind === 'carrot') { g.add(at(cone(0.32, 0.4, 0xff8a2b, 8), 0, 0.05, 0)); [0, 2.1, 4.2].forEach(a => { const l = cone(0.14, 0.9, 0x3fae4f, 4); l.position.set(Math.cos(a) * 0.12, 0.6, Math.sin(a) * 0.12); g.add(l); }); }
  if (kind === 'corn') { g.add(at(cyl(0.08, 0.1, 1.8, 0x6cc24a, 5), 0, 0.9, 0)); const cob = ball(0.22, 0xffd23f, {}, 8); cob.scale.y = 2; cob.position.set(0.22, 1.2, 0); g.add(cob); const lf = cone(0.2, 1.1, 0x5db84a, 4); lf.position.set(-0.25, 1.0, 0); lf.rotation.z = 0.6; g.add(lf); }
  if (kind === 'pumpkin') { const p = ball(0.6, 0xff7a1a, { rough: 0.5 }, 12); p.scale.y = 0.7; p.position.y = 0.42; g.add(p, at(cyl(0.06, 0.08, 0.3, 0x3fae4f, 5), 0, 0.9, 0)); }
  return g;
}
function itemModel(it) {
  const g = new THREE.Group();
  if (!it) return g;
  if (it.k === 'seed') { g.add(at(rbox(0.8, 0.9, 0.4, 0xe3c08d, 0.1), 0, 0.45, 0)); g.add(at(ball(0.18, CROPS[it.crop], {}, 8), 0, 0.55, 0.22)); }
  if (it.k === 'crop') { const m = cropModel(it.crop, 2); if (it.crop === 'corn') { m.clear(); const c = ball(0.3, 0xffd23f, {}, 10); c.scale.y = 1.8; c.position.y = 0.4; m.add(c); } g.add(m); }
  if (it.k === 'can') {
    g.add(at(cyl(0.45, 0.5, 0.8, 0x3b9dff, 14, { rough: 0.35, metal: 0.2 }), 0, 0.4, 0));
    const sp = cyl(0.07, 0.1, 0.9, 0x3b9dff, 6); sp.rotation.x = 1.0; sp.position.set(0, 0.6, 0.55); g.add(sp);
    g.add(at(cyl(0.3, 0.3, 0.05, it.water > 0 ? 0x5ec8ff : 0x5c6680, 12), 0, 0.81, 0));
  }
  return g;
}

export default {
  id: 'garden',
  title: 'Animal Garden',
  blurb: 'Grow crops and feed the animals before sunset.',
  layout: 'pad',
  hint: 'Stick moves. A picks up, plants, waters and feeds. B pets animals.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, status, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#74c6ff', skyBottom: '#fff4dc', fogNear: 120, fogFar: 300, shadowSize: 36 });
    const fx = makeFx(scene);
    const tilesMap = new Map();
    const get = (c, r) => tilesMap.get(c + ',' + r) || null;
    const grid = makeGrid(T, COLS, ROWS, (c, r) => !!get(c, r));
    const { tx, tz } = grid;
    const W = COLS * T, D = ROWS * T;

    // ---- world ----
    const lawn = ground(320, 240, 0x86c95f);
    scene.add(lawn);
    for (let i = 0; i < 70; i++) {
      const a = rand(0, 6.28), x = Math.cos(a) * (W / 2 + rand(6, 70)), z = Math.sin(a) * (D / 2 + rand(6, 55));
      const r = Math.random();
      scene.add(at(r < 0.45 ? tree(rand(0.9, 1.4)) : r < 0.7 ? pine(rand(0.9, 1.4)) : r < 0.9 ? bush(rand(1, 1.6)) : rock(rand(0.7, 1.4)), x, 0, z));
    }
    for (let i = 0; i < 90; i++) { const x = rand(-W / 2 - 25, W / 2 + 25), z = rand(-D / 2 - 18, D / 2 + 18); if (Math.abs(x) > W / 2 + 1 || Math.abs(z) > D / 2 + 1) scene.add(at(flower(), x, 0, z)); }
    scene.add(tufts(900, [-W / 2 - 40, W / 2 + 40, -D / 2 - 30, D / 2 + 30], (x, z) => Math.abs(x) < W / 2 + 1 && Math.abs(z) < D / 2 + 1));
    const clouds = [];
    for (let i = 0; i < 5; i++) { const c = cloud(); c.position.set(rand(-90, 90), rand(30, 42), rand(-90, -40)); c.userData.v = rand(0.6, 1.4); scene.add(c); clouds.push(c); }
    // stepping-stone path
    for (let i = 0; i < 26; i++) { const s = cyl(0.55, 0.6, 0.12, 0xe9dcc4, 7, { flat: true }); s.position.set(rand(-W / 2 + 2, W / 2 - 2), 0.06, tz(rand(2.5, 3.5))); s.castShadow = false; scene.add(s); }

    const animals = [];
    const pens = { a: { make: chicken, name: 'Chicken', s: 1.1 }, b: { make: bunny, name: 'Bunny', s: 1.2 }, c: { make: pig, name: 'Pig', s: 0.95 }, d: { make: cow, name: 'Cow', s: 0.75 } };
    const penCells = {};
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = MAP[r][c];
      if (ch === '.') continue;
      const t = { c, r, ch, use: false, item: null };
      tilesMap.set(c + ',' + r, t);
      if ('abcd'.includes(ch)) { (penCells[ch] = penCells[ch] || []).push(t); continue; }
      if (ch === 'F') {
        const pk = MAP[0][c];
        (penCells[pk] = penCells[pk] || []).push(t);
        t.use = true; t.trough = pk;
        scene.add(at(group(at(rbox(2.4, 0.8, 1.4, 0xb87a45, 0.12), 0, 0.5, 0), at(box(2.1, 0.1, 1.1, 0xe8c66a), 0, 0.88, 0)), tx(c), 0, tz(r) + 0.6));
        continue;
      }
      if (ch === '#') { scene.add(at(bush(1.5, 0x4fa651), tx(c), 0, tz(r))); continue; }
      if (ch === 'o') {
        t.use = true; t.plot = { state: 'empty', crop: null, wet: false, t: 0 };
        const bed = group(at(rbox(2.8, 0.5, 2.8, 0x9a6a3e, 0.1), 0, 0.25, 0));
        t.soil = at(box(2.4, 0.1, 2.4, 0x6b4a2f, { rough: 1 }), 0, 0.52, 0);
        t.soil.material = new THREE.MeshStandardMaterial({ color: 0x8a5f3b, roughness: 1 });
        bed.add(t.soil);
        t.plant = new THREE.Group(); t.plant.position.y = 0.55; bed.add(t.plant);
        scene.add(at(bed, tx(c), 0, tz(r)));
        continue;
      }
      if (ch === 'w') {
        t.use = true; t.pond = true;
        if (MAP[r - 1][c] !== 'w') {
          const pond = group();
          const water = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshStandardMaterial({ color: 0x47b4ff, roughness: 0.1 }));
          water.rotation.x = -Math.PI / 2; water.scale.set(1, 1.9, 1); water.position.y = 0.08; water.receiveShadow = true;
          pond.add(water);
          for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; pond.add(at(rock(0.45), Math.cos(a) * 2.7, 0, Math.sin(a) * 4.9)); }
          [[0.8, 1.2], [-0.9, -1.5]].forEach(([x, z]) => { const p = cyl(0.5, 0.5, 0.04, 0x5db84a, 10); p.position.set(x, 0.12, z); pond.add(p); });
          for (let i = 0; i < 5; i++) pond.add(at(cyl(0.05, 0.05, 1.6, 0x4f9a3a, 4), 2.2 + rand(-0.2, 0.3), 0.8, rand(-3, 3)));
          pond.position.set(tx(c), 0, tz(r) + T / 2);
          scene.add(pond);
        }
        continue;
      }
      if ('CNK'.includes(ch)) {
        const crop = { C: 'carrot', N: 'corn', K: 'pumpkin' }[ch];
        t.use = true; t.give = crop;
        const g = group(at(rbox(2.6, 1.0, 2.2, 0xc98b52, 0.12), 0, 0.5, 0));
        for (let i = 0; i < 3; i++) g.add(at(rbox(0.7, 0.8, 0.5, 0xe3c08d, 0.15), -0.8 + i * 0.8, 1.35, 0));
        const sign = cropModel(crop, 2); sign.scale.setScalar(1.2); sign.position.set(0, 1.0, 0.7); g.add(sign);
        scene.add(at(g, tx(c), 0, tz(r)));
        continue;
      }
      if (ch === 'h') {
        t.use = true; t.bench = true;
        scene.add(at(group(at(rbox(2.6, 0.2, 2, 0xc98b52, 0.06), 0, 1.3, 0), ...[[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]].map(([x, z]) => at(box(0.2, 1.3, 0.2, 0x8a5a36), x, 0.65, z))), tx(c), 0, tz(r)));
        t.slot = new THREE.Group(); t.slot.position.set(tx(c), 1.4, tz(r)); scene.add(t.slot);
        continue;
      }
      if (ch === 'X') {
        t.use = true; t.bin = true;
        scene.add(at(group(at(rbox(2.4, 1.4, 2.4, 0x7a5232, 0.15), 0, 0.7, 0), at(box(2.0, 0.1, 2.0, 0x4a3a2a), 0, 1.42, 0)), tx(c), 0, tz(r)));
      }
    }
    function setSlot(t, it) { t.item = it; t.slot.clear(); if (it) t.slot.add(itemModel(it)); }
    tilesMap.forEach(t => { if (t.bench) setSlot(t, { k: 'can', water: 4 }); });

    // pens: fences, hay, animals
    Object.entries(penCells).forEach(([k, cells]) => {
      const cs = cells.map(t => t.c), rs = cells.map(t => t.r);
      const x0 = tx(Math.min(...cs)) - T / 2, x1 = tx(Math.max(...cs)) + T / 2, z0 = tz(Math.min(...rs)) - T / 2, z1 = tz(Math.max(...rs)) + T / 2;
      const hay = box(x1 - x0 - 0.2, 0.06, z1 - z0 - 0.2, 0xe9cf8a, { rough: 1 }); hay.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); hay.castShadow = false; scene.add(hay);
      const fence = group();
      const posts = [];
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) posts.push([x, z0], [x, z1]);
      for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / 2) posts.push([x0, z], [x1, z]);
      posts.forEach(([x, z]) => fence.add(at(rbox(0.3, 1.5, 0.3, 0xffffff, 0.08), x, 0.75, z)));
      [[x0, z0, x1, z0], [x0, z0, x0, z1], [x1, z0, x1, z1]].forEach(([a, b, c, d]) => [0.6, 1.15].forEach(y => { const l = Math.hypot(c - a, d - b); const rail = box(a === c ? 0.12 : l, 0.16, a === c ? l : 0.12, 0xffffff); rail.position.set((a + c) / 2, y, (b + d) / 2); fence.add(rail); }));
      // front rail with a gap for the trough
      [[x0, (x0 + x1) / 2 - 1.5], [(x0 + x1) / 2 + 1.5, x1]].forEach(([a, c]) => [0.6, 1.15].forEach(y => fence.add(at(box(c - a, 0.16, 0.12, 0xffffff), (a + c) / 2, y, z1))));
      scene.add(fence);
      const P = pens[k];
      const m = P.make(); m.scale.setScalar(P.s);
      scene.add(m);
      const trough = cells.find(t => t.trough);
      const a = { k, name: P.name, m, x: (x0 + x1) / 2, z: (z0 + z1) / 2 - 0.5, tx: 0, tz: 0, box: [x0 + 1.5, x1 - 1.5, z0 + 1.2, z1 - 2.2], happy: 0.7, want: pick(Object.keys(CROPS)), wait: rand(1, 3), trough, hop: 0, pet: 0 };
      a.tx = a.x; a.tz = a.z;
      a.tag = tags.add(m, '', 'bubble', 3.4);
      trough.animal = a;
      animals.push(a);
    });
    function drawBubble(a) { a.tag.el.innerHTML = `${ICON[a.want]}<span class="tag bar" style="position:static;width:40px;height:10px;align-self:center;box-shadow:none;border-width:2px"><i style="width:${Math.round(a.happy * 100)}%;background:${a.happy < 0.3 ? '#ff5a5f' : a.happy < 0.6 ? '#ffc22e' : '#22c993'}"></i></span>`; }
    animals.forEach(drawBubble);

    // ---- farmers ----
    const spawns = [[3, 3], [12, 3], [3, 6], [12, 6]];
    const farmers = ctx.players.map((p, i) => {
      const m = person(p.color.c, 'farmer');
      scene.add(m.root);
      const tag = tags.add(m.root, p.name, '', 4.1);
      tag.el.style.setProperty('--pc', p.color.hex);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(T, 0.1, T), new THREE.MeshBasicMaterial({ color: p.color.c, transparent: true, opacity: 0.5 }));
      hl.visible = false; scene.add(hl);
      return { p, m, hl, x: tx(spawns[i][0]), z: tz(spawns[i][1]), vx: 0, vz: 0, face: 0, dash: 0, walk: 0, act: 0, hold: null, target: null };
    });
    function setHold(f, it) {
      f.hold = it; f.m.hand.clear();
      if (it) f.m.hand.add(itemModel(it));
      status(f.p, !it ? 'Hands free' : it.k === 'seed' ? `${it.crop} seeds` : it.k === 'crop' ? `A ${it.crop}` : `Watering can (${it.water} left)`, { holding: it ? (it.k === 'can' ? 'can' : it.k === 'seed' ? 'seeds' : it.crop) : null });
    }

    hud.innerHTML = `<div class="pill timer">3:00</div><div class="pill score">${ICON.heart}<span>0</span></div>`;
    const timerEl = hud.querySelector('.timer'), scoreEl = hud.querySelector('.score span');
    const G = { t: 0, left: DAY, hearts: 0, phase: 'count', shown: -1 };

    function plotLook(t) {
      const pl = t.plot;
      t.plant.clear();
      t.soil.material.color.setHex(pl.wet ? 0x5a3b22 : 0x8a5f3b);
      if (pl.state === 'empty') return;
      const stage = pl.state === 'seeded' ? 0 : pl.state === 'growing' ? (pl.t < GROW / 2 ? 0 : 1) : pl.state === 'ripe' ? 2 : 3;
      [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, z]) => { const m = cropModel(pl.crop, stage); m.position.set(x, 0, z); t.plant.add(m); });
    }
    function use(f) {
      const t = f.target; if (!t) return;
      const h = f.hold;
      if (t.give) { if (!h) { setHold(f, { k: 'seed', crop: t.give }); SFX.pop(); } else if (h.k === 'seed') { setHold(f, null); SFX.drop(); } return; }
      if (t.bin) { if (h && h.k !== 'can') { setHold(f, null); SFX.drop(); fx.spawn('puff', tx(t.c), 1.6, tz(t.r), 0x9a7b4a, 4); } return; }
      if (t.bench) { if (!h && t.item) { setHold(f, t.item); setSlot(t, null); SFX.pop(); } else if (h && h.k === 'can' && !t.item) { setSlot(t, h); setHold(f, null); SFX.drop(); } return; }
      if (t.pond) { if (h && h.k === 'can') { h.water = 5; setHold(f, h); SFX.splash(); fx.spawn('puff', tx(t.c), 0.6, tz(t.r), 0x7fd4ff, 6); } return; }
      if (t.plot) {
        const pl = t.plot;
        if (pl.state === 'empty' && h && h.k === 'seed') { pl.state = 'seeded'; pl.crop = h.crop; pl.wet = false; setHold(f, null); SFX.drop(); plotLook(t); return; }
        if (pl.state === 'seeded' && h && h.k === 'can') {
          if (h.water <= 0) { banner('Fill the can at the pond', true); SFX.bad(); return; }
          h.water--; setHold(f, h); pl.state = 'growing'; pl.t = 0; pl.wet = true; SFX.splash(); f.act = 0.3;
          fx.spawn('puff', tx(t.c), 1.2, tz(t.r), 0x7fd4ff, 6); plotLook(t); return;
        }
        if (pl.state === 'ripe' && !h) { setHold(f, { k: 'crop', crop: pl.crop }); pl.state = 'empty'; pl.wet = false; fx.spawn('star', tx(t.c), 1.5, tz(t.r), CROPS[pl.crop], 6); SFX.pop(); plotLook(t); return; }
        if (pl.state === 'wilted') { pl.state = 'empty'; pl.wet = false; SFX.drop(); plotLook(t); return; }
        return;
      }
      if (t.trough) {
        const a = t.animal;
        if (h && h.k === 'crop') {
          if (h.crop === a.want) {
            a.happy = Math.min(1, a.happy + 0.5); G.hearts += 1 + (a.happy > 0.9 ? 1 : 0);
            scoreEl.textContent = G.hearts;
            fx.spawn('heart', a.x, 3, a.z, 0xff5a7a, 3); a.hop = 0.6; SFX.good(); buzz(f.p, 100);
            if (a.k === 'd') SFX.moo();
            a.want = pick(Object.keys(CROPS));
          } else { a.happy = Math.min(1, a.happy + 0.1); fx.spawn('heart', a.x, 3, a.z, 0xffb3c4, 1); SFX.pop(); }
          setHold(f, null); drawBubble(a);
        }
      }
    }
    function pet(f) {
      const t = f.target;
      if (t && t.trough && !f.hold) {
        const a = t.animal;
        if (a.pet <= 0) { a.pet = 1; a.happy = Math.min(1, a.happy + 0.06); fx.spawn('heart', a.x, 3, a.z, 0xffb3c4, 1); a.hop = 0.4; SFX.pop(); drawBubble(a); }
        return;
      }
      if (f.dash <= 0) f.dash = 0.2;
    }

    stage.onResize = () => stage.frame(0, 1, W + 4, D + 8, 1.0, 1.04);
    stage.onResize();
    const skyDay = [new THREE.Color('#74c6ff'), new THREE.Color('#fff4dc')], skyDusk = [new THREE.Color('#6a6fd6'), new THREE.Color('#ffb27a')];
    const sunDay = new THREE.Color(0xfff1d6), sunDusk = new THREE.Color(0xff9a5a);

    return {
      fx,
      press(p, btn) {
        if (G.phase !== 'play') return;
        const f = farmers.find(q => q.p === p); if (!f) return;
        f.target = grid.front(f, get);
        if (btn === 'a') use(f); else pet(f);
      },
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== G.shown && k < 3) { G.shown = k; banner(['Good', 'morning', 'farmers!'][k], true); SFX.tick(); }
          if (G.t >= 2.6) { G.phase = 'play'; farmers.forEach(f => setHold(f, null)); }
        } else if (G.phase === 'play') {
          G.left -= dt;
          if (G.left <= 0) {
            G.left = 0; G.phase = 'over'; banner('Sunset!', true);
            const avg = animals.reduce((s, a) => s + a.happy, 0) / animals.length;
            const total = G.hearts + Math.round(avg * 10);
            const n = ctx.players.length, k = n >= 3 ? 1.3 : n === 2 ? 1.1 : 0.8;
            const stars = total >= 30 * k ? 3 : total >= 18 * k ? 2 : total >= 8 * k ? 1 : 0;
            setTimeout(() => finish({ title: stars >= 2 ? 'Happy farm!' : stars === 1 ? 'A good day' : 'The animals are hungry', stars, big: `${G.hearts} hearts · animals ${Math.round(avg * 100)}% happy` }), 1500);
          }
          const s = Math.ceil(G.left);
          timerEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          timerEl.classList.toggle('low', G.left < 20);
        }
        // day turns to sunset
        const dusk = clamp(1 - G.left / DAY, 0, 1) ** 2;
        const top = skyDay[0].clone().lerp(skyDusk[0], dusk), bot = skyDay[1].clone().lerp(skyDusk[1], dusk);
        if (Math.floor(G.t * 4) !== G.skyStep) { G.skyStep = Math.floor(G.t * 4); scene.background.dispose(); const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(1, '#' + bot.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace; scene.fog.color.copy(bot); }
        stage.sun.color.copy(sunDay).lerp(sunDusk, dusk);
        stage.sun.intensity = 2.4 - dusk * 0.9;
        stage.sun.position.set(-60 + dusk * 120, 110 - dusk * 70, 70);
        // plots
        tilesMap.forEach(tl => {
          if (!tl.plot || G.phase !== 'play') return;
          const pl = tl.plot;
          if (pl.state === 'growing') { const before = pl.t < GROW / 2; pl.t += dt; if (pl.t >= GROW) { pl.state = 'ripe'; pl.t = 0; pl.wet = false; plotLook(tl); fx.spawn('star', tx(tl.c), 1.5, tz(tl.r), 0xffffff, 5); } else if (before && pl.t >= GROW / 2) plotLook(tl); }
          else if (pl.state === 'ripe') { pl.t += dt; if (pl.t > WILT) { pl.state = 'wilted'; plotLook(tl); } }
        });
        // animals wander, get hungry
        animals.forEach(a => {
          if (G.phase === 'play') { const was = a.happy; a.happy = Math.max(0, a.happy - dt / 55); if (Math.floor(was * 20) !== Math.floor(a.happy * 20)) drawBubble(a); }
          a.pet -= dt;
          a.wait -= dt;
          if (a.wait <= 0) { a.wait = rand(1.5, 4); a.tx = rand(a.box[0], a.box[1]); a.tz = rand(a.box[2], a.box[3]); }
          const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
          const sp = a.happy < 0.25 ? 0.8 : 2;
          if (d > 0.2) { a.x += (dx / d) * sp * dt; a.z += (dz / d) * sp * dt; a.m.rotation.y = lerp(a.m.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 5)); }
          if (a.hop > 0) a.hop -= dt;
          a.m.position.set(a.x, Math.abs(Math.sin(t * (d > 0.2 ? 10 : 2) + a.x)) * (d > 0.2 ? 0.18 : 0.04) + (a.hop > 0 ? Math.sin((a.hop / 0.6) * Math.PI) * 1.2 : 0), a.z);
          a.m.rotation.z = a.happy < 0.25 ? Math.sin(t * 2) * 0.05 : 0;
        });
        farmers.forEach(f => {
          if (G.phase === 'play') { const i = f.p.input; grid.walk(f, i.x, -i.y, dt); }
          if (f.act > 0) f.act -= dt;
          grid.pose(f, f.m, !!f.hold, t);
          f.target = G.phase === 'play' ? grid.front(f, get) : null;
          f.hl.visible = !!f.target;
          if (f.target) f.hl.position.set(tx(f.target.c), f.target.plot ? 0.6 : f.target.bench ? 1.5 : 0.15, tz(f.target.r));
        });
        grid.separate(farmers);
        clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 110) c.position.x = -110; });
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
