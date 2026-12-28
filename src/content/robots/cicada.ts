import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const REPO = "https://github.com/cicadaroboticsteam-art/FTC-Decode-30-hours-Robot-matrix-cicada-";

export const cicada: Robot = {
  slug: "cicada-matrix-31678",
  name: "Cicada × Matrix",
  revision: l("The 30-hour robot", "Робот за 30 часов", "30 сағаттық робот"),
  teams: [
    { number: 31678, name: "Cicada" },
    { number: 19348, name: "LYBOTICS Matrix" },
  ],
  place: l("Tripoli, Libya", "Триполи, Ливия", "Триполи, Ливия"),
  season: "decode",
  shelf: "archive",
  published: "2025-09-10",
  retrieved: "2026-12-25",
  thesis: l("As few parts as it can be", "Настолько мало деталей, насколько можно", "Мүмкіндігінше аз бөлшек"),
  intro: l(
    "Two Libyan teams drew this robot for a 30-hour challenge at the start of the DECODE season. They published the CAD without a description, so everything here is read from the drawing.",
    "Две ливийские команды нарисовали этого робота для 30-часового челленджа в начале сезона DECODE. CAD опубликован без описания, поэтому всё здесь прочитано по чертежу.",
    "Екі ливиялық команда бұл роботты DECODE маусымының басында 30 сағаттық челлендж үшін сызды. CAD сипаттамасыз жарияланған, сондықтан мұндағының бәрі сызбадан оқылған.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "artifact", hardware: ["single", "fixed"],
    sorting: "unknown", storage: "unknown", feed: "ramp", status: "unknown", evidence: "cad",
  },
  tags: { drive: "mecanum", launcher: "fixed", hood: "fixed", intake: "roller", strategy: "one" },
  motors: 7,
  servos: 0,
  holds: l("2 drawn in the CAD", "В CAD нарисованы 2", "CAD-та 2 доп сызылған"),
  groups: [
    {
      id: "drivetrain",
      note: l("Four mecanum wheels, four motors", "Четыре меканума, четыре мотора", "Төрт меканум, төрт мотор"),
      what: [{ evidence: "verified", source: "cad", text: l("Four 96 mm mecanum wheels, each on its own goBILDA 5203 motor.", "Четыре колеса меканум 96 мм, каждое на своём моторе goBILDA 5203.", "Төрт 96 мм меканум дөңгелегі, әрқайсысы өз goBILDA 5203 моторында.") }],
    },
    {
      id: "intake",
      note: l("One driven roller on two arms", "Один приводной ролик на двух рычагах", "Екі иінтіректегі бір жетекті ролик"),
      what: [{ evidence: "verified", source: "cad", text: l("One roller tube on two arms. A single motor turns it through mitre gears and a chain.", "Один трубчатый ролик на двух рычагах. Его вращает один мотор через конические шестерни и цепь.", "Екі иінтіректегі бір түтік ролик. Оны бір мотор конус тегершік пен шынжыр арқылы айналдырады.") }],
    },
    {
      id: "feed",
      note: l("A ramp, no motor of its own", "Наклонная рампа без своего мотора", "Өз моторы жоқ еңіс"),
      what: [{ evidence: "verified", source: "cad", text: l("A shaped ramp leads from the roller to the launcher. Nothing on it is powered.", "Рампа ведёт от ролика к пусковому маховику. Приводов на ней нет.", "Пішінді еңіс роликтен атқыш маховигіне апарады. Онда жетек жоқ.") }],
    },
    {
      id: "shooter",
      note: l("Four Gecko wheels, fixed hood", "Четыре колеса Gecko, неподвижная направляющая", "Төрт Gecko дөңгелегі, бекітілген бағыттауыш"),
      what: [{ evidence: "verified", source: "cad", text: l("Four 96 mm gecko wheels sit side by side on one shaft and work as a flywheel. The hood behind them does not move.", "Четыре колеса Gecko 96 мм стоят рядом на одном валу и работают как маховик. Направляющая за ними неподвижна.", "Төрт 96 мм Gecko дөңгелегі бір білікте қатар тұрып, маховик қызметін атқарады. Артындағы бағыттауыш қозғалмайды.") }],
    },
  ],
  cycle: [
    l("The roller drags an artifact in and up onto the ramp.", "Ролик затягивает артефакт внутрь и на рампу.", "Ролик артефактіні ішке, еңіске тартады."),
    l("Artifacts wait on the ramp, one behind another.", "Артефакты ждут на рампе друг за другом.", "Артефактілер еңісте бірінің артында бірі күтеді."),
    l("The whole robot turns to the goal.", "К цели поворачивается весь робот.", "Нысанаға бүкіл робот бұрылады."),
    l("The next artifact is pushed into the wheels.", "Следующий артефакт подаётся в колёса.", "Келесі артефакт дөңгелектерге итеріледі."),
    l("The wheels roll it up the hood and out. Always at one angle.", "Колёса прокатывают его по направляющей. Угол всегда один.", "Дөңгелектер оны бағыттауышпен домалатып шығарады. Бұрышы әрдайым бірдей."),
  ],
  decisions: [
    {
      chose: l("Nothing that turns or tilts", "Ничего поворотного и наклонного", "Бұрылатын да, еңкейетін де ештеңе жоқ"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("The whole robot is 203 parts. ENEL has 1,184.", "Во всём роботе 203 детали. В ENEL — 1184.", "Бүкіл роботта 203 бөлшек. ENEL-де — 1184.") },
        { evidence: "judgement", text: l("With one launch angle, only wheel speed and position can change the range.", "При одном угле дальность меняют только скорость колёс и место на поле.", "Бұрыш біреу болғандықтан, қашықтықты тек дөңгелек жылдамдығы мен орын өзгертеді.") },
      ],
    },
    {
      chose: l("One roller does the collecting and the lifting", "Один ролик и собирает, и поднимает", "Бір ролик әрі жинайды, әрі көтереді"),
      facts: [{ evidence: "judgement", text: l("It saves a motor. In exchange, the robot cannot hold balls still while it keeps collecting.", "Экономит мотор. Зато робот не может удерживать мячи на месте и продолжать сбор.", "Бір мотор үнемделеді. Есесіне робот доптарды ұстап тұрып, жинауды жалғастыра алмайды.") }],
    },
  ],
  learned: [],
  reading: [
    { evidence: "judgement", text: l("A good first robot to copy in spirit: a team can draw, cut and build every part of it.", "Хороший образец для первого робота: команда может нарисовать, вырезать и собрать каждую деталь.", "Алғашқы роботқа жақсы үлгі: команда әр бөлшегін сызып, кесіп, жинай алады.") },
    { evidence: "judgement", text: l("For BIOBUZZ the ramp and hood would have to shrink: a DECODE artifact is 127 mm across, POLLEN is 71 mm.", "Для BIOBUZZ рампу и направляющую пришлось бы сузить: артефакт DECODE — 127 мм, POLLEN — 71 мм.", "BIOBUZZ үшін еңіс пен бағыттауышты тарылту керек: DECODE артефактісі — 127 мм, POLLEN — 71 мм.") },
  ],
  open: [
    { evidence: "untested", text: l("Two motors sit beside the launcher, but the CAD does not show how they drive the wheels.", "Рядом с маховиком стоят два мотора, но как они вращают колёса, в CAD не показано.", "Атқыш жанында екі мотор тұр, бірақ дөңгелектерді қалай айналдыратыны CAD-та көрсетілмеген.") },
    { evidence: "untested", text: l("No battery, hub or wiring is drawn.", "Аккумулятор, хаб и проводка не нарисованы.", "Аккумулятор, хаб және сым сызылмаған.") },
  ],
  mechanical: { level: 1, why: l("One roller, one ramp, one wheel shaft", "Один ролик, одна рампа, один вал с колёсами", "Бір ролик, бір еңіс, бір дөңгелек білігі") },
  software: { level: 1, why: l("Drive, one roller, one wheel speed", "Движение, один ролик, одна скорость колёс", "Жүріс, бір ролик, бір дөңгелек жылдамдығы") },
  results: ["31678/2025", "19348/2025"],
  resultsNote: l("Results of both teams that season. Neither says whether this robot ran.", "Результаты обеих команд в том сезоне. Выступал ли этот робот, они не пишут.", "Екі команданың сол маусымдағы нәтижелері. Осы робот қатысқан-қатыспағанын олар жазбаған."),
  rights: {
    kind: "licence",
    name: l("Unlicense, public domain", "Unlicense, общественное достояние", "Unlicense, қоғамдық игілік"),
    text: l("Anyone may copy, change and publish it. We thinned the mesh for the web and named the finishes.", "Копировать, менять и публиковать может кто угодно. Мы облегчили сетку для веба и задали материалы.", "Кез келген адам көшіріп, өзгертіп, жариялай алады. Біз торды вебке жеңілдетіп, материалдарын бердік."),
    url: `${REPO}/blob/main/LICENSE`,
  },
  shows: { "fixed-hood": ["shooter"], "fixed-shooter": ["shooter"], "roller-intake": ["intake"], "direct-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: { cad: { title: "30-hour robot, STEP file", by: "FTC 31678 and 19348", url: REPO, date: "2025-09-10" } },
};
