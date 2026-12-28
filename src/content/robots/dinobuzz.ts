import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const REPO = "https://github.com/Siwachanat/DINO_BUZZ";

export const dinobuzz: Robot = {
  slug: "dino-buzz-27572",
  name: "DINO-BUZZ",
  revision: l("Concept, not built yet", "Концепт, ещё не построен", "Концепт, әлі жасалмаған"),
  teams: [{ number: 27572, name: "Dinonaut" }],
  school: "Khon Kaen University Demonstration School",
  place: l("Khon Kaen, Thailand", "Кхонкэн, Таиланд", "Кхонкэн, Таиланд"),
  season: "biobuzz",
  shelf: "starter",
  published: "2026-11-21",
  retrieved: "2026-12-26",
  thesis: l("A starter robot, still on the screen", "Стартовый робот, пока только на экране", "Бастапқы робот, әзірге экранда ғана"),
  intro: l(
    "Team Dinonaut gives this design away so that others can start from it. It has only been drawn: the team says it is not built or tested yet. Balls go in at the front, up the middle and out over the front.",
    "Команда Dinonaut отдаёт этот проект всем, чтобы было с чего начать. Пока он только начерчен: команда пишет, что робот не построен и не проверен. Мячи входят спереди, поднимаются посередине и вылетают вперёд.",
    "Dinonaut командасы бұл жобаны басқалар бастау үшін тегін береді. Әзірге ол тек сызылған: команда робот жасалмаған және сыналмаған деп жазады. Доптар алдынан кіріп, ортасымен көтеріліп, алға қарай ұшады.",
  ),
  toBuild: l(
    "The full CAD is free to download, and the licence lets you build, change and publish it if you name the team. There is no parts list and no code yet, and nobody has built it. Prototype the shooter first: its hood and belt are missing.",
    "Полный CAD можно скачать бесплатно. Лицензия разрешает собирать, менять и публиковать его, если указать команду. Списка деталей и кода пока нет, и робота ещё никто не строил. Начните с прототипа шутера: в нём нет ни направляющей, ни ремня.",
    "Толық CAD-ты тегін жүктеуге болады. Лицензия команданы атап, оны жасауға, өзгертуге және жариялауға рұқсат береді. Бөлшектер тізімі мен код әлі жоқ, оны ешкім жинап көрмеген. Атқыштың прототипінен бастаңыз: онда бағыттауыш та, белдік те жоқ.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "documented", hardware: ["single"],
    sorting: "unknown", storage: "unknown", feed: "rollers", status: "concept", evidence: "cad",
  },
  tags: { drive: "mecanum", launcher: "fixed", hood: "none", intake: "roller", strategy: "one" },
  motors: 8,
  servos: 0,
  holds: l("Not stated", "Не указано", "Көрсетілмеген"),
  groups: [
    {
      id: "drivetrain",
      note: l("Four ready-made mecanum modules", "Четыре готовых модуля меканум", "Төрт дайын меканум модулі"),
      what: [
        { evidence: "verified", source: "readme", text: l("Four Swyft Drive V2 modules, one per wheel. Each brings its own motor.", "Четыре модуля Swyft Drive V2, по одному на колесо. В каждом свой мотор.", "Төрт Swyft Drive V2 модулі, әр дөңгелекке бірден. Әрқайсысының өз моторы бар.") },
        { evidence: "calculated", source: "cad", text: l("The planetary gears sit inside the 86 mm wheel, so the motor is the only thing that reaches into the robot.", "Планетарная передача спрятана внутри колеса 86 мм, поэтому внутрь робота выступает только мотор.", "Планетарлық беріліс 86 мм дөңгелектің ішінде, сондықтан роботтың ішіне тек мотор шығып тұрады.") },
      ],
    },
    {
      id: "intake",
      note: l("Two rows of flexible wheels", "Два ряда гибких колёс", "Икемді дөңгелектің екі қатары"),
      what: [
        { evidence: "verified", source: "readme", text: l("Eleven compliant wheels, 2.5 inches each, on 7 mm hex shafts.", "Одиннадцать гибких колёс по 2,5 дюйма на шестигранных валах 7 мм.", "7 мм алтықырлы біліктердегі 2,5 дюймдік он бір икемді дөңгелек.") },
        { evidence: "calculated", source: "cad", text: l("The front row hangs 67 mm above the floor. A POLLEN is 71 mm, so the flaps press it down by about 4 mm.", "Передний ряд висит в 67 мм от пола. POLLEN — 71 мм, поэтому лопасти прижимают его примерно на 4 мм.", "Алдыңғы қатар еденнен 67 мм биіктікте. POLLEN 71 мм, сондықтан қалақтар оны шамамен 4 мм басады.") },
        { evidence: "calculated", source: "cad", text: l("One of the eleven wheels sits outside the left side plate, where no ball passes.", "Одно из одиннадцати колёс стоит снаружи левой пластины, где мячи не проходят.", "Он бір дөңгелектің бірі сол жақ тақтаның сыртында, ол жерден доп өтпейді.") },
        { evidence: "calculated", source: "cad", text: l("Three gear cartridges are drawn on the intake motor, together about 55:1. A 6000 rpm motor then turns at about 110 rpm.", "На моторе захвата начерчены три картриджа редуктора, вместе около 55:1. Из 6000 об/мин остаётся примерно 110.", "Жинағыш моторында редуктордың үш картриджі сызылған, бірге шамамен 55:1. 6000 айн/мин-тан шамамен 110 қалады.") },
      ],
    },
    {
      id: "feed",
      note: l("Straight up between two pairs of wheels", "Прямо вверх между двумя парами колёс", "Екі жұп дөңгелектің арасымен тік жоғары"),
      what: [
        { evidence: "calculated", source: "cad", text: l("A printed ramp and a bent plate turn the path from the floor to straight up.", "Напечатанный скат и изогнутая пластина разворачивают путь мяча от пола прямо вверх.", "Басып шығарылған еңіс пен иілген тақта доп жолын еденнен тік жоғары бұрады.") },
        { evidence: "calculated", source: "cad", text: l("Two pairs of 48 mm wheels leave a gap of 63 mm. A POLLEN is squeezed by about 8 mm there.", "Между двумя парами колёс 48 мм остаётся 63 мм. POLLEN сжимается там примерно на 8 мм.", "48 мм дөңгелектің екі жұбының арасында 63 мм қалады. POLLEN онда шамамен 8 мм қысылады.") },
        { evidence: "calculated", source: "cad", text: l("Two motors turn the two shafts at the front. The lower shaft has no wheels in the CAD, and nothing drives the shaft at the back.", "Два мотора крутят два передних вала. На нижнем валу в CAD нет колёс, а задний вал ничем не приводится.", "Екі мотор алдыңғы екі білікті айналдырады. Төменгі білікте CAD-та дөңгелек жоқ, ал артқы білікті ештеңе айналдырмайды.") },
      ],
    },
    {
      id: "shooter",
      note: l("One 72 mm flywheel", "Один маховик 72 мм", "72 мм бір маховик"),
      what: [
        { evidence: "verified", source: "readme", text: l("One goBILDA 5000-series motor for a 72 mm flywheel. The belt between them is planned, 1:1, and not in the CAD yet.", "Маховик 72 мм крутит один мотор goBILDA серии 5000. Ремень между ними запланирован, 1:1, но в CAD его пока нет.", "72 мм маховикті goBILDA 5000 сериялы бір мотор айналдырады. Арасындағы белдік жоспарланған, 1:1, бірақ CAD-та әлі жоқ.") },
        { evidence: "calculated", source: "cad", text: l("The shooter box rests on one shaft at the back of the tower, like a lid on a hinge. No part in the CAD tilts it.", "Короб шутера держится на одном валу сзади башни, как крышка на петле. Детали, которая бы его наклоняла, в CAD нет.", "Атқыш қорабы мұнараның артындағы бір білікке отырған, топсадағы қақпақ сияқты. Оны еңкейтетін бөлшек CAD-та жоқ.") },
      ],
    },
    {
      id: "control",
      note: l("One hub on each side", "По хабу с каждой стороны", "Әр жағында бір хаб"),
      what: [
        { evidence: "verified", source: "readme", text: l("A Control Hub and an Expansion Hub stand upright on the side plates. Eight motors need both.", "Control Hub и Expansion Hub стоят вертикально на боковых пластинах. Для восьми моторов нужны оба.", "Control Hub пен Expansion Hub бүйір тақталарда тігінен тұр. Сегіз моторға екеуі де керек.") },
      ],
    },
  ],
  cycle: [
    l("The rollers pull POLLEN under themselves and on to the ramp.", "Ролики затягивают POLLEN под себя и на скат.", "Роликтер POLLEN-ді астына, еңіске қарай тартады."),
    l("The balls wait in the bent channel below the feed wheels.", "Мячи ждут в изогнутом канале под колёсами подачи.", "Доптар беру дөңгелектерінің астындағы иілген арнада күтеді."),
    l("The whole robot turns: there is no turret.", "Поворачивается весь робот: турели нет.", "Бүкіл робот бұрылады: турель жоқ."),
    l("Both pairs of wheels push the balls straight up.", "Обе пары колёс толкают мячи прямо вверх.", "Екі жұп дөңгелек доптарды тік жоғары итереді."),
    l("The flywheel throws them forward. Where exactly is our guess: the hood is not drawn.", "Маховик бросает их вперёд. Точная точка вылета — наше предположение: направляющая не начерчена.", "Маховик оларды алға лақтырады. Нақты ұшу нүктесі — біздің болжам: бағыттауыш сызылмаған."),
  ],
  decisions: [
    {
      chose: l("Bought drive modules", "Покупные модули шасси", "Сатып алынған жүріс модульдері"),
      facts: [
        { evidence: "judgement", text: l("Wheel, gearbox and motor come as one unit, so there is no belt or chain to align. The price is money and one supplier.", "Колесо, редуктор и мотор — один узел, не нужно выставлять ремни и цепи. Цена — деньги и зависимость от одного поставщика.", "Дөңгелек, редуктор және мотор бір түйін, белдік пен шынжырды туралаудың қажеті жоқ. Бағасы — ақша және бір жеткізушіге тәуелділік.") },
      ],
    },
    {
      chose: l("All eight motors, no servo", "Все восемь моторов и ни одного серво", "Барлық сегіз мотор, серво жоқ"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("Four drive, one intake, two feed and one flywheel motor make eight, the FTC limit. A turret would have to run on servos.", "Четыре мотора шасси, один захвата, два подачи и один маховика — это восемь, предел FTC. Турель пришлось бы крутить серво.", "Төрт жүріс, бір жинағыш, екі беру және бір маховик моторы — сегіз, FTC шегі. Турельді серволармен айналдыруға тура келер еді.") },
      ],
    },
    {
      chose: l("Published before it was built", "Опубликован до постройки", "Жасалмай тұрып жарияланған"),
      facts: [{ evidence: "verified", source: "readme", text: l("The team lists what is left: the shooter belt, a parts list, a first prototype and the code.", "Команда перечисляет, что осталось: ремень шутера, список деталей, первый прототип и код.", "Команда не қалғанын тізеді: атқыш белдігі, бөлшектер тізімі, алғашқы прототип және код.") }],
    },
  ],
  learned: [],
  reading: [
    { evidence: "calculated", source: "cad", text: l("110 rpm is slow for an intake: 64 mm wheels then move a ball at about 0.4 m/s, less than the robot can drive. Try fewer gear cartridges first.", "110 об/мин для захвата мало: колёса 64 мм двигают мяч примерно на 0,4 м/с, робот едет быстрее. Сначала попробуйте убрать часть картриджей.", "Жинағыш үшін 110 айн/мин аз: 64 мм дөңгелектер допты шамамен 0,4 м/с жылжытады, робот одан жылдам жүреді. Алдымен картридждердің бір бөлігін алып көріңіз.") },
    { evidence: "judgement", text: l("A feed that goes straight up keeps the robot short. The balls press on each other by their weight, so the lowest one is the hardest to move.", "Подача прямо вверх делает робота коротким. Мячи давят друг на друга весом, поэтому труднее всего сдвинуть нижний.", "Тік жоғары беру роботты қысқа етеді. Доптар бір-бірін салмағымен басады, сондықтан ең төменгісін қозғау қиын.") },
  ],
  open: [
    { evidence: "untested", text: l("A bar 8 mm above the floor spans the front. It hangs on the roller shaft, but the team does not say what it is for.", "Спереди в 8 мм от пола идёт планка. Она висит на валу ролика, но зачем она, команда не пишет.", "Алдында еденнен 8 мм биіктікте тақтайша бар. Ол ролик білігінде ілулі, бірақ не үшін екенін команда жазбайды.") },
    { evidence: "untested", text: l("How far and how accurately it throws is unknown, because no robot exists yet.", "Дальность и точность броска неизвестны: робота ещё нет.", "Лақтыру қашықтығы мен дәлдігі белгісіз: робот әлі жоқ.") },
  ],
  mechanical: { level: 2, why: l("Ready-made drive modules, no turret, no moving hood", "Готовые модули шасси, без турели и подвижной направляющей", "Дайын жүріс модульдері, турель де, қозғалмалы бағыттауыш та жоқ") },
  software: { level: 1, why: l("Motors only. No code published yet", "Только моторы. Код пока не опубликован", "Тек моторлар. Код әлі жарияланбаған") },
  results: [],
  resultsNote: l("The robot has not been built, so it has no results.", "Робот не построен, поэтому результатов нет.", "Робот жасалмаған, сондықтан нәтиже жоқ."),
  rights: {
    kind: "licence",
    name: l("CC BY 4.0", "CC BY 4.0", "CC BY 4.0"),
    text: l("The team's page gives the CAD under Creative Commons Attribution 4.0: use, change and share it, naming the team. Models of bought parts still belong to their makers.", "На странице команды CAD отдан по лицензии Creative Commons Attribution 4.0: его можно использовать, менять и распространять с указанием команды. Модели покупных деталей принадлежат производителям.", "Команда бетінде CAD Creative Commons Attribution 4.0 лицензиясымен берілген: команданы атап, пайдалануға, өзгертуге және таратуға болады. Сатып алынатын бөлшектердің модельдері өндірушілерге тиесілі."),
    url: "https://creativecommons.org/licenses/by/4.0/",
    credit: "Team Dinonaut (FTC 27572)",
  },
  shows: { "fixed-shooter": ["shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: {
    cad: { title: "DINO-BUZZ, STEP", by: "FTC 27572 Dinonaut", url: REPO, date: "2026-11-21" },
    readme: { title: "DINO-BUZZ, README", by: "FTC 27572 Dinonaut", url: `${REPO}#readme`, date: "2026-11-21" },
  },
};
