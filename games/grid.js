/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared walking on a tile grid, used by Kitchen Rush and Animal Garden.
import { lerp, clamp, angLerp } from '../kit.js';

export function makeGrid(T, COLS, ROWS, isSolid) {
  const tx = c => (c - (COLS - 1) / 2) * T;
  const tz = r => (r - (ROWS - 1) / 2) * T;
  const cellOf = (x, z) => [Math.round(x / T + (COLS - 1) / 2), Math.round(z / T + (ROWS - 1) / 2)];
  function blocked(x, z, R) {
    const c0 = Math.floor((x - R) / T + COLS / 2), c1 = Math.floor((x + R) / T + COLS / 2);
    const r0 = Math.floor((z - R) / T + ROWS / 2), r1 = Math.floor((z + R) / T + ROWS / 2);
    for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS || isSolid(c, r)) return true;
    }
    return false;
  }
  // Moves a walker {x,z,vx,vz,face,dash,walk} from stick input.
  function walk(w, ix, iz, dt, speed = 10.5) {
    const mag = Math.hypot(ix, iz);
    if (mag < 0.15) { ix = 0; iz = 0; }
    let vx, vz;
    if (w.dash > 0) { w.dash -= dt; vx = Math.sin(w.face) * 24; vz = Math.cos(w.face) * 24; }
    else { const n = mag || 1, s = speed * Math.min(1, mag * 1.2); vx = (ix / n) * s; vz = (iz / n) * s; }
    w.vx = lerp(w.vx, vx, Math.min(1, dt * 14));
    w.vz = lerp(w.vz, vz, Math.min(1, dt * 14));
    if (mag > 0.15 && !(w.dash > 0)) w.face = angLerp(w.face, Math.atan2(ix, iz), Math.min(1, dt * 16));
    const R = 0.95;
    const nx = w.x + w.vx * dt;
    if (!blocked(nx, w.z, R)) w.x = nx; else w.vx = 0;
    const nz = w.z + w.vz * dt;
    if (!blocked(w.x, nz, R)) w.z = nz; else w.vz = 0;
    w.walk += Math.hypot(w.vx, w.vz) * dt;
  }
  // The solid tile in front of a walker, or null.
  function front(w, get) {
    const fx = Math.sin(w.face), fz = Math.cos(w.face);
    for (const d of [1.9, 2.6]) {
      const c = Math.round(w.x / T + (COLS - 1) / 2 + (fx * d) / T), r = Math.round(w.z / T + (ROWS - 1) / 2 + (fz * d) / T);
      const t = get(c, r);
      if (t && t.use) return t;
    }
    return null;
  }
  function separate(list, D = 1.9) {
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const A = list[a], B = list[b], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
      if (d > 0 && d < D) {
        const p = (D - d) / 2;
        const ax = A.x - (dx / d) * p, az = A.z - (dz / d) * p, bx = B.x + (dx / d) * p, bz = B.z + (dz / d) * p;
        if (!blocked(ax, az, 0.9)) { A.x = ax; A.z = az; }
        if (!blocked(bx, bz, 0.9)) { B.x = bx; B.z = bz; }
      }
    }
  }
  // Bobbing walk animation for a person() model.
  function pose(w, m, hold, t) {
    const s = Math.hypot(w.vx, w.vz), k = clamp(s / 8, 0, 1);
    m.root.position.set(w.x, 0, w.z);
    m.root.rotation.y = w.face;
    m.body.position.y = Math.abs(Math.sin(w.walk * 1.1)) * 0.25 * k;
    m.body.rotation.z = Math.sin(w.walk * 1.1) * 0.08 * k;
    m.body.rotation.x = k * 0.12 + (w.act > 0 ? 0.3 : 0);
    m.hands.forEach((h, i) => { h.position.z = hold ? 0.75 : 0.2 + Math.sin(w.walk * 1.1 + i * Math.PI) * 0.25 * k; h.position.y = hold ? 1.4 : 1.15; });
  }
  return { tx, tz, cellOf, blocked, walk, front, separate, pose };
}
