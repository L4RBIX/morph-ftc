// Mesh helpers shared by lighten.mjs and pack.mjs. Positions in millimetres, normals from the CAD surfaces.

/** Joins vertices that share a place and a direction, so faces that flow into each other can be simplified as one. */
export function weld(v, n, idx) {
  let cap = 1024;
  while (cap < idx.length * 1.5) cap *= 2;
  const slot = new Int32Array(cap).fill(-1), local = new Int32Array(v.length / 3).fill(-1), res = new Uint32Array(idx.length);
  const pos = new Float32Array(Math.min(v.length, idx.length * 3)), nor = new Float32Array(pos.length);
  const same = (k, a) => Math.abs(pos[k] - v[a]) < 2e-3 && Math.abs(pos[k + 1] - v[a + 1]) < 2e-3 && Math.abs(pos[k + 2] - v[a + 2]) < 2e-3
    && nor[k] * n[a] + nor[k + 1] * n[a + 1] + nor[k + 2] * n[a + 2] > 0.998;
  let count = 0;
  for (let i = 0; i < idx.length; i++) {
    const o = idx[i], a = o * 3;
    if (local[o] < 0) {
      // Integer hash of the position on a 0.01 mm grid; direction is compared, not hashed.
      let h = Math.imul(Math.round(v[a] * 100), 73856093) ^ Math.imul(Math.round(v[a + 1] * 100), 19349663) ^ Math.imul(Math.round(v[a + 2] * 100), 83492791);
      h = (h ^ (h >>> 15)) & (cap - 1);
      while (slot[h] >= 0 && !same(slot[h] * 3, a)) h = (h + 1) & (cap - 1);
      if (slot[h] < 0) {
        slot[h] = count;
        for (let k = 0; k < 3; k++) { pos[count * 3 + k] = v[a + k]; nor[count * 3 + k] = n[a + k]; }
        count++;
      }
      local[o] = slot[h];
    }
    res[i] = local[o];
  }
  return { v: pos.slice(0, count * 3), n: nor.slice(0, count * 3), f: res };
}

/** Vertices on one spot, for telling which faces meet there. */
export function spots(v) {
  const at = new Map();
  for (let i = 0; i < v.length / 3; i++) {
    const k = `${Math.round(v[i * 3] * 50)},${Math.round(v[i * 3 + 1] * 50)},${Math.round(v[i * 3 + 2] * 50)}`;
    const list = at.get(k);
    if (list) list.push(i);
    else at.set(k, [i]);
  }
  const of = new Array(v.length / 3);
  for (const list of at.values()) for (const i of list) of[i] = list;
  return of;
}

/** Marks the vertices of real edges: places where two faces meet at more than 40 degrees. */
export function edges(w, of) {
  const lock = new Uint8Array(w.v.length / 3), seen = new Set();
  for (const list of of) {
    if (list.length < 2 || seen.has(list)) continue;
    seen.add(list);
    const sharp = list.some((a) => list.some((b) => w.n[a * 3] * w.n[b * 3] + w.n[a * 3 + 1] * w.n[b * 3 + 1] + w.n[a * 3 + 2] * w.n[b * 3 + 2] < 0.766));
    if (sharp) for (const a of list) lock[a] = 2;
  }
  return lock;
}

/**
 * The simplifier may leave a side face shaded with the normal of the cap next to it, which looks like a dent.
 * Every corner gets the exact CAD normal of the face it belongs to; where none fits, the triangle is shaded flat.
 */
export function reshade(w, f, of) {
  const v = [...w.v], n = [...w.n], res = new Uint32Array(f.length);
  for (let t = 0; t < f.length; t += 3) {
    const [a, b, c] = [f[t] * 3, f[t + 1] * 3, f[t + 2] * 3];
    const u = [0, 1, 2].map((k) => w.v[b + k] - w.v[a + k]), q = [0, 1, 2].map((k) => w.v[c + k] - w.v[a + k]);
    const g = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]], l = Math.hypot(...g) || 1;
    for (let k = 0; k < 3; k++) {
      let best = -1, dot = -2;
      for (const i of of[f[t + k]]) {
        const d = (w.n[i * 3] * g[0] + w.n[i * 3 + 1] * g[1] + w.n[i * 3 + 2] * g[2]) / l;
        if (d > dot) [best, dot] = [i, d];
      }
      if (dot < 0.6) {
        best = v.length / 3;
        v.push(w.v[f[t + k] * 3], w.v[f[t + k] * 3 + 1], w.v[f[t + k] * 3 + 2]);
        n.push(g[0] / l, g[1] / l, g[2] / l);
      }
      res[t + k] = best;
    }
  }
  return { v, n, f: res };
}

/** Triangles grouped by the colour their CAD face had. */
export function byColour(mesh) {
  const groups = new Map();
  for (let t = 0; t < mesh.c.length; t++) {
    const g = groups.get(mesh.c[t]);
    if (g) g.push(t);
    else groups.set(mesh.c[t], [t]);
  }
  return [...groups].map(([colour, tris]) => {
    const idx = new Uint32Array(tris.length * 3);
    tris.forEach((t, i) => idx.set(mesh.f.subarray(t * 3, t * 3 + 3), i * 3));
    return { colour, tris: tris.length, ...weld(mesh.v, mesh.n, idx) };
  });
}
