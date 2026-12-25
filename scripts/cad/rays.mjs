// Ray work for pack.mjs, spread over a few cores. Samples are points with a direction; every sample gets one byte back:
// "ao" = share of the hemisphere that is open within `reach` metres (0..255), "seen" = 255 if any ray escapes, else 0.
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { BufferAttribute, BufferGeometry, DoubleSide, Ray, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";

const CHUNK = 2048;
const shared = (Type, n) => new Type(new SharedArrayBuffer(n * Type.BYTES_PER_ELEMENT));

/** list: [{ pos, idx }] in metres. The result can be handed to any worker without copying. */
export function buildBvh(list) {
  const p = shared(Float32Array, list.reduce((s, g) => s + g.pos.length, 0));
  const f = shared(Uint32Array, list.reduce((s, g) => s + g.idx.length, 0));
  let a = 0, b = 0;
  for (const g of list) {
    p.set(g.pos, a);
    for (let i = 0; i < g.idx.length; i++) f[b + i] = g.idx[i] + a / 3;
    a += g.pos.length;
    b += g.idx.length;
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(p, 3));
  geo.setIndex(new BufferAttribute(f, 1));
  const bvh = new MeshBVH(geo, { maxLeafSize: 8, useSharedArrayBuffer: true });
  return { position: p, data: MeshBVH.serialize(bvh, { cloneBuffers: false }) };
}

/** jobs: [{ bvh, points: Float32Array (x y z nx ny nz per sample), rays, reach, mode }] -> one Uint8Array per job. */
export async function trace(bvhs, jobs) {
  const total = jobs.reduce((s, j) => s + Math.ceil(j.points.length / 6 / CHUNK), 0);
  if (!total) return jobs.map(() => new Uint8Array(0));
  const next = new Int32Array(new SharedArrayBuffer(4));
  const work = jobs.map((j) => {
    const points = shared(Float32Array, j.points.length);
    points.set(j.points);
    return { ...j, points, out: shared(Uint8Array, j.points.length / 6) };
  });
  // Leaves cores free: this machine is somebody's laptop.
  const crew = Math.min(total, Math.max(1, Math.min(6, availableParallelism() - 2)));
  await Promise.all(Array.from({ length: crew }, () => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { bvhs, work, next } });
    w.once("message", done);
    w.once("error", fail);
  })));
  return work.map((w) => w.out);
}

const dirs = new Map();
function hemisphere(n) {
  if (dirs.has(n)) return dirs.get(n);
  const d = [];
  for (let i = 0; i < n; i++) {
    let bits = i, r = 0, f = 0.5;
    while (bits) { r += f * (bits & 1); bits >>= 1; f /= 2; }
    const u = (i + 0.5) / n, s = Math.sqrt(u);
    d.push([s * Math.cos(2 * Math.PI * r), s * Math.sin(2 * Math.PI * r), Math.sqrt(1 - u)]);
  }
  dirs.set(n, d);
  return d;
}

if (!isMainThread) {
  const { bvhs, work, next } = workerData;
  const live = new Map();
  const get = (i) => {
    if (!live.has(i)) {
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(bvhs[i].position, 3));
      live.set(i, MeshBVH.deserialize(bvhs[i].data, geo));
    }
    return live.get(i);
  };
  const ray = new Ray(), N = new Vector3(), T = new Vector3(), B = new Vector3();
  const chunks = [];
  work.forEach((w, j) => { for (let at = 0; at < w.out.length; at += CHUNK) chunks.push([j, at]); });
  for (let c; (c = Atomics.add(next, 0, 1)) < chunks.length;) {
    const [j, from] = chunks[c], { points: p, out, rays, reach, mode, bvh } = work[j], tree = get(bvh), fan = hemisphere(rays);
    for (let i = from, end = Math.min(from + CHUNK, out.length); i < end; i++) {
      const [x, y, z, nx, ny, nz] = p.subarray(i * 6, i * 6 + 6);
      N.set(nx, ny, nz);
      T.set(Math.abs(nx) > 0.9 ? 0 : 1, Math.abs(nx) > 0.9 ? 1 : 0, 0).cross(N).normalize();
      B.crossVectors(N, T);
      let blocked = 0, seen = 0;
      for (const [a, b, d] of fan) {
        ray.origin.set(x + nx * 2e-4, y + ny * 2e-4, z + nz * 2e-4);
        ray.direction.set(T.x * a + B.x * b + N.x * d, T.y * a + B.y * b + N.y * d, T.z * a + B.z * b + N.z * d);
        const hit = tree.raycastFirst(ray, DoubleSide, 0, reach);
        if (hit) blocked += 1 - (hit.distance / reach) ** 1.5;
        else if (mode === "seen") { seen = 255; break; }
      }
      out[i] = mode === "seen" ? seen : Math.round(255 * (1 - blocked / rays));
    }
  }
  parentPort.postMessage(0);
}
