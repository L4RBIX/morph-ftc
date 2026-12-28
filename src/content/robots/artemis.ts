import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://wxyz19705.xyz/seasons/2026-en.html";

export const artemis: Robot = {
  slug: "artemis-19705",
  name: "ARTEMIS",
  revision: l("CAD exported 2 July 2026", "Экспорт CAD от 2 июля 2026", "CAD экспорты, 2026 ж. 2 шілде"),
  teams: [{ number: 19705, name: "WXYZ" }],
  place: l("Beijing, China", "Пекин, Китай", "Бейжің, Қытай"),
  season: "decode",
  shelf: "archive",
  published: "2026-07-02",
  retrieved: "2026-12-25",
  thesis: l("The whole shooter turns", "Шутер поворачивается целиком", "Атқыш тұтас бұрылады"),
  intro: l(
    "ARTEMIS is the robot WXYZ built the season before VESPA. The flywheel, both its motors, the hood and the camera turn together to aim. To climb at the end of a match it borrows the drive motors.",
    "ARTEMIS — робот, который WXYZ построила за сезон до VESPA. Маховик, оба его мотора, направляющая и камера поворачиваются вместе. Для подъёма в конце матча он берёт взаймы моторы шасси.",
    "ARTEMIS — WXYZ командасының VESPA-дан бір маусым бұрын жасаған роботы. Маховик, оның екі моторы, бағыттауыш пен камера бірге бұрылады. Матч соңында көтерілу үшін ол жүріс моторларын пайдаланады.",
  ),
  profile: {
    aim: "full", travel: { degrees: 370, source: "page" }, launch: "artifact", hardware: ["single", "roller", "servo"],
    sorting: "unknown", storage: "queue", feed: "gate", status: "unknown", evidence: "team-and-cad",
  },
  tags: { drive: "mecanum", launcher: "turret", hood: "servo", intake: "roller", strategy: "one" },
  motors: 8,
  servos: 4,
  holds: l("3 balls in a row, measured in the CAD", "3 мяча подряд, измерено по CAD", "Қатарынан 3 доп, CAD бойынша өлшенді"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum, one belt per wheel", "Меканум, по ремню на колесо", "Меканум, әр дөңгелекке бір белдік"),
      what: [
        { evidence: "verified", source: "cad", text: l("Four goBILDA 5203 motors with 13.7:1 gearboxes, 435 rpm by the catalogue. The belts run 24 to 24 teeth, so the wheels turn just as fast.", "Четыре мотора goBILDA 5203 с редуктором 13,7:1, по каталогу 435 об/мин. Ремни идут с 24 зубьев на 24, поэтому колёса крутятся с той же скоростью.", "13,7:1 редукторлы төрт goBILDA 5203 моторы, каталог бойынша 435 айн/мин. Белдіктер 24 тістен 24 тіске өтеді, сондықтан дөңгелектер де сондай жылдам айналады.") },
        { evidence: "verified", source: "page", text: l("The pictures on the team's page show mecanum wheels. In the CAD the same wheels are plain drums, 104 mm across.", "На фото со страницы команды стоят колёса меканум. В CAD вместо них простые барабаны диаметром 104 мм.", "Команда бетіндегі суреттерде меканум дөңгелектері тұр. CAD-та олардың орнында диаметрі 104 мм қарапайым барабандар.") },
        { evidence: "verified", source: "page", text: l("The team gives the weight as 11 kg.", "Массу робота команда указывает как 11 кг.", "Команда робот салмағын 11 кг деп көрсетеді.") },
      ],
    },
    {
      id: "intake",
      note: l("Two rows of silicone wheels", "Два ряда силиконовых колёс", "Екі қатар силикон дөңгелек"),
      what: [
        { evidence: "verified", source: "page", text: l("The silicone wheels are custom-made for the team.", "Силиконовые колёса сделаны на заказ, а не куплены готовыми.", "Силикон дөңгелектер дайын күйінде алынбаған, арнайы жасалған.") },
        { evidence: "calculated", source: "cad", text: l("The front row hangs 120 mm above the floor. A DECODE ball is 127 mm, so it is pressed by about 7 mm and pulled in.", "Передний ряд висит в 120 мм над полом. Мяч DECODE — 127 мм, поэтому его прижимает примерно на 7 мм и затягивает внутрь.", "Алдыңғы қатар еденнен 120 мм биіктікте. DECODE добы 127 мм, сондықтан ол шамамен 7 мм қысылып, ішке тартылады.") },
        { evidence: "calculated", source: "cad", text: l("One motor without a gearbox turns both rows. Belts slow it down 4.25:1, from 16 to 34 teeth and then from 12 to 24.", "Оба ряда крутит один мотор без редуктора. Ремни замедляют его в 4,25 раза: с 16 зубьев на 34, затем с 12 на 24.", "Екі қатарды да редукторсыз бір мотор айналдырады. Белдіктер оны 4,25 есе баяулатады: 16 тістен 34-ке, сосын 12-ден 24-ке.") },
      ],
    },
    {
      id: "feed",
      note: l("Two rails and a gate", "Два рельса и заслонка", "Екі рельс және қақпақша"),
      what: [
        { evidence: "calculated", source: "cad", text: l("The balls roll up two printed rails, 40 mm apart, while wheels press on them from above. They leave in the order they came in: there is no sorter.", "Мячи катятся вверх по двум печатным рельсам с зазором 40 мм, сверху их прижимают колёса. Выходят они в том же порядке, в каком вошли: сортировки нет.", "Доптар арасы 40 мм екі басылған рельспен жоғары домалайды, үстінен дөңгелектер қысып тұрады. Олар кірген ретімен шығады: сұрыптау жоқ.") },
        { evidence: "calculated", source: "cad", text: l("Three balls fit one behind another. The first waits under the turret, the third under the front wheels.", "Друг за другом помещаются три мяча. Первый ждёт под турелью, третий — под передними колёсами.", "Бірінің артына бірі үш доп сияды. Біріншісі турельдің астында, үшіншісі алдыңғы дөңгелектердің астында күтеді.") },
        { evidence: "verified", source: "cad", text: l("One servo holds the first ball with a small plate. When the arm swings back, the plate slides away and the way up is clear.", "Первый мяч держит небольшая пластина на серво. Рычаг отходит назад, пластина отъезжает, и путь наверх свободен.", "Бірінші допты серводағы шағын тақта ұстап тұрады. Иінтірек артқа кетсе, тақта сырғып, жоғары жол ашылады.") },
      ],
    },
    {
      id: "turret",
      note: l("Balls rise through the middle", "Мячи идут вверх через центр", "Доптар ортасынан көтеріледі"),
      what: [
        { evidence: "calculated", source: "cad", text: l("A printed ring with 174 teeth runs on eight sets of bearings. The hole in it is about 135 mm, just enough for a ball of 127 mm.", "Печатное кольцо со 174 зубьями катится на восьми группах подшипников. Отверстие в нём около 135 мм, мячу 127 мм этого едва хватает.", "174 тісті басылған сақина сегіз топ мойынтіректе айналады. Ортасындағы тесігі шамамен 135 мм, 127 мм допқа зорға жетеді.") },
        { evidence: "calculated", source: "cad", text: l("One motor turns it at 27:1: a belt from 16 to 40 teeth, then a 16-tooth gear on the ring.", "Его поворачивает один мотор с передачей 27:1: ремень с 16 зубьев на 40, затем шестерня в 16 зубьев по кольцу.", "Оны бір мотор 27:1 беріліспен бұрады: белдік 16 тістен 40-қа, сосын сақинадағы 16 тісті тегершік.") },
        { evidence: "verified", source: "page", text: l("The team gives 370° of travel. That is a little over one turn, so no direction is out of reach.", "Команда указывает ход 370°. Это чуть больше оборота, поэтому недоступных направлений нет.", "Команда жүрісін 370° деп көрсетеді. Бұл бір айналымнан сәл артық, сондықтан жетпейтін бағыт жоқ.") },
        { evidence: "calculated", source: "cad", text: l("The encoder sits on the small gear. One turn of it is only 33° of the turret, so the program has to know where the turret started.", "Энкодер стоит на малой шестерне. Один её оборот — всего 33° турели, поэтому программа должна знать начальное положение.", "Энкодер кіші тегершікте тұр. Оның бір айналымы турельдің небәрі 33°-ы, сондықтан бағдарлама бастапқы қалыпты білуі керек.") },
      ],
    },
    {
      id: "shooter",
      note: l("Flywheel below, roller above", "Снизу маховик, сверху ролик", "Астында маховик, үстінде ролик"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Two motors drive one flywheel through gears of 30 and 40 teeth. It is 98 mm across.", "Один маховик крутят два мотора через шестерни 30 и 40 зубьев. Его диаметр 98 мм.", "Бір маховикті екі мотор 30 және 40 тісті тегершіктер арқылы айналдырады. Диаметрі 98 мм.") },
        { evidence: "calculated", source: "cad", text: l("A small ribbed roller on the hood turns the other way, 2.3 times faster. Both surfaces move at almost the same speed, so the ball should leave with little spin.", "Малый ребристый ролик на направляющей крутится навстречу, в 2,3 раза быстрее. Обе поверхности движутся почти с одной скоростью, поэтому мяч должен вылетать почти без вращения.", "Бағыттауыштағы кішкентай қырлы ролик қарсы бағытта 2,3 есе жылдам айналады. Екі беттің жылдамдығы бірдейге жуық, сондықтан доп айналмай дерлік ұшуы тиіс.") },
        { evidence: "calculated", source: "cad", text: l("A servo swings the hood around the flywheel shaft on two curved racks. It has about 26° of free travel, which puts the exit angle between about 41° and 67°.", "Серво качает направляющую вокруг вала маховика по двум дуговым рейкам. Свободный ход около 26°, угол вылета — примерно от 41° до 67°.", "Серво бағыттауышты екі доға рейкамен маховик білігінің айналасында жылжытады. Еркін жүрісі шамамен 26°, ұшу бұрышы шамамен 41°-тан 67°-қа дейін.") },
        { evidence: "calculated", source: "cad", text: l("Five metal discs spin on a shaft that runs twice as fast as the flywheel. At double speed the same disc stores four times the energy.", "Пять металлических дисков стоят на валу, который крутится вдвое быстрее маховика. На двойной скорости тот же диск запасает вчетверо больше энергии.", "Бес металл диск маховиктен екі есе жылдам айналатын білікте тұр. Жылдамдық екі еселенсе, сол диск төрт есе көп энергия жинайды.") },
      ],
    },
    {
      id: "lift",
      note: l("Lifted by the drive motors", "Поднимают моторы шасси", "Жүріс моторлары көтереді"),
      what: [
        { evidence: "verified", source: "page", text: l("The team calls it a quick lift with a power take-off: the lift has no motor of its own. A picture shows the robot standing on its extended slides.", "Команда называет это быстрым подъёмом с отбором мощности: своего мотора у лифта нет. На фото робот стоит на выдвинутых направляющих.", "Команда мұны қуат алу арқылы жылдам көтерілу деп атайды: көтергіштің өз моторы жоқ. Суретте робот ұзартылған сырғытпаларында тұр.") },
        { evidence: "calculated", source: "cad", text: l("On each side a servo lifts a fork and a spring pushes a 24-tooth gear sideways. It then meshes with the 48-tooth gears of both drive motors and with the gear of the lift.", "С каждой стороны серво поднимает вилку, и пружина сдвигает вбок шестерню в 24 зуба. Она входит в зацепление с 48-зубыми шестернями обоих моторов шасси и с шестернёй лифта.", "Әр жағында серво ашаны көтереді, ал серіппе 24 тісті тегершікті бүйірге жылжытады. Ол екі жүріс моторының 48 тісті тегершіктерімен және көтергіш тегершігімен ілінеді.") },
        { evidence: "calculated", source: "cad", text: l("Three slides per side carry a frame that lies under the robot. It goes down, and the robot goes up.", "По три направляющие с каждой стороны несут раму, которая лежит под роботом. Рама идёт вниз, робот — вверх.", "Әр жағындағы үш сырғытпа робот астында жатқан раманы ұстайды. Рама төмен түседі, робот жоғары көтеріледі.") },
      ],
    },
  ],
  cycle: [
    l("Two rows of wheels pull the balls in and up onto the rails.", "Два ряда колёс затягивают мячи внутрь и вверх, на рельсы.", "Екі қатар дөңгелек доптарды ішке, рельстерге тартады."),
    l("Three balls wait in line. The gate holds the first one under the turret.", "Три мяча ждут друг за другом. Заслонка держит первый под турелью.", "Үш доп қатармен күтеді. Қақпақша біріншісін турельдің астында ұстайды."),
    l("The turret turns to the goal, the cable chain follows, and the hood sets the angle.", "Турель поворачивается к цели, за ней идёт гибкий кабель-канал, направляющая задаёт угол.", "Турель нысанаға бұрылады, кабель шынжыры соңынан ереді, бағыттауыш бұрышты қояды."),
    l("The gate opens and the wheels push the balls up through the ring.", "Заслонка открывается, колёса толкают мячи вверх сквозь кольцо.", "Қақпақша ашылып, дөңгелектер доптарды сақина арқылы жоғары итереді."),
    l("The ball rolls up the hood behind the flywheel, passes the upper roller and leaves.", "Мяч катится по направляющей за маховиком, проходит верхний ролик и вылетает.", "Доп маховик артындағы бағыттауышпен домалап, үстіңгі роликтен өтіп, ұшып шығады."),
  ],
  decisions: [
    {
      chose: l("Turn the whole shooter", "Поворачивать весь шутер", "Атқышты тұтас бұру"),
      facts: [
        { evidence: "verified", source: "page", text: l("The robot went through four versions, from a fixed launcher to a turret that tracks the goal.", "Робот прошёл четыре версии: от неподвижного шутера до турели, которая следит за целью.", "Робот төрт нұсқадан өтті: бекітілген атқыштан нысананы бақылайтын турельге дейін.") },
        { evidence: "calculated", source: "cad", text: l("Two motors, a servo and the camera ride on the turret. A chain of 37 links carries their cables around it.", "На турели едут два мотора, серво и камера. Их кабели ведёт вокруг неё гибкий кабель-канал из 37 звеньев.", "Турельде екі мотор, серво және камера бар. Олардың кабельдерін 37 буынды шынжыр айналдыра алып жүреді.") },
        { evidence: "judgement", text: l("The ball meets the flywheel the same way in every direction. The price is weight on the ring and a limit to how far it can turn.", "Мяч встречает маховик одинаково при любом повороте. Цена — вес на кольце и предел поворота.", "Доп маховикпен кез келген бұрылыста бірдей кездеседі. Бағасы — сақинадағы салмақ пен бұрылу шегі.") },
      ],
    },
    {
      chose: l("Let the drive motors lift the robot", "Поднимать робота моторами шасси", "Роботты жүріс моторларымен көтеру"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("All eight motors that FTC allows are in use: four to drive, one for the intake, two for the flywheel, one for the turret.", "Заняты все восемь моторов, которые разрешает FTC: четыре на шасси, один на захват, два на маховик, один на турель.", "FTC рұқсат ететін сегіз мотордың бәрі бос емес: төртеуі жүріске, бірі жинағышқа, екеуі маховикке, бірі турельге.") },
        { evidence: "judgement", text: l("A power take-off costs two small servos and gives the lift four motors. While it lifts, the robot cannot drive.", "Отбор мощности стоит двух маленьких серво и даёт лифту четыре мотора. Во время подъёма робот не едет.", "Қуат алу екі кіші сервоны ғана қажет етеді, ал көтергіш төрт мотор алады. Көтерілгенде робот жүре алмайды.") },
      ],
    },
  ],
  learned: [],
  reading: [
    { evidence: "judgement", text: l("Compare it with VESPA: same team, next season, opposite answer. ARTEMIS turns the flywheel with its motors and pays with a cable chain. VESPA leaves them on the robot, turns only a light deflector and needs no cable.", "Сравните с VESPA: та же команда, следующий сезон, противоположный ответ. ARTEMIS поворачивает маховик вместе с моторами и платит за это гибким кабель-каналом. VESPA оставляет их на роботе, поворачивает только лёгкий отражатель и обходится без кабеля.", "VESPA-мен салыстырыңыз: сол команда, келесі маусым, қарама-қарсы жауап. ARTEMIS маховикті моторларымен бірге бұрады, сондықтан кабель шынжыры керек. VESPA оларды роботта қалдырып, жеңіл шағылдырғышты ғана бұрады, кабель қажет емес.") },
    { evidence: "judgement", text: l("The light turret has its price. ARTEMIS can change both flywheel speed and exit angle. VESPA throws at one angle and has only speed to adjust.", "У лёгкой турели есть цена. ARTEMIS меняет и скорость маховика, и угол вылета. VESPA бросает под одним углом и подбирает только скорость.", "Жеңіл турельдің де бағасы бар. ARTEMIS маховик жылдамдығын да, ұшу бұрышын да өзгертеді. VESPA бір бұрышпен лақтырып, тек жылдамдықты реттейді.") },
    { evidence: "judgement", text: l("The games differ too: DECODE has one size of ball, BIOBUZZ has two. A narrow way up through a ring suits one size.", "Игры тоже разные: в DECODE мячи одного размера, в BIOBUZZ — двух. Узкий путь сквозь кольцо подходит для одного размера.", "Ойындар да әртүрлі: DECODE-та доп бір өлшемді, BIOBUZZ-да екі өлшемді. Сақина арқылы өтетін тар жол бір өлшемге ыңғайлы.") },
  ],
  open: [
    { evidence: "verified", source: "cad", text: l("The file shows no belt to the four upper feed wheels. The intake motor is the only one left that could drive them.", "В файле нет ремня к четырём верхним колёсам подачи. Крутить их мог бы только мотор захвата: остальные заняты.", "Файлда жоғарғы төрт беру дөңгелегінің белдігі жоқ. Оларды тек жинағыш моторы айналдыра алар еді: қалғандары бос емес.") },
    { evidence: "verified", source: "page", text: l("The team gives 0.2 s to take in a set of balls and 0.38 s to launch it. How this was timed is not stated.", "Команда указывает 0,2 с на сбор набора мячей и 0,38 с на бросок. Как это измеряли, не сказано.", "Команда бір жинақ допты алуға 0,2 с, лақтыруға 0,38 с деп көрсетеді. Қалай өлшенгені айтылмаған.") },
    { evidence: "untested", text: l("How high the robot lifts itself, and what the two modes of its aiming system are.", "На какую высоту поднимается робот и какие два режима есть у системы наведения.", "Роботтың қанша биікке көтерілетіні және көздеу жүйесінің екі режимі қандай екені.") },
  ],
  mechanical: { level: 3, why: l("A turret with a moving hood and a cable chain, plus gears that switch between driving and lifting", "Турель с подвижной направляющей и гибким кабель-каналом, плюс переключение шестерён между ездой и подъёмом", "Қозғалмалы бағыттауышы мен кабель шынжыры бар турель, оған қоса жүріс пен көтерілу арасында ауысатын тегершіктер") },
  software: { level: 3, why: l("Turret tracking, hood angle, flywheel speed and the switch to lifting", "Слежение турелью, угол направляющей, скорость маховика и переход к подъёму", "Турельмен бақылау, бағыттауыш бұрышы, маховик жылдамдығы және көтерілуге ауысу") },
  results: ["19705/2025"],
  resultsNote: l(
    "For the China Championship in February 2026 the team's page also lists a division win and a Design award.",
    "Для чемпионата Китая в феврале 2026 года страница команды называет также победу в дивизионе и награду Design.",
    "2026 жылғы ақпандағы Қытай чемпионаты үшін команда беті дивизиондағы жеңіс пен Design марапатын да атайды.",
  ),
  rights: {
    kind: "statement",
    name: l("Opened by the team", "Файлы открыла команда", "Файлдарды команда ашқан"),
    text: l("The team's page says it has open-sourced this season's design files and welcomes exchange. No licence is named. Take the files from the team, and ask before you publish them again.", "На странице команды сказано, что файлы этого сезона открыты и что она рада обмену. Лицензия не указана. Берите файлы у команды и спрашивайте, прежде чем публиковать их снова.", "Команда бетінде осы маусым файлдары ашық екені және тәжірибе алмасуға қуанышты екені жазылған. Лицензия аталмаған. Файлдарды командадан алыңыз, қайта жарияламас бұрын сұраңыз."),
    url: PAGE,
  },
  shows: { "adjustable-hood": ["shooter"], "single-turret": ["turret", "shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: {
    page: { title: "ARTEMIS, season page", by: "FTC 19705 WXYZ", url: PAGE },
    cad: { title: "ARTEMIS, STEP file", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/downloads/2026-cad.zip", date: "2026-07-02" },
  },
};
