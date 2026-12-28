import type { Profile } from "./profile";
import type { L } from "@/lib/i18n";
import type { ArchitectureId, Claim, Level } from "../types";

export type SeasonId = "biobuzz" | "decode" | "powerplay";
export type GroupId = "drivetrain" | "intake" | "arm" | "flap" | "sorting" | "feed" | "turret" | "shooter" | "lift" | "claw" | "control";
/** Where a robot stands in the library: competing this season, made to be copied or tried out, or from an earlier season. */
export type Shelf = "current" | "starter" | "archive";
export type Drive = "mecanum" | "swerve" | "tank";
export type Launcher = "fixed" | "turret" | "dual" | "catapult" | "none";
export type IntakeKind = "roller" | "roller-arm" | "claw";
export type Strategy = "one" | "both" | "place";

/** Where a statement about a robot comes from. `cad` always means: read by MORPH from the team's own assembly. */
export type RobotSource = { title: string; by: string; url: string; date?: string };

export type Robot = {
  slug: string;
  name: string;
  revision?: L;
  teams: { number: number | null; name: string }[];
  school?: string;
  place: L;
  season: SeasonId;
  shelf: Shelf;
  /** When the team published the CAD, and when we took it. ISO dates. */
  published: string;
  retrieved: string;
  /** One line under the name. */
  thesis: L;
  intro: L;
  /** Only for designs published so that other teams can build them: what there is, what it costs, who it is for. */
  toBuild?: L;
  profile: Profile;
  tags: { drive: Drive; launcher: Launcher; hood: "servo" | "fixed" | "none"; intake: IntakeKind; strategy: Strategy };
  /** Motors and servos counted in the CAD, or stated by the team. */
  motors: number | null;
  servos: number | null;
  holds: L;
  /** Mechanisms in the order of the 3D pins. `note` is the short caption beside a pin. */
  groups: { id: GroupId; note: L; what: Claim[] }[];
  /** Names and captions of the five stages of its cycle. Names default to the common ones. */
  stages?: [L, L, L, L, L];
  cycle: [L, L, L, L, L];
  decisions: { chose: L; facts: Claim[] }[];
  /** Lessons and failures the team wrote down itself. */
  learned: Claim[];
  /** Our own analysis, kept apart from what the team says. */
  reading: Claim[];
  /** What nobody outside the team can know from the published material. */
  open: Claim[];
  mechanical: { level: Level; why: L };
  software: { level: Level; why: L };
  /** Keys into results.json, `team/season`. */
  results: string[];
  resultsNote?: L;
  /** `credit` is the line the author asks for, word for word, so it is not translated. */
  rights: { kind: "own" | "licence" | "statement"; name: L; text: L; url?: string; credit?: string };
  /** Which MORPH architectures this robot really has, and the groups that show them. */
  shows: Partial<Record<ArchitectureId, GroupId[]>>;
  /** Extra photographs, in order. */
  gallery?: { shot: string; caption: L }[];
  /** A studio film of the robot going together, made by scripts/studio/film.py. */
  film?: { file: string; width: number; height: number; seconds: number };
  sources: Record<string, RobotSource>;
};
