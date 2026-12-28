import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://team25153.com/starterbot";
const PORTFOLIO = "https://team25153.com/portfolios/canopy.pdf";

export const kaboom: Robot = {
  slug: "kaboom-25153",
  name: "Kaboom",
  revision: l("With drive base, goBILDA motors", "С шасси, моторы goBILDA", "Жүріс бөлігімен, goBILDA моторлары"),
  teams: [{ number: 25153, name: "Cartesian Robotics" }, { number: null, name: "NFR Products" }],
  school: "METU Development Foundation Schools",
  place: l("Ankara, Türkiye", "Анкара, Турция", "Анкара, Түркия"),
  season: "biobuzz",
  shelf: "starter",
  published: "2026-12-03",
  retrieved: "2026-12-26",
  thesis: l("Four motors and one servo", "Четыре мотора и одно серво", "Төрт мотор және бір серво"),
  intro: l(
    "A starter robot that Cartesian Robotics designed with NFR Products for teams with little money or time. One motor turns every roller, one servo holds the balls back. It is not the robot the team competes with: that one is called Hornet.",
    "Стартовый робот, который Cartesian Robotics сделала вместе с NFR Products для команд, у которых мало денег или времени. Все ролики крутит один мотор, мячи держит одно серво. На соревнованиях команда выступает с другим роботом, Hornet.",
    "Cartesian Robotics пен NFR Products ақшасы не уақыты аз командаларға арнап жасаған бастапқы робот. Барлық роликті бір мотор айналдырады, доптарды бір серво ұстайды. Команда жарысқа басқа роботпен, Hornet-пен шығады.",
  ),
  toBuild: l(
    "It needs one Control Hub, four motors and one servo. The team publishes the CAD in two versions, for REV and for goBILDA motors, and the code. A parts list and an assembly guide are announced but were not on the page when we looked.",
    "Нужны один Control Hub, четыре мотора и одно серво. Команда выложила CAD в двух вариантах, под моторы REV и goBILDA, и код. Список деталей и инструкция обещаны, но на странице мы их не нашли.",
    "Бір Control Hub, төрт мотор және бір серво керек. Команда CAD-ты REV және goBILDA моторларына арналған екі нұсқада және кодты жариялаған. Бөлшектер тізімі мен нұсқаулық уәде етілген, бірақ біз қарағанда бетте болмады.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "pollen", hardware: ["single", "fixed"],
    sorting: "unknown", storage: "queue", feed: "rollers", status: "starter", evidence: "team-and-cad",
  },
  tags: { drive: "tank", launcher: "fixed", hood: "fixed", intake: "roller", strategy: "one" },
  motors: 4,
  servos: 1,
  holds: l("Not stated", "Не указано", "Көрсетілмеген"),
  groups: [
    {
      id: "drivetrain",
      note: l("Tank drive, one motor per side", "Танковое шасси, мотор на сторону", "Танк жүрісі, әр жағына бір мотор"),
      what: [
        { evidence: "verified", source: "code", text: l("Two drive motors, one for each side. The driver steers with two sticks and there are no encoders.", "Два ходовых мотора, по одному на сторону. Водитель рулит двумя стиками, энкодеров нет.", "Екі жүріс моторы, әр жағына бірден. Жүргізуші екі стикпен басқарады, энкодер жоқ.") },
        { evidence: "calculated", source: "cad", text: l("Omni wheels in front, grippy wheels at the back, all 100 mm. The front slides sideways in a turn, so the robot pivots round its rear wheels.", "Спереди омни-колёса, сзади цепкие, все по 100 мм. В повороте перед скользит вбок, поэтому робот вращается вокруг задних колёс.", "Алдында омни, артында ілініскіш дөңгелектер, бәрі 100 мм. Бұрылғанда алды бүйірге сырғиды, сондықтан робот артқы дөңгелектерді айнала бұрылады.") },
        { evidence: "calculated", source: "cad", text: l("Each side is a box of perforated plates with the wheels inside it.", "Каждая сторона — короб из перфорированных пластин, колёса стоят внутри.", "Әр жағы — тесікті тақталардан жасалған қорап, дөңгелектер соның ішінде.") },
      ],
    },
    {
      id: "intake",
      note: l("Four rollers on one motor", "Четыре ролика на одном моторе", "Бір мотордағы төрт ролик"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Belts with equal pulleys link one motor to four rollers, so all of them turn at the same speed.", "Ремни с одинаковыми шкивами связывают один мотор с четырьмя роликами, поэтому скорость у всех одна.", "Шкивтері бірдей белдіктер бір моторды төрт роликпен байланыстырады, сондықтан бәрінің жылдамдығы бірдей.") },
        { evidence: "calculated", source: "code", text: l("The code holds the intake at 500 rpm. On rollers 61 mm thick that is about 1.6 m/s.", "Код держит захват на 500 об/мин. Для роликов толщиной 61 мм это около 1,6 м/с.", "Код жинағышты 500 айн/мин-та ұстайды. Қалыңдығы 61 мм роликтер үшін бұл шамамен 1,6 м/с.") },
        { evidence: "calculated", source: "cad", text: l("Two curved guides narrow the opening from the wheels to the channel.", "Две изогнутые направляющие сужают вход от колёс к каналу.", "Екі иілген бағыттауыш кіреберісті дөңгелектерден арнаға қарай тарылтады.") },
      ],
    },
    {
      id: "feed",
      note: l("A flap on one servo", "Заслонка на одном серво", "Бір серводағы қақпақша"),
      what: [
        { evidence: "calculated", source: "cad", text: l("The balls ride in single file through a trough 75 mm wide. Under the last roller it is about 61 mm high, so a POLLEN is squeezed by 10 mm.", "Мячи едут друг за другом по жёлобу шириной 75 мм. Под последним роликом его высота около 61 мм, поэтому POLLEN сжимается на 10 мм.", "Доптар ені 75 мм науамен бірінің артынан бірі жүреді. Соңғы роликтің астында оның биіктігі шамамен 61 мм, сондықтан POLLEN 10 мм қысылады.") },
        { evidence: "verified", source: "code", text: l("To shoot, the flap opens, the rollers start 0.4 s later and feed until the flap closes 2 s after opening.", "Для броска заслонка открывается, через 0,4 с ролики начинают подачу, через 2 с после открытия она закрывается.", "Лақтыру үшін қақпақша ашылады, 0,4 с-тан кейін роликтер бере бастайды, ашылғаннан кейін 2 с өткенде жабылады.") },
      ],
    },
    {
      id: "shooter",
      note: l("One motor, a fixed curved back", "Один мотор, неподвижная дуга сзади", "Бір мотор, арты бекітілген доға"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Balls pass under a 76 mm flywheel, follow the curved back plate and leave over the rear.", "Мячи проходят под маховиком 76 мм, идут по изогнутой задней пластине и вылетают через спину.", "Доптар 76 мм маховиктің астынан өтіп, иілген артқы тақтамен жүріп, арқадан асыра ұшады.") },
        { evidence: "verified", source: "code", text: l("The motor turns the wheel 1:1. It idles at 2000 rpm and goes to 3175 rpm for a shot. The code corrects for a tired battery.", "Мотор крутит маховик 1:1. В ожидании 2000 об/мин, для броска 3175. Код учитывает просадку батареи.", "Мотор маховикті 1:1 айналдырады. Күту кезінде 2000 айн/мин, лақтыруда 3175. Код батареяның отыруын ескереді.") },
        { evidence: "calculated", source: "code", text: l("At 3175 rpm the rim moves at 12.7 m/s. A ball rolling along a fixed plate can reach half of that at most, 6.3 m/s.", "При 3175 об/мин обод движется со скоростью 12,7 м/с. Мяч, который катится по неподвижной пластине, получит не больше половины, 6,3 м/с.", "3175 айн/мин-та жиек 12,7 м/с жылдамдықпен қозғалады. Қозғалмайтын тақтамен домалаған доп ең көбі жартысын, 6,3 м/с алады.") },
      ],
    },
    {
      id: "control",
      note: l("One hub, low at the back", "Один хаб, внизу сзади", "Бір хаб, артында төменде"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Hub and battery lie on one plate at the back, close to the floor and easy to reach.", "Хаб и батарея лежат на одной пластине сзади, у самого пола, до них легко добраться.", "Хаб пен батарея артындағы бір тақтада, еденге жақын жатыр, оларға жету оңай.") },
      ],
    },
  ],
  cycle: [
    l("The first two rollers pull POLLEN in and up.", "Первые два ролика тянут POLLEN внутрь и вверх.", "Алғашқы екі ролик POLLEN-ді ішке әрі жоғары тартады."),
    l("The balls line up behind the closed flap.", "Мячи выстраиваются за закрытой заслонкой.", "Доптар жабық қақпақшаның артында тізіледі."),
    l("The robot turns its back to the HIVE and the flywheel speeds up.", "Робот поворачивается к HIVE спиной, маховик разгоняется.", "Робот HIVE-ға арқасымен бұрылады, маховик үдейді."),
    l("The flap opens and the same rollers push the balls on.", "Заслонка открывается, те же ролики толкают мячи дальше.", "Қақпақша ашылып, сол роликтер доптарды әрі итереді."),
    l("Balls run round the flywheel and leave over the back.", "Мячи обходят маховик и вылетают через спину.", "Доптар маховикті айналып өтіп, арқадан асыра ұшады."),
  ],
  decisions: [
    {
      chose: l("One motor for intake and feed", "Один мотор на захват и подачу", "Жинау мен беруге бір мотор"),
      facts: [
        { evidence: "verified", source: "code", text: l("The whole robot runs on four motors and one servo, so one Control Hub is enough.", "Всему роботу хватает четырёх моторов и одного серво, поэтому достаточно одного Control Hub.", "Бүкіл роботқа төрт мотор мен бір серво жетеді, сондықтан бір Control Hub жеткілікті.") },
        { evidence: "judgement", text: l("The price: it cannot collect at one speed and feed at another without changing speed between them.", "Цена: собирать на одной скорости, а подавать на другой можно, только меняя скорость между ними.", "Бағасы: бір жылдамдықта жинап, екіншісінде беру үшін арасында жылдамдықты өзгерту керек.") },
      ],
    },
    {
      chose: l("POLLEN only", "Только POLLEN", "Тек POLLEN"),
      facts: [{ evidence: "verified", source: "portfolio", text: l("It collects POLLEN and throws it into the HIVE. The team leaves FLOWER to whoever extends it.", "Он собирает POLLEN и бросает в HIVE. Работу с FLOWER команда оставляет тем, кто будет его дорабатывать.", "Ол POLLEN жинап, HIVE-ға лақтырады. FLOWER-мен жұмысты команда оны жетілдіретіндерге қалдырады.") }],
    },
    {
      chose: l("Tank drive for a first robot", "Танковое шасси для первого робота", "Алғашқы роботқа танк жүрісі"),
      facts: [{ evidence: "judgement", text: l("Two motors instead of four save money and code. The robot cannot slide sideways, so every aim is a turn.", "Два мотора вместо четырёх экономят деньги и код. Вбок робот не едет, поэтому любое наведение — это поворот.", "Төрттің орнына екі мотор ақша мен кодты үнемдейді. Робот бүйірге жүрмейді, сондықтан кез келген көздеу — бұрылыс.") }],
    },
  ],
  learned: [
    { evidence: "verified", source: "code", text: l("If balls climb over each other in the channel, close the flap a little further first, and only then slow the rollers.", "Если мячи в канале лезут друг на друга, сначала чуть сильнее закройте заслонку и только потом замедляйте ролики.", "Арнада доптар бірінің үстіне бірі шықса, алдымен қақпақшаны сәл көбірек жабыңыз, содан кейін ғана роликтерді баяулатыңыз.") },
    { evidence: "verified", source: "code", text: l("If shots in a row differ although the wheel speed is tuned, slow the feed in steps of 50 rpm.", "Если броски подряд разные, хотя скорость маховика настроена, замедляйте подачу шагами по 50 об/мин.", "Маховик жылдамдығы реттелсе де, қатарынан лақтырулар әртүрлі болса, беруді 50 айн/мин қадаммен баяулатыңыз.") },
  ],
  reading: [
    { evidence: "judgement", text: l("Compare it with Everybot: both are made to be built by others. Kaboom takes three motors fewer, Everybot also handles NECTAR.", "Сравните с Everybot: оба созданы, чтобы их собирали другие. Kaboom обходится на три мотора меньшим числом, зато Everybot берёт и NECTAR.", "Everybot-пен салыстырыңыз: екеуі де басқалар жинасын деп жасалған. Kaboom-ға үш мотор аз керек, ал Everybot NECTAR-ды да алады.") },
    { evidence: "judgement", text: l("Every ball rolls under four rollers in one line. It is simple to build, and one stuck ball stops all of them.", "Все мячи катятся под четырьмя роликами в одну линию. Собрать просто, но один застрявший мяч останавливает все.", "Барлық доп төрт роликтің астымен бір сызықпен домалайды. Жинау оңай, бірақ тұрып қалған бір доп бәрін тоқтатады.") },
  ],
  open: [
    { evidence: "judgement", source: "cad", text: l("The front plate is clear in the team's Onshape document. We draw it solid. Several parts arrived without a colour, so we matched them to the same document by eye.", "Передняя пластина в документе Onshape прозрачная, у нас она сплошная. Часть деталей пришла без цвета, мы подобрали его на глаз по тому же документу.", "Алдыңғы тақта команданың Onshape құжатында мөлдір, бізде тұтас. Біраз бөлшек түссіз келді, түсін сол құжатқа қарап көзбен таңдадық.") },
    { evidence: "untested", text: l("We found no match results for Kaboom itself. The team reports that other teams use it, but does not name them.", "Результатов матчей самого Kaboom мы не нашли. Команда пишет, что им пользуются другие, но не называет их.", "Kaboom-ның өз матч нәтижелерін таппадық. Команда оны басқалар қолданады деп жазады, бірақ атамайды.") },
    { evidence: "untested", text: l("How far the flap opens is not in the CAD. In our animation it opens just enough for a ball.", "Насколько открывается заслонка, в CAD не указано. В нашей анимации она открывается ровно под мяч.", "Қақпақшаның қаншалықты ашылатыны CAD-та жоқ. Біздің анимацияда ол доп сыятындай ғана ашылады.") },
  ],
  mechanical: { level: 1, why: l("Flat plates, belts and one moving flap", "Плоские пластины, ремни и одна подвижная заслонка", "Жазық тақталар, белдіктер және бір қозғалмалы қақпақша") },
  software: { level: 1, why: l("Two sticks, one speed controller and a timer", "Два стика, один регулятор скорости и таймер", "Екі стик, бір жылдамдық реттегіші және таймер") },
  results: [],
  resultsNote: l("The team competes with Hornet, so its results say nothing about Kaboom.", "Команда выступает с Hornet, поэтому её результаты о Kaboom ничего не говорят.", "Команда Hornet-пен жарысады, сондықтан оның нәтижелері Kaboom туралы ештеңе айтпайды."),
  rights: {
    kind: "statement",
    name: l("Called open source by the team", "Команда называет CAD открытым", "Команда CAD-ты ашық деп атайды"),
    text: l("The team calls Kaboom an open-source project and invites others to build and improve it. No licence is named, and its pages also say that all rights are reserved. Use the team's own link and ask before you republish the model.", "Команда называет Kaboom открытым проектом и приглашает собирать и улучшать его. Лицензия не указана, а внизу страниц стоит «все права защищены». Пользуйтесь ссылкой команды и спросите её, прежде чем публиковать модель.", "Команда Kaboom-ды ашық жоба деп атап, оны жинауға және жетілдіруге шақырады. Лицензия көрсетілмеген, ал беттерінің төменінде барлық құқық қорғалған делінген. Команданың сілтемесін қолданып, модельді жарияламас бұрын рұқсат сұраңыз."),
    url: PAGE,
  },
  shows: { "fixed-hood": ["shooter"], "fixed-shooter": ["shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], tank: ["drivetrain"] },
  sources: {
    cad: { title: "Kaboom, Onshape document", by: "FTC 25153 Cartesian Robotics and NFR Products", url: "https://cad.onshape.com/documents/17509b83e990e2a10bd6c702/w/4ac065ba4f054a424f70f2f5/e/bac0efc49da2f2d61088f516" },
    code: { title: "Starter bot page with the code and its README", by: "FTC 25153 Cartesian Robotics", url: PAGE },
    portfolio: { title: "Engineering portfolio", by: "FTC 25153 Cartesian Robotics", url: PORTFOLIO, date: "2026-12-03" },
  },
};
