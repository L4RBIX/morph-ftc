import type { L } from "@/lib/i18n";

export const FAMILIES = ["aiming", "shooter", "intake", "sorting", "feeding", "drivetrain"] as const;
export type Family = (typeof FAMILIES)[number];

export const ARCHITECTURE_IDS = [
  "fixed-shooter", "single-turret", "endless-turret", "dual-turret",
  "fixed-hood", "adjustable-hood", "adjustable-gap", "floating-wheel", "soft-wheels", "twin-wheels", "catapult",
  "roller-intake", "deployable-intake", "flower-intake",
  "passive-sorting", "active-sorting",
  "serial-feed", "indexed-feed", "direct-feed",
  "mecanum", "tank", "swerve",
] as const;
export type ArchitectureId = (typeof ARCHITECTURE_IDS)[number];

/** How a statement is known. Shown next to claims across the site. */
export type Evidence = "verified" | "calculated" | "judgement" | "untested";

/** Three-step qualitative scale. Deliberately not a score. */
export type Level = 1 | 2 | 3;

export type Claim = { text: L; evidence: Evidence; source?: string };

export type Architecture = {
  id: ArchitectureId;
  family: Family;
  name: L;
  /** One line under the name. */
  thesis: L;
  /** How it works, two or three sentences. */
  how: L;
  /** What happens in each of the family's five stages. */
  stages: [L, L, L, L, L];
  /** Labelled parts. Keys match part ids in the 3D mechanism. */
  parts: { id: string; name: L; note: L }[];
  pros: Claim[];
  cons: Claim[];
  mechanical: { level: Level; why: L };
  software: { level: Level; why: L };
  maintenance: L;
  packaging: L;
  failures: L[];
  season: Claim[];
  suits: L;
  /** Real robots with a public, checked source. */
  examples: { team: string; what: L; source: string }[];
  sources: string[];
};
