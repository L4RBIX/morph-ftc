import { l, type L } from "@/lib/i18n";
import type { ArchitectureId } from "./types";

/** Settings a visitor can change on a concept model. Names are shared, so two models side by side obey one control. */
export type TuneId = "ball" | "rpm" | "gap" | "squeeze" | "low" | "top" | "turns" | "travel" | "heading" | "hood" | "paths";
export type Unit = "mm" | "rpm" | "deg" | "turns";
type Range = { name: L; min: number; max: number; step: number; unit: Unit; start: number };

export const TUNE: Record<Exclude<TuneId, "ball">, Range> = {
  rpm: { name: l("Wheel speed", "Обороты маховика", "Маховик айналымы"), min: 1000, max: 6000, step: 100, unit: "rpm", start: 3000 },
  gap: { name: l("Gap for the ball", "Зазор для мяча", "Допқа арналған саңылау"), min: 58, max: 94, step: 1, unit: "mm", start: 66 },
  squeeze: { name: l("Squeeze", "Поджатие", "Қысу"), min: 0, max: 14, step: 1, unit: "mm", start: 5 },
  low: { name: l("Lower wheel", "Нижнее колесо", "Төменгі дөңгелек"), min: 500, max: 6000, step: 100, unit: "rpm", start: 3000 },
  top: { name: l("Upper wheel", "Верхнее колесо", "Жоғарғы дөңгелек"), min: 0, max: 6000, step: 100, unit: "rpm", start: 1500 },
  turns: { name: l("Turns of the robot", "Обороты робота", "Роботтың айналымы"), min: -3, max: 3, step: 0.25, unit: "turns", start: 1.5 },
  heading: { name: l("Target bearing", "Азимут цели", "Нысана азимуты"), min: -35, max: 55, step: 1, unit: "deg", start: 25 },
  hood: { name: l("Hood rotation", "Поворот направляющей", "Бағыттауыш бұрышы"), min: -24, max: 7, step: 1, unit: "deg", start: 7 },
  paths: { name: l("Fixed lanes", "Фиксированные каналы", "Тұрақты арналар"), min: 1, max: 2, step: 1, unit: "turns", start: 1 },
  travel: { name: l("Travel of the turret", "Ход турели", "Турель жүрісі"), min: 180, max: 700, step: 10, unit: "deg", start: 360 },
};

export const TUNES: Partial<Record<ArchitectureId, TuneId[]>> = {
  catapult: ["ball"],
  "adjustable-hood": ["hood"],
  "fixed-hood": ["ball", "rpm", "gap", "paths"],
  "soft-wheels": ["ball", "rpm", "gap"],
  "adjustable-gap": ["ball", "rpm", "squeeze"],
  "floating-wheel": ["ball", "rpm", "squeeze"],
  "twin-wheels": ["ball", "low", "top", "gap"],
  "fixed-shooter": ["turns", "heading"],
  "single-turret": ["turns", "heading", "travel"],
  "endless-turret": ["turns", "heading"],
};

export const TUNE_WORDS = {
  title: l("Settings", "Настройки", "Баптаулар"),
  ball: l("Ball", "Мяч", "Доп"),
  passes: l("Passes", "Проходит", "Өтеді"),
  jams: l("Jams", "Застревает", "Кептеледі"),
  slips: l("No grip", "Нет сцепления", "Ілінбейді"),
  squeezed: l("Squeezed by", "Сжат на", "Қысылуы"),
  speed: l("Ideal ball speed", "Идеальная скорость мяча", "Доптың идеал жылдамдығы"),
  spin: l("Backspin", "Обратное вращение", "Кері айналым"),
  topspin: l("Topspin", "Прямое вращение", "Алға айналым"),
  none: l("none", "нет", "жоқ"),
  unwinds: l("Goes round the other way", "Обходит с другой стороны", "Екінші жақтан айналады"),
  never: l("never", "ни разу", "ешқашан"),
  times: l("{n}×", "{n}×", "{n}×"),
  lost: l("Cannot face the target", "Не может смотреть на цель", "Нысанаға қарай алмайды"),
  ofRun: l("{n}% of the run", "{n}% времени", "уақыттың {n}%"),
  note: l(
    "Slow motion of an ideal shot: no slip, no drag. We assume a ball gives by up to 8 mm and a soft wheel by up to 24 mm. Those two numbers are ours, not measured.",
    "Замедленный идеальный бросок: без проскальзывания и сопротивления воздуха. Мы приняли, что мяч уступает до 8 мм, а мягкое колесо до 24 мм. Эти два числа наши, не измеренные.",
    "Идеал лақтырудың баяу көрінісі: сырғусыз, ауа кедергісінсіз. Доп 8 мм-ге дейін, жұмсақ дөңгелек 24 мм-ге дейін беріледі деп алдық. Бұл екі сан — біздікі, өлшенбеген.",
  ),
  split: l("Two dedicated gaps, 66 and 86.32 mm. Select a ball to route it. Use the top view to see both lanes.", "Два отдельных зазора, 66 и 86,32 мм. Выберите мяч для подачи. Оба канала видны сверху.", "Екі бөлек саңылау, 66 және 86,32 мм. Берілетін допты таңдаңыз. Екі арна да үстінен көрінеді."),
  normal: l("Illustrative cycle. Timing is normalized.", "Условный цикл. Время нормировано.", "Көрнекі цикл. Уақыт қалыпқа келтірілген."),
  turretNote: l(
    "The robot turns on the spot while the target stands still. Times are illustrative.",
    "Робот крутится на месте, цель стоит. Время условное.",
    "Робот орнында айналады, нысана қозғалмайды. Уақыт шартты.",
  ),
  units: { mm: l("mm", "мм", "мм"), rpm: l("rpm", "об/мин", "айн/мин"), deg: l("°", "°", "°"), turns: l("turns", "об.", "айн."), ms: l("m/s", "м/с", "м/с") },
};
