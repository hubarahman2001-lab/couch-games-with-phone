/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared networking for the TV (host) and the phones.
// Uses Firebase Realtime Database as a tiny, reliable relay: the big screen opens
// a room, phones read and write under it. No matchmaking server and no peer-to-peer,
// so it connects the same way on any wifi or mobile data.
(function () {
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let db = null, bad = false;
  try {
    if (!window.FIREBASE_CONFIG) throw 0;
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    db = firebase.database();
  } catch (_) { bad = true; }

  function makeCode() { let s = ''; for (let i = 0; i < 5; i++) s += ABC[Math.floor(Math.random() * ABC.length)]; return s; }
  function cleanCode(c) { return (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').slice(0, 5); }

  // ---------- TV side ----------
  function host(handlers, prefer) {
    const H = { code: null, room: null, conns: new Map() };
    if (bad) { setTimeout(() => handlers.error && handlers.error({ type: 'noconfig' }), 0); return H; }
    let tries = 0;
    function claim(want) {
      const code = want || makeCode();
      const room = db.ref('rooms/' + code);
      // Atomically grab a free code, so two big screens never clash.
      room.child('open').transaction(
        cur => (cur === null ? true : undefined),
        (err, ok) => {
          if (err || !ok) { if (tries++ < 6) claim(); else handlers.error && handlers.error({ type: err ? 'network' : 'busy' }); return; }
          H.code = code; H.room = room;
          room.onDisconnect().remove();                 // clear the room if the big screen closes
          const players = room.child('players');
          players.on('child_added', snap => {
            const pid = snap.key;
            if (H.conns.has(pid)) return;
            const conn = { peer: pid, open: true };
            H.conns.set(pid, conn);
            room.child('players/' + pid + '/q').on('child_added', s => { const d = s.val(); s.ref.remove(); if (d) handlers.data && handlers.data(conn, d); });
            room.child('players/' + pid + '/in').on('value', s => { const d = s.val(); if (d) handlers.data && handlers.data(conn, d); });
          });
          players.on('child_removed', snap => {
            const conn = H.conns.get(snap.key);
            if (conn) { conn.open = false; H.conns.delete(snap.key); handlers.leave && handlers.leave(conn); }
          });
          handlers.ready && handlers.ready(code);
        }
      );
    }
    claim(prefer && cleanCode(prefer).length === 5 ? cleanCode(prefer) : undefined);
    H.send = (conn, msg) => { try { if (conn && conn.open && H.room) H.room.child('players/' + conn.peer + '/down').push(msg); } catch (_) {} };
    H.all = msg => H.conns.forEach(c => H.send(c, msg));
    return H;
  }

  // ---------- Phone side ----------
  function join(code, handlers) {
    const pid = 'p' + Math.random().toString(36).slice(2, 10);
    const J = { conn: { peer: pid, open: false } };
    let me = null, downRef = null, openRef = null;
    function cleanup() {
      try { if (me) { me.onDisconnect().cancel(); me.remove(); } } catch (_) {}
      try { if (downRef) downRef.off(); } catch (_) {}
      try { if (openRef) openRef.off(); } catch (_) {}
      J.conn.open = false; me = null;
    }
    J.peer = { destroy: cleanup };
    if (bad) { setTimeout(() => handlers.error && handlers.error({ type: 'noconfig' }), 0); return J; }
    const room = db.ref('rooms/' + code);
    room.child('open').once('value', snap => {
      if (!snap.val()) { handlers.error && handlers.error({ type: 'peer-unavailable' }); return; }
      me = room.child('players/' + pid);
      me.child('meta').set({ t: firebase.database.ServerValue.TIMESTAMP });
      me.onDisconnect().remove();
      J.conn.open = true;
      handlers.open && handlers.open();
      downRef = me.child('down');
      downRef.on('child_added', s => { const d = s.val(); s.ref.remove(); if (d) handlers.data && handlers.data(d); });
      openRef = room.child('open');
      openRef.on('value', s => { if (!s.val()) { handlers.close && handlers.close(); cleanup(); } });
    }, () => handlers.error && handlers.error({ type: 'network' }));
    J.send = msg => {
      try {
        if (!J.conn.open || !me) return;
        if (msg && msg.t === 'in') me.child('in').set(msg);   // latest controller state (overwrites)
        else me.child('q').push(msg);                          // ordered, never-lost messages
      } catch (_) {}
    };
    return J;
  }

  window.NET = { host, join, cleanCode };
})();
