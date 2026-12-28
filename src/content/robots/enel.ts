import { l } from "@/lib/i18n";
import type { Robot } from "./types";

export const enel: Robot = {
  slug: "enel-32717",
  name: "ENEL",
  revision: l("Version 1, team CAD", "Версия 1, CAD команды", "1-нұсқа, команда CAD-ы"),
  teams: [{ number: 32717, name: "ThunderBolts" }],
  school: "Liceum 166",
  place: l("Almaty, Kazakhstan", "Алматы, Казахстан", "Алматы, Қазақстан"),
  season: "biobuzz",
  shelf: "current",
  published: "2026-12-25",
  retrieved: "2026-12-25",
  thesis: l("The turret aims, not the driver", "Целится турель, а не водитель", "Жүргізуші емес, турель көздейді"),
  intro: l(
    "ENEL is our own robot for BIOBUZZ. It draws POLLEN in at the front, carries it up a slope of rollers and throws it from a turret on top.",
    "ENEL — наш собственный робот для BIOBUZZ. Он втягивает POLLEN спереди, поднимает по склону из роликов и бросает с турели наверху.",
    "ENEL — BIOBUZZ-қа арналған өз роботымыз. Ол POLLEN-ді алдынан тартып, роликті еңіспен көтеріп, үстіндегі турельден лақтырады.",
  ),
  profile: {
    aim: "turret", travel: null, launch: "documented", hardware: ["single"],
    sorting: "none", storage: "queue", feed: "rollers", status: "unknown", evidence: "cad",
  },
  tags: { drive: "mecanum", launcher: "turret", hood: "none", intake: "roller-arm", strategy: "one" },
  motors: 8,
  servos: 5,
  holds: l("4 POLLEN in a row", "4 POLLEN в ряд", "Қатарынан 4 POLLEN"),
  groups: [
    {
      id: "drivetrain",
      note: l("Four mecanum wheels, a motor each", "Четыре меканума, мотор на каждый", "Төрт меканум, әрқайсысында мотор"),
      what: [
        { evidence: "verified", source: "cad", text: l("Four mecanum wheels, each on its own goBILDA 5203 motor.", "Четыре колеса меканум, каждое на своём моторе goBILDA 5203.", "Төрт меканум дөңгелегі, әрқайсысы өз goBILDA 5203 моторында.") },
        { evidence: "verified", source: "cad", text: l("Two sprung odometry pods and a Pinpoint computer track position.", "Положение считают два подпружиненных одометра и модуль Pinpoint.", "Орынды серіппелі екі одометр мен Pinpoint модулі есептейді.") },
      ],
    },
    {
      id: "intake",
      note: l("Full-width roller, arms that swing", "Ролик во всю ширину, поворотные рычаги", "Толық енді ролик, бұрылатын иінтіректер"),
      what: [
        { evidence: "verified", source: "cad", text: l("The front shaft combines five 48 mm goBILDA Gecko wheels (3613-4008-0048) with mirrored Vector Wheel Gen2 modules. These are intake parts. The drawing shows a separate 72 mm flywheel.", "На переднем валу пять колёс goBILDA Gecko 48 мм (3613-4008-0048) и зеркальные модули Vector Wheel Gen2. Это детали захвата. Для запуска предусмотрен отдельный маховик 72 мм.", "Алдыңғы білікте бес 48 мм goBILDA Gecko дөңгелегі (3613-4008-0048) мен симметриялы Vector Wheel Gen2 модульдері бар. Бұлар доп қабылдауға арналған. Допты бөлек 72 мм маховик атады.") },
        { evidence: "verified", source: "cad", text: l("A roller spans the front. Two arms with a crossbar swing about the second shaft, moved by two servos.", "Ролик занимает всю переднюю часть. Два рычага с перекладиной поворачиваются вокруг второго вала от двух серво.", "Ролик бүкіл алдыңғы жақты алады. Арқалығы бар екі иінтірек екінші білік айналасында екі сервомен бұрылады.") },
        { evidence: "calculated", source: "cad", text: l("The arms can swing 74° up before anything in the CAD touches.", "Рычаги можно поднять на 74°, прежде чем что-то в CAD соприкоснётся.", "CAD-та бірдеңе жанасқанша, иінтіректерді 74°-қа көтеруге болады.") },
      ],
    },
    {
      id: "feed",
      note: l("Four roller shafts, four balls", "Четыре вала, четыре мяча", "Төрт білік, төрт доп"),
      what: [
        { evidence: "verified", source: "cad", text: l("Four roller shafts climb to the turret. The team placed four POLLEN in the CAD, and they fit in one row.", "Четыре вала с роликами поднимаются к турели. Команда поставила в CAD четыре POLLEN: они помещаются в один ряд.", "Төрт роликті білік турельге көтеріледі. Команда CAD-қа төрт POLLEN қойған: олар бір қатарға сияды.") },
        { evidence: "verified", source: "cad", text: l("Two motors drive the first of these shafts through 10 and 30 tooth gears.", "Первый из этих валов вращают два мотора через шестерни на 10 и 30 зубьев.", "Осы біліктердің біріншісін екі мотор 10 және 30 тісті тегершік арқылы айналдырады.") },
      ],
    },
    {
      id: "turret",
      note: l("Two servos turn a 100-tooth ring", "Два серво вращают венец на 100 зубьев", "Екі серво 100 тісті сақинаны бұрады"),
      what: [
        { evidence: "verified", source: "cad", text: l("The turret rides on a bearing 90 mm across inside, so balls pass up through the middle.", "Турель стоит на подшипнике с отверстием 90 мм: мячи проходят вверх через центр.", "Турель ішкі саңылауы 90 мм подшипникте тұр: доптар ортасынан жоғары өтеді.") },
        { evidence: "calculated", source: "cad", text: l("Gears of 60, 24, 34 and 100 teeth turn it 0.85° for every degree of servo.", "Шестерни на 60, 24, 34 и 100 зубьев дают 0,85° турели на каждый градус серво.", "60, 24, 34 және 100 тісті тегершіктер сервоның әр градусына турельді 0,85° бұрады.") },
      ],
    },
    {
      id: "shooter",
      note: l("72 mm flywheel, a motor on each end", "Маховик 72 мм, мотор с каждой стороны", "72 мм маховик, екі ұшында мотор"),
      what: [
        { evidence: "verified", source: "cad", text: l("One 72 mm flywheel with a bare motor on each end and no gears between.", "Один маховик 72 мм, на каждом конце мотор без редуктора, шестерён нет.", "Бір 72 мм маховик, екі ұшында редукторсыз мотор, тегершік жоқ.") },
        { evidence: "verified", source: "cad", text: l("The CAD has no surface behind the ball to set its angle.", "В CAD нет поверхности за мячом, которая задаёт угол.", "CAD-та доптың бұрышын беретін артқы бет жоқ.") },
      ],
    },
  ],
  cycle: [
    l("The roller pulls POLLEN in under the crossbar, one after another.", "Ролик втягивает POLLEN под перекладину, один за другим.", "Ролик POLLEN-ді арқалық астына бірінен соң бірін тартады."),
    l("Four balls wait in a row. The arms swing up.", "Четыре мяча ждут в ряд. Рычаги поднимаются.", "Төрт доп қатарда күтеді. Иінтіректер көтеріледі."),
    l("Two servos turn the ring gear. The chassis stands still.", "Два серво вращают венец. Шасси стоит на месте.", "Екі серво сақинаны бұрады. Шасси орнында тұрады."),
    l("The rollers start again and push the queue up through the bearing.", "Ролики снова включаются и толкают ряд вверх через подшипник.", "Роликтер қайта қосылып, қатарды подшипник арқылы жоғары итереді."),
    l("The flywheel throws them. The direction is our assumption: no hood is drawn.", "Маховик бросает мячи. Направление — наше допущение: направляющей в CAD нет.", "Маховик доптарды лақтырады. Бағыты — біздің болжам: CAD-та бағыттауыш жоқ."),
  ],
  decisions: [
    {
      chose: l("A turret, driven by servos", "Турель на серво", "Сервомен бұрылатын турель"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("Four drive, two intake and two flywheel motors make eight, the FTC limit. Servos keep the turret off that list.", "Четыре мотора шасси, два захвата и два маховика — это восемь, предел FTC. Серво не занимают место в этом списке.", "Төрт жүріс, екі жинағыш, екі маховик моторы — сегіз, FTC шегі. Серволар бұл тізімге кірмейді.") },
        { evidence: "calculated", source: "cad", text: l("The turret can only turn 0.85 times as far as its servos can.", "Турель поворачивается лишь на 0,85 хода своих серво.", "Турель серво жүрісінің тек 0,85 бөлігіне бұрылады.") },
      ],
    },
    {
      chose: l("One lane and no sorter", "Одна дорожка, без сортировки", "Бір жол, сұрыптаусыз"),
      facts: [
        { evidence: "judgement", text: l("Nothing between intake and turret has to decide anything, so there is less to jam.", "Между захватом и турелью нечему принимать решения, значит, меньше что заклинит.", "Жинағыш пен турель арасында шешім қабылдайтын ештеңе жоқ, демек кептелетіні де аз.") },
        { evidence: "judgement", text: l("The robot cannot choose which ball leaves first.", "Робот не может выбрать, какой мяч вылетит первым.", "Робот қай доптың бірінші ұшатынын таңдай алмайды.") },
      ],
    },
    {
      chose: l("Arms in front of the frame", "Рычаги перед рамой", "Рама алдындағы иінтіректер"),
      facts: [
        { evidence: "judgement", text: l("They reach a FLOWER while the wheels stay clear of it.", "Они достают до FLOWER, а колёса до неё не доезжают.", "Олар FLOWER-ге жетеді, ал дөңгелектер одан аулақ қалады.") },
        { evidence: "calculated", source: "cad", text: l("With the arms down the robot is 509 mm long. The starting cube is 457 mm, and it takes about 91° of swing to fit.", "С опущенными рычагами длина 509 мм. Стартовый куб — 457 мм, и чтобы вписаться, нужен поворот примерно на 91°.", "Иінтіректер төмен тұрғанда ұзындығы 509 мм. Бастапқы куб — 457 мм, сыю үшін шамамен 91° бұрылу керек.") },
      ],
    },
  ],
  learned: [],
  reading: [
    { evidence: "judgement", text: l("The straight lane through the turret bearing is the best idea here. The balls never have to follow the turret round a corner.", "Лучшая идея здесь — прямая дорожка сквозь подшипник турели. Мячам не нужно поворачивать вслед за ней.", "Мұндағы ең жақсы идея — турель подшипнигі арқылы өтетін тік жол. Доптарға турельмен бірге бұрылудың қажеті жоқ.") },
    { evidence: "judgement", text: l("Before cutting parts: draw the hood, and find 17° more swing for the arms or a shorter crossbar.", "До резки деталей: нарисовать направляющую и найти ещё 17° хода рычагов или укоротить перекладину.", "Бөлшек кеспес бұрын: бағыттауышты сызып, иінтіректерге тағы 17° жүріс табу немесе арқалықты қысқарту керек.") },
  ],
  open: [
    { evidence: "untested", text: l("Exit speed, reload time and accuracy have not been measured.", "Скорость вылета, время перезарядки и точность не измерены.", "Ұшу жылдамдығы, қайта оқтау уақыты мен дәлдік өлшенбеген.") },
    { evidence: "untested", text: l("One more servo sits on the turret. The CAD does not say what it moves.", "На турели стоит ещё один серво. Что он двигает, из CAD не видно.", "Турельде тағы бір серво тұр. Нені қозғайтыны CAD-та көрсетілмеген.") },
  ],
  mechanical: { level: 3, why: l("Ring gear, large bearing and wiring that has to turn with the shooter", "Венец, большой подшипник и проводка, которая вращается с шутером", "Тісті сақина, үлкен подшипник және атқышпен бірге айналатын сым") },
  software: { level: 3, why: l("The turret has to track the target while the chassis moves", "Турель должна следить за целью, пока шасси движется", "Шасси қозғалып жүргенде турель нысананы бақылауы керек") },
  results: ["32717/2026"],
  resultsNote: l("Team results. The public record does not say which robot ran.", "Результаты команды. Какой робот выступал, в открытых данных не указано.", "Команда нәтижелері. Қай робот қатысқаны ашық деректе көрсетілмеген."),
  rights: {
    kind: "own",
    name: l("Our own CAD", "Наш собственный CAD", "Өз CAD-ымыз"),
    text: l("ThunderBolts 32717 drew this robot and publishes it here.", "Робота нарисовала и публикует здесь команда ThunderBolts 32717.", "Роботты ThunderBolts 32717 сызған және осында жариялайды."),
  },
  shows: { "single-turret": ["turret", "shooter"], "deployable-intake": ["intake"], "roller-intake": ["intake", "feed"], "flower-intake": ["intake"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  film: { file: "assembly-97", width: 1280, height: 1066, seconds: 97 / 24 },
  gallery: [
    { shot: "turret", caption: l("Two servos, a 100-tooth ring, one flywheel", "Два серво, венец на 100 зубьев, один маховик", "Екі серво, 100 тісті сақина, бір маховик") },
    { shot: "shooter", caption: l("A motor on each end of the flywheel", "По мотору с каждой стороны маховика", "Маховиктің әр ұшында бір мотор") },
    { shot: "intake", caption: l("The crossbar and the roller behind it", "Перекладина и ролик за ней", "Арқалық және артындағы ролик") },
    { shot: "drivetrain", caption: l("Side plate removed: wheels, motors, odometry", "Без боковой пластины: колёса, моторы, одометрия", "Бүйір тақтасыз: дөңгелек, мотор, одометрия") },
    { shot: "rear", caption: l("From behind: two servo gears turn one pinion, and the pinion turns the ring", "Сзади: две шестерни на серво вращают одну малую, а она — венец", "Артынан: екі серво тегершігі бір кіші тегершікті, ол сақинаны бұрады") },
  ],
  sources: { cad: { title: "ENEL v1 v11, team CAD assembly", by: "ThunderBolts 32717", url: "" } },
};
