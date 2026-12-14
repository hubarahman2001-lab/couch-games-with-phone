/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// The TV / laptop side: room, lobby, players, game loop, results.
import { THREE, createStage, COLORS, makeFx, makeTags, SFX, clamp, rand, ground, tree, pine, bush, rock, flower, cloud, chicken, pig, at, cyl } from './kit.js';
import { ICON, ART } from './icons.js';
import { carModel } from './games/race.js';
import race from './games/race.js';
import kitchen from './games/kitchen.js';
import garden from './games/garden.js';
import sumo from './games/sumo.js';
import paint from './games/paint.js';
import doodle from './games/doodle.js';
import boat from './games/boat.js';
import crane from './games/crane.js';

const $ = s => document.querySelector(s);
const ls = { get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} } };
const MIN = { race: 1, kitchen: 1, garden: 1, boat: 1, sumo: 2, paint: 2, doodle: 2, crane: 1 };
const GAMES = { race, kitchen, garden, sumo, paint, doodle, boat, crane };
const ORDER = ['race', 'kitchen', 'garden', 'boat', 'sumo', 'paint', 'doodle', 'crane'];

const stage = createStage($('#gl'));
const tags = makeTags($('#tags'), stage.camera);
let fx = null;

const players = [null, null, null, null];
const S = { mode: 'lobby', sel: 'race', workout: false, game: null, room: null, net: null, lastResult: null, scores: {}, countdown: false };

// ---------------- players ----------------
function active() { return players.filter(p => p); }
function leader() { return active()[0] || null; }
function blankInput() { return { x: 0, y: 0, a: false, b: false, aN: 0, bN: 0, tilt: 0, shk: 0, hasTilt: false }; }

function stateFor(p) {
  const g = S.game ? GAMES[S.gameId] : null;
  return {
    t: 'state', mode: S.mode, game: S.sel, leader: leader() === p, workout: S.workout,
    layout: S.mode === 'play' && g ? g.layout : null,
    hint: S.mode === 'play' && g ? g.hint : '',
    tap: S.mode === 'play' && g ? g.tap || '' : '',
    count: active().length,
  };
}
function syncPhones() { active().forEach(p => S.net && S.net.send(p.conn, stateFor(p))); }
function buzz(p, ms = 40) { if (p && S.net) S.net.send(p.conn, { t: 'buzz', ms }); }
function status(p, text, extra) { if (p && S.net) S.net.send(p.conn, Object.assign({ t: 'stat', text }, extra || {})); }
function addScore(p, n) { const s = S.scores[p.id] || (S.scores[p.id] = { name: p.name, pts: 0, hex: p.color.hex }); s.pts += n; s.name = p.name; s.hex = p.color.hex; saveScores(); }
function saveScores() { if (S.room) ls.set('pp-scores-' + S.room, JSON.stringify(S.scores)); }
function loadScores() { try { S.scores = JSON.parse(ls.get('pp-scores-' + S.room)) || {}; } catch (_) { S.scores = {}; } }
function standingsHtml() { const st = Object.values(S.scores).sort((a, b) => b.pts - a.pts); if (!st.length) return ''; return `<div class="standings"><h4>Session standings</h4>${st.map((s, i) => `<div class="st-row"><span class="st-n">${i + 1}</span><span class="st-name" style="--pc:${s.hex}">${s.name}</span><span class="st-pts">${s.pts}</span></div>`).join('')}</div>`; }
function confetti() { const cv = $('#confetti'); if (!cv) return; const x = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight; const cols = ['#ffc22e', '#ff5a5f', '#3b9dff', '#22c993', '#b48cff']; const P = Array.from({ length: 150 }, () => ({ x: Math.random() * cv.width, y: rand(-cv.height * 0.1, cv.height * 0.5), vx: rand(-60, 60), vy: rand(55, 160), r: rand(7, 15), c: cols[Math.floor(Math.random() * cols.length)], a: rand(0, 6.28), va: rand(-7, 7) })); const t0 = performance.now(); let lt = t0; (function fr(now) { const dt = Math.min(0.05, (now - lt) / 1000); lt = now; x.clearRect(0, 0, cv.width, cv.height); P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; p.a += p.va * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); x.restore(); }); if (now - t0 < 2800) requestAnimationFrame(fr); else x.clearRect(0, 0, cv.width, cv.height); })(performance.now()); }
let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
const MUSIC = { on: false, want: false, timer: null, step: 0, notes: [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33], voice(a, f, d, v, type) { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05); }, start() { if (this.on) return; const a = SFX.ctx(); if (!a) return; this.on = true; this.timer = setInterval(() => { const a2 = SFX.ctx(); if (!a2) return; const f = this.notes[this.step % this.notes.length]; this.voice(a2, f, 0.5, 0.04); if (this.step % 4 === 0) this.voice(a2, f / 2, 0.9, 0.035, 'sine'); this.step++; }, 430); }, stop() { this.on = false; clearInterval(this.timer); this.timer = null; } };

function onData(conn, d) {
  if (!d || typeof d !== 'object') return;
  let p = active().find(q => q.conn === conn);
  if (d.t === 'hi') {
    const name = String(d.name || '').replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Player';
    let slot = players.findIndex(q => q && q.id === d.id);
    if (slot < 0) slot = players.findIndex(q => !q);
    if (slot < 0) { S.net.send(conn, { t: 'full' }); return; }
    const old = players[slot];
    if (old && old.dropT) clearTimeout(old.dropT);
    p = players[slot] = { slot, id: d.id, name, conn, color: COLORS[slot], input: old ? old.input : blankInput(), gone: false };
    S.net.send(conn, { t: 'you', slot, name, color: COLORS[slot].hex, colorName: COLORS[slot].name });
    SFX.join();
    renderSlots();
    lobbyCars();
    syncPhones();
    if (S.game && S.game.rejoin) S.game.rejoin(p);
    return;
  }
  if (!p) return;
  if (d.t === 'in') {
    const i = p.input;
    const aPress = d.aN > i.aN, bPress = d.bN > i.bN;
    i.x = clamp(+d.x || 0, -1, 1); i.y = clamp(+d.y || 0, -1, 1);
    i.a = !!d.a; i.b = !!d.b; i.aN = d.aN | 0; i.bN = d.bN | 0;
    if (typeof d.tilt === 'number') { i.tilt = clamp(d.tilt, -1, 1); i.hasTilt = !!d.useTilt; }
    if (typeof d.shk === 'number') { if (d.shk > i.shk && S.game && S.game.shake) S.game.shake(p, d.shk - i.shk); i.shk = d.shk; }
    if (S.mode === 'play' && S.game && !S.countdown) {
      if (aPress && S.game.press) S.game.press(p, 'a');
      if (bPress && S.game.press) S.game.press(p, 'b');
    }
    return;
  }
  if (S.mode === 'play' && S.game && S.game.msg && ['stroke', 'clear', 'guess', 'skip'].includes(d.t)) { S.game.msg(p, d); return; }
  if (d.t === 'ready') { p.ready = !!d.v; renderSlots(); syncPhones(); return; }
  const isLead = leader() === p;
  if (d.t === 'pick' && isLead && GAMES[d.g] && S.mode !== 'play') { S.sel = d.g; renderCards(); syncPhones(); SFX.pop(); }
  if (d.t === 'cmd' && isLead) {
    if (d.c === 'start' && S.mode === 'lobby') startGame(S.sel);
    if (d.c === 'again' && S.mode === 'results') startGame(S.gameId);
    if (d.c === 'menu' && S.mode === 'results') toLobby();
    if (d.c === 'workout') { S.workout = !!d.v; renderCards(); syncPhones(); }
    if (d.c === 'quit' && S.mode === 'play') toLobby();
  }
}
function onLeave(conn) {
  const p = active().find(q => q.conn === conn);
  if (!p) return;
  if (S.mode === 'play') { p.gone = true; p.input = blankInput(); return; }
  p.gone = true;
  renderSlots();
  clearTimeout(p.dropT);
  p.dropT = setTimeout(() => { if (players[p.slot] === p) { players[p.slot] = null; renderSlots(); lobbyCars(); syncPhones(); } }, 8000);
}

// ---------------- lobby UI ----------------
const PERSON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="#fff" stroke="#1f2a44" stroke-width="2"/><path d="M4.5 21c0-4.4 3.4-7 7.5-7s7.5 2.6 7.5 7z" fill="#fff" stroke="#1f2a44" stroke-width="2"/></svg>`;
let shownSlots = new Set();
function renderSlots() {
  const ol = $('#slots');
  ol.innerHTML = '';
  players.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'slot' + (p ? ' on' : '') + (p && !shownSlots.has(i) ? ' pop' : '') + (p && p.gone ? ' reco' : '');
    li.style.setProperty('--pc', COLORS[i].hex);
    li.innerHTML = p
      ? `<span class="dot">${PERSON}</span><span>${p.name}</span>${p.gone ? '<span class="reco-tag">reconnecting…</span>' : (i === leader()?.slot ? `<span class="crown" title="Picks the game">${ICON.crown}</span>` : (p.ready ? '<span class="ready-tag">ready</span>' : ''))}`
      : `<span class="dot"></span><span>Waiting for player ${i + 1}</span>`;
    ol.appendChild(li);
  });
  shownSlots = new Set(players.flatMap((p, i) => p ? [i] : []));
}
function renderCards() {
  const box = $('#gameCards');
  box.innerHTML = '';
  ORDER.forEach(id => {
    const g = GAMES[id];
    const b = document.createElement('button');
    b.className = 'game' + (S.sel === id ? ' sel' : '');
    b.innerHTML = `<span class="art">${ART[id]}</span><div class="g-body"><h3>${g.title}</h3><p>${g.blurb}</p>${MIN[id] > 1 ? `<span class="min-badge">Needs ${MIN[id]}+ players</span>` : ''}` +
      (id === 'race' ? `<label class="opt"><input type="checkbox" ${S.workout ? 'checked' : ''}> Workout race</label>` : '') + `</div>`;
    b.addEventListener('click', e => {
      if (e.target.closest('label')) return;
      if (S.sel === id) startGame(id); else { S.sel = id; renderCards(); syncPhones(); }
    });
    const cb = b.querySelector('input');
    if (cb) cb.addEventListener('change', () => { S.workout = cb.checked; syncPhones(); });
    box.appendChild(b);
  });
}
function joinUrl() {
  const u = new URL('phone.html', location.href);
  const ph = new URLSearchParams(location.search).get('peerhost');
  if (ph) u.searchParams.set('peerhost', ph);
  return u;
}
function showRoom(code) {
  S.room = code;
  ls.set('pp-host-room', code);
  loadScores();
  const u = joinUrl();
  u.searchParams.set('r', code);
  $('#code').innerHTML = [...code].map(c => `<span>${c}</span>`).join('');
  const short = joinUrl().href.replace(/^https?:\/\//, '').replace(/\?.*$/, '');
  $('#joinUrl').textContent = short; $('#joinUrl').href = joinUrl().href;
  $('#netState').textContent = 'Room open. Phones can join now.';
  $('#netState').classList.remove('bad');
  try {
    const qr = qrcode(0, 'M');
    qr.addData(u.href);
    qr.make();
    $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (_) { $('#qr').textContent = code; }
}

// ---------------- lobby 3D island ----------------
const L = { cars: [], critters: [], angle: 0 };
function buildLobby() {
  const sc = stage.newScene({ skyTop: '#6ec3ff', skyBottom: '#ffeacc', fogNear: 120, fogFar: 300, shadowSize: 50 });
  fx = makeFx(sc);
  const top = ground(120, 120, 0x86c95f);
  sc.add(top);
  // Road loop
  const road = new THREE.Mesh(new THREE.RingGeometry(13, 18, 64), new THREE.MeshStandardMaterial({ color: 0x5f6b86, roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.05; road.receiveShadow = true;
  sc.add(road);
  const dash = new THREE.Mesh(new THREE.RingGeometry(15.35, 15.65, 64, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  dash.rotation.x = -Math.PI / 2; dash.position.y = 0.07; sc.add(dash);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, c = i % 2 ? 0xffffff : 0xff5a5f;
    [12.6, 18.4].forEach(r => { const k = at(cyl(0.45, 0.45, 0.2, c, 6), Math.cos(a) * r, 0.1, Math.sin(a) * r); sc.add(k); });
  }
  // Centre: a little farm patch with critters
  const patch = new THREE.Mesh(new THREE.CircleGeometry(8, 32), new THREE.MeshStandardMaterial({ color: 0x9bd86b, roughness: 1 }));
  patch.rotation.x = -Math.PI / 2; patch.position.y = 0.03; patch.receiveShadow = true; sc.add(patch);
  sc.add(at(tree(1.2), 2, 0, -2));
  for (let i = 0; i < 12; i++) sc.add(at(flower(), rand(-6, 6), 0, rand(-6, 6)));
  L.critters = [chicken(), chicken(), pig()];
  L.critters.forEach((c, i) => { c.position.set(-3 + i * 2.5, 0, 3); c.userData = { a: rand(0, 6), r: 3 + i, s: rand(0.3, 0.6) }; sc.add(c); });
  // Outer ring of trees
  for (let i = 0; i < 70; i++) {
    const a = rand(0, Math.PI * 2), r = rand(22, 55);
    const t = Math.random() < 0.5 ? pine(rand(0.9, 1.4)) : Math.random() < 0.7 ? tree(rand(0.9, 1.3)) : bush(rand(1, 1.6));
    sc.add(at(t, Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  for (let i = 0; i < 14; i++) { const a = rand(0, 6.28), r = rand(20, 40); sc.add(at(rock(rand(0.6, 1.5)), Math.cos(a) * r, 0, Math.sin(a) * r)); }
  for (let i = 0; i < 6; i++) { const c = cloud(); c.position.set(rand(-90, 90), rand(28, 40), rand(-90, -20)); c.userData.v = rand(0.6, 1.4); sc.add(c); L.critters.push(c); }
  L.scene = sc;
  lobbyCars();
}
function lobbyCars() {
  if (!L.scene || S.mode !== 'lobby' && S.mode !== 'results') return;
  L.cars.forEach(c => L.scene.remove(c.m));
  L.cars = [];
  players.forEach((p, i) => {
    if (!p) return;
    const m = carModel(COLORS[i].c);
    m.scale.setScalar(0.85);
    L.scene.add(m);
    L.cars.push({ m, a: i * 1.4, r: i % 2 ? 14.2 : 16.8, v: 0.32 + i * 0.03, born: 0 });
    fx.spawn('star', Math.cos(i * 1.4) * 15, 1, Math.sin(i * 1.4) * 15, COLORS[i].c, 10);
  });
}
function updateLobby(dt, t) {
  L.angle += dt * 0.06;
  const R = 58;
  stage.camera.position.set(Math.sin(L.angle) * R, 30, Math.cos(L.angle) * R);
  stage.camera.lookAt(0, 0, 0);
  L.cars.forEach(c => {
    c.a += c.v * dt; c.born = Math.min(1, c.born + dt * 2);
    c.m.position.set(Math.cos(c.a) * c.r, 0, Math.sin(c.a) * c.r);
    c.m.rotation.y = -c.a;
    c.m.scale.setScalar(0.85 * (0.4 + 0.6 * c.born));
  });
  L.critters.forEach(c => {
    if (c.userData.v) { c.position.x += c.userData.v * dt; if (c.position.x > 110) c.position.x = -110; return; }
    const u = c.userData; u.a += u.s * dt;
    c.position.set(Math.cos(u.a) * u.r * 0.6, Math.abs(Math.sin(t * 6 + u.r)) * 0.15, Math.sin(u.a) * u.r * 0.6);
    c.rotation.y = -u.a;
  });
}

// ---------------- screens ----------------
function show(id) { ['#lobby', '#results'].forEach(s => $(s).classList.toggle('on', s === id)); }
function toLobby() {
  S.starting = false; clearTimeout(S.startT); $('#gameIntro').classList.remove('on');
  disposeGame();
  S.mode = 'lobby';
  $('#hud').classList.remove('on');
  $('#quitBtn').classList.add('hidden');
  // drop players who left during the game
  players.forEach((p, i) => { if (p && p.gone) players[i] = null; });
  active().forEach(p => p.ready = false);
  if (MUSIC.want) MUSIC.start();
  buildLobby();
  show('#lobby');
  renderSlots(); renderCards(); syncPhones();
}
function disposeGame() {
  if (S.game && S.game.dispose) S.game.dispose();
  S.game = null;
  tags.clear();
  $('#hud').innerHTML = '';
}
function banner(text, small = false) {
  const b = $('#banner');
  b.textContent = text;
  b.className = 'banner' + (small ? ' small' : '');
  void b.offsetWidth;
  b.classList.add('show');
}
function startGame(id) {
  if (!active().length) { $('#netState').textContent = 'Join with a phone first, then start.'; return; }
  if (active().length < (MIN[id] || 1)) { $('#netState').textContent = GAMES[id].title + ' needs ' + MIN[id] + ' or more players.'; return; }
  const notReady = active().filter(p => leader() !== p && !p.ready);
  if (notReady.length) { $('#netState').textContent = 'Waiting for everyone to tap Ready (' + (active().length - 1 - notReady.length) + '/' + (active().length - 1) + ').'; return; }
  if (S.starting) return;
  // show the game's intro card first, so nobody's surprised by a sudden start
  S.starting = true; S.sel = id; MUSIC.stop();
  $('#giArt').innerHTML = ART[id]; $('#giTitle').textContent = GAMES[id].title; $('#giHow').textContent = GAMES[id].hint || GAMES[id].blurb || '';
  show(null); $('#gameIntro').classList.add('on'); SFX.join();
  active().forEach(p => status(p, 'Get ready — ' + GAMES[id].title + '!'));
  clearTimeout(S.startT); S.startT = setTimeout(() => launchGame(id), 2600);
}
function launchGame(id) {
  S.starting = false; $('#gameIntro').classList.remove('on');
  if (!active().length) return toLobby();
  disposeGame();
  S.gameId = id; S.sel = id; S.mode = 'play';
  $('#hud').classList.add('on');
  $('#quitBtn').classList.remove('hidden');
  active().forEach(p => { p.input.x = 0; p.input.y = 0; });
  const ctx = { stage, tags, hud: $('#hud'), players: active(), banner, buzz, status, finish, workout: S.workout, SFX, send: (p, m) => S.net && S.net.send(p.conn, m) };
  S.game = GAMES[id].make(ctx);
  fx = S.game.fx || fx;
  syncPhones();
  S.countdown = true;
  ['3', '2', '1', 'Go!'].forEach((s, i) => setTimeout(() => { if (S.mode !== 'play' || S.gameId !== id) return; banner(s); if (i < 3) SFX.tick(); else { SFX.go(); S.countdown = false; } }, i * 700));
}
function finish(res) {
  if (S.mode !== 'play') return;
  S.mode = 'results';
  S.lastResult = res;
  $('#quitBtn').classList.add('hidden');
  $('#resTitle').textContent = res.title;
  let html = '';
  if (res.stars != null) html += `<div class="stars">${[0, 1, 2].map(i => i < res.stars ? ICON.star.replace('<svg', `<svg class="on" style="animation-delay:${0.25 + i * 0.25}s"`) : ICON.starOff).join('')}</div>`;
  if (res.big) html += `<p class="res-big">${res.big}</p>`;
  if (res.rows) html += `<div class="podium">${res.rows.map(r => `<div class="row" style="--pc:${r.p.color.hex}"><span class="n">${r.n}</span>${r.p.name}<span class="v">${r.v || ''}</span></div>`).join('')}</div>`;
  if (res.rows) res.rows.forEach((r, i) => r.p && addScore(r.p, [5, 3, 2, 1][i] || 0));
  html += standingsHtml();
  $('#resBody').innerHTML = html;
  setTimeout(() => { if (S.mode === 'results') { show('#results'); syncPhones(); if (res.rows || (res.stars != null && res.stars >= 2)) confetti(); } }, 1600);
  SFX.win();
}

// ---------------- buttons ----------------
$('#againBtn').addEventListener('click', () => startGame(S.gameId));
$('#menuBtn').addEventListener('click', toLobby);
$('#quitBtn').addEventListener('click', toLobby);
$('#soundBtn').addEventListener('click', e => { SFX.on = !SFX.on; e.currentTarget.classList.toggle('off', !SFX.on); });
$('#musicBtn').addEventListener('click', e => { MUSIC.want = !MUSIC.want; e.currentTarget.classList.toggle('on', MUSIC.want); if (MUSIC.want) MUSIC.start(); else MUSIC.stop(); });
$('#fsBtn').addEventListener('click', () => { const d = document; if (!d.fullscreenElement) d.documentElement.requestFullscreen?.(); else d.exitFullscreen?.(); });
document.addEventListener('pointerdown', () => { SFX.ctx(); keepAwake(); }, { once: true });

// ---------------- loop ----------------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (S.mode === 'lobby' || (S.mode === 'results' && !S.game)) updateLobby(dt, t);
  else if (S.game) S.game.update(dt, t);
  if (fx) fx.update(dt);
  tags.update();
  stage.render();
  requestAnimationFrame(loop);
}

// ---------------- start ----------------
buildLobby();
renderSlots();
renderCards();
requestAnimationFrame(loop);
if (window.NET) {
  S.net = NET.host({
    ready: showRoom,
    data: onData,
    leave: onLeave,
    error: e => { $('#netState').textContent = 'Could not open a room (' + (e.type || 'network') + '). Check the internet and reload.'; $('#netState').classList.add('bad'); },
  }, ls.get('pp-host-room'));
} else {
  $('#netState').textContent = 'Could not load the connection helper. Check the internet and reload.';
  $('#netState').classList.add('bad');
}
// For testing: window.PP lets a script add fake players without phones.
window.PP = { S, players, onData, startGame, toLobby, finish, MUSIC };
