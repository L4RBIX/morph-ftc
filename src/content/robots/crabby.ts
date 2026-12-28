import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const REPO = "https://github.com/AloeVeraZ/FTC9384-2023-Robot-Crabby";

export const crabby: Robot = {
  slug: "crabby-9384",
  name: "Crabby",
  revision: l("Third and final version", "Третья, последняя версия", "Үшінші, соңғы нұсқа"),
  teams: [{ number: 9384, name: "Hydraulic Hydras" }],
  school: "John Dewey High School",
  place: l("Brooklyn, New York, USA", "Бруклин, Нью-Йорк, США", "Бруклин, Нью-Йорк, АҚШ"),
  season: "powerplay",
  shelf: "archive",
  published: "2024-03-25",
  retrieved: "2026-12-25",
  thesis: l("Three versions, each repairs the last", "Три версии, каждая исправляет прошлую", "Үш нұсқа, әрқайсысы алдыңғысын түзетеді"),
  intro: l(
    "Crabby comes from an older game. It lifts cones onto poles and never throws a ball. We keep it for its turret, its lift and an honest record of what went wrong twice.",
    "Crabby — робот из прошлой игры. Он ставит конусы на стойки и ничего не бросает. Мы показываем его ради турели, лифта и честной записи о том, что дважды не получилось.",
    "Crabby — ескі ойынның роботы. Ол конустарды бағанға қояды, ештеңе лақтырмайды. Біз оны турелі, көтергіші және екі рет не дұрыс болмағаны туралы ашық жазбасы үшін көрсетеміз.",
  ),
  profile: {
    aim: "none", travel: null, launch: "none", hardware: [],
    sorting: "unknown", storage: "claw", feed: "none", status: "unknown", evidence: "cad",
  },
  tags: { drive: "mecanum", launcher: "none", hood: "none", intake: "claw", strategy: "place" },
  motors: 7,
  servos: null,
  holds: l("1 cone", "1 конус", "1 конус"),
  groups: [
    {
      id: "drivetrain",
      note: l("Motors hidden inside the channels", "Моторы спрятаны внутри профилей", "Моторлар профиль ішінде"),
      what: [{ evidence: "verified", source: "history", text: l("Mecanum. Four bevel gearboxes let the motors lie inside the C-channels, so the chassis sits lower.", "Меканум. Четыре конических редуктора позволили спрятать моторы внутрь C-профилей, и шасси стало ниже.", "Меканум. Төрт конус редуктор моторларды C-профиль ішіне жатқызуға мүмкіндік берді, шасси төмендеді.") }],
    },
    {
      id: "turret",
      note: l("One motor, right on the axis", "Один мотор, прямо на оси", "Бір мотор, дәл осінде"),
      what: [{ evidence: "verified", source: "history", text: l("The motor shaft is the axis of the turret. It passes through the middle of a lazy Susan bearing, so there is no ring gear.", "Вал мотора — это ось турели. Он проходит через центр поворотного подшипника, зубчатого венца нет.", "Мотор білігі — турель осі. Ол айналмалы подшипниктің ортасынан өтеді, тісті сақина жоқ.") }],
    },
    {
      id: "lift",
      note: l("Two slides side by side", "Две направляющие рядом", "Қатар тұрған екі сырғытпа"),
      what: [
        { evidence: "verified", source: "history", text: l("Two linear slides stand side by side and share the load.", "Две линейные направляющие стоят рядом и делят нагрузку.", "Екі сызықтық сырғытпа қатар тұрып, жүкті бөліседі.") },
        { evidence: "calculated", source: "cad", text: l("Four moving stages of 263 mm each give at most 1,052 mm of travel.", "Четыре подвижные секции по 263 мм дают не больше 1052 мм хода.", "Әрқайсысы 263 мм төрт жылжымалы секция ең көбі 1052 мм жүріс береді.") },
      ],
    },
    {
      id: "claw",
      note: l("Replaced the wheels that dropped cones", "Заменила колёса, ронявшие конусы", "Конус түсіріп алған дөңгелектерді алмастырды"),
      what: [{ evidence: "verified", source: "history", text: l("A claw holds one cone. It replaced two compliant wheels that let cones tip over.", "Клешня держит один конус. Она заменила два мягких колеса, в которых конус заваливался.", "Қысқыш бір конусты ұстайды. Ол конусты құлатып алған екі жұмсақ дөңгелекті алмастырды.") }],
    },
  ],
  stages: [l("Grab", "Захват", "Қысу"), l("Carry", "Перевозка", "Тасу"), l("Turn", "Поворот", "Бұру"), l("Raise", "Подъём", "Көтеру"), l("Place", "Установка", "Қою")],
  cycle: [
    l("The claw closes on a cone.", "Клешня смыкается на конусе.", "Қысқыш конусты қысады."),
    l("The lift picks it clear of the floor.", "Лифт поднимает конус над полом.", "Көтергіш конусты еденнен көтереді."),
    l("The turret turns to the pole. The chassis does not have to.", "К стойке поворачивается турель, а не шасси.", "Бағанға шасси емес, турель бұрылады."),
    l("Both slides rise together.", "Обе направляющие поднимаются вместе.", "Екі сырғытпа бірге көтеріледі."),
    l("The cone comes down onto the pole.", "Конус опускается на стойку.", "Конус бағанға түседі."),
  ],
  decisions: [
    {
      chose: l("A second slide", "Вторая направляющая", "Екінші сырғытпа"),
      facts: [{ evidence: "verified", source: "history", text: l("At full height a single slide swayed when the chassis moved, and cones fell out. The second slide keeps the lift square.", "На полной высоте одна направляющая качалась при движении шасси, и конусы выпадали. Вторая не даёт лифту перекашиваться.", "Толық биіктікте жалғыз сырғытпа шасси қозғалғанда теңселіп, конустар түсіп қалатын. Екіншісі көтергішті қисайтпайды.") }],
    },
    {
      chose: l("A motor on the turret axis", "Мотор на оси турели", "Турель осіндегі мотор"),
      facts: [
        { evidence: "verified", source: "history", text: l("The first robot had to face every pole. The turret removed that step.", "Первому роботу приходилось вставать лицом к каждой стойке. Турель убрала этот шаг.", "Алғашқы робот әр бағанға қарап тұруы керек еді. Турель бұл қадамды алып тастады.") },
        { evidence: "judgement", text: l("The centre is taken by the motor, so nothing can be fed up through it. For a shooter, ENEL's open ring suits better.", "Центр занят мотором, и ничего нельзя подать вверх через него. Для шутера лучше подходит открытый венец ENEL.", "Ортасын мотор алып тұр, ол арқылы ештеңе беруге болмайды. Атқышқа ENEL-дің ашық сақинасы қолайлырақ.") },
      ],
    },
  ],
  learned: [
    { evidence: "verified", source: "history", text: l("Version 1: two soft wheels on servos did not keep a cone upright.", "Версия 1: два мягких колеса на серво не удерживали конус прямо.", "1-нұсқа: серводағы екі жұмсақ дөңгелек конусты тік ұстай алмады.") },
    { evidence: "verified", source: "history", text: l("Version 2: faster gearing on the lift shortened the cycle, but the single slide still swayed.", "Версия 2: быстрая передача лифта сократила цикл, но одна направляющая всё ещё качалась.", "2-нұсқа: көтергіштің жылдам берілісі циклді қысқартты, бірақ жалғыз сырғытпа әлі теңселетін.") },
    { evidence: "verified", source: "history", text: l("Version 3: the small bearing could not carry two slides, so it was replaced with a larger one.", "Версия 3: маленький подшипник не выдержал бы две направляющие, его заменили большим.", "3-нұсқа: кіші подшипник екі сырғытпаны көтере алмайтын, оны үлкеніне ауыстырды.") },
  ],
  reading: [{ evidence: "judgement", text: l("The useful habit here is the notebook: one problem, one change, one line about why. Copy that first.", "Самое полезное здесь — записи: одна проблема, одно изменение, одна строка почему. Начните с этого.", "Мұндағы ең пайдалысы — жазба: бір мәселе, бір өзгеріс, неге екені туралы бір жол. Осыдан бастаңыз.") }],
  open: [{ evidence: "untested", text: l("How far the team really raised the lift is not written down. We stop at half of what the rails allow.", "Насколько команда реально поднимала лифт, не записано. Мы останавливаемся на половине возможного хода.", "Команда көтергішті іс жүзінде қаншаға көтергені жазылмаған. Біз мүмкін жүрістің жартысында тоқтаймыз.") }],
  mechanical: { level: 3, why: l("Two slides that must run together, on a rotating base", "Две направляющие должны идти вместе, и всё это на поворотной базе", "Екі сырғытпа бірге жүруі керек, бәрі бұрылмалы негізде") },
  software: { level: 2, why: l("Lift heights and turret angles as presets", "Высоты лифта и углы турели как готовые точки", "Көтергіш биіктіктері мен турель бұрыштары дайын нүктелер ретінде") },
  results: ["9384/2022"],
  rights: {
    kind: "licence",
    name: l("CC BY 4.0", "CC BY 4.0", "CC BY 4.0"),
    text: l("Free to use and change if the designer is named. We thinned the mesh for the web, sorted the parts into mechanisms, set them moving, chose the finishes and coloured the cone.", "Можно использовать и менять, если указан автор. Мы облегчили сетку для веба, разобрали детали по механизмам, добавили движение, задали материалы и покрасили конус.", "Авторы көрсетілсе, қолдануға және өзгертуге болады. Біз торды вебке жеңілдеттік, бөлшектерді механизмдерге бөлдік, қозғалыс қостық, материалдарын беріп, конусты боядық."),
    credit: "Based on Crabby by Angelo Demetroulakos, licensed under CC BY 4.0. Source: https://github.com/AloeVeraZ/FTC9384-2023-Robot-Crabby. Changes: mesh simplified for the web, parts grouped and animated, finishes chosen, cone coloured.",
    url: "https://creativecommons.org/licenses/by/4.0/",
  },
  shows: { mecanum: ["drivetrain"] },
  sources: {
    cad: { title: "Crabby, STEP assembly", by: "FTC 9384 Hydraulic Hydras", url: REPO, date: "2024-03-25" },
    history: { title: "Design history", by: "FTC 9384 Hydraulic Hydras", url: `${REPO}/blob/main/docs/design-history.md` },
  },
};
