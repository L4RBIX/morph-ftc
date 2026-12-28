import {readFileSync, writeFileSync} from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const [before, after] = ["baseline", "final"].map((when) => {
  const dir = "docs/" + when + "-phase3/";
  return { ...read(dir + "performance.json").fast, rows:read(dir + "memory.json").rows };
});
const facts = read("src/content/robots/facts.json");
const fmt = (r) => r ? [r.readyMs, r.lcpMs, r.kb.script, r.kb.image, r.kb.model, r.motion?.medianFps,
  r.motion?.p95FrameMs, r.motion?.drawCallsPerFrame, r.idleDrawCalls].map(x=>x ?? "—") : Array(9).fill("—");
const lines = [
  "# Phase III performance",
  "",
  "Local standalone production builds on Apple M2, 16 GiB, Chrome 159.0.8154.113 using Metal. Baseline e5e6bc1 and final working tree, in that order. Power " + before.power + " / " + after.power + ". One-minute load averages at start " + before.loadBefore + " / " + after.loadBefore + ".",
  "",
  "scripts/perf.mjs fast uses a fresh profile, cold browser cache per page, 1440 × 900 CSS pixels and DPR 2. PHASE3=1 includes the last three scenes. Times in ms, encoded transfer in KiB. Ready is elapsed time until the first 3D viewer is ready. LCP is the largest contentful paint observed during sampling. Idle counts WebGL draw calls in 1.5 s. Motion samples four seconds of animation frames. FPS reflects browser frame callbacks, not GPU throughput. A dash means unavailable or inapplicable. Each cell shows before → after.",
  "",
  "|Page|Ready|LCP|JS|Images|GLB|Median FPS|p95 frame|Draws/frame|Idle|",
  "|---|---|---|---|---|---|---|---|---|---|",
  ...Object.entries(after.pages).map(([name,r]) => {
    const b = fmt(before.pages[name]);
    return "|"+name+"|"+fmt(r).map((v,i)=> b[i]+" → "+v).join("|")+"|";
  }),
  "",
  "## Memory",
  "",
  "scripts/memory.mjs with LOOPS=2, 1440 × 900 after forced garbage collection. Renderer and GPU are Chrome resident process sizes, not model allocations or physical GPU memory. These two passes cannot exclude a leak.",
  "",
  "|Pass|Route|JS heap MiB|Renderer MiB|GPU process MiB|Canvases|",
  "|---|---|---|---|---|---|",
  ...after.rows.map((row,i)=>"|"+(row.loop+1)+"|"+row.route+"|"+["heapMb","rendererMb","gpuMb","canvases"].map(k=>before.rows[i][k]+" → "+row[k]).join("|")+"|"),
  "",
  "## Published geometry",
  "",
  "From src/content/robots/facts.json. Packed geometry counts, unchanged across runs. Runtime visible triangle counts and teaching model triangle totals were not instrumented.",
  "",
  "|Assembly|LOD|Bytes|Triangles|Packed draws|",
  "|---|---|---|---|---|",
  ...Object.entries(facts).flatMap(([slug,f])=>Object.entries(f.web).map(([lod,g])=>"|"+[slug,lod,g.bytes,g.triangles,g.draws].join("|")+"|")),
  "",
  "The viewer retains Meshopt compression, poster fallbacks, a four-entry parsed-model cache, shared geometry, selective fine LOD and GPU cleanup. Deferred fine requests now check whether the viewer is still mounted. A stale load failure cannot evict a newer request. One run per page provides no basis for a general speedup claim. Physical mobile GPU performance and thermals remain unmeasured.",
];
writeFileSync("docs/PHASE3_PERFORMANCE.md",lines.join("\n")+"\n");
