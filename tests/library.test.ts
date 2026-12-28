import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ARCHITECTURES, byId } from "@/content/architectures";
import { NOTES } from "@/content/fieldnotes";
import { EVOLUTION } from "@/content/evolution";
import { creditOf, factsOf, framed, latestOf, resultsOf, ROBOTS, robotBySlug, SHELVES, showing, type Robot } from "@/content/robots";
import { REFERENCES } from "@/content/robots/references";
import { ARCHITECTURE_IDS, FAMILIES } from "@/content/types";
import { DEFAULT_ANSWERS, recommend } from "@/lib/builder";
import { LOCALES } from "@/lib/i18n";
import { pairHref } from "@/lib/address";
import { nearest, readyMade } from "@/lib/match";
import { choices, readLook, readPair } from "@/lib/pair";
import { proof } from "@/lib/proof";
import { summaryMarkdown } from "@/lib/summary";
import { FAMILY_SPAN, MOTIONS, SETUP, spanned } from "@/three/robot/moves";
import cameras from "@/three/robot/cameras.json";
import models from "@/three/robot/models.json";
import type { Hands } from "@/three/robot/Rig";
import { sideBySide, STILL, stillWidth } from "@/three/robot/still";

const PUBLIC = join(import.meta.dirname, "../public");
/** Names and extras of every node in a model, read from the JSON chunk of the GLB. */
function nodesOf(slug: string) {
  const b = readFileSync(join(PUBLIC, "robots", slug, "robot-std.glb"));
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8")) as { nodes: { name?: string; extras?: { group?: string } }[] };
  return new Map(json.nodes.filter((n) => n.name).map((n) => [n.name!, n.extras?.group]));
}
const claimsOf = (r: Robot) => [...r.groups.flatMap((g) => g.what), ...r.decisions.flatMap((d) => d.facts), ...r.learned, ...r.reading, ...r.open];

describe.each(ROBOTS.map((r) => [r.slug, r] as const))("robot %s", (slug, r) => {
  it("has its model, photographs and measurements", () => {
    const facts = factsOf(slug);
    for (const f of ["front.webp", "exploded.webp", "lineup.webp", "robot-std.glb"]) expect(existsSync(join(PUBLIC, "robots", slug, f)), f).toBe(true);
    expect(models).toHaveProperty([slug, "std"]);
    expect(cameras).toHaveProperty([slug]);
    expect(facts.parts).toBeGreaterThan(100);
    // Simplified, but no surface moved by more than the limit set in pack.mjs.
    for (const w of Object.values(facts.web)) expect(w.largestErrorMm).toBeLessThanOrEqual(0.6);
    for (const g of r.gallery ?? []) expect(existsSync(join(PUBLIC, "robots", slug, `${g.shot}.webp`)), g.shot).toBe(true);
    for (const end of r.film ? ["mp4", "webp"] : []) expect(existsSync(join(PUBLIC, "robots", slug, `${r.film!.file}.${end}`)), end).toBe(true);
    // The dimension lines on the photographs: length and width in the top view must fit the measured size.
    const { top } = facts.outline ?? {};
    if (top) {
      const perMm = ((top[3] - top[1]) * facts.shots.top[1]) / facts.mm[0];
      expect(Math.abs(((top[2] - top[0]) * facts.shots.top[0]) / perMm - facts.mm[1])).toBeLessThan(8);
    }
  });
  it("names the team, the source and the terms", () => {
    expect(r.teams.length).toBeGreaterThan(0);
    expect(r.rights.text.kk.length).toBeGreaterThan(20);
    if (r.rights.kind !== "own") expect(r.sources.cad.url).toMatch(/^https:\/\//);
    expect(creditOf(r, "ru")).toContain(r.teams[0].name);
    expect(r.published <= r.retrieved).toBe(true);
  });
  it("sources every verified claim and has every text in three languages", () => {
    for (const c of claimsOf(r)) {
      for (const lang of LOCALES) expect(c.text[lang].trim(), c.text.en).not.toBe("");
      if (c.evidence === "verified") expect(c.source, c.text.en).toBeTruthy();
      if (c.source) expect(r.sources, c.text.en).toHaveProperty([c.source]);
    }
    expect(r.intro.kk).not.toBe(r.intro.ru);
  });
  it("shows mechanisms it has, and its results belong to its teams", () => {
    const own = new Set(r.groups.map((g) => g.id));
    for (const [id, groups] of Object.entries(r.shows)) {
      expect(byId(id), id).toBeTruthy();
      for (const g of groups) expect(own, `${id}: ${g}`).toContain(g);
    }
    expect(resultsOf(r)).toHaveLength(r.results.length);
    for (const t of resultsOf(r)) expect(r.teams.map((x) => x.number)).toContain(t.team);
  });
  it("moves only parts that exist, smoothly, and keeps every ball above the floor", () => {
    const nodes = nodesOf(slug), setup = SETUP[slug], motion = MOTIONS[slug];
    for (const n of [...setup.covers.nodes, ...Object.values(setup.pins), ...(setup.whole ?? []), ...(setup.wheels ?? [])]) expect([...nodes.keys()], n).toContain(n);
    const groups = new Set(nodes.values());
    for (const g of r.groups) expect(groups, g.id).toContain(g.id);
    const wrong = new Set<string>(), last = new Map<string, number>();
    const known = (n: string) => nodes.has(n) || wrong.add(`no node ${n}`);
    const N = 20_000;
    let seen = 0;
    for (let i = 0; i <= N; i++) {
      const p = i / N;
      const near = (key: string, v: number, most: number) => {
        if (!Number.isFinite(v)) wrong.add(`${key} is ${v} at ${p}`);
        else if (Math.abs(v - (last.get(key) ?? v)) > most) wrong.add(`${key} jumps at ${p}`);
        last.set(key, v);
      };
      const h: Hands = {
        turn: (n, a) => known(n) && near(`turn ${n}`, a, 1),
        raise: (n, m) => known(n) && near(`raise ${n}`, m, 0.002),
        shift: (n, ...v) => known(n) && v.forEach((x, k) => near(`shift ${n} ${k}`, x, 2)),
        face: (a) => near("face", a, 0.01),
      };
      try {
        motion.pose(p, h, (ball, front, left, up, inside, size = 1) => {
          seen++;
          if (inside) known(inside);
          if (ball >= motion.balls.length) wrong.add(`ball ${ball} is not in the list`);
          if (![front, left, up, size].every(Number.isFinite)) wrong.add(`ball ${ball} is nowhere at ${p}`);
          if (up < 20 || Math.abs(front) > 1500 || Math.abs(left) > 1500) wrong.add(`ball ${ball} is at ${[front, left, up].map(Math.round)} at ${p}`);
        });
      } catch (e) {
        wrong.add(`${e} at ${p}`);
      }
    }
    expect([...wrong].slice(0, 12)).toEqual([]);
    expect(seen > 0).toBe(motion.balls.length > 0);
  });
});

describe("the library", () => {
  it("puts every robot on the shelf its season belongs to", () => {
    for (const r of ROBOTS) expect(r.shelf === "archive", r.slug).toBe(r.season !== "biobuzz");
    for (const id of SHELVES) expect(ROBOTS.some((r) => r.shelf === id), id).toBe(true);
  });
  it("describes robots without a model in three languages, with a link, and never offers one it also shows", () => {
    expect(new Set(REFERENCES.map((r) => r.id)).size).toBe(REFERENCES.length);
    for (const r of REFERENCES) {
      for (const lang of LOCALES) expect(r.text[lang].trim(), r.id).not.toBe("");
      expect(r.links.length, r.id).toBeGreaterThan(0);
      for (const x of r.links) expect(x.url, r.id).toMatch(/^https:\/\//);
      expect(ROBOTS.map((x) => x.name), r.id).not.toContain(r.name);
      expect(existsSync(join(PUBLIC, "robots", r.id)), r.id).toBe(false);
      if (r.results) expect(latestOf(r.results), r.id).toBeTruthy();
    }
  });
  it("compares two robots of the same team", () => {
    const [a, b] = [EVOLUTION.from, EVOLUTION.to].map((x) => robotBySlug(x)!);
    expect(a.teams).toEqual(b.teams);
    expect(a.season).not.toBe(b.season);
  });
  // The hall says "one scale", so every photograph in it must come from the same camera.
  it("draws every robot in the hall at one scale", async () => {
    const turn = (32 * Math.PI) / 180;
    for (const r of ROBOTS) {
      const spec = JSON.parse(readFileSync(join(PUBLIC, "../cad/robots", `${r.slug}.json`), "utf8")) as { shots?: Record<string, unknown> };
      expect(spec.shots?.lineup, `${r.slug} has its own camera`).toBeUndefined();
      const { data, info } = await sharp(join(PUBLIC, "robots", r.slug, "lineup.webp")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height], r.slug).toEqual([1600, 1418]);
      let left = info.width, right = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] <= 250) continue;
        const x = ((i - 3) / 4) % info.width;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
      // Width of the measured box seen from 32 degrees. Corners are rarely filled and near ones look larger, hence the margin.
      const [length, width] = factsOf(r.slug).mm;
      const perMm = (right - left + 1) / (length * Math.sin(turn) + width * Math.cos(turn));
      expect(perMm, `${r.slug} is drawn at another scale`).toBeGreaterThan(1.65);
      expect(perMm, `${r.slug} is drawn at another scale`).toBeLessThan(2.05);
    }
  });
  it("keeps drafts out of the public folder", () => {
    for (const slug of readdirSync(join(PUBLIC, "robots"))) if (!slug.startsWith(".")) expect(robotBySlug(slug), slug).toBeTruthy();
  });
});

describe("comparisons", () => {
  it("turns any address into two sides that answer one question", () => {
    for (const q of [{}, { a: "nonsense", b: "also" }, { a: "single-turret" }, { a: "enel-32717", b: "enel-32717" }, { q: "sorting", a: "enel-32717" }, { q: "robots", b: "vespa-19705" }, { a: ["mecanum", "tank"], b: "fixed-shooter" }]) {
      const { question, a, b } = readPair(q);
      expect(a.id, JSON.stringify(q)).not.toBe(b.id);
      if (question === "robots") expect(a.robot && b.robot).toBeTruthy();
      else for (const x of [a, b]) expect(x.arch?.family).toBe(question);
    }
  });
  it("keeps a pair and the way it was being looked at in the link", () => {
    const look = { t: 0.42, view: "side", apart: true, open: false, show: "intake" } as const;
    const q = Object.fromEntries(new URL(pairHref("kk", "robots", "vespa-19705", "enel-32717", look), "https://x.test").searchParams);
    expect(readPair(q)).toMatchObject({ question: "robots", a: { id: "vespa-19705" }, b: { id: "enel-32717" } });
    expect(readLook(q)).toEqual(look);
    expect(readLook({ t: "7e9", view: "inside", show: "<b>" })).toEqual({ t: 1, view: "hero", apart: false, open: false, show: "" });
  });
  it("offers at least two answers to every question", () => {
    for (const f of [...FAMILIES, "robots" as const]) expect(choices(f).length, f).toBeGreaterThan(1);
  });
  it("puts a family's five stages in order inside a robot's cycle", () => {
    for (const span of Object.values(FAMILY_SPAN)) {
      expect(spanned(-0.001, span)).toBe(span[0]);
      expect(spanned(1.001, span)).toBe(span[5]);
      let last = -1;
      for (let p = 0; p <= 1; p += 0.01) {
        const at = spanned(p, span);
        expect(at).toBeGreaterThanOrEqual(last);
        expect(at).toBeLessThanOrEqual(1);
        last = at;
      }
    }
  });
});

describe("evidence for the builder", () => {
  it("shows a ready design to first-year teams and tight budgets, and to nobody else", () => {
    for (const lang of LOCALES) {
      const p = proof(lang);
      expect(readyMade({ ...DEFAULT_ANSWERS, experience: "first" }, p)?.slug).toBe("everybot-118");
      expect(readyMade({ ...DEFAULT_ANSWERS, budget: "low" }, p)?.slug).toBe("everybot-118");
      expect(readyMade(DEFAULT_ANSWERS, p)).toBeUndefined();
      const first = { ...DEFAULT_ANSWERS, experience: "first" as const };
      expect(summaryMarkdown(recommend(first).config, first, lang, "https://example.test/x", p)).toContain("Everybot");
    }
  });
  it("names a robot only when it shares at least two mechanisms", () => {
    const { robots } = proof("en");
    expect(nearest({ drivetrain: "tank", intake: "deployable-intake", sorting: "active-sorting", feeding: "indexed-feed", aiming: "dual-turret", shooter: "twin-wheels" }, [{ ...robots[0], has: ["tank"] }])).toBeNull();
    const plan = recommend(DEFAULT_ANSWERS).config;
    const best = nearest(plan, robots);
    if (best) for (const s of best.same) expect(best.robot.has).toContain(plan[s]);
  });
  it("adds real robots and field notes to the summary in every language", () => {
    for (const lang of LOCALES) {
      const text = summaryMarkdown(recommend(DEFAULT_ANSWERS).config, DEFAULT_ANSWERS, lang, "https://example.test/x", proof(lang));
      expect(text).not.toMatch(/undefined|\[object/);
      expect(text.match(/^## /gm)).toHaveLength(11);
    }
  });
  it("shows a still for every mechanism, on a real robot where one has it", () => {
    for (const id of ARCHITECTURE_IDS) {
      expect(existsSync(join(PUBLIC, "posters/index", `${id}.webp`)), id).toBe(true);
      for (const x of showing(id)) expect(x.robot.shows[id]).toBe(x.groups);
    }
    expect(ARCHITECTURES.filter((a) => showing(a.id).length).length).toBeGreaterThan(8);
  });
  it("links every field note to the page where the team wrote it", () => {
    expect(new Set(NOTES.map((n) => n.text.en)).size).toBe(NOTES.length);
    for (const n of NOTES) {
      expect(n.url, n.text.en).toMatch(/^https:\/\//);
      for (const lang of LOCALES) expect(n.text[lang].trim()).not.toBe("");
      for (const id of n.about) expect(byId(id), id).toBeTruthy();
    }
  });
});

describe("photographs", () => {
  it.each(ROBOTS.flatMap((r) => ["front", "lineup", "exploded"].map((shot) => [r.slug, shot])))("%s, %s: nothing is cut off at the edge", async (slug, shot) => {
    const { data, info } = await sharp(join(PUBLIC, "robots", slug, `${shot}.webp`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info, solid = (x: number, y: number) => data[(y * w + x) * 4 + 3] > 250;
    let touching = 0;
    for (let x = 0; x < w; x++) touching += Number(solid(x, 0)) + Number(solid(x, h - 1));
    for (let y = 0; y < h; y++) touching += Number(solid(0, y)) + Number(solid(w - 1, y));
    expect(touching).toBe(0);
  });
});

describe("two robots side by side", () => {
  const room = [0.84, 0.86] as const;
  it("stand at one scale and leave the words alone, whatever the shape of the stage", () => {
    for (const a of ROBOTS)
      for (const b of ROBOTS) {
        if (a === b) continue;
        const pair = [framed(a.slug), framed(b.slug)], fits = sideBySide(pair, room);
        for (const [w, h] of [[720, 640], [683, 470], [390, 230], [960, 900], [500, 900]]) {
          const drawn = pair.map(({ slug, box }, i) => {
            const wide = Math.min(w * fits[i][0], h * fits[i][1]), high = (wide * STILL[slug].size[1]) / STILL[slug].size[0];
            return { scale: wide / stillWidth(slug), across: 2 * wide * Math.max(0.5 - box[0], box[2] - 0.5), up: 2 * high * Math.max(0.5 - box[1], box[3] - 0.5) };
          });
          expect(drawn[0].scale).toBeCloseTo(drawn[1].scale, 6);
          for (const d of drawn) {
            expect(d.across).toBeLessThanOrEqual(w * room[0] + 1e-6);
            expect(d.up).toBeLessThanOrEqual(h * room[1] + 1e-6);
          }
        }
      }
  });
  it("knows where every robot ends in its photograph", () => {
    for (const r of ROBOTS) {
      const [left, top, right, bottom] = framed(r.slug).box;
      expect(right - left, r.slug).toBeGreaterThan(0.4);
      expect(bottom - top, r.slug).toBeGreaterThan(0.4);
      expect(Math.min(left, top, 1 - right, 1 - bottom), `${r.slug} touches the edge of its photograph`).toBeGreaterThan(0);
    }
  });
});
