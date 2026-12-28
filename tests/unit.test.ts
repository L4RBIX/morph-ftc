import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ARCHITECTURES, PAIRS, byId } from "@/content/architectures";
import { SOURCES } from "@/content/sources";
import { ARCHITECTURE_IDS } from "@/content/types";
import { UI } from "@/content/ui";
import { NEXT_STEPS } from "@/content/build";
import * as B from "@/lib/builder";
import { DEFAULT_ANSWERS, OPTIONS, recommend, SLOTS, type Answers } from "@/lib/builder";
import { formatNumber, LOCALES, matchLocale, resolve } from "@/lib/i18n";
import * as P from "@/lib/physics";
import { asText, EMPTY, faults, read } from "@/lib/submission";
import { store } from "@/lib/store";
import { decodeAnswers, encodeAnswers, summaryMarkdown } from "@/lib/summary";
import { frame, SHAPE } from "@/three/frame";
import { speeds, TANK } from "@/three/robot/drive";
import { loadMechanism } from "@/three/mechanisms";

describe("physics", () => {
  it("halves surface speed for a static hood", () => {
    // 96 mm wheel at 6000 rpm: 30.16 m/s surface.
    expect(P.exitSpeed(6000, 0.048, "dual", 1)).toBeCloseTo(30.16, 1);
    expect(P.exitSpeed(6000, 0.048, "hood", 1)).toBeCloseTo(15.08, 1);
  });
  it("solves the speed that passes through a point", () => {
    const a = P.deg(60);
    const v = P.speedFor(2.5, 1.1, a)!;
    expect(P.heightAt(2.5, v, a, 0.35)).toBeCloseTo(1.45, 6);
    expect(P.speedFor(2, 4, a)).toBeNull();
  });
  it("matches published goBILDA free speeds", () => {
    expect(P.gearedMotor(13.734, 0).freeRpm).toBeCloseTo(435, -1);
    expect(P.gearedMotor(19.203, 0).freeRpm).toBeCloseTo(312, 0);
  });
  it("stalls at stall torque with stall current", () => {
    const m = P.gearedMotor(20, 0.1442 * 20);
    expect(m.stalled).toBe(true);
    expect(m.rpm).toBe(0);
    expect(m.current).toBeCloseTo(9.2);
  });
  it("peaks in power at half of stall torque", () => {
    expect(P.gearedMotor(1, 0.0721).powerW).toBeCloseTo(22.65, 1);
  });
  it("signs mecanum wheels correctly", () => {
    const f = P.mecanumWheels(1, 0, 0, 0.35, 0.048);
    expect(new Set(Object.values(f)).size).toBe(1);
    const left = P.mecanumWheels(0, 1, 0, 0.35, 0.048);
    expect(Math.sign(left.fl)).toBe(-1);
    expect(Math.sign(left.fr)).toBe(1);
    expect(Math.sign(left.rl)).toBe(1);
    expect(Math.sign(left.rr)).toBe(-1);
    const ccw = P.mecanumWheels(0, 0, 1, 0.35, 0.048);
    expect(ccw.fl).toBeLessThan(0);
    expect(ccw.rr).toBeGreaterThan(0);
  });
  it("keeps direction when limiting wheel speed", () => {
    const w = P.mecanumWheels(1, 1, 0, 0.35, 0.048);
    const d = P.desaturate(w, 10);
    expect(Math.max(...Object.values(d.wheels).map(Math.abs))).toBeCloseTo(10);
    expect(d.wheels.fr / w.fr).toBeCloseTo(d.scale);
  });
  it("balances masses and tipping", () => {
    const c = P.centreOfMass([{ m: 1, x: -1, y: 0 }, { m: 3, x: 1, y: 2 }]);
    expect(c).toEqual({ m: 4, x: 0.5, y: 1.5 });
    const t = P.tipping({ x: 0, y: 0.1 }, 0.3);
    expect(t.brakeG).toBeCloseTo(1.5);
    expect(t.frontLoad).toBeCloseTo(0.5);
  });
  it("reports compression only when the gap is smaller than the ball", () => {
    expect(P.compression(71.1, 60)).toBeCloseTo(0.156, 3);
    expect(P.compression(71.1, 80)).toBe(0);
  });
});

describe("content", () => {
  it("covers every architecture once", () => {
    expect(ARCHITECTURES.map((a) => a.id).sort()).toEqual([...ARCHITECTURE_IDS].sort());
  });
  it("cites only registered sources and always sources verified claims", () => {
    for (const a of ARCHITECTURES) {
      const claims = [...a.pros, ...a.cons, ...a.season];
      for (const id of [...a.sources, ...a.examples.map((e) => e.source), ...claims.flatMap((c) => c.source ?? [])]) expect(SOURCES, `${a.id}: ${id}`).toHaveProperty([id]);
      for (const c of claims) if (c.evidence === "verified") expect(c.source, `${a.id}: ${c.text.en}`).toBeTruthy();
      for (const c of claims) if (c.source) expect(a.sources, `${a.id} lists ${c.source}`).toContain(c.source);
    }
  });
  it("has all three languages everywhere, and Kazakh is not a copy of Russian", () => {
    const walk = (v: unknown, path: string) => {
      if (v && typeof v === "object") {
        if ("en" in v && "ru" in v && "kk" in v) for (const [k, s] of Object.entries(v)) expect(String(s).trim(), `${path}.${k}`).not.toBe("");
        else Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
      }
    };
    walk(ARCHITECTURES, "arch");
    walk(UI, "ui");
    walk(B.RULES.map((r) => r.why), "rules");
    for (const a of ARCHITECTURES) expect(a.how.kk).not.toBe(a.how.ru);
  });
  it("pairs mechanisms from one family", () => {
    for (const [a, b] of PAIRS) expect(byId(a)!.family).toBe(byId(b)!.family);
  });
});

describe("builder", () => {
  const base = B.DEFAULT_ANSWERS;
  it("suggests something simple to a first-year team", () => {
    const { config } = B.recommend({ ...base, experience: "first", code: "basic", tools: "hand", budget: "low", goals: ["tips"], parts: [] });
    expect(config.aiming).toBe("fixed-shooter");
    expect(["fixed-hood", "catapult"]).toContain(config.shooter);
    expect(config.sorting).toBe("no-sorting");
    expect(config.intake).toBe("roller-intake");
  });
  it("suggests a turret to a team that shoots on the move and can localise", () => {
    const { config } = B.recommend({ ...base, experience: "veteran", code: "localisation", goals: ["tips", "moving"], parts: ["mecanum", "camera", "odometry"] });
    expect(config.aiming).toBe("single-turret");
  });
  it("never suggests a configuration its own rules block", () => {
    const pick = <T,>(xs: readonly T[], n: number) => xs[n % xs.length];
    const goals = ["tips", "flower", "moving", "contact", "corners"] as const;
    const parts = ["mecanum", "motors", "servos", "camera", "odometry", "colour"] as const;
    for (let i = 0; i < 6000; i++) {
      const r = (k: number) => Math.floor(Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 997);
      const a: B.Answers = {
        experience: pick(["first", "some", "veteran"], r(1)), tools: pick(["hand", "printer", "cnc"], r(2)),
        code: pick(["basic", "pid", "localisation"], r(3)), budget: pick(["low", "mid", "high"], r(4)),
        parts: parts.filter((_, k) => r(10 + k) % 2), goals: goals.filter((_, k) => r(20 + k) % 2),
        service: pick(["short", "normal"], r(5)), priority: pick(["reliability", "ceiling", "learning"], r(6)),
        balls: pick(["pollen", "both", "nectar"], r(7)), time: pick(["weeks", "months"], r(8)), motors: pick(["4", "5", "6", "7", "8"], r(9)),
      };
      const { config } = B.recommend(a);
      expect(B.check(config, a).filter((x) => x.level === "blocked"), JSON.stringify({ a, config })).toEqual([]);
    }
  });
  it("blocks two turrets without sorting", () => {
    const c: B.Config = { drivetrain: "mecanum", intake: "roller-intake", sorting: "no-sorting", feeding: "serial-feed", aiming: "dual-turret", shooter: "fixed-hood" };
    expect(B.check(c, base).some((x) => x.level === "blocked")).toBe(true);
  });
  it("gives a team that wants both balls a shooter that can take both", () => {
    const both = ["soft-wheels", "floating-wheel", "adjustable-gap", "catapult"];
    for (const experience of ["first", "some", "veteran"] as const)
      for (const code of ["basic", "pid", "localisation"] as const)
        for (const tools of ["hand", "printer", "cnc"] as const)
          for (const time of ["weeks", "months"] as const) {
            const { config } = B.recommend({ ...base, experience, code, tools, time, balls: "both" });
            if (config.aiming !== "dual-turret") expect(both, JSON.stringify(config)).toContain(config.shooter);
          }
  });
  it("does not push a first-year team, or one with weeks left, into a complex turret", () => {
    for (const a of [{ experience: "first" }, { time: "weeks" }] as const)
      for (const code of ["pid", "localisation"] as const) expect(["endless-turret", "dual-turret"]).not.toContain(B.recommend({ ...base, ...a, code, goals: ["moving"], balls: "both", priority: "ceiling" }).config.aiming);
  });
  it("opens links made before aiming and shooter were two choices", () => {
    expect(B.decodeConfig("mecanum.roller-intake.no-sorting.serial-feed.single-turret")).toMatchObject({ aiming: "single-turret", shooter: "fixed-hood" });
    expect(B.decodeConfig("tank.roller-intake.no-sorting.direct-feed.adjustable-hood")).toMatchObject({ aiming: "fixed-shooter", shooter: "adjustable-hood" });
  });
  it("round-trips a shared link and rejects junk", () => {
    const { config } = B.recommend(base);
    expect(B.decodeConfig(B.encodeConfig(config))).toEqual(config);
    expect(B.decodeConfig("a.b.c.d.e")).toBeNull();
    expect(B.decodeConfig(null)).toBeNull();
  });
});

describe("i18n", () => {
  it("matches browser languages", () => {
    expect(matchLocale("kk-KZ,ru;q=0.8")).toBe("kk");
    expect(matchLocale("de,ru;q=0.5,en;q=0.4")).toBe("ru");
    expect(matchLocale(null)).toBe("en");
  });
  it("resolves nested structures", () => {
    expect(resolve({ a: [{ en: "x", ru: "y", kk: "z" }], n: 2 }, "ru")).toEqual({ a: ["y"], n: 2 });
  });
});

describe("summary and links", () => {
  it("writes a complete summary in every language", () => {
    for (const lang of LOCALES) {
      const { config } = recommend(DEFAULT_ANSWERS);
      const text = summaryMarkdown(config, DEFAULT_ANSWERS, lang, "https://example.test/x");
      expect(text).not.toMatch(/undefined|\[object/);
      expect(text.match(/^## /gm)).toHaveLength(9);
      expect(text).toContain("https://example.test/x");
    }
  });
  it("has a question and a test for every option", () => {
    for (const slot of SLOTS) for (const id of OPTIONS[slot]) expect(NEXT_STEPS[id].test.kk.length).toBeGreaterThan(20);
  });
  it("round-trips answers and rejects nonsense", () => {
    const a = { ...DEFAULT_ANSWERS, goals: ["tips", "flower"], parts: ["camera"] } as Answers;
    expect(decodeAnswers(encodeAnswers(a))).toEqual(a);
    expect(decodeAnswers("some.printer.pid.mid.normal.reliability.tips.camera")).toMatchObject({ balls: "pollen", time: "months" });
    expect(decodeAnswers("a.b.c")).toBeNull();
    expect(decodeAnswers("first.hand.basic.low.short.hacked..")).toBeNull();
  });
});

describe("formatNumber", () => {
  it("does not depend on the platform's locale data", () => {
    expect(formatNumber(12345.6, "en", 1)).toBe("12,345.6");
    expect(formatNumber(12345.6, "kk", 1)).toBe("12\u00a0345,6");
    expect(formatNumber(-0.04, "en", 1)).toBe("0.0");
    expect(formatNumber(-2.5, "ru")).toBe("-2,5");
  });
});

describe("store", () => {
  it("writes only when configured", async () => {
    delete process.env.MORPH_WEBHOOK_URL;
    delete process.env.MORPH_DATA_DIR;
    expect(await store("events", { event: "lab_open" })).toBe(false);
    const dir = await mkdtemp(join(tmpdir(), "morph-"));
    process.env.MORPH_DATA_DIR = dir;
    expect(await store("events", { event: "lab_open" })).toBe(true);
    expect(JSON.parse(await readFile(join(dir, "events.jsonl"), "utf8"))).toMatchObject({ event: "lab_open" });
    delete process.env.MORPH_DATA_DIR;
    await rm(dir, { recursive: true });
  });
});

describe("drawn mechanisms", () => {
  it.each(ARCHITECTURE_IDS)("%s stays in its frame for the whole cycle", async (id) => {
    const mech = await loadMechanism[id]();
    const { eye, at, lens } = frame(mech, 0.8);
    const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(lens)), SHAPE);
    camera.position.copy(eye);
    camera.lookAt(at);
    camera.updateMatrixWorld();
    let worst = 0, where = "";
    const v = new THREE.Vector3();
    for (let i = 0; i <= 100; i++) {
      mech.update(i / 100, 0, 1);
      mech.root.updateMatrixWorld(true);
      mech.root.traverseVisible((o) => {
        if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.userData.loose || o.parent?.userData.loose) return;
        const spots = (o.geometry as THREE.BufferGeometry).attributes.position;
        for (let n = 0; n < spots.count; n += Math.ceil(spots.count / 60)) {
          v.fromBufferAttribute(spots, n).applyMatrix4(o.matrixWorld).project(camera);
          const out = Math.max(Math.abs(v.x), Math.abs(v.y));
          if (out > worst) [worst, where] = [out, `at ${i} %: ${v.x.toFixed(2)}, ${v.y.toFixed(2)}`];
        }
      });
    }
    mech.dispose();
    expect(worst, where).toBeLessThan(0.985);
    expect(worst, "far too small in its frame").toBeGreaterThan(0.6);
  });
});

describe("a robot sent in by a team", () => {
  const good = { ...EMPTY, team: "Test Team", number: "1", country: "Somewhere", contact: "team@example.test", robot: "Tester", cad: "https://example.test/cad", works: "It collects, stores and throws one ball.", use: "link" as const, may: true, adult: true };
  it("passes when it is complete, and names every field that is not", () => {
    expect(faults(good)).toEqual({});
    expect(Object.keys(faults(EMPTY)).sort()).toEqual(["adult", "cad", "contact", "country", "may", "number", "robot", "team", "use", "works"]);
    expect(faults({ ...good, cad: "http://example.test" }).cad).toBe("url");
    expect(faults({ ...good, cad: "javascript:alert(1)" }).cad).toBe("url");
    expect(faults({ ...good, docs: "https://a.test/1\nnot a link" }).docs).toBe("url");
    expect(faults({ ...good, number: "012" }).number).toBe("number");
  });
  it("asks for terms and a credit line before a model may be shown", () => {
    expect(faults({ ...good, use: "model" })).toEqual({ licence: "choose", credit: "empty" });
    expect(faults({ ...good, use: "model", licence: "other", credit: "Test Team 1" })).toEqual({ terms: "empty" });
    expect(faults({ ...good, use: "model", licence: "cc-by", credit: "Test Team 1" })).toEqual({});
  });
  it("drops whatever does not belong and never invents a permission", () => {
    expect(read({ team: 5, use: "everything", licence: "cc0", may: "yes", adult: 1, extra: "x" })).toEqual(EMPTY);
    expect(asText({ ...good, licence: "cc-by" }, (k) => k, (k) => String(good[k]))).not.toContain("licence");
  });
});

describe("tank drive", () => {
  it("drives both wheels of a side at one speed", () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const [fl, fr, rl, rr] = speeds(p, 0.3, TANK);
      expect(fl).toBeCloseTo(rl, 6);
      expect(fr).toBeCloseTo(rr, 6);
    }
  });
  it("never slides the wheels that grip sideways", () => {
    const d = 1e-4;
    for (let p = 0.01; p < 0.8; p += 0.005) {
      const vx = (TANK.x(p + d) - TANK.x(p - d)) / (2 * d), vy = (TANK.y(p + d) - TANK.y(p - d)) / (2 * d), a = TANK.yaw(p);
      expect(Math.abs(vy * Math.cos(a) - vx * Math.sin(a)), `at ${p.toFixed(3)}`).toBeLessThan(12);
    }
  });
});
