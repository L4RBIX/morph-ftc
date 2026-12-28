import type { Architecture, ArchitectureId, Family } from "./types";
import { DRIVES } from "./drives";
import { HANDLING } from "./handling";
import { INTAKES } from "./intakes";
import { SHOOTERS } from "./shooters";

import { BENCHES } from "./benches";
import { l } from "@/lib/i18n";

const ring = SHOOTERS.find((a) => a.id === "single-turret")!;
const endless: Architecture = {
  ...ring, id: "endless-turret",
  name: l("Continuous turret", "Бесконечная турель", "Үздіксіз айналатын мұнара"),
  thesis: l("Track through repeated turns", "Сопровождение цели на нескольких оборотах", "Бірнеше айналым бойы нысананы қадағалау"),
  how: l("A full circle of headings can still have end stops. Here the pinion drives the ring without stops. An annular rotary contact represents power transfer, leaving the centre open for feed. This is a schematic, not a wiring specification.", "Обзор в 360° возможен и с упорами. Здесь шестерня вращает венец без упоров. Кольцевой токосъёмник условно показывает передачу питания и оставляет центр для подачи. Электрическая схема не показана.", "360° бұрылу шектегішпен де мүмкін. Мұнда тегершік сақинаны шектеусіз айналдырады. Сақиналы түйіспе қуат беруді шартты көрсетіп, ортасын допқа бос қалдырады. Электр сұлбасы көрсетілмеген."),
  parts: [...ring.parts.filter((p) => p.id !== "cable"),
    {id:"joint", name:l("Rotary contact","Токосъёмник","Айналмалы түйіспе"), note:l("Track turns with the ring","Дорожка вращается с венцом","Жол сақинамен айналады")},
    {id:"brush", name:l("Brush","Щётка","Қылшақ"), note:l("Stays on the chassis","Остаётся на шасси","Шассиде қалады")}],
  stages: [ring.stages[0], ring.stages[1], l("The bearing wraps, the turret keeps turning.", "Азимут переходит через ноль, турель вращается дальше.", "Азимут нөлден өтеді, мұнара айнала береді."), ring.stages[3], l("The launcher fires while tracking.", "Бросок при сопровождении цели.", "Нысананы қадағалап ату.")],
  pros: [{evidence:"calculated", text:l("No unwind in this model","В этой модели обратный ход не нужен","Бұл үлгіде кері бұрылу қажет емес")}],
  cons: [{evidence:"judgement", text:l("Every rotating connection needs a transfer path.","Для каждого вращающегося соединения нужен переход.","Әр айналатын қосылысқа өткізу жолы керек.")}],
  mechanical: {level:3, why:l("Fit a rotary joint around the feed.","Разместите токосъёмник вокруг подачи.","Түйіспені беру арнасының айналасына орнатыңыз.")},
  software: {level:3, why:l("Wrap the angular error and retain the revolution count.","Приведите ошибку угла к кратчайшей дуге и храните число оборотов.","Бұрыш қатесін ең қысқа доғаға келтіріп, айналым санын сақтаңыз.")},
  maintenance:l("Inspect contact wear and bearing play.","Проверьте износ контактов и люфт подшипника.","Түйіспе тозуы мен мойынтірек саңылауын тексеріңіз."),
  failures:[l("Intermittent contact cuts power.","Пропадание контакта прерывает питание.","Түйіспе ажыраса, қуат үзіледі.")],
  suits:l("Teams testing sustained tracking through repeated turns.","Командам, проверяющим наведение на нескольких оборотах.","Бірнеше айналым бойы көздеуді сынайтын командаларға."),
  examples: [], sources:["manual","gm0-turret"],
};

export const ARCHITECTURES: Architecture[] = [...SHOOTERS, endless, ...BENCHES, ...INTAKES, ...HANDLING, ...DRIVES];

export const byId = (id: string) => ARCHITECTURES.find((a) => a.id === id);
export const inFamily = (family: Family) => ARCHITECTURES.filter((a) => a.family === family);

/** Default pairings offered in Compare. */
export const PAIRS: [ArchitectureId, ArchitectureId][] = [
  ["fixed-shooter", "single-turret"],
  ["single-turret", "dual-turret"],
  ["single-turret", "endless-turret"],
  ["fixed-hood", "soft-wheels"],
  ["adjustable-gap", "soft-wheels"],
  ["floating-wheel", "adjustable-gap"],
  ["fixed-hood", "twin-wheels"],
  ["passive-sorting", "active-sorting"],
  ["roller-intake", "deployable-intake"],
  ["serial-feed", "indexed-feed"],
  ["mecanum", "tank"],
  ["mecanum", "swerve"],
];
