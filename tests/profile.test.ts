import { describe, expect, it } from "vitest";
import { ROBOTS } from "@/content/robots";
import { dimensions, profileRows } from "@/content/robots/profile";

describe("CAD classification", () => {
  it.each(ROBOTS)("keeps evidence and localized dimensions for $slug", (robot) => {
    const p = dimensions(robot);
    if (p.travel) {
      expect(p.travel.degrees).toBeGreaterThan(0);
      expect(p.aim).not.toBe("continuous");
      if (p.travel.source === "page") expect(p.sources.page).toBeDefined();
    }
    if (robot.season !== "biobuzz") expect(["artifact", "none"]).toContain(p.launch);
    expect(p.provenance).toEqual(robot.rights);
    for (const lang of ["en", "ru", "kk"] as const) {
      expect(profileRows(robot, lang).flat().every(Boolean)).toBe(true);
    }
  });
  it("does not promote sorting or extra travel to dual-size shooting or endless rotation", () => {
    const find = (name: string) => ROBOTS.find((r) => r.slug.startsWith(name))?.profile;
    expect(find("vespa")).toMatchObject({ aim: "deflector", launch: "pollen" });
    expect(find("everybot")?.launch).toBe("pollen");
    expect(find("artemis")).toMatchObject({ aim: "full", travel: { degrees: 370 } });
    expect(find("enel")?.travel).toBeNull();
  });
});

it("keeps archived comparison links after the aiming split", async () => {
  const { readPair } = await import("@/lib/pair");
  const real = { q: "shooter", a: "enel-32717", b: "vespa-19705" };
  expect(readPair(real)).toMatchObject({ question: "aiming", a: { id: real.a }, b: { id: real.b } });
  expect(readPair({ ...real, a: "fixed-hood" })).toMatchObject({ question: "shooter", b: { id: real.b } });
});
