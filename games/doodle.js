/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Doodle Guess: one phone draws a secret word, everyone else guesses on their phones.
import { THREE, rbox, box, cyl, ball, cone, at, group, mat, bush, flower, makeFx, rand, pick } from '../kit.js';
import { ICON } from '../icons.js';

const WORDS = ['cat', 'dog', 'fish', 'house', 'tree', 'sun', 'moon', 'star', 'car', 'bus', 'plane', 'boat', 'train', 'bike', 'apple', 'banana', 'pizza', 'cake', 'ice cream', 'burger',
  'cup', 'chair', 'table', 'bed', 'lamp', 'clock', 'phone', 'book', 'pencil', 'glasses', 'hat', 'shoe', 'sock', 'shirt', 'umbrella', 'key', 'door', 'window', 'ladder', 'bridge',
  'mountain', 'beach', 'island', 'volcano', 'rainbow', 'cloud', 'rain', 'snowman', 'flower', 'mushroom', 'cactus', 'palm tree', 'camel', 'elephant', 'giraffe', 'lion', 'snake', 'spider', 'bird', 'owl',
  'rabbit', 'turtle', 'frog', 'penguin', 'whale', 'octopus', 'crab', 'butterfly', 'bee', 'ghost', 'robot', 'rocket', 'alien', 'crown', 'castle', 'sword', 'guitar', 'drum', 'piano', 'camera',
  'television', 'computer', 'balloon', 'kite', 'gift', 'candle', 'heart', 'diamond', 'anchor', 'tent', 'campfire', 'suitcase', 'passport', 'pilot', 'airport', 'tower', 'dragon', 'unicorn', 'pirate', 'mermaid',
  'football', 'basketball', 'tennis', 'swimming', 'dancing', 'sleeping', 'coffee', 'tea', 'sandwich', 'egg', 'carrot', 'pumpkin', 'watermelon', 'cherry', 'lemon', 'donut', 'popcorn', 'cookie', 'toothbrush', 'scissors'];
const TURN = 75;

function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
const norm = s => String(s || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default {
  id: 'doodle',
  title: 'Doodle Guess',
  blurb: 'Draw a secret word. Everyone else guesses.',
  layout: 'doodle',
  hint: 'Draw or guess on your phone.',
  make(ctx) {
    const { stage, hud, banner, buzz, finish, SFX, send } = ctx;
    const players = ctx.players;
    // ---- cosy art-studio backdrop ----
    const scene = stage.newScene({ skyTop: '#ffd9c2', skyBottom: '#fff4e6', fog: false, hemiSky: 0xfff1e0, hemiGround: 0xc99a6b, shadowSize: 30 });
    const fx = makeFx(scene);
    stage.sun.position.set(-30, 60, 40);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), mat(0xd9a36e, { rough: 0.8 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    for (let i = -6; i <= 6; i++) { const l = box(0.08, 0.02, 60, 0xb9824f); l.position.set(i * 4.5, 0.01, 0); l.castShadow = false; scene.add(l); }
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), mat(0xffe9d6, { rough: 1 }));
    wall.position.set(0, 25, -14); wall.receiveShadow = true; scene.add(wall);
    scene.add(at(box(120, 1.2, 0.4, 0xffffff), 0, 0.6, -13.8));
    // framed doodles on the wall
    const frames = [[-30, 16, 0xff5a5f], [-21, 22, 0x3b9dff], [22, 21, 0x22c993], [31, 15, 0xffc22e]];
    frames.forEach(([x, y, c]) => {
      scene.add(at(rbox(6.4, 5, 0.5, 0x8a5a36, 0.15), x, y, -13.6));
      scene.add(at(box(5.2, 3.8, 0.1, 0xffffff), x, y, -13.3));
      const s = ball(1.1, c, {}, 14); s.scale.z = 0.15; s.position.set(x + rand(-0.8, 0.8), y + rand(-0.4, 0.4), -13.2); scene.add(s);
    });
    // easel behind the paper
    const easel = group(at(box(0.5, 24, 0.5, 0x9a6a3e), -9, 12, -8), at(box(0.5, 24, 0.5, 0x9a6a3e), 9, 12, -8), at(box(19.6, 0.7, 1.4, 0x9a6a3e), 0, 3.6, -7.4));
    easel.children[0].rotation.z = 0.08; easel.children[1].rotation.z = -0.08;
    scene.add(easel);
    // paint pots, pencils, plants
    [[-20, 0xff5a5f], [-17, 0x3b9dff], [-14, 0xffc22e]].forEach(([x, c]) => { scene.add(at(cyl(1.1, 1, 1.8, 0xe7ecf5, 16, { metal: 0.3, rough: 0.4 }), x, 0.9, 2)); scene.add(at(cyl(1.0, 1.0, 0.1, c, 16), x, 1.82, 2)); });
    for (let i = 0; i < 5; i++) { const p = cyl(0.22, 0.22, 4.5, [0xff5a5f, 0x3b9dff, 0x22c993, 0xffc22e, 0xb48cff][i], 6); p.rotation.z = Math.PI / 2; p.rotation.y = rand(-0.3, 0.3); p.position.set(15 + i * 0.5, 0.25, 3 + i * 0.6); scene.add(p); const tip = cone(0.22, 0.6, 0xf3d6a8, 6); tip.rotation.z = -Math.PI / 2; tip.position.set(17.5 + i * 0.5, 0.25, 3 + i * 0.6); scene.add(tip); }
    [[-27, 6], [27, 5]].forEach(([x, z]) => { scene.add(at(cyl(1.8, 1.4, 3, 0xff8a5b, 16), x, 1.5, z)); scene.add(at(bush(2.2, 0x5aa846), x, 2.6, z)); });
    for (let i = 0; i < 6; i++) scene.add(at(flower(), rand(-26, -22), 3, rand(4, 7)));
    stage.camera.position.set(0, 14, 38); stage.camera.lookAt(0, 11, 0);
    stage.onResize = () => { stage.camera.position.set(0, 14, 38); stage.camera.lookAt(0, 11, 0); };

    // ---- HUD: paper, word, timer, scores, guess feed ----
    hud.innerHTML = `
      <div class="dg-paper"><canvas width="1200" height="900"></canvas><div class="dg-who"></div></div>
      <div class="pill dg-word"></div>
      <div class="pill timer">1:15</div>
      <div class="race-board dg-board"></div>
      <div class="dg-feed"></div>`;
    const cv = hud.querySelector('canvas'), g2 = cv.getContext('2d');
    const whoEl = hud.querySelector('.dg-who'), wordEl = hud.querySelector('.dg-word'), timerEl = hud.querySelector('.timer');
    const board = hud.querySelector('.dg-board'), feed = hud.querySelector('.dg-feed');
    const score = new Map(players.map(p => [p, 0]));
    const rows = new Map(players.map(p => {
      const r = document.createElement('div');
      r.className = 'race-row'; r.style.setProperty('--pc', p.color.hex);
      r.innerHTML = `<span class="pos">${ICON.person}</span><span>${esc(p.name)}</span><span class="lap">0</span>`;
      board.appendChild(r); return [p, r];
    }));

    const turns = players.length <= 2 ? players.length * 2 : players.length;
    const G = { phase: 'intro', t: 0, turn: -1, drawer: null, word: '', left: TURN, solved: new Set(), used: new Set(), strokes: [], reveal: [], last: null };

    function clearPaper() { g2.fillStyle = '#fffdf8'; g2.fillRect(0, 0, cv.width, cv.height); }
    function drawSeg(s) {
      g2.strokeStyle = s.c; g2.lineWidth = s.w * cv.width; g2.lineCap = 'round'; g2.lineJoin = 'round';
      const pts = s.p;
      g2.beginPath();
      g2.moveTo(pts[0][0] * cv.width, pts[0][1] * cv.height);
      if (pts.length === 1) g2.lineTo(pts[0][0] * cv.width + 0.1, pts[0][1] * cv.height);
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        g2.quadraticCurveTo(x0 * cv.width, y0 * cv.height, ((x0 + x1) / 2) * cv.width, ((y0 + y1) / 2) * cv.height);
      }
      const e = pts[pts.length - 1]; g2.lineTo(e[0] * cv.width, e[1] * cv.height);
      g2.stroke();
    }
    function maskWord() {
      return [...G.word].map((ch, i) => ch === ' ' ? '&nbsp;&nbsp;' : G.reveal.includes(i) ? ch.toUpperCase() : '_').join(' ');
    }
    function roles() {
      players.forEach(p => {
        if (G.phase !== 'turn') { send(p, { t: 'dg', role: 'wait', text: G.phase === 'over' ? 'Game over! Look at the big screen.' : G.drawer ? `${G.drawer.name} draws next` : 'Get ready…' }); return; }
        if (p === G.drawer) send(p, { t: 'dg', role: 'draw', word: G.word });
        else send(p, { t: 'dg', role: G.solved.has(p) ? 'solved' : 'guess', mask: maskWord().replace(/&nbsp;/g, ' '), len: G.word.length, drawer: G.drawer.name });
      });
    }
    function feedMsg(html, cls = '') {
      const d = document.createElement('div');
      d.className = 'dg-msg ' + cls; d.innerHTML = html;
      feed.prepend(d);
      while (feed.children.length > 6) feed.lastChild.remove();
    }
    function startTurn() {
      G.turn++;
      if (G.turn >= turns) return endGame();
      G.drawer = players[G.turn % players.length];
      let w; do { w = pick(WORDS); } while (G.used.has(w) && G.used.size < WORDS.length);
      G.used.add(w); G.word = w; G.reveal = []; G.solved = new Set(); G.left = TURN; G.strokes = [];
      clearPaper();
      G.phase = 'turnIntro'; G.t = 0;
      whoEl.innerHTML = `<b style="color:${G.drawer.color.hex}">${esc(G.drawer.name)}</b> is drawing`;
      banner(`${G.drawer.name} draws!`, true);
      SFX.tick();
      wordEl.innerHTML = maskWord();
      rows.forEach((r, p) => r.classList.toggle('dg-drawing', p === G.drawer));
      roles();
    }
    function endTurn(why) {
      G.phase = 'turnEnd'; G.t = 0;
      G.reveal = [...G.word].map((_, i) => i);
      wordEl.innerHTML = maskWord();
      feedMsg(`The word was <b>${esc(G.word)}</b>`, 'dg-word-was');
      banner(why === 'all' ? 'Everyone got it!' : "Time's up!", true);
      if (why === 'all') SFX.good(); else SFX.bad();
      roles();
    }
    function endGame() {
      G.phase = 'over';
      roles();
      const order = [...players].sort((a, b) => score.get(b) - score.get(a));
      finish({ title: `${order[0].name} wins!`, rows: order.map((p, i) => ({ p, n: i + 1, v: `${score.get(p)} pts` })) });
    }
    function addScore(p, n) {
      score.set(p, score.get(p) + n);
      rows.get(p).querySelector('.lap').textContent = score.get(p);
      [...rows.entries()].sort((a, b) => score.get(b[0]) - score.get(a[0])).forEach(([, r], i) => { r.style.order = i; });
    }

    if (players.length < 2) {
      clearPaper();
      whoEl.textContent = 'Doodle Guess needs at least 2 phones';
      setTimeout(() => finish({ title: 'Needs 2 phones', big: 'One person draws and the others guess. Join with another phone and try again.' }), 2500);
      G.phase = 'none';
    } else {
      clearPaper();
      banner('Doodle Guess', true);
    }

    return {
      fx,
      rejoin() { roles(); },
      msg(p, d) {
        if (G.phase !== 'turn') return;
        if (p === G.drawer) {
          if (d.t === 'stroke' && Array.isArray(d.p) && d.p.length) {
            const s = { c: /^#[0-9a-f]{6}$/i.test(d.c) ? d.c : '#1f2a44', w: Math.min(0.06, Math.max(0.004, +d.w || 0.01)), p: d.p.slice(0, 200).map(([x, y]) => [Math.min(1, Math.max(0, +x)), Math.min(1, Math.max(0, +y))]) };
            if (d.cont && G.last) { s.p.unshift(G.last.p[G.last.p.length - 1]); }
            drawSeg(s); G.last = s;
          }
          if (d.t === 'clear') { clearPaper(); G.last = null; }
          if (d.t === 'skip' && G.left < TURN - 5) endTurn('skip');
          return;
        }
        if (d.t !== 'guess' || G.solved.has(p)) return;
        const g = norm(d.text).slice(0, 30);
        if (!g) return;
        if (g === G.word) {
          G.solved.add(p);
          const pts = 50 + Math.round((G.left / TURN) * 100);
          addScore(p, pts); addScore(G.drawer, 25);
          feedMsg(`<b style="color:${p.color.hex}">${esc(p.name)}</b> got it! +${pts}`, 'dg-good');
          SFX.good(); buzz(p, 200); buzz(G.drawer, 80);
          send(p, { t: 'dg', role: 'solved', word: G.word, pts });
          fx.spawn('star', rand(-6, 6), 14, -5, p.color.c, 14);
          if (G.solved.size >= players.length - 1) endTurn('all');
        } else {
          const close = G.word.length > 3 && lev(g, G.word) <= 1;
          feedMsg(`<b style="color:${p.color.hex}">${esc(p.name)}</b>: ${esc(g)}`);
          send(p, { t: 'dg', role: 'guess', mask: maskWord().replace(/&nbsp;/g, ' '), len: G.word.length, drawer: G.drawer.name, note: close ? 'So close!' : 'Not it' });
          SFX.pop();
        }
      },
      update(dt) {
        G.t += dt;
        if (G.phase === 'intro' && G.t > 2.5) startTurn();
        else if (G.phase === 'turnIntro' && G.t > 2) { G.phase = 'turn'; G.t = 0; roles(); SFX.go(); buzz(G.drawer, 150); }
        else if (G.phase === 'turn') {
          G.left -= dt;
          // reveal a letter at 50% and 25% time left
          const want = G.left < TURN * 0.25 ? 2 : G.left < TURN * 0.5 ? 1 : 0;
          if (G.reveal.length < want && G.word.replace(/ /g, '').length > 3) {
            const hidden = [...G.word].map((c, i) => i).filter(i => G.word[i] !== ' ' && !G.reveal.includes(i));
            G.reveal.push(pick(hidden)); wordEl.innerHTML = maskWord(); roles();
          }
          if (G.left <= 0) endTurn('time');
          const s = Math.max(0, Math.ceil(G.left));
          timerEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          timerEl.classList.toggle('low', G.left < 10);
        } else if (G.phase === 'turnEnd' && G.t > 4) startTurn();
      },
      dispose() { stage.onResize = null; fx.clear(); },
    };
  },
};
