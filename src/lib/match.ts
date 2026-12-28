import type { Robot } from "@/content/robots/types";
import { SLOTS, type Answers, type Choice, type Config } from "./builder";

// Used in the browser: nothing here may import the robot library. proof.ts cuts it down on the server.

/** What real teams did, cut down to one language, so the builder does not ship the whole robot library to the browser. */
export type ProofRobot = { slug: string; name: string; team: string; season: string; has: Choice[]; cad: string; photo: number[] };
export type Proof = {
  robots: ProofRobot[];
  /** Per mechanism: which robots show it, with the caption of the group that does. */
  on: Partial<Record<Choice, { slug: string; note: string }[]>>;
  notes: Partial<Record<Choice, { text: string; team: string; url: string }[]>>;
  /** Designs published for other teams to build. */
  toBuild: { slug: string; text: string; launch: Robot["profile"]["launch"]; motors: number | null }[];
};

/** A first robot, or one built from what is at hand, does not have to be designed from zero. */
export function readyMade(a: Answers, p: Proof) {
  if (a.experience !== "first" && a.budget !== "low") return;
  return p.toBuild.find(({ launch, motors }) => {
    if (motors === null || motors > Number(a.motors)) return false;
    if (launch === "shared" || launch === "separate") return true;
    if (a.balls === "pollen") return launch === "pollen" || launch === "documented";
    return a.balls === "nectar" && launch === "nectar";
  });
}

/** The robot that shares most mechanisms with a plan. One in common is chance, so at least two are needed. */
export function nearest(config: Config, robots: readonly ProofRobot[]) {
  const best = robots
    .map((robot) => ({ robot, same: SLOTS.filter((s) => robot.has.includes(config[s])) }))
    .filter((x) => x.same.length > 1)
    .sort((a, b) => b.same.length - a.same.length)[0];
  return best ?? null;
}
