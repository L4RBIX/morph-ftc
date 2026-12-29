import { l } from "@/lib/i18n";
import type { ArchitectureId } from "./types";

/** Keep the controllable model and its poster together. Real CAD remains selectable. */
const benches: readonly ArchitectureId[] = ["adjustable-hood", "fixed-hood", "soft-wheels", "adjustable-gap", "floating-wheel", "twin-wheels", "endless-turret", "catapult"];
export const inspectionBench = (id: ArchitectureId) => benches.includes(id);
export const INSPECT = {
  highlight: l("Highlight part", "Подсветить деталь", "Бөлшекті ерекшелеу"),
  panel: l("Remove side panel", "Снять боковину", "Бүйір тақтаны алу"),
  restore: l("Refit side panel", "Вернуть боковину", "Бүйір тақтаны қайтару"),
};
