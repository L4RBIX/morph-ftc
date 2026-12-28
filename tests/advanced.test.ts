import { describe, expect, it } from "vitest";
import * as P from "@/lib/physics";

describe("two balls in one gap", () => {
  it("needs 20.3 mm between POLLEN and NECTAR, whatever the gap", () => {
    for (const gap of [50, 60, 66]) expect(P.squeeze(P.BALL_MM.nectar, gap) - P.squeeze(P.BALL_MM.pollen, gap)).toBeCloseTo(20.32, 5);
    expect(P.squeeze(P.BALL_MM.pollen, 80)).toBe(0);
  });
});

describe("ball between two moving surfaces", () => {
  it("agrees with the hooded and the two-wheel formula used elsewhere", () => {
    const v = P.rimSpeed(3000, 96);
    expect(P.pinch(v, 0, 71).speed).toBeCloseTo(P.exitSpeed(3000, 0.048, "hood", 1), 9);
    expect(P.pinch(v, v, 71).speed).toBeCloseTo(P.exitSpeed(3000, 0.048, "dual", 1), 9);
  });
  it("spins only when the surfaces differ, and the smaller ball spins faster", () => {
    expect(P.pinch(10, 10, 71).spinRpm).toBe(0);
    expect(P.pinch(10, 0, P.BALL_MM.pollen).spinRpm).toBeGreaterThan(P.pinch(10, 0, P.BALL_MM.nectar).spinRpm);
    expect(P.pinch(4, 10, 71).spinRpm).toBeLessThan(0);
  });
  it("rolls without slip on both surfaces", () => {
    const d = 91.44, { speed, spinRpm } = P.pinch(12, 5, d), rim = (P.rpmToRad(spinRpm) * d) / 2000;
    expect(speed + rim).toBeCloseTo(12, 9);
    expect(speed - rim).toBeCloseTo(5, 9);
  });
});

describe("turret angles", () => {
  it("wraps to one turn", () => {
    expect([P.wrap180(190), P.wrap180(-190), P.wrap180(540), P.wrap180(-180), P.wrap180(0)]).toEqual([-170, 170, 180, 180, 0]);
  });
  it("without stops never turns more than half a turn", () => {
    for (let from = -900; from <= 900; from += 37) for (let h = -180; h <= 180; h += 23) {
      const to = P.nearestTurn(from, h);
      expect(Math.abs(to - from)).toBeLessThanOrEqual(180);
      expect(P.wrap180(to - h)).toBeCloseTo(0, 9);
    }
  });
  it("with stops takes the long way round, or cannot get there", () => {
    expect(P.withinTravel(170, -170, -180, 180)).toBe(-170);
    expect(P.withinTravel(170, -170, -270, 270)).toBe(190);
    expect(P.withinTravel(0, 170, -135, 135)).toBeNull();
    expect(P.withinTravel(0, 170, -200, 200)).toBe(170);
  });
  it("takes the least time from rest to rest", () => {
    expect(P.turnTime(0, 360, 1800)).toBe(0);
    expect(P.turnTime(18, 360, 1800)).toBeCloseTo(0.2, 9);
    expect(P.turnTime(360, 360, 1800)).toBeCloseTo(1.2, 9);
    const reach = (360 * 360) / 1800;
    expect(P.turnTime(reach + 1e-9, 360, 1800)).toBeCloseTo(P.turnTime(reach, 360, 1800), 6);
  });
});

/*
 * The benches must not cheat: a ball may only overlap a wheel by what the squeeze allows, and nothing else at all.
 * Measured on the drawn triangles, at 200 moments of the cycle, for both balls.
 */
import * as THREE from "three";
import { GIVE, shot } from "@/lib/bench";
import { AdjustableGap, armFor, CompliantShooter, FixedHood, FloatingWheel, hornFor, TwinWheel } from "@/three/mechanisms/bench";
import type { Mechanism } from "@/three/parts";

const inspect = (m: Mechanism, tune: Record<string, number>) => {
  const ball = (m as unknown as { balls: Record<string, THREE.Object3D> }).balls[tune.ball ? "nectar" : "pollen"], other = (m as unknown as { balls: Record<string, THREE.Object3D> }).balls[tune.ball ? "pollen" : "nectar"];
  const marks = (m as unknown as { touch: THREE.Object3D[] }).touch, r = P.BALL_MM[tune.ball ? "nectar" : "pollen"] / 200;
  let deepest = 0, where = "", last = new THREE.Vector3(), jump = 0;
  const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= 200; i++) {
    m.update(i / 200, 0, 1, tune);
    m.root.updateMatrixWorld(true);
    ball.getWorldPosition(c);
    if (i) jump = Math.max(jump, c.distanceTo(last));
    last = c.clone();
    m.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || marks.includes(o)) return;
      for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q === ball || q === other || !q.visible) return;
      const box = new THREE.Box3().setFromObject(o);
      if (box.distanceToPoint(c) > r) return;
      // Closest point of every triangle: large flat plates have no vertices near the ball.
      const pos = o.geometry.getAttribute("position"), idx = o.geometry.getIndex(), n = idx ? idx.count : pos.count, t = new THREE.Triangle(), at = (k: number) => (idx ? idx.getX(k) : k);
      for (let k = 0; k < n; k += 3) {
        t.a.fromBufferAttribute(pos, at(k)).applyMatrix4(o.matrixWorld);
        t.b.fromBufferAttribute(pos, at(k + 1)).applyMatrix4(o.matrixWorld);
        t.c.fromBufferAttribute(pos, at(k + 2)).applyMatrix4(o.matrixWorld);
        const d = r - t.closestPointToPoint(c, v).distanceTo(c);
        if (d > deepest) [deepest, where] = [d, `p=${i / 200} z=${v.z.toFixed(2)} ${o.geometry.type}`];
      }
    });
  }
  m.dispose();
  return { deepest: deepest * 100, where, jump: jump * 100 };
};

describe("benches keep solid things apart", () => {
  // The ball itself may lose up to GIVE.ball across the line of the squeeze, half on each side; 1 mm for drawing.
  const allowed = GIVE.firm.ball / 2 + 1;
  const cases: [string, () => Mechanism][] = [["fixed hood", () => new FixedHood()], ["soft wheels", () => new CompliantShooter()], ["two wheels", () => new TwinWheel()], ["floating wheel", () => new FloatingWheel()], ["servo gap", () => new AdjustableGap()]];
  for (const [name, make] of cases)
    for (const ball of [0, 1])
      it(`${name}, ${ball ? "NECTAR" : "POLLEN"}`, () => {
        const seen = inspect(make(), name === "two wheels" && ball ? { ball, gap: 86 } : { ball });
        expect(seen.deepest, seen.where).toBeLessThan(allowed);
        expect(seen.jump).toBeLessThan(20);
      });
  it("the servo rod never changes length", () => {
    for (let gap = 0.6; gap <= 0.92; gap += 0.02) {
      const { at, end, turn } = hornFor(armFor(gap));
      expect(Number.isFinite(turn)).toBe(true);
      expect(at.distanceTo(end)).toBeCloseTo(0.66, 9);
    }
  });
});

describe("bench outcomes", () => {
  it("a firm wheel set for POLLEN jams on NECTAR, a soft one takes both", () => {
    expect(shot("firm", "pollen", 66, 3000).fate).toBe("passes");
    expect(shot("firm", "nectar", 66, 3000).fate).toBe("jams");
    expect(shot("soft", "pollen", 66, 3000).fate).toBe("passes");
    expect(shot("soft", "nectar", 66, 3000).fate).toBe("passes");
    expect(shot("firm", "pollen", 90, 3000).fate).toBe("slips");
  });
});

import { angleAt, facingAt, follow } from "@/lib/turret";
describe("a turret follows a target while the robot turns", () => {
  it("without stops it never loses it and really goes round more than once", () => {
    for (const turns of [-3, -1.5, 0.5, 2, 3]) {
      const run = follow(turns, null, 40);
      expect(run.lost).toBe(0);
      expect(run.unwinds).toBe(0);
      expect(angleAt(run, 1)).toBeCloseTo(40 - turns * 360, 3);
    }
  });
  it("with stops it stays inside its travel, unwinds, and loses the target meanwhile", () => {
    for (const travel of [360, 370, 520, 700]) for (const turns of [-3, 2, 3]) {
      const run = follow(turns, travel, 40);
      expect(Math.max(...run.angle.map(Math.abs))).toBeLessThanOrEqual(travel / 2 + 1e-3);
      expect(run.unwinds).toBeGreaterThan(0);
      expect(run.lost).toBeGreaterThan(0);
    }
  });
  it("more travel only puts the first unwinding off; less than a turn leaves a blind sector", () => {
    expect(follow(0.75, 700).unwinds).toBe(0);
    expect(follow(0.75, 360).unwinds).toBe(1);
    expect(follow(3, 700).unwinds).toBe(follow(3, 360).unwinds);
    expect(follow(1, 200).lost).toBeGreaterThan(follow(1, 360).lost);
    expect(facingAt(follow(0.5, 200), 1)).toBe(false);
  });
});

import { SCENARIOS } from "@/content/scenarios";
import { pairHref } from "@/lib/address";
import { readLook, readPair } from "@/lib/pair";
import { loadMechanism } from "@/three/mechanisms";
import { byId } from "@/content/architectures";

describe("advanced comparisons", () => {
  for (const { name, a, b, q, tune, view } of SCENARIOS) {
    it(name.en, async () => {
      const look = { t: 0.72, view, tune, apart: false, open: false, show: "" };
      const query = Object.fromEntries(new URL(pairHref("kk", q, a, b, look), "https://example.org").searchParams);
      expect(readPair(query)).toMatchObject({question:q, a:{id:a}, b:{id:b}});
      expect(readLook(query)).toEqual(look);
      for (const id of [a,b]) {
        const model = await loadMechanism[id]();
        for (const p of [0,0.5,0.72,0.85,1,0.72]) {
          model.update(p,0,1,tune);
          model.root.updateMatrixWorld(true);
          for (const {id: part} of byId(id)!.parts) {
            const anchor = new THREE.Vector3();
            expect(model.anchor(part,anchor), part).toBe(true);
            expect(anchor.toArray().every(Number.isFinite)).toBe(true);
          }
        }
        model.dispose();
      }
    });
  }
  it("rounds controls to valid steps and keeps legacy aiming URLs", () => {
    expect(readLook({"set.travel":"501","set.turns":"-20","set.gap":"NaN","set.paths":"12"}).tune).toEqual({travel:500, turns:-3, paths:2});
    expect(readPair({q:"shooter",a:"fixed-shooter",b:"single-turret"}).question).toBe("aiming");
  });
});

it("converts clearances to centre distances for equal or unequal rollers", () => {
  expect(P.shaftSpacing(62, 72)).toBe(134);
  expect(P.shaftSpacing(66, 72, 96)).toBe(150);
  expect(P.shaftSpacing(0, 72)).toBe(72);
  expect(() => P.shaftSpacing(-1, 96)).toThrow(RangeError);
  expect(() => P.shaftSpacing(62, NaN)).toThrow(RangeError);
  expect(() => P.shaftSpacing(62, 96, 0)).toThrow(RangeError);
});
