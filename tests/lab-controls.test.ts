import { proof } from "@/lib/proof";
import { readyMade } from "@/lib/match";
import { describe, expect, it } from "vitest";
import { turretMove } from "@/lib/physics";
import { actuatorTotal, check, DEFAULT_ANSWERS, recommend } from "@/lib/builder";
import { decodeAnswers, encodeAnswers } from "@/lib/summary";

describe("continuous turret gearing", () => {
  it("preserves encoder revolutions and crosses zero on the short arc", () => {
    const move = turretMove(300, 20, 120, 710, 35, 720);
    expect(move).toMatchObject({ ratio: 6, speed: 300, delta: 45, end: 755 });
    expect(move.seconds).toBeCloseTo(0.5);
    expect(turretMove(300, 20, 120, -710, 350, 720).delta).toBe(-20);
  });
  it("handles cruise, zero displacement and invalid drives", () => {
    expect(turretMove(60, 10, 60, 0, 180, 120).seconds).toBeCloseTo(3.5);
    expect(turretMove(60, 10, 60, 720, 0, 120).seconds).toBe(0);
    expect(() => turretMove(60, 0, 60, 720, 0, 120)).toThrow(RangeError);
  });
});

describe("motor inventory", () => {
  it("shares limited inventory in links and keeps the old default", () => {
    const a = { ...DEFAULT_ANSWERS, motors: "4", balls: "both" } as const;
    const encoded = encodeAnswers(a);
    expect(decodeAnswers(encoded)).toEqual(a);
    expect(decodeAnswers(encoded.slice(0, -2))?.motors).toBe("8");
    expect(decodeAnswers(encoded.slice(0, -1) + "9")).toBeNull();
    const { config } = recommend(a);
    expect(actuatorTotal(config).motors).toBe(4);
    expect(check({ ...config, aiming: "single-turret" }, a).some((x) => x.level === "blocked")).toBe(true);
  });
  it("counts both independent launchers and their hood servos", () => {
    const { config } = recommend(DEFAULT_ANSWERS);
    const fixed = actuatorTotal({ ...config, aiming: "fixed-shooter", shooter: "twin-wheels" });
    const dual = actuatorTotal({ ...config, aiming: "dual-turret", shooter: "twin-wheels" });
    expect(dual.motors - fixed.motors).toBe(2);
    expect(actuatorTotal({ ...config, aiming: "dual-turret", shooter: "adjustable-hood" }).servos).toBe(fixed.servos + 4);
  });
});

it("only recommends starter designs that launch the requested pieces within budget", () => {
  const p = proof("en");
  const first = { ...DEFAULT_ANSWERS, budget: "low" } as const;
  expect(readyMade({ ...first, motors: "4" }, p)?.slug).toBe("kaboom-25153");
  expect(readyMade({ ...first, balls: "both" }, p)).toBeUndefined();
  expect(readyMade({ ...first, balls: "nectar" }, p)).toBeUndefined();
  expect(readyMade({ ...first, balls: "both" }, { ...p, toBuild: [{ ...p.toBuild[0], launch: "shared" }] })).toBeDefined();
});
