// robot.json + meshes.bin -> web model:  node scripts/cad/pack.mjs <slug> [std] [fine]
// Every unique part is simplified on its own with an error limit in millimetres (meshoptimizer, exact CAD normals kept).
// Parts nobody can see, even with the robot taken apart, are left out. Two occlusion values are baked per vertex:
// one for the assembled robot, one for each mechanism on its own, so an exploded view carries no shadows from absent parts.
// _TINT = colour (sRGB) + roughness, _FORM = metalness, occlusion assembled, occlusion alone, unused: src/three/robot reads them.
import { createHash } from "node:crypto";
import { mkdirSync, openSync, readFileSync, readSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { quantize, reorder } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { Matrix3, Matrix4, Vector3 } from "three";
import { byColour, edges, reshade, spots } from "./mesh.mjs";
import { buildBvh, trace } from "./rays.mjs";

// error: surface may move this far (mm). turn: a 60 degree change of shading counts as this much (mm).
// sharp: triangles per millimetre of size a part may use to keep every sharp edge exactly where it is.
// drop: parts smaller than this are left out. edge: longest triangle side, so occlusion has somewhere to live.
const LODS = {
  std: { error: 0.6, turn: 1.1, drop: 5.5, edge: 45, rays: 36, sharp: 9 },
  fine: { error: 0.25, turn: 0.6, drop: 2.8, edge: 28, rays: 48, sharp: 26 },
};
const root = join(import.meta.dirname, "../..");
const [slug, ...wanted] = process.argv.slice(2);
const work = join(root, "cad/work", slug);
const out = join(root, "public/robots", slug);
mkdirSync(out, { recursive: true });
const robot = JSON.parse(readFileSync(join(work, "robot.json"), "utf8"));
const fd = openSync(join(work, "meshes.bin"), "r");
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready, MeshoptDecoder.ready]);
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);

function load({ at, verts, tris }) {
  const buf = Buffer.alloc(verts * 24 + tris * 16);
  readSync(fd, buf, 0, buf.length, at);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
  return { v: new Float32Array(ab, 0, verts * 3), n: new Float32Array(ab, verts * 12, verts * 3), f: new Uint32Array(ab, verts * 24, tris * 3), c: new Int32Array(ab, verts * 24 + tris * 12, tris) };
}

/** One unique part, split by colour, each piece simplified within the error limit. */
function simplify(mesh, lod, size) {
  const pieces = [];
  let worst = 0;
  for (const w of byColour(mesh)) {
    // Attribute weights are relative to the size of the mesh even when the error limit is absolute.
    const k = lod.turn / MeshoptSimplifier.getScale(w.v, 3);
    const of = spots(w.v);
    const run = (lock) => MeshoptSimplifier.simplifyWithAttributes(w.f, w.v, 3, w.n, 3, [k, k, k], lock, 0, lod.error, ["ErrorAbsolute", "Prune", "Permissive"]);
    // Keep every edge crisp if the part can afford it. Threads and knurls cannot: there the edges may merge.
    let [f, error] = run(edges(w, of));
    if (f.length / 3 > Math.max(60, size * lod.sharp * (w.tris / mesh.c.length) ** 0.5)) [f, error] = run(null);
    worst = Math.max(worst, error);
    if (f.length) pieces.push({ colour: w.colour, ...reshade(w, f, of) });
  }
  return { pieces, worst };
}

/** Long triangles are cut so occlusion has somewhere to live. Both sides of an edge are cut at the same point. */
function subdivide(g, limit) {
  const { pos, nor, look } = g;
  let { idx } = g;
  for (let pass = 0; pass < 8; pass++) {
    const mids = new Map(), next = [];
    const long = (a, b) => {
      const d = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
      if (d <= limit) return -1;
      const key = a < b ? a * 4294967296 + b : b * 4294967296 + a;
      let m = mids.get(key);
      if (m === undefined) {
        mids.set(key, (m = pos.length / 3));
        const n = [0, 1, 2].map((k) => nor[a * 3 + k] + nor[b * 3 + k]), l = Math.hypot(...n) || 1;
        for (let k = 0; k < 3; k++) { pos.push((pos[a * 3 + k] + pos[b * 3 + k]) / 2); nor.push(n[k] / l); }
        look.push(look[a]);
      }
      return m;
    };
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2], ab = long(a, b), bc = long(b, c), ca = long(c, a);
      const cut = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!cut) next.push(a, b, c);
      else if (cut === 3) next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else {
        // Rotate so the uncut (cut = 2) or the cut (cut = 1) edge comes first.
        const r = cut === 1 ? (ab >= 0 ? 0 : bc >= 0 ? 1 : 2) : ab < 0 ? 0 : bc < 0 ? 1 : 2;
        const [p, q, s] = [[a, b, c], [b, c, a], [c, a, b]][r], [m0, m1, m2] = [[ab, bc, ca], [bc, ca, ab], [ca, ab, bc]][r];
        if (cut === 1) next.push(p, m0, s, m0, q, s);
        else next.push(p, q, m1, p, m1, m2, m2, m1, s);
      }
    }
    idx = next;
    if (!mids.size) break;
  }
  return { pos, nor, idx, look };
}

/** Drops the listed triangles and any vertex nobody uses afterwards. */
function keep(g, flags) {
  const map = new Map(), pos = [], nor = [], idx = [], look = [];
  for (let t = 0; t < g.idx.length / 3; t++) {
    if (!flags[t]) continue;
    for (let k = 0; k < 3; k++) {
      const o = g.idx[t * 3 + k];
      let n = map.get(o);
      if (n === undefined) {
        map.set(o, (n = pos.length / 3));
        pos.push(g.pos[o * 3], g.pos[o * 3 + 1], g.pos[o * 3 + 2]);
        nor.push(g.nor[o * 3], g.nor[o * 3 + 1], g.nor[o * 3 + 2]);
        look.push(g.look[o]);
      }
      idx.push(n);
    }
  }
  return { pos, nor, idx, look };
}
/** Four points inside every triangle, facing the way the triangle faces. */
function inside(g) {
  const n = g.idx.length / 3, p = new Float32Array(n * 24);
  for (let t = 0; t < n; t++) {
    const [a, b, c] = [g.idx[t * 3] * 3, g.idx[t * 3 + 1] * 3, g.idx[t * 3 + 2] * 3], P = g.pos;
    const u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]);
    const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f) || 1;
    [[1 / 3, 1 / 3, 1 / 3], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]].forEach((w, i) => {
      for (let k = 0; k < 3; k++) {
        p[t * 24 + i * 6 + k] = P[a + k] * w[0] + P[b + k] * w[1] + P[c + k] * w[2];
        p[t * 24 + i * 6 + 3 + k] = f[k] / l;
      }
    });
  }
  return p;
}
/**
 * One point per triangle corner, moved a little way into the triangle. A corner where a shaft enters a plate is itself
 * completely covered; measured there, the dark would spread as a star over the whole plate.
 */
const corners = (g) => {
  const n = g.idx.length, p = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const t = i - (i % 3), [a, b, c] = [g.idx[i], g.idx[t + ((i + 1) % 3)], g.idx[t + ((i + 2) % 3)]];
    const m = [0, 1, 2].map((k) => 0.6 * g.nor[a * 3 + k] + 0.2 * (g.nor[b * 3 + k] + g.nor[c * 3 + k])), l = Math.hypot(...m) || 1;
    for (let k = 0; k < 3; k++) {
      p[i * 6 + k] = 0.6 * g.pos[a * 3 + k] + 0.2 * (g.pos[b * 3 + k] + g.pos[c * 3 + k]);
      p[i * 6 + 3 + k] = m[k] / l;
    }
  }
  return p;
};
/** Light at a vertex: the corners that meet there, larger triangles counting for more. */
function gather(g, light) {
  const n = g.pos.length / 3, sum = new Float64Array(n), area = new Float64Array(n), P = g.pos;
  for (let t = 0; t < g.idx.length; t += 3) {
    const [a, b, c] = [g.idx[t] * 3, g.idx[t + 1] * 3, g.idx[t + 2] * 3];
    const u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]);
    const s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) + 1e-12;
    for (let k = 0; k < 3; k++) { sum[g.idx[t + k]] += light[t + k] * s; area[g.idx[t + k]] += s; }
  }
  return Uint8Array.from(sum, (x, i) => Math.round(x / (area[i] || 1)));
}

/** Colours are stored the way the eye sees them, so near-black finishes keep their differences in eight bits. */
const srgb = (x) => Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
const METAL = { steel: 1, metal: 1, plate: 0.35, plastic: 0, rubber: 0 };

async function pack(level) {
  const lod = LODS[level], cache = new Map(), nodes = new Map();
  let source = 0, small = 0, worst = 0;
  // 1. Simplify each unique part, then place its copies.
  for (const p of robot.parts) {
    source += robot.meshes[p.key].tris;
    if (!cache.has(p.key)) {
      const mesh = load(robot.meshes[p.key]);
      let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < mesh.v.length; i++) { lo[i % 3] = Math.min(lo[i % 3], mesh.v[i]); hi[i % 3] = Math.max(hi[i % 3], mesh.v[i]); }
      const size = Math.max(...hi.map((h, i) => h - lo[i]));
      const s = size < lod.drop ? null : simplify(mesh, lod, size);
      if (s) worst = Math.max(worst, s.worst);
      cache.set(p.key, s);
    }
    const s = cache.get(p.key);
    if (!s) { small++; continue; }
    const m = new Matrix4().set(...p.m.flat()), nm = new Matrix3().getNormalMatrix(m), flip = m.determinant() < 0, q = new Vector3();
    const placed = s.pieces.map(({ colour, v, n, f }) => {
      const used = new Map(), pos = [], nor = [], idx = new Array(f.length);
      for (let i = 0; i < f.length; i++) {
        const o = flip ? f[i - (i % 3) + [0, 2, 1][i % 3]] : f[i];
        let k = used.get(o);
        if (k === undefined) {
          used.set(o, (k = pos.length / 3));
          q.fromArray(v, o * 3).applyMatrix4(m); pos.push(q.x, q.y, q.z);
          q.fromArray(n, o * 3).applyMatrix3(nm).normalize(); nor.push(q.x, q.y, q.z);
        }
        idx[i] = k;
      }
      return { look: p.looks[colour] ?? Object.values(p.looks)[0], pos, nor, idx, part: p };
    });
    (nodes.get(p.node) ?? nodes.set(p.node, []).get(p.node)).push(...placed);
  }
  say(level, "simplified", cache.size, "unique parts, largest error", worst.toFixed(3), "mm");
  // 2. One mesh per mechanism; the finish travels with the vertices. Then leave out every triangle that cannot be seen
  //    from outside its own mechanism.
  const names = [...nodes.keys()], before = [...nodes.values()].flat().reduce((s, g) => s + g.idx.length / 3, 0);
  const looks = new Map();
  for (const name of names) {
    const m = { pos: [], nor: [], idx: [], look: [] };
    for (const g of nodes.get(name)) {
      if (!looks.has(g.look.name)) looks.set(g.look.name, g.look);
      const base = m.pos.length / 3;
      for (const x of g.pos) m.pos.push(x);
      for (const x of g.nor) m.nor.push(x);
      for (const i of g.idx) m.idx.push(i + base);
      for (let i = 0; i < g.pos.length / 3; i++) m.look.push(g.look.name);
    }
    nodes.set(name, [m]);
  }
  let trees = names.map((n) => buildBvh(nodes.get(n)));
  let jobs = names.flatMap((n, bvh) => nodes.get(n).map((g) => ({ bvh, points: inside(g), rays: 24, reach: 2, mode: "seen" })));
  const seen = await trace(trees, jobs);
  let at = 0;
  for (const n of names) {
    nodes.set(n, nodes.get(n).map((g) => {
      const s = seen[at++];
      const flags = Array.from({ length: g.idx.length / 3 }, (_, t) => s[t * 4] || s[t * 4 + 1] || s[t * 4 + 2] || s[t * 4 + 3]);
      return subdivide(keep(g, flags), lod.edge / 1000);
    }).filter((g) => g.idx.length));
  }
  const all = [...nodes.values()].flat(), kept = all.reduce((s, g) => s + g.idx.length / 3, 0);
  say(level, before, "triangles simplified,", kept, "after leaving out hidden ones");
  // 3. Bake occlusion: once for the whole robot on the floor, once for each mechanism alone.
  const floor = { pos: [-2, -2, 0, 2, -2, 0, 2, 2, 0, -2, 2, 0], idx: [0, 1, 2, 0, 2, 3] };
  trees = [buildBvh([...all, floor]), ...names.map((n) => buildBvh(nodes.get(n)))];
  jobs = names.flatMap((n, i) => nodes.get(n).flatMap((g) => {
    const points = corners(g);
    return [{ bvh: 0, points, rays: lod.rays, reach: 0.16, mode: "ao" }, { bvh: i + 1, points, rays: lod.rays / 2, reach: 0.09, mode: "ao" }];
  }));
  const light = await trace(trees, jobs);
  at = 0;
  for (const n of names) for (const g of nodes.get(n)) { g.whole = gather(g, light[at++]); g.own = gather(g, light[at++]); }
  say(level, "occlusion baked");
  // 4. Write the scene: robot frame (x front, y left, z up) becomes glTF (x front, y up, z right).
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene(robot.name ?? slug);
  doc.getRoot().getAsset().generator = "MORPH scripts/cad/pack.mjs";
  const made = new Map(), paint = doc.createMaterial("robot").setBaseColorFactor([0.3, 0.3, 0.3, 1]).setMetallicFactor(0).setRoughnessFactor(0.5);
  let tris = 0;
  for (const [name, info] of Object.entries(robot.nodes)) {
    const { pivot, parent, explode = [0, 0, 0], ...rest } = info;
    const up = parent ? robot.nodes[parent].pivot : [0, 0, 0];
    const node = doc.createNode(name).setTranslation([pivot[0] - up[0], pivot[2] - up[2], -(pivot[1] - up[1])]);
    node.setExtras({ ...rest, explode: [explode[0], explode[2], -explode[1]] });
    made.set(name, node);
    const list = nodes.get(name);
    if (!list) continue;
    const mesh = doc.createMesh(name);
    for (const g of list) {
      if (!g.idx.length) continue;
      const n = g.pos.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
      const tint = new Uint8Array(n * 4), form = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        const [x, y, z, a, b, c] = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2], g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2]];
        const { rgb, rough, kind } = looks.get(g.look[i]);
        pos.set([x - pivot[0], z - pivot[2], -(y - pivot[1])], i * 3);
        nor.set([a, c, -b], i * 3);
        tint.set([...rgb.map(srgb), Math.round(rough * 255)], i * 4);
        form.set([Math.round((METAL[kind] ?? 0) * 255), g.whole[i], g.own[i], 255], i * 4);
      }
      tris += g.idx.length / 3;
      const attr = (type, array, norm = false) => doc.createAccessor().setType(type).setArray(array).setNormalized(norm).setBuffer(buffer);
      mesh.addPrimitive(doc.createPrimitive().setMaterial(paint)
        .setIndices(attr("SCALAR", n < 65535 ? new Uint16Array(g.idx) : new Uint32Array(g.idx)))
        .setAttribute("POSITION", attr("VEC3", pos))
        .setAttribute("NORMAL", attr("VEC3", nor))
        .setAttribute("_TINT", attr("VEC4", tint, true))
        .setAttribute("_FORM", attr("VEC4", form, true)));
    }
    // The mesh sits on a child, so quantisation never disturbs the pivot.
    node.addChild(doc.createNode(`${name}.mesh`).setMesh(mesh));
  }
  for (const [name, info] of Object.entries(robot.nodes)) (info.parent ? made.get(info.parent) : scene).addChild(made.get(name));
  scene.setExtras({ slug, team: robot.team, explodeLift: robot.explodeLift ?? 0.1 });
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8 }));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const file = join(out, `robot-${level}.glb`);
  await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder }).write(file, doc);
  const row = { triangles: Math.round(tris), sourceTriangles: source, partsInCad: robot.parts.length, tooSmall: small, simplified: before, errorLimitMm: lod.error, largestErrorMm: +worst.toFixed(3), draws: all.length, finishes: looks.size, bytes: statSync(file).size };
  say(level, JSON.stringify(row));
  return row;
}

const stats = {};
for (const level of wanted.length ? wanted : ["std", "fine"]) stats[level] = await pack(level);
// The site asks for a model by its version, so a browser can keep it for good and still never show an old one.
const index = join(root, "src/three/robot/models.json"), models = JSON.parse(readFileSync(index, "utf8"));
for (const level of Object.keys(stats)) {
  const data = readFileSync(join(out, `robot-${level}.glb`));
  (models[slug] ??= {})[level] = { v: createHash("sha256").update(data).digest("hex").slice(0, 10), bytes: data.length };
}
writeFileSync(index, JSON.stringify(models, null, 2) + "\n");
const log = join(work, "pack.json");
let before = {};
try { before = JSON.parse(readFileSync(log, "utf8")); } catch {}
writeFileSync(log, JSON.stringify({ ...before, ...stats }, null, 2));
