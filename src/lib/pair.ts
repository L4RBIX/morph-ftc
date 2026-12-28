import { byId, inFamily } from "@/content/architectures";
import { ROBOTS, type GroupId, type Robot } from "@/content/robots";
import { FAMILIES, type Architecture, type Family } from "@/content/types";
import { TUNE, type TuneId } from "@/content/tune";
import { VIEW_IDS, type Look, type Question } from "./address";

/** One side. A robot asked about a mechanism brings the architecture it uses and the groups to look at. */
export type Pick = { id: string; robot?: Robot; arch?: Architecture; groups?: GroupId[] };

type Query = Record<string, string | string[] | undefined>;
const one = (q: Query, key: string) => (Array.isArray(q[key]) ? q[key][0] : q[key]);

/** Everything that can stand on one side for a question. Principles first, then robots that really use one. */
export function choices(question: Question): Pick[] {
  if (question === "robots") return ROBOTS.map((robot) => ({ id: robot.slug, robot }));
  const archs = inFamily(question);
  const real = ROBOTS.flatMap((robot): Pick[] => {
    const arch = Object.keys(robot.shows).map((id) => byId(id)!).find((a) => a.family === question);
    return arch ? [{ id: robot.slug, robot, arch, groups: robot.shows[arch.id] }] : [];
  });
  return [...archs.map((arch) => ({ id: arch.id, arch })), ...real];
}

/** Any address leads to a valid pair: unknown names fall back, and both sides always answer the same question. */
export function readPair(q: Query): { question: Question; a: Pick; b: Pick } {
  const [wantA, wantB, wantQ] = [one(q, "a"), one(q, "b"), one(q, "q")];
  const named = [...FAMILIES, "robots" as const].find((f) => f === wantQ);
  const guess = byId(String(wantA))?.family ?? byId(String(wantB))?.family ?? "robots";
  // Aiming and shooter were one question until December 2026. Old links name it and still have to work.
  let question: Question = named ?? guess;
  if (named === "shooter") {
    const ids = [wantA, wantB].filter(Boolean);
    const fits = (family: Family) => {
      const available = choices(family);
      return ids.every((id) => available.some((pick) => pick.id === id));
    };
    if (guess === "aiming" || (!fits("shooter") && fits("aiming"))) question = "aiming";
  }
  const all = choices(question);
  const a = all.find((x) => x.id === wantA) ?? all.find((x) => x.id !== wantB)!;
  const wanted = all.find((x) => x.id === wantB && x.id !== a.id);
  return { question, a, b: wanted ?? all.find((x) => x.id !== a.id && (question === "robots" || x.arch?.id !== a.arch?.id))! };
}

/** How the two sides were being looked at when the link was copied. */
export function readLook(q: Query): Look {
  const t = Number(one(q, "t"));
  return {
    t: Number.isFinite(t) ? Math.min(100, Math.max(0, t)) / 100 : 0,
    view: VIEW_IDS.find((v) => v === one(q, "view")) ?? "hero",
    apart: one(q, "apart") === "1",
    open: one(q, "open") === "1",
    show: robotGroup(one(q, "show")),
    tune: readTune(q),
  };
}
/** Settings from a link, kept inside what the controls allow. */
function readTune(q: Query) {
  const out: Record<string, number> = {};
  if (one(q, "set.ball") === "1") out.ball = 1;
  for (const id of Object.keys(TUNE) as Exclude<TuneId, "ball">[]) {
    const raw = one(q, `set.${id}`), v = Number(raw), { min, max } = TUNE[id];
    if (raw && Number.isFinite(v)) out[id] = Math.min(max, Math.max(min, min + Math.round((v - min) / TUNE[id].step) * TUNE[id].step));
  }
  return Object.keys(out).length ? out : undefined;
}
const GROUPS = new Set(ROBOTS.flatMap((r) => r.groups.map((g) => g.id as string)));
const robotGroup = (v: string | undefined) => (v && GROUPS.has(v) ? v : "");
