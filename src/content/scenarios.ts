import { l, type L } from "@/lib/i18n";
import type { Look } from "@/lib/address";
import type { ArchitectureId } from "./types";

type Scenario = Pick<Look, "tune" | "view"> & { a: ArchitectureId; b: ArchitectureId; name: L; q: "aiming" | "shooter" };

export const SCENARIOS: Scenario[] = [
  { q: "aiming", a: "fixed-shooter", b: "single-turret", view: "top", name: l("Chassis or turret", "Шасси или турель", "Шасси немесе мұнара") },
  { q: "aiming", a: "single-turret", b: "endless-turret", view: "hero", tune: { turns: 2, travel: 280 }, name: l("Limited or continuous", "С упорами или без", "Шектеулі немесе үздіксіз") },
  { q: "shooter", a: "fixed-hood", b: "soft-wheels", view: "hero", tune: { ball: 1 }, name: l("POLLEN only or both sizes", "Только POLLEN или оба размера", "Тек POLLEN немесе екі өлшем") },
  { q: "shooter", a: "adjustable-gap", b: "soft-wheels", view: "hero", tune: { ball: 1 }, name: l("Adjustable gap or flexible rim", "Регулируемый зазор или гибкий обод", "Реттелетін саңылау немесе иілгіш жиек") },
  { q: "shooter", a: "soft-wheels", b: "fixed-hood", view: "top", tune: { paths: 2, ball: 1 }, name: l("One shared lane or two dedicated", "Один общий канал или два отдельных", "Бір ортақ арна немесе екі бөлек арна") },
  { q: "shooter", a: "fixed-hood", b: "twin-wheels", view: "hero", tune: { top: 3000 }, name: l("Backspin or equal rim speeds", "Обратное вращение или равные скорости", "Кері айналу немесе тең жылдамдық") },
];
