import { l, type L } from "@/lib/i18n";
import type { Drive, GroupId, IntakeKind, Launcher, SeasonId, Strategy } from "./types";

export const SEASON: Record<SeasonId, { name: string; year: string; api: number; task: L }> = {
  biobuzz: { name: "BIOBUZZ", year: "2026–27", api: 2026, task: l("throws balls of two sizes", "бросает мячи двух размеров", "екі өлшемді доп лақтырады") },
  decode: { name: "DECODE", year: "2025–26", api: 2025, task: l("throws balls of one size", "бросает мячи одного размера", "бір өлшемді доп лақтырады") },
  powerplay: { name: "POWERPLAY", year: "2022–23", api: 2022, task: l("places cones on poles", "ставит конусы на стойки", "конустарды бағанға қояды") },
};

export const GROUP: Record<GroupId, L> = {
  drivetrain: l("Drivetrain", "Шасси", "Жүріс бөлігі"),
  intake: l("Intake", "Захват", "Жинағыш"),
  arm: l("FLOWER arm", "Рычаг для FLOWER", "FLOWER иінтірегі"),
  flap: l("Front flap", "Передняя заслонка", "Алдыңғы қақпақ"),
  sorting: l("Sorting", "Сортировка", "Сұрыптау"),
  feed: l("Storage and feed", "Хранение и подача", "Сақтау және беру"),
  turret: l("Turret", "Турель", "Турель"),
  shooter: l("Shooter", "Шутер", "Атқыш"),
  lift: l("Lift", "Лифт", "Көтергіш"),
  claw: l("Claw", "Клешня", "Қысқыш"),
  control: l("Electronics", "Электроника", "Электроника"),
};

export const DRIVE: Record<Drive, L> = {
  mecanum: l("Mecanum", "Меканум", "Меканум"),
  swerve: l("Swerve", "Swerve", "Swerve"),
  tank: l("Tank", "Танковое", "Танк"),
};
export const LAUNCHER: Record<Launcher, L> = {
  fixed: l("Fixed shooter", "Неподвижный шутер", "Бекітілген атқыш"),
  turret: l("Turret", "Турель", "Турель"),
  dual: l("Two turrets", "Две турели", "Екі турель"),
  catapult: l("Catapult", "Катапульта", "Катапульта"),
  none: l("Lifts, does not throw", "Поднимает, не бросает", "Көтереді, лақтырмайды"),
};
export const HOOD = {
  servo: l("Hood on a servo", "Направляющая на серво", "Серводағы бағыттауыш"),
  fixed: l("Fixed hood", "Неподвижная направляющая", "Бекітілген бағыттауыш"),
  none: l("No hood in the CAD", "В CAD нет направляющей", "CAD-та бағыттауыш жоқ"),
};
export const INTAKE: Record<IntakeKind, L> = {
  roller: l("Roller", "Ролик", "Ролик"),
  "roller-arm": l("Roller and moving arm", "Ролик и подвижный рычаг", "Ролик пен қозғалмалы иінтірек"),
  claw: l("Claw", "Клешня", "Қысқыш"),
};
export const STRATEGY: Record<Strategy, L> = {
  one: l("One size of ball", "Мячи одного размера", "Бір өлшемді доп"),
  both: l("Both sizes of ball", "Мячи обоих размеров", "Екі өлшемді доп"),
  place: l("Places objects", "Ставит предметы", "Зат қояды"),
};

/** The five stages every robot's cycle is spread over. Timing is ours, not measured. */
export const CYCLE: [L, L, L, L, L] = [
  l("Collect", "Сбор", "Жинау"),
  l("Hold", "Удержание", "Ұстап тұру"),
  l("Aim", "Наведение", "Көздеу"),
  l("Feed", "Подача", "Беру"),
  l("Launch", "Бросок", "Лақтыру"),
];
