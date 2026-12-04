/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared networking for the TV (host) and the phones.
// Uses the free PeerJS broker to find each other, then talks directly (WebRTC).
// Add ?peerhost=host:port to the address to use a local PeerServer for testing.
(function () {
  const PREFIX = 'cgphone-v1-';
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  function peerOpts() {
    const q = new URLSearchParams(location.search).get('peerhost');
    if (!q) return { debug: 0 };
    const [host, port] = q.split(':');
    return { host, port: +port || 9000, path: '/', secure: false, debug: 0 };
  }
  function makeCode() {
    let s = '';
    for (let i = 0; i < 5; i++) s += ABC[Math.floor(Math.random() * ABC.length)];
    return s;
  }
  function cleanCode(c) {
    return (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').slice(0, 5);
  }

  // ---------- TV side ----------
  function host(handlers) {
    let tries = 0;
    const H = { code: null, peer: null, conns: new Map() };
    function open() {
      const code = makeCode();
      const peer = new Peer(PREFIX + code, peerOpts());
      H.peer = peer;
      peer.on('open', () => { H.code = code; handlers.ready && handlers.ready(code); });
      peer.on('error', e => {
        if (e.type === 'unavailable-id' && tries++ < 5) { peer.destroy(); open(); return; }
        handlers.error && handlers.error(e);
      });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (_) {} });
      peer.on('connection', conn => {
        conn.on('open', () => { H.conns.set(conn.peer, conn); });
        conn.on('data', d => handlers.data && handlers.data(conn, d));
        const gone = () => { if (H.conns.delete(conn.peer)) handlers.leave && handlers.leave(conn); };
        conn.on('close', gone);
        conn.on('error', gone);
      });
    }
    open();
    H.send = (conn, msg) => { try { if (conn && conn.open) conn.send(msg); } catch (_) {} };
    H.all = msg => H.conns.forEach(c => H.send(c, msg));
    return H;
  }

  // ---------- Phone side ----------
  function join(code, handlers) {
    const peer = new Peer(PREFIX + 'p-' + Math.random().toString(36).slice(2, 12), peerOpts());
    const J = { peer, conn: null };
    peer.on('open', () => {
      const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
      J.conn = conn;
      const t = setTimeout(() => { if (!conn.open) handlers.error && handlers.error({ type: 'timeout' }); }, 12000);
      conn.on('open', () => { clearTimeout(t); handlers.open && handlers.open(); });
      conn.on('data', d => handlers.data && handlers.data(d));
      conn.on('close', () => handlers.close && handlers.close());
      conn.on('error', () => handlers.close && handlers.close());
    });
    peer.on('error', e => handlers.error && handlers.error(e));
    J.send = msg => { try { if (J.conn && J.conn.open) J.conn.send(msg); } catch (_) {} };
    return J;
  }

  window.NET = { host, join, cleanCode };
})();
