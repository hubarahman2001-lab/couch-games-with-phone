/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Kitchen Rush: work together to cook and serve orders before time runs out.
import { THREE, rbox, box, cyl, ball, blob, cone, at, group, mat, ground, tufts, tree, pine, bush, flower, cloud, person, makeFx, clamp, lerp, rand, pick, angLerp, easeOutBack } from '../kit.js';
import { ICON } from '../icons.js';

const T = 3;
const MAP = [
  '###TT#LL#CC#WW#',
  '#.............#',
  'D.............X',
  '#....#SSP#....#',
  '#....#BMC#....#',
  'D.............X',
  '#.............#',
  '###CC#PP#SS#WW#',
];
const ROWS = MAP.length, COLS = MAP[0].length;
const ROUND = 180;
const RECIPES = {
  salad: { name: 'Salad', parts: ['lettuce', 'tomato'], time: 70, pts: 20 },
  burger: { name: 'Burger', parts: ['bun', 'patty'], time: 80, pts: 25 },
  soup: { name: 'Soup', parts: ['soup'], time: 90, pts: 30 },
};
const PART_ICON = { lettuce: 'lettuceCut', tomato: 'tomatoCut', bun: 'bun', patty: 'patty', soup: 'soup' };
const COOK_T = 6, BURN_T = 16, SOUP_T = 8, SOUP_BURN = 22, CHOPS = 5;

const tx = c => (c - (COLS - 1) / 2) * T;
const tz = r => (r - (ROWS - 1) / 2) * T;

// ---------- item models ----------
function itemModel(it) {
  const g = new THREE.Group();
  if (!it) return g;
  if (it.k === 'tomato') {
    if (it.s === 'raw') { const b = ball(0.55, 0xff4d4d, { rough: 0.35 }, 14); b.position.y = 0.5; b.scale.y = 0.85; g.add(b, at(cone(0.25, 0.2, 0x3fae4f, 5), 0, 0.98, 0)); }
    else [[-0.3, 0], [0.3, 0.05], [0, -0.3]].forEach(([x, z]) => { const s = cyl(0.36, 0.36, 0.14, 0xff4d4d, 12, { rough: 0.4 }); s.position.set(x, 0.12, z); g.add(s); g.add(at(cyl(0.26, 0.26, 0.15, 0xffb3a8, 10), x, 0.13, z)); });
  } else if (it.k === 'lettuce') {
    if (it.s === 'raw') { const b = blob(0.6, 0x7ad35b, 1); b.position.y = 0.55; g.add(b, at(blob(0.42, 0x9be37a, 1), 0.1, 0.8, 0.1)); }
    else for (let i = 0; i < 5; i++) { const l = blob(0.28, i % 2 ? 0x7ad35b : 0x9be37a, 0); l.scale.y = 0.35; l.position.set(Math.cos(i * 1.3) * 0.35, 0.12, Math.sin(i * 1.3) * 0.35); g.add(l); }
  } else if (it.k === 'bun') {
    const top = ball(0.6, 0xf0a63c, { rough: 0.5 }, 14); top.scale.y = 0.55; top.position.y = 0.55; g.add(top);
    g.add(at(cyl(0.6, 0.6, 0.25, 0xf0a63c, 14), 0, 0.15, 0));
  } else if (it.k === 'patty') {
    const c = it.s === 'raw' ? 0xff8aa0 : it.s === 'cooked' ? 0x8a4b2a : 0x2d2522;
    g.add(at(cyl(0.6, 0.6, 0.26, c, 14, { rough: 0.6 }), 0, 0.16, 0));
  } else if (it.k === 'plate') {
    g.add(at(cyl(0.95, 0.75, 0.14, 0xffffff, 20, { rough: 0.25 }), 0, 0.08, 0));
    const has = p => it.parts.includes(p);
    let y = 0.15;
    if (has('soup')) { g.add(at(cyl(0.7, 0.5, 0.5, 0xffffff, 16, { rough: 0.3 }), 0, 0.4, 0), at(cyl(0.62, 0.62, 0.06, 0xff7043, 16), 0, 0.62, 0)); }
    if (has('bun')) { g.add(at(cyl(0.6, 0.6, 0.22, 0xf0a63c, 14), 0, y + 0.1, 0)); y += 0.22; }
    if (has('patty')) { g.add(at(cyl(0.62, 0.62, 0.22, 0x8a4b2a, 14), 0, y + 0.1, 0)); y += 0.22; }
    if (has('bun') && has('patty')) { const top = ball(0.6, 0xf0a63c, {}, 14); top.scale.y = 0.55; top.position.y = y + 0.05; g.add(top); }
    if (has('lettuce')) for (let i = 0; i < 4; i++) { const l = blob(0.26, 0x7ad35b, 0); l.scale.y = 0.4; l.position.set(Math.cos(i * 1.6) * 0.32, y + 0.15, Math.sin(i * 1.6) * 0.32); g.add(l); }
    if (has('tomato')) [[0.2, 0.2], [-0.25, 0.05]].forEach(([x, z]) => g.add(at(cyl(0.26, 0.26, 0.12, 0xff4d4d, 10), x, y + 0.3, z)));
  }
  return g;
}
const choppable = it => it && (it.k === 'tomato' || it.k === 'lettuce') && it.s === 'raw';
function partOf(it) {
  if (!it) return null;
  if ((it.k === 'tomato' || it.k === 'lettuce') && it.s === 'cut') return it.k;
  if (it.k === 'bun') return 'bun';
  if (it.k === 'patty' && it.s === 'cooked') return 'patty';
  return null;
}
function fits(parts, add) {
  if (parts.includes(add)) return false;
  const next = [...parts, add];
  return Object.values(RECIPES).some(r => next.every(p => r.parts.includes(p)));
}
function matchRecipe(parts) {
  return Object.keys(RECIPES).find(k => { const r = RECIPES[k].parts; return r.length === parts.length && r.every(p => parts.includes(p)); });
}

export default {
  id: 'kitchen',
  title: 'Kitchen Rush',
  blurb: 'Cook and serve orders together before time runs out.',
  layout: 'pad',
  hint: 'Stick moves. A grabs and drops. B chops, or dashes.',
  make(ctx) {
    const { stage, tags, hud, banner, buzz, status, finish, SFX } = ctx;
    const scene = stage.newScene({ skyTop: '#73c4ff', skyBottom: '#fff1dc', fogNear: 130, fogFar: 300, shadowSize: 34 });
    const fx = makeFx(scene);
    stage.sun.position.set(-40, 90, 50);

    // ---- outdoors around the kitchen ----
    const lawn = ground(300, 220, 0x7cc35f);
    lawn.position.y = -0.6;
    scene.add(lawn);
    const W = COLS * T, D = ROWS * T;
    scene.add(at(rbox(W + 3, 0.9, D + 3, 0xe9d6b8, 0.3), 0, -0.45, 0));
    for (let i = 0; i < 46; i++) {
      const a = rand(0, Math.PI * 2), rx = W / 2 + rand(8, 60), rz = D / 2 + rand(8, 50);
      const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
      const r = Math.random();
      scene.add(at(r < 0.45 ? tree(rand(0.9, 1.3)) : r < 0.75 ? pine(rand(0.9, 1.3)) : bush(rand(1, 1.5)), x, -0.6, z));
    }
    for (let i = 0; i < 40; i++) { const a = rand(0, 6.28); scene.add(at(flower(), Math.cos(a) * (W / 2 + rand(3, 20)), -0.6, Math.sin(a) * (D / 2 + rand(3, 16)))); }
    const lawnTufts = tufts(500, [-90, 90, -60, 60], (x, z) => Math.abs(x) < W / 2 + 2 && Math.abs(z) < D / 2 + 2);
    lawnTufts.position.y = -0.6;
    scene.add(lawnTufts);
    for (let i = 0; i < 4; i++) { const c = cloud(); c.position.set(rand(-80, 80), rand(30, 40), rand(-90, -40)); scene.add(c); }
    // string lights over the kitchen
    const bulbs = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i <= 14; i++) {
      const x = -W / 2 + (i / 14) * W, z = s ? D / 2 + 1.5 : -D / 2 - 1.5;
      const b = ball(0.22, [0xffc22e, 0xff5a5f, 0x3b9dff, 0x22c993][i % 4], { emissive: [0xffc22e, 0xff5a5f, 0x3b9dff, 0x22c993][i % 4], ei: 0.5 }, 8);
      b.position.set(x, 7.2 - Math.sin((i / 14) * Math.PI) * 0.9, z); b.castShadow = false;
      scene.add(b); bulbs.push(b);
    }
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => scene.add(at(cyl(0.18, 0.22, 7.6, 0x8a5a36, 8), sx * (W / 2 + 0.2), 3.6, sz * (D / 2 + 1.5))));

    // ---- floor ----
    const floorA = mat(0xfff3df, { rough: 0.9 }), floorB = mat(0xffdcb0, { rough: 0.9 });
    const fgeo = new THREE.BoxGeometry(T, 0.2, T);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const f = new THREE.Mesh(fgeo, (r + c) % 2 ? floorA : floorB);
      f.position.set(tx(c), -0.1, tz(r)); f.receiveShadow = true;
      scene.add(f);
    }

    // ---- tiles ----
    const tiles = [];
    const CAB = 0x6fb7c9, TOP = 0xfff6e6;
    function counterBase(c, r, top = TOP, cab = CAB) {
      const g = group(at(rbox(T - 0.1, 1.9, T - 0.1, cab, 0.25), 0, 0.95, 0), at(rbox(T, 0.3, T, top, 0.12), 0, 2.0, 0));
      g.add(at(box(T - 0.8, 0.08, 0.05, 0xffffff, { rough: 0.4 }), 0, 1.6, T / 2 - 0.02));
      g.position.set(tx(c), 0, tz(r));
      scene.add(g);
      return g;
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = MAP[r][c];
      if (ch === '.') continue;
      const t = { c, r, ch, item: null, chop: 0, cook: 0, pot: null, holder: null };
      let g;
      if (ch === '#') g = counterBase(c, r);
      else if (ch === 'T' || ch === 'L' || ch === 'B' || ch === 'M') {
        g = counterBase(c, r, 0xd9a066, 0xb87a45);
        const crate = group(at(rbox(2.3, 0.9, 2.3, 0xc98b52, 0.12), 0, 2.55, 0));
        [-0.6, 0.6].forEach(o => crate.add(at(box(2.34, 0.14, 0.2, 0x8a5a36), 0, 2.4 + (o > 0 ? 0.4 : 0), 0)));
        const kind = { T: 'tomato', L: 'lettuce', B: 'bun', M: 'patty' }[ch];
        for (let i = 0; i < 3; i++) { const m = itemModel({ k: kind, s: 'raw' }); m.scale.setScalar(0.75); m.position.set(-0.55 + i * 0.55, 2.85, (i % 2) * 0.4 - 0.2); crate.add(m); }
        g.add(crate);
        t.give = kind;
      } else if (ch === 'C') {
        g = counterBase(c, r);
        g.add(at(rbox(2.2, 0.18, 1.7, 0xe6b98a, 0.08), 0, 2.24, 0));
        const knife = group(at(box(0.18, 0.06, 1.1, 0xdfe6ef, { metal: 0.6, rough: 0.25 }), 0, 0, 0), at(rbox(0.22, 0.14, 0.6, 0x1f2a44, 0.05), 0, 0, -0.8));
        knife.position.set(0.85, 2.38, 0.2); knife.rotation.y = 0.5;
        g.add(knife);
        t.bar = true;
      } else if (ch === 'S' || ch === 'P') {
        g = counterBase(c, r, 0x4b5878, 0x3b4660);
        g.add(at(cyl(0.95, 0.95, 0.05, 0x1f2a44, 20), 0, 2.18, 0));
        const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 6, 24), new THREE.MeshStandardMaterial({ color: 0x5a3a33, emissive: 0xff4010, emissiveIntensity: 0, roughness: 0.6 }));
        ringM.rotation.x = Math.PI / 2; ringM.position.y = 2.22; g.add(ringM);
        t.flame = ringM;
        if (ch === 'S') {
          g.add(at(cyl(1.05, 0.95, 0.25, 0x2a2f3a, 20, { metal: 0.5, rough: 0.35 }), 0, 2.33, 0));
          const handle = at(rbox(0.25, 0.14, 1.4, 0x1f2a44, 0.06), 0, 2.4, 1.6);
          g.add(handle);
          t.bar = true;
        } else {
          const pot = group(at(cyl(1.05, 0.95, 1.2, 0xb9c3d6, 20, { metal: 0.55, rough: 0.3 }), 0, 2.8, 0));
          [-1.15, 1.15].forEach(x => pot.add(at(rbox(0.3, 0.18, 0.5, 0x1f2a44, 0.06), x, 3.2, 0)));
          const soup = cyl(0.95, 0.95, 0.1, 0xff7043, 20, { rough: 0.5 });
          soup.position.y = 2.4; soup.visible = false;
          pot.add(soup);
          g.add(pot);
          t.pot = { n: 0, cook: 0, done: false, burnt: false, soup };
          t.bar = true;
        }
      } else if (ch === 'D') {
        g = counterBase(c, r);
        for (let i = 0; i < 5; i++) g.add(at(cyl(0.95, 0.75, 0.12, 0xffffff, 20, { rough: 0.25 }), 0, 2.25 + i * 0.16, 0));
        t.give = 'plate';
      } else if (ch === 'W') {
        g = counterBase(c, r, 0xffc22e, 0xff8a3d);
        const aw = group();
        for (let i = 0; i < 5; i++) aw.add(at(box(T / 5, 0.12, 1.6, i % 2 ? 0xffffff : 0xff5a5f), -T / 2 + T / 10 + i * T / 5, 4.6, 0));
        aw.rotation.x = r === 0 ? 0.35 : -0.35; aw.position.z = r === 0 ? -0.6 : 0.6;
        g.add(aw, at(cyl(0.1, 0.1, 2.4, 0xffffff, 6), -T / 2 + 0.2, 3.4, r === 0 ? -1.2 : 1.2), at(cyl(0.1, 0.1, 2.4, 0xffffff, 6), T / 2 - 0.2, 3.4, r === 0 ? -1.2 : 1.2));
        g.add(at(cone(0.35, 0.35, 0xffd23f, 14, { metal: 0.6, rough: 0.2 }), 0.8, 2.35, 0.6));
        t.serve = true;
      } else if (ch === 'X') {
        g = counterBase(c, r);
        g.add(at(cyl(0.9, 0.75, 0.25, 0x8892a6, 16, { metal: 0.3 }), 0, 2.25, 0), at(cyl(0.95, 0.95, 0.08, 0x5c6680, 16), 0, 2.4, 0));
        t.bin = true;
      }
      t.g = g;
      t.slot = new THREE.Group();
      t.slot.position.set(tx(c), 2.2, tz(r));
      scene.add(t.slot);
      if (t.bar) { t.barTag = tags.add(t.slot, '<i></i>', 'bar', 2.2); t.barTag.hide = true; }
      tiles.push(t);
    }
    const tileAt = (c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS) ? { ch: '#' } : tiles.find(t => t.c === c && t.r === r) || null;
    const solid = (c, r) => !!tileAt(c, r);
    function setItem(t, it) {
      t.item = it;
      t.slot.clear();
      if (it) t.slot.add(itemModel(it));
      if (t.ch === 'S' && it) t.slot.position.y = 2.45; else t.slot.position.y = 2.2;
    }

    // ---- chefs ----
    const spawns = [[3, 2], [11, 2], [3, 5], [11, 5]];
    const chefs = ctx.players.map((p, i) => {
      const m = Object.assign(person(p.color.c, 'chef'), {});
      m.root.position.set(tx(spawns[i][0]), 0, tz(spawns[i][1]));
      scene.add(m.root);
      const tag = tags.add(m.root, p.name, '', 4.1);
      tag.el.style.setProperty('--pc', p.color.hex);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(T + 0.1, 0.12, T + 0.1), new THREE.MeshBasicMaterial({ color: p.color.c, transparent: true, opacity: 0.55 }));
      hl.visible = false;
      scene.add(hl);
      return { p, m, x: m.root.position.x, z: m.root.position.z, face: Math.PI, vx: 0, vz: 0, hold: null, dash: 0, walk: 0, hl, target: null, act: 0 };
    });
    function setHold(ch, it) {
      ch.hold = it;
      ch.m.hand.clear();
      if (it) { const mm = itemModel(it); mm.scale.setScalar(0.9); ch.m.hand.add(mm); }
      status(ch.p, it ? holdName(it) : 'Hands free', { holding: it ? iconKey(it) : null });
    }
    const holdName = it => it.k === 'plate' ? (it.parts.length ? `Plate: ${it.parts.join(' + ')}` : 'Empty plate') : `${it.s === 'cut' ? 'Chopped ' : it.s === 'cooked' ? 'Cooked ' : it.s === 'burnt' ? 'Burnt ' : ''}${it.k}`;
    const iconKey = it => it.k === 'plate' ? (matchRecipe(it.parts) || 'plate') : it.k === 'patty' ? (it.s === 'raw' ? 'meat' : it.s === 'cooked' ? 'patty' : 'burnt') : it.s === 'cut' ? it.k + 'Cut' : it.k;

    // ---- orders ----
    hud.innerHTML = `<div class="orders"></div><div class="pill timer">3:00</div><div class="pill score">${ICON.coin}<span>0</span></div>`;
    const ordersEl = hud.querySelector('.orders'), timerEl = hud.querySelector('.timer'), scoreEl = hud.querySelector('.score span');
    const G = { t: 0, left: ROUND, score: 0, orders: [], next: 4, phase: 'count', served: 0, missed: 0, shown: -1 };
    let oid = 0;
    function addOrder() {
      const keys = Object.keys(RECIPES);
      const k = G.served < 1 && G.orders.length === 0 ? 'salad' : pick(keys);
      const r = RECIPES[k];
      const el = document.createElement('div');
      el.className = 'order';
      el.innerHTML = `<div class="t" style="width:100%"></div><h4>${r.name}</h4><div class="parts">${ICON[k]}<span style="flex:1"></span>${r.parts.map(p => ICON[PART_ICON[p]]).join('')}</div>`;
      ordersEl.appendChild(el);
      G.orders.push({ id: oid++, k, t: r.time, max: r.time, el });
      SFX.tick();
    }
    function serve(ch, t) {
      const k = matchRecipe(ch.hold.parts);
      const o = k && G.orders.find(q => q.k === k);
      if (!o) { SFX.bad(); buzz(ch.p, 200); banner('Not on the order list', true); return; }
      const pts = RECIPES[k].pts + Math.round((o.t / o.max) * 10);
      G.score += pts; G.served++;
      o.el.remove();
      G.orders.splice(G.orders.indexOf(o), 1);
      setHold(ch, null);
      fx.spawn('star', tx(t.c), 3, tz(t.r), 0xffc22e, 16);
      SFX.good(); buzz(ch.p, 120);
      scoreEl.textContent = G.score;
      if (G.orders.length < 2) G.next = Math.min(G.next, 2);
    }

    // ---- interaction ----
    function front(ch) {
      const fx_ = Math.sin(ch.face), fz = Math.cos(ch.face);
      for (const d of [1.9, 2.6]) {
        const c = Math.round(ch.x / T + (COLS - 1) / 2 + fx_ * d / T), r = Math.round(ch.z / T + (ROWS - 1) / 2 + fz * d / T);
        const t = tileAt(c, r);
        if (t && t.g) return t;
      }
      return null;
    }
    function grab(ch) {
      const t = ch.target;
      if (!t) return;
      const h = ch.hold;
      if (!h) {
        if (t.give) { setHold(ch, t.give === 'plate' ? { k: 'plate', parts: [] } : { k: t.give, s: 'raw' }); SFX.pop(); return; }
        if (t.item) { setHold(ch, t.item); setItem(t, null); t.chop = 0; t.cook = 0; SFX.pop(); return; }
        return;
      }
      if (t.bin) {
        if (h.k === 'plate') { h.parts = []; setHold(ch, h); } else setHold(ch, null);
        fx.spawn('puff', tx(t.c), 2.6, tz(t.r), 0x9aa7c0, 4); SFX.drop(); return;
      }
      if (t.pot) {
        const pot = t.pot;
        if (h.k === 'tomato' && h.s === 'cut' && pot.n < 3 && !pot.done && !pot.burnt) { pot.n++; setHold(ch, null); SFX.drop(); fx.spawn('puff', tx(t.c), 3.4, tz(t.r), 0xff7043, 3); return; }
        if (h.k === 'plate' && pot.done && !pot.burnt && h.parts.length === 0) { h.parts = ['soup']; setHold(ch, h); pot.n = 0; pot.cook = 0; pot.done = false; SFX.pop(); return; }
        if (h.k === 'plate' && pot.burnt) { return; }
        return;
      }
      if (t.serve) { if (h.k === 'plate' && h.parts.length) serve(ch, t); return; }
      if (t.give) { if (h.k === t.give && (h.k !== 'plate' || !h.parts.length) && h.s !== 'cut') { setHold(ch, null); SFX.drop(); } return; }
      if (h.k === 'plate' && t.item) {
        const part = partOf(t.item);
        if (part && fits(h.parts, part)) { h.parts.push(part); setHold(ch, h); setItem(t, null); t.cook = 0; t.chop = 0; SFX.pop(); }
        return;
      }
      if (t.item && t.item.k === 'plate') {
        const part = partOf(h);
        if (part && fits(t.item.parts, part)) { t.item.parts.push(part); setItem(t, t.item); setHold(ch, null); SFX.pop(); }
        return;
      }
      if (t.item) return;
      if (t.ch === 'S' && h.k !== 'patty') return;
      if (t.ch === 'C' && !choppable(h) && h.k !== 'plate') { /* allow resting things on boards too */ }
      setItem(t, h); setHold(ch, null); t.chop = 0; t.cook = h.k === 'patty' ? ({ raw: 0, cooked: COOK_T, burnt: BURN_T }[h.s]) : 0;
      SFX.drop();
    }
    function chop(ch) {
      const t = ch.target;
      if (t && t.ch === 'C' && choppable(t.item)) {
        t.chop++;
        ch.act = 0.18;
        SFX.chop();
        fx.spawn('puff', tx(t.c), 2.6, tz(t.r), t.item.k === 'tomato' ? 0xff6b6b : 0x8fe06d, 2);
        if (t.chop >= CHOPS) { t.item.s = 'cut'; setItem(t, t.item); t.chop = 0; SFX.pop(); buzz(ch.p, 60); }
        else buzz(ch.p, 20);
        return;
      }
      if (ch.dash <= 0) { ch.dash = 0.22; fx.spawn('puff', ch.x, 0.4, ch.z, 0xffffff, 3); }
    }

    // ---- camera ----
    stage.onResize = () => stage.frame(0, 1.5, W + 6, D + 10, 1.02, 1.04);
    stage.onResize();

    function move(ch, dt) {
      const i = ch.p.input;
      let ix = i.x, iz = -i.y;
      const mag = Math.hypot(ix, iz);
      if (mag < 0.15) { ix = 0; iz = 0; }
      const sp = (ch.dash > 0 ? 24 : 10.5) * Math.min(1, mag * 1.2);
      if (ch.dash > 0) { ch.dash -= dt; ix = Math.sin(ch.face); iz = Math.cos(ch.face); }
      const n = Math.hypot(ix, iz) || 1;
      const wantVx = (ix / n) * (ch.dash > 0 ? 24 : sp), wantVz = (iz / n) * (ch.dash > 0 ? 24 : sp);
      ch.vx = lerp(ch.vx, wantVx, Math.min(1, dt * 14));
      ch.vz = lerp(ch.vz, wantVz, Math.min(1, dt * 14));
      if (mag > 0.15 || ch.dash > 0) ch.face = angLerp(ch.face, Math.atan2(ix, iz), Math.min(1, dt * 16));
      const R = 0.95;
      // move per axis against tiles
      const tryMove = (nx, nz) => {
        const c0 = Math.floor((nx - R) / T + COLS / 2), c1 = Math.floor((nx + R) / T + COLS / 2);
        const r0 = Math.floor((nz - R) / T + ROWS / 2), r1 = Math.floor((nz + R) / T + ROWS / 2);
        for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (solid(c, r)) return false;
        return true;
      };
      const nx = ch.x + ch.vx * dt;
      if (tryMove(nx, ch.z)) ch.x = nx; else ch.vx = 0;
      const nz = ch.z + ch.vz * dt;
      if (tryMove(ch.x, nz)) ch.z = nz; else ch.vz = 0;
      ch.walk += Math.hypot(ch.vx, ch.vz) * dt;
      // safety: if a dash punched the chef inside a station, step back out
      const cc = Math.round(ch.x / T + (COLS - 1) / 2), cr = Math.round(ch.z / T + (ROWS - 1) / 2);
      if (solid(cc, cr)) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!solid(cc + dc, cr + dr)) { ch.x = tx(cc + dc); ch.z = tz(cr + dr); ch.vx = ch.vz = 0; break; }
    }

    const game = {
      fx,
      press(p, btn) {
        if (G.phase !== 'play') return;
        const ch = chefs.find(c => c.p === p);
        if (!ch) return;
        ch.target = front(ch);
        if (btn === 'a') grab(ch); else chop(ch);
      },
      update(dt, t) {
        G.t += dt;
        if (G.phase === 'count') {
          const k = Math.floor(G.t);
          if (k !== G.shown && k < 3) { G.shown = k; banner(['Ready', 'Set', 'Cook!'][k], true); SFX.tick(); }
          if (G.t >= 2.6) { G.phase = 'play'; addOrder(); addOrder(); chefs.forEach(c => setHold(c, null)); }
        } else if (G.phase === 'play') {
          G.left -= dt;
          G.next -= dt;
          if (G.next <= 0 && G.orders.length < 5) { addOrder(); G.next = ctx.players.length > 2 ? 14 : 18; }
          if (G.next <= 0) G.next = 4;
          for (let i = G.orders.length - 1; i >= 0; i--) {
            const o = G.orders[i];
            o.t -= dt;
            const f = o.t / o.max;
            const bar = o.el.querySelector('.t');
            bar.style.width = (f * 100).toFixed(1) + '%';
            bar.className = 't' + (f < 0.25 ? ' low' : f < 0.5 ? ' mid' : '');
            if (o.t <= 0) { G.score = Math.max(0, G.score - 10); G.missed++; o.el.remove(); G.orders.splice(i, 1); SFX.bad(); banner('Order missed', true); scoreEl.textContent = G.score; }
          }
          if (G.left <= 0) {
            G.phase = 'over'; G.left = 0;
            banner("Time's up!", true);
            const n = ctx.players.length, k = n >= 3 ? 1.35 : n === 2 ? 1.1 : 0.85;
            const stars = G.score >= 160 * k ? 3 : G.score >= 100 * k ? 2 : G.score >= 40 * k ? 1 : 0;
            setTimeout(() => finish({ title: stars >= 2 ? 'Kitchen heroes!' : stars === 1 ? 'Nice cooking' : 'Keep practising', stars, big: `${G.score} coins · ${G.served} served · ${G.missed} missed` }), 1400);
          }
          const s = Math.ceil(G.left);
          timerEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          timerEl.classList.toggle('low', G.left < 20);
        }
        // stations
        tiles.forEach(tl => {
          if (tl.ch === 'S') {
            const on = tl.item && tl.item.k === 'patty';
            tl.flame.material.emissiveIntensity = on ? 0.9 + Math.sin(t * 12) * 0.2 : 0;
            if (on && G.phase === 'play') {
              tl.cook += dt;
              const s = tl.cook >= BURN_T ? 'burnt' : tl.cook >= COOK_T ? 'cooked' : 'raw';
              if (s !== tl.item.s) { tl.item.s = s; setItem(tl, tl.item); if (s === 'cooked') SFX.pop(); if (s === 'burnt') { SFX.bad(); fx.spawn('puff', tx(tl.c), 3, tz(tl.r), 0x333333, 8); } }
              if (Math.random() < dt * (tl.item.s === 'burnt' ? 14 : 5)) fx.spawn('puff', tx(tl.c) + rand(-0.5, 0.5), 2.8, tz(tl.r), tl.item.s === 'burnt' ? 0x444444 : 0xffffff);
              tl.barTag.hide = tl.item.s !== 'raw';
              tl.barTag.el.firstChild.style.width = clamp(tl.cook / COOK_T, 0, 1) * 100 + '%';
              if (tl.cook > COOK_T + 4 && tl.item.s === 'cooked') { tl.barTag.hide = false; tl.barTag.el.firstChild.style.width = '100%'; tl.barTag.el.firstChild.style.background = Math.sin(t * 14) > 0 ? '#ff5a5f' : '#ffc22e'; }
              else tl.barTag.el.firstChild.style.background = '';
            } else tl.barTag.hide = true;
          } else if (tl.pot) {
            const pot = tl.pot;
            pot.soup.visible = pot.n > 0;
            pot.soup.position.y = 2.35 + pot.n * 0.17;
            pot.soup.material = mat(pot.burnt ? 0x2d2522 : pot.done ? 0xff7043 : 0xff9a7a, { rough: 0.5 });
            tl.flame.material.emissiveIntensity = pot.n === 3 ? 0.9 + Math.sin(t * 12) * 0.2 : 0;
            if (pot.n === 3 && G.phase === 'play') {
              pot.cook += dt;
              if (!pot.done && pot.cook >= SOUP_T) { pot.done = true; SFX.pop(); }
              if (!pot.burnt && pot.cook >= SOUP_BURN) { pot.burnt = true; SFX.bad(); }
              if (Math.random() < dt * 6) fx.spawn('puff', tx(tl.c) + rand(-0.4, 0.4), 3.6, tz(tl.r), pot.burnt ? 0x444444 : 0xffffff);
            }
            if (pot.burnt && pot.cook > SOUP_BURN + 3) { pot.n = 0; pot.cook = 0; pot.done = false; pot.burnt = false; }
            tl.barTag.hide = pot.n === 0 || (pot.done && pot.cook < SOUP_BURN - 6);
            tl.barTag.el.firstChild.style.width = (pot.n < 3 ? pot.n / 3 : clamp(pot.cook / SOUP_T, 0, 1)) * 100 + '%';
            tl.barTag.el.firstChild.style.background = pot.done ? (Math.sin(t * 14) > 0 ? '#ff5a5f' : '#ffc22e') : pot.n < 3 ? '#ff7043' : '';
          } else if (tl.ch === 'C') {
            tl.barTag.hide = !(tl.chop > 0 && choppable(tl.item));
            tl.barTag.el.firstChild.style.width = (tl.chop / CHOPS) * 100 + '%';
          }
        });
        // chefs
        chefs.forEach(ch => {
          if (G.phase === 'play') move(ch, dt);
          const s = Math.hypot(ch.vx, ch.vz);
          ch.m.root.position.set(ch.x, 0, ch.z);
          ch.m.root.rotation.y = ch.face;
          ch.m.body.position.y = Math.abs(Math.sin(ch.walk * 1.1)) * 0.25 * clamp(s / 8, 0, 1);
          ch.m.body.rotation.z = Math.sin(ch.walk * 1.1) * 0.08 * clamp(s / 8, 0, 1);
          ch.m.body.rotation.x = clamp(s / 10, 0, 1) * 0.12 + (ch.act > 0 ? 0.3 : 0);
          if (ch.act > 0) ch.act -= dt;
          ch.m.hands.forEach((h, k) => { h.position.z = ch.hold ? 0.75 : 0.2 + Math.sin(ch.walk * 1.1 + k * Math.PI) * 0.25 * clamp(s / 8, 0, 1); h.position.y = ch.hold ? 1.4 : 1.15; });
          ch.target = G.phase === 'play' ? front(ch) : null;
          ch.hl.visible = !!ch.target;
          if (ch.target) ch.hl.position.set(tx(ch.target.c), 2.22 + (ch.target.ch === 'S' || ch.target.ch === 'P' ? 0.05 : 0), tz(ch.target.r));
        });
        // chefs bump each other
        for (let a = 0; a < chefs.length; a++) for (let b = a + 1; b < chefs.length; b++) {
          const A = chefs[a], B = chefs[b], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
          if (d > 0 && d < 1.9) { const p = (1.9 - d) / 2; A.x -= dx / d * p; A.z -= dz / d * p; B.x += dx / d * p; B.z += dz / d * p; }
        }
        bulbs.forEach((b, i) => b.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.08));
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
    return game;
  },
};
