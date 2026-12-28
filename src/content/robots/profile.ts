import { l } from "@/lib/i18n";
import type { Robot } from "./types";

export const axes = {
  aim: l("Aiming", "Наведение", "Көздеу"),
  launch: l("Launched pieces", "Что запускает", "Атылатын нысандар"),
  hardware: l("Launcher details", "Устройство пускателя", "Атқыш құрылысы"),
  sorting: l("Sorting", "Сортировка", "Сұрыптау"),
};
export const aiming = {
  chassis: l("Chassis", "Шасси", "Шасси"),
  limited: l("Limited turret", "Ограниченный поворот", "Бұрылысы шектеулі мұнара"),
  full: l("All headings", "Все направления", "Барлық бағыт"),
  deflector: l("Rotating deflector", "Поворотный отражатель", "Айналмалы шағылдырғыш"),
  continuous: l("Continuous turret", "Непрерывное вращение", "Үздіксіз айналу"),
  independent: l("Independent turrets", "Независимые турели", "Тәуелсіз мұнаралар"),
  turret: l("Turret · travel unknown", "Турель · ход неизвестен", "Мұнара · шегі белгісіз"),
  none: l("No launcher", "Без пускателя", "Атқыш жоқ"),
};
export const launches = {
  pollen: l("POLLEN only", "Только POLLEN", "Тек POLLEN"),
  documented: l("POLLEN · NECTAR unknown", "POLLEN · NECTAR под вопросом", "POLLEN · NECTAR белгісіз"),
  nectar: l("NECTAR only", "Только NECTAR", "Тек NECTAR"),
  shared: l("Both · shared", "Оба · общий пускатель", "Екеуі · ортақ атқыш"),
  separate: l("Both · dedicated", "Оба · два пускателя", "Екеуі · бөлек атқыштар"),
  artifact: l("DECODE artifacts", "Артефакты DECODE", "DECODE артефактілері"),
  none: aiming.none,
  unknown: l("Unknown", "Неизвестно", "Белгісіз"),
};
export const hardware = {
  fixed: l("Fixed hood", "Неподвижная направляющая", "Бекітілген бағыттауыш"),
  servo: l("Adjustable hood", "Подвижная направляющая", "Реттелетін бағыттауыш"),
  single: l("One flywheel", "Один маховик", "Бір маховик"),
  multiple: l("Multiple flywheels", "Несколько маховиков", "Бірнеше маховик"),
  roller: l("Contact roller", "Прижимной ролик", "Қысқыш ролик"),
  catapult: l("Catapult", "Катапульта", "Катапульта"),
  volley: l("Multi-ball", "Залп", "Бірнеше доп"),
  compliant: l("Passive compliance", "Упругая деформация", "Серпімді деформация"),
  variable: l("Variable compression", "Регулировка сжатия", "Реттелетін қысым"),
  backspin: l("Backspin", "Обратное вращение", "Кері айналу"),
};
export const sorting = {
  passive: l("By size", "По размеру", "Өлшем бойынша"),
  active: l("Active", "Активная", "Белсенді"),
  none: l("No sorter", "Без сортировки", "Сұрыптаусыз"),
  unknown: launches.unknown,
};

/** The evidence is in the same record's groups, decisions and sources. A team event
 * result alone cannot identify the revision that competed. Null travel means unreported. */
export type Profile = {
  aim: keyof typeof aiming;
  travel: { degrees: number; source: "page" | "cad" } | null;
  launch: keyof typeof launches;
  hardware: (keyof typeof hardware)[];
  sorting: keyof typeof sorting;
  storage: "queue" | "hopper" | "drum" | "claw" | "unknown";
  feed: "rollers" | "ramp" | "gate" | "gravity" | "none" | "unknown";
  status: "competition" | "concept" | "starter" | "prototype" | "unknown";
  evidence: "cad" | "team-and-cad";
};

export function dimensions(r: Robot) {
  return { ...r.profile, drive: r.tags.drive, intake: r.tags.intake, motors: r.motors,
    servos: r.servos, mechanical: r.mechanical.level, software: r.software.level,
    provenance: r.rights, sources: r.sources, capacity: r.holds };
}

const feed = {
  rollers: l("Rollers", "Ролики", "Роликтер"),
  ramp: l("Ramp", "Лоток", "Науа"),
  gate: l("Gate", "Заслонка", "Қақпақша"),
  gravity: l("Gravity", "Самотёк", "Ауырлық күші"),
  none: l("No feeder", "Нет подачи", "Беру тетігі жоқ"),
  unknown: launches.unknown,
};
const storage = {
  queue: l("Single file", "В ряд", "Бір қатар"),
  hopper: l("Hopper", "Бункер", "Бункер"),
  drum: l("Drum", "Барабан", "Барабан"),
  claw: l("Claw", "Захват", "Қысқыш"),
  unknown: launches.unknown,
};
export function profileRows(r: Robot, lang: import("@/lib/i18n").Locale): [string, string][] {
  const p = r.profile;
  const travel = p.travel ? ` · ${p.travel.source === "cad" ? "≈" : ""}${p.travel.degrees}°` : "";
  return [
    [axes.aim[lang], aiming[p.aim][lang] + travel],
    [axes.launch[lang], launches[p.launch][lang]],
    [axes.hardware[lang], p.hardware.map((x) => hardware[x][lang]).join(" · ") || (p.aim === "none" ? aiming.none : launches.unknown)[lang]],
    [axes.sorting[lang], sorting[p.sorting][lang]],
    [l("Storage", "Накопитель", "Жинақтауыш")[lang], storage[p.storage][lang]],
    [l("Feed", "Подача", "Беру")[lang], feed[p.feed][lang]],
  ];
}
