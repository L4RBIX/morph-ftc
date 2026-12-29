// Writes CAD_SOURCE_MANIFEST.json: where every robot model comes from, how it was converted and what was made from it.
//   node scripts/cad/manifest.mjs
// Typed by hand: cad/sources.json (origin, terms, hashes) and src/content/robots (team, season, dates).
// Measured: conversion figures from cad/work, hashes and sizes of everything in public/robots. Originals that are on this
// machine are hashed again; a difference stops the script.
import "../content.mjs";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "../..");
const read = (f) => (existsSync(join(ROOT, f)) ? JSON.parse(readFileSync(join(ROOT, f), "utf8")) : null);
const sha = (file) =>
  new Promise((done, fail) => {
    const h = createHash("sha256");
    createReadStream(file).on("data", (d) => h.update(d)).on("end", () => done(h.digest("hex"))).on("error", fail);
  });
const { ROBOTS, factsOf, SEASON, teamsOf } = await import("@/content/robots");
const old = read("CAD_SOURCE_MANIFEST.json");
const HOW = {
  own: "Exported from the team's own CAD.",
  download: "Published by the team as a plain file; fetched with scripts/cad/fetch.py.",
  onshape: "Public Onshape document, exported by hand in the web viewer (Export, STEP, AP242) without an account.",
};

const robots = await Promise.all(
  read("cad/sources.json").map(async (src) => {
    const r = ROBOTS.find((x) => x.slug === src.robot);
    const was = old?.robots.find((x) => x.slug === src.robot);
    const files = await Promise.all(
      src.files.map(async ({ step, ...f }) => {
        const at = [join(ROOT, "cad/originals", src.slug, f.name), src.how === "own" && join(homedir(), "Downloads", f.name)].find((x) => x && existsSync(x));
        const got = at && (await sha(at));
        if (got && f.sha256 && got !== f.sha256) throw new Error(`${src.slug}/${f.name} is not the file in cad/sources.json`);
        return { ...f, url: f.url ?? undefined, converted: step, checked: got ? new Date().toISOString().slice(0, 10) : (was?.source.files.find((x) => x.name === f.name)?.checked ?? null) };
      }),
    );
    const head = { slug: src.robot, onSite: !!r, by: src.by, source: { page: src.page, how: HOW[src.how], rights: src.rights, files } };
    if (!r) return head;
    const facts = factsOf(r.slug);
    const light = read(`cad/work/${r.slug}/light.json`), pack = read(`cad/work/${r.slug}/pack.json`);
    const dir = join(ROOT, "public/robots", r.slug);
    const assets = await Promise.all(
      readdirSync(dir).sort().filter((f) => !f.startsWith(".") && f !== "robot-fine.glb").map(async (f) => ({ file: `public/robots/${r.slug}/${f}`, bytes: statSync(join(dir, f)).size, sha256: await sha(join(dir, f)) })),
    );
    return {
      ...head,
      robot: r.name,
      revision: r.revision?.en,
      teams: teamsOf(r),
      season: `${SEASON[r.season].name} ${SEASON[r.season].year}`,
      published: r.published,
      retrieved: r.retrieved,
      conversion: {
        spec: `cad/robots/${r.slug}.json`,
        partsInCad: facts.parts,
        uniqueParts: facts.unique,
        sizeMm: facts.mm,
        tessellation: { ...facts.tessellation, triangles: facts.triangles },
        studio: light ? { errorLimitMm: light.limitMm, uniqueTriangles: light.triangles.after } : was?.conversion.studio,
        web: pack ?? was?.conversion.web,
      },
      assets,
    };
  }),
);
const missing = ROBOTS.filter((r) => !robots.some((x) => x.slug === r.slug)).map((r) => r.slug);
if (missing.length) throw new Error(`no entry in cad/sources.json: ${missing}`);
writeFileSync(
  join(ROOT, "CAD_SOURCE_MANIFEST.json"),
  JSON.stringify({ about: "Origin, conversion and output of every robot model in MORPH. Written by scripts/cad/manifest.mjs. The original files are not in the repository.", written: new Date().toISOString().slice(0, 10), robots, scoringElements: read("cad/biobuzz-pieces.json"), externalReferences: read("cad/phase3-references.json") }, null, 2) + "\n",
);
console.log(robots.map((r) => `${r.slug.padEnd(22)} ${r.onSite ? `${r.assets.length} files, ${(r.assets.reduce((s, a) => s + a.bytes, 0) / 1e6).toFixed(1)} MB` : "not on the site"}`).join("\n"));
