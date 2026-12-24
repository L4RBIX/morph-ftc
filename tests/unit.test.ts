import { describe, expect, it } from "vitest";
import { ARCHITECTURES, PAIRS, byId } from "@/content/architectures";
import { SOURCES } from "@/content/sources";
import { ARCHITECTURE_IDS } from "@/content/types";
import { UI } from "@/content/ui";
import * as B from "@/lib/builder";
import { matchLocale, resolve } from "@/lib/i18n";
import * as P from "@/lib/physics";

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
    expect(config.shooter).toBe("fixed-shooter");
    expect(config.sorting).toBe("no-sorting");
    expect(config.intake).toBe("roller-intake");
  });
  it("suggests a turret to a team that shoots on the move and can localise", () => {
    const { config } = B.recommend({ ...base, experience: "veteran", code: "localisation", goals: ["tips", "moving"], parts: ["mecanum", "camera", "odometry"] });
    expect(config.shooter).toBe("single-turret");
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
      };
      const { config } = B.recommend(a);
      expect(B.check(config, a).filter((x) => x.level === "blocked"), JSON.stringify({ a, config })).toEqual([]);
    }
  });
  it("blocks two turrets without sorting", () => {
    const c: B.Config = { drivetrain: "mecanum", intake: "roller-intake", sorting: "no-sorting", feeding: "serial-feed", shooter: "dual-turret" };
    expect(B.check(c, base).some((x) => x.level === "blocked")).toBe(true);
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
