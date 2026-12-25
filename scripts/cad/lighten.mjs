// Thins the tessellated CAD before anything else sees it:  node scripts/cad/lighten.mjs <slug>
// cad/work/<slug>/parts/*.npz -> light.bin + light.json. No surface moves more than 0.05 mm, every edge and seam stays.
// Photographs and web models are both made from this, so they agree, and Blender needs a fraction of the memory.
import { closeSync, openSync, readdirSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { basename, join } from "node:path";
import { MeshoptSimplifier } from "meshoptimizer";
import { byColour } from "./mesh.mjs";

const LIMIT = 0.05; // mm
const TURN = 0.2; // a 60 degree change of shading counts as this many mm
const work = join(import.meta.dirname, "../../cad/work", process.argv[2]);
await MeshoptSimplifier.ready;

/** Arrays of an uncompressed .npz (numpy.savez). */
function npz(file) {
  const b = readFileSync(file), res = {};
  let end = b.length - 22;
  while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let at = b.readUInt32LE(end + 16);
  for (let n = b.readUInt16LE(end + 10); n > 0; n--) {
    const [size, name, extra, note, local] = [b.readUInt32LE(at + 24), b.readUInt16LE(at + 28), b.readUInt16LE(at + 30), b.readUInt16LE(at + 32), b.readUInt32LE(at + 42)];
    if (b.readUInt16LE(at + 10)) throw new Error(`${file} is compressed`);
    const key = b.toString("latin1", at + 46, at + 46 + name).replace(".npy", "");
    const start = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const head = b.readUInt16LE(start + 8), type = b.toString("latin1", start + 10, start + 10 + head).match(/'descr': '<?([a-z]\d)'/)[1];
    const Type = { f4: Float32Array, i4: Int32Array, u4: Uint32Array, i2: Int16Array, u2: Uint16Array, i8: BigInt64Array }[type];
    const raw = Uint8Array.prototype.slice.call(b, start + 10 + head, start + size);
    const list = new Type(raw.buffer, raw.byteOffset, raw.length / Type.BYTES_PER_ELEMENT);
    res[key] = Type === BigInt64Array ? Int32Array.from(list, Number) : list;
    at += 46 + name + extra + note;
  }
  return res;
}

const out = openSync(join(work, "light.bin"), "w"), index = {};
let at = 0, before = 0, after = 0, worst = 0;
for (const file of readdirSync(join(work, "parts")).filter((f) => f.endsWith(".npz"))) {
  const m = npz(join(work, "parts", file)), v = [], n = [], f = [], c = [];
  for (const g of byColour({ ...m, f: Uint32Array.from(m.f) })) {
    const k = TURN / MeshoptSimplifier.getScale(g.v, 3);
    const [idx, error] = MeshoptSimplifier.simplifyWithAttributes(g.f, g.v, 3, g.n, 3, [k, k, k], null, 0, LIMIT, ["ErrorAbsolute"]);
    worst = Math.max(worst, error);
    const base = v.length / 3, used = new Map();
    for (const i of idx) {
      let o = used.get(i);
      if (o === undefined) {
        used.set(i, (o = used.size));
        for (let a = 0; a < 3; a++) { v.push(g.v[i * 3 + a]); n.push(g.n[i * 3 + a]); }
      }
      f.push(base + o);
    }
    for (let t = 0; t < idx.length / 3; t++) c.push(g.colour);
  }
  before += m.c.length;
  after += c.length;
  index[basename(file, ".npz")] = { at, verts: v.length / 3, tris: c.length };
  for (const block of [Float32Array.from(v), Float32Array.from(n), Uint32Array.from(f), Int32Array.from(c)]) at += writeSync(out, new Uint8Array(block.buffer));
}
closeSync(out);
writeFileSync(join(work, "light.json"), JSON.stringify({ limitMm: LIMIT, largestErrorMm: +worst.toFixed(4), triangles: { before, after }, parts: index }));
console.log(process.argv[2], "unique triangles", before, "->", after, "largest error", worst.toFixed(4), "mm");
