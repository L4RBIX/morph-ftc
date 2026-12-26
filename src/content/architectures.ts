import type { Architecture, ArchitectureId, Family } from "./types";
import { DRIVES } from "./drives";
import { HANDLING } from "./handling";
import { INTAKES } from "./intakes";
import { SHOOTERS } from "./shooters";

export const ARCHITECTURES: Architecture[] = [...SHOOTERS, ...INTAKES, ...HANDLING, ...DRIVES];

export const byId = (id: string) => ARCHITECTURES.find((a) => a.id === id);
export const inFamily = (family: Family) => ARCHITECTURES.filter((a) => a.family === family);

/** Default pairings offered in Compare. */
export const PAIRS: [ArchitectureId, ArchitectureId][] = [
  ["fixed-shooter", "single-turret"],
  ["single-turret", "dual-turret"],
  ["passive-sorting", "active-sorting"],
  ["roller-intake", "deployable-intake"],
  ["serial-feed", "indexed-feed"],
  ["mecanum", "tank"],
  ["mecanum", "swerve"],
];
