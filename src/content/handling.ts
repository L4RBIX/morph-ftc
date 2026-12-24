import { l } from "@/lib/i18n";
import type { Architecture } from "./types";

const frame = { id: "frame", name: l("Side plate", "Боковая пластина", "Бүйір тақта"), note: l("Keeps the lane straight", "Держит канал прямым", "Арнаны түзу ұстайды") };

export const HANDLING: Architecture[] = [
  {
    id: "passive-sorting",
    family: "sorting",
    name: l("Passive size sorting", "Пассивная сортировка по размеру", "Өлшем бойынша пассив сұрыптау"),
    thesis: l("Let the gap decide", "Пусть решает зазор", "Шешімді саңылау қабылдасын"),
    how: l(
      "Two rails sit wider than a POLLEN and narrower than a NECTAR. POLLEN drops through, NECTAR rolls on. No sensor, no motor, no code.",
      "Две направляющие стоят шире POLLEN, но уже NECTAR. POLLEN проваливается, NECTAR катится дальше. Без датчиков, моторов и кода.",
      "Екі рельс POLLEN-нен кең, NECTAR-дан тар қойылған. POLLEN түсіп кетеді, NECTAR әрі қарай домалайды. Датчик, мотор, код жоқ.",
    ),
    stages: [
      l("Balls arrive in single file.", "Мячи приходят по одному.", "Доптар бір-бірлеп келеді."),
      l("The gap measures every ball by touching it.", "Зазор «измеряет» каждый мяч касанием.", "Саңылау әр допты жанасу арқылы «өлшейді»."),
      l("2.8 in is smaller than the gap. 3.6 in is not.", "7,1 см меньше зазора, 9,1 см больше.", "7,1 см саңылаудан кіші, 9,1 см үлкен."),
      l("POLLEN falls to the lower lane.", "POLLEN падает в нижний канал.", "POLLEN төменгі арнаға түседі."),
      l("NECTAR leaves along the top.", "NECTAR уходит поверху.", "NECTAR үстімен кетеді."),
    ],
    parts: [
      { id: "rails", name: l("Gauge rails", "Калибрующие рельсы", "Өлшеуіш рельстер"), note: l("Clear gap between the two diameters, drawn at 80 mm", "Зазор между двумя диаметрами, здесь 80 мм", "Екі диаметр арасындағы саңылау, мұнда 80 мм") },
      { id: "chute", name: l("POLLEN lane", "Канал POLLEN", "POLLEN арнасы"), note: l("Needs drop height under the rails", "Нужна высота под рельсами", "Рельс астында биіктік керек") },
      frame,
    ],
    pros: [
      { evidence: "judgement", text: l("Nothing to program and nothing to burn out", "Нечего программировать и нечему сгореть", "Бағдарламалайтын да, күйетін де ештеңе жоқ") },
      { evidence: "calculated", source: "manual", text: l("The nominal diameters differ by 0.8 in (20 mm)", "Номинальные диаметры отличаются на 20 мм", "Номинал диаметрлер айырмасы 20 мм") },
    ],
    cons: [
      { evidence: "judgement", text: l("Cannot tell red NECTAR from blue", "Не отличает красный NECTAR от синего", "Қызыл NECTAR-ды көктен ажырата алмайды") },
      { evidence: "judgement", text: l("Two POLLEN arriving together can bridge the gap", "Два POLLEN вместе могут перекрыть зазор", "Қатар келген екі POLLEN саңылауды жауып қалуы мүмкін") },
      { evidence: "untested", text: l("We found no published accuracy or throughput", "Опубликованных данных о точности и скорости мы не нашли", "Дәлдігі мен жылдамдығы туралы жарияланған дерек таппадық") },
    ],
    mechanical: { level: 1, why: l("Two rails, but their spacing must be held", "Два рельса, но расстояние должно держаться", "Екі рельс, бірақ арақашықтығы сақталуы керек") },
    software: { level: 1, why: l("None, or a counter", "Нет, разве что счётчик", "Жоқ, бәлкім санауыш") },
    maintenance: l("Check the gap after every hard hit.", "Проверять зазор после каждого сильного удара.", "Әр қатты соққыдан кейін саңылауды тексеру."),
    packaging: l("Needs slope and drop height, which are hard to find in a low robot.", "Нужны уклон и перепад высоты, а в низком роботе их мало.", "Еңіс пен биіктік айырмасы керек, аласа роботта олар аз."),
    failures: [
      l("Rails bend a few millimetres and NECTAR drops too", "Рельсы разошлись на миллиметры, и NECTAR тоже падает", "Рельстер бірнеше мм ашылып, NECTAR да түседі"),
      l("Robot tilts and balls stop rolling", "Робот наклонился, мячи не катятся", "Робот еңкейіп, доптар домаламай қалады"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Colour and order do not matter in the HIVE. They matter in a FLOWER", "В HIVE цвет и порядок не важны. Важны они в FLOWER", "HIVE-та түс пен рет маңызды емес. Олар FLOWER-де маңызды") },
      { evidence: "verified", source: "manual", text: l("Balls are not perfectly round and sizes vary, so measure real ones", "Мячи не идеально круглые, размер гуляет: измеряйте реальные", "Доптар толық дөңгелек емес, өлшемі өзгереді: нақтысын өлшеңіз") },
    ],
    suits: l("A robot that handles both ball sizes and gives each its own path.", "Робот с двумя размерами мячей и отдельным каналом для каждого.", "Екі өлшемді доппен жұмыс істеп, әрқайсысына бөлек арна беретін робот."),
    examples: [
      { team: "12736 Electric Mayhem Green", what: l("Published description names passive sorting", "В описании указана пассивная сортировка", "Сипаттамада пассив сұрыптау аталған"), source: "green" },
      { team: "12737 Electric Mayhem White", what: l("Separates earlier: one intake and shooter per ball type", "Разделяет раньше: свой захват и шутер на каждый тип", "Ертерек бөледі: әр түрге бөлек жинағыш пен атқыш"), source: "white-two" },
    ],
    sources: ["green", "white-two", "manual"],
  },
  {
    id: "active-sorting",
    family: "sorting",
    name: l("Active sensor sorting", "Активная сортировка с датчиком", "Датчикпен белсенді сұрыптау"),
    thesis: l("See it, then steer it", "Увидел — направил", "Көрді — бағыттады"),
    how: l(
      "A colour or distance sensor identifies each ball and a servo flap steers it into one of two lanes.",
      "Датчик цвета или расстояния определяет мяч, а заслонка на серво направляет его в один из двух каналов.",
      "Түс немесе қашықтық датчигі допты анықтайды, серводағы қақпақша оны екі арнаның біріне бағыттайды.",
    ),
    stages: [
      l("Balls pass under the sensor one at a time.", "Мячи проходят под датчиком по одному.", "Доптар датчик астынан бір-бірлеп өтеді."),
      l("Several readings are taken. The median rejects bad ones.", "Берётся несколько измерений, медиана отсекает выбросы.", "Бірнеше өлшем алынады, медиана қателерін алып тастайды."),
      l("Code picks a lane before the ball reaches the flap.", "Код выбирает канал до того, как мяч дойдёт до заслонки.", "Доп қақпақшаға жетпей тұрып код арнаны таңдайды."),
      l("The flap moves and the ball follows it.", "Заслонка поворачивается, мяч идёт за ней.", "Қақпақша бұрылады, доп соған ілеседі."),
      l("The flap waits until the lane is clear.", "Заслонка ждёт, пока канал освободится.", "Арна босағанша қақпақша күтеді."),
    ],
    parts: [
      { id: "sensor", name: l("Sensor", "Датчик", "Датчик"), note: l("Holes in the ball give false readings", "Отверстия в мяче дают ложные показания", "Доптағы тесіктер жалған көрсеткіш береді") },
      { id: "flap", name: l("Diverter flap", "Заслонка", "Қақпақша"), note: l("Must finish moving before the ball arrives", "Должна успеть до прихода мяча", "Доп келгенше қозғалып үлгеруі керек") },
      { id: "servo", name: l("Servo", "Серво", "Серво"), note: l("One of only 8 allowed", "Одно из 8 разрешённых", "Рұқсат етілген 8-дің бірі") },
      { id: "guide", name: l("Lane walls", "Стенки каналов", "Арна қабырғалары"), note: l("Split into two exits", "Расходятся на два выхода", "Екі шығысқа бөлінеді") },
    ],
    pros: [
      { evidence: "judgement", text: l("Can tell colours apart, not only sizes", "Различает цвет, а не только размер", "Өлшемді ғана емес, түсті де ажыратады") },
      { evidence: "judgement", text: l("The rule can change in code between matches", "Правило можно поменять в коде между матчами", "Ережені матч арасында кодта өзгертуге болады") },
    ],
    cons: [
      { evidence: "judgement", text: l("Adds a servo, a sensor and a timing problem", "Плюс серво, датчик и задача на время", "Серво, датчик және уақытты дәлдеу мәселесі қосылады") },
      { evidence: "verified", source: "waldon-ramp", text: l("Team 12862 swapped its sorting spindexer for a plain ramp and estimated the robot became about twice as fast", "Команда 12862 заменила сортирующий барабан простой рампой и, по своей оценке, стала примерно вдвое быстрее", "12862 командасы сұрыптайтын барабанды жай рампаға ауыстырып, өз бағасынша екі есе жылдамдады") },
    ],
    mechanical: { level: 2, why: l("One moving gate and two lanes", "Одна заслонка и два канала", "Бір қақпақша және екі арна") },
    software: { level: 3, why: l("Classification, timing, and what to do when it is wrong", "Распознавание, тайминг и действия при ошибке", "Тану, уақыт және қате болғандағы әрекет") },
    maintenance: l("Clean the sensor window, check calibration in venue lighting, check the flap servo.", "Чистить окно датчика, проверять калибровку при свете площадки, проверять серво.", "Датчик терезесін тазалау, алаң жарығында калибрлеуді, сервоны тексеру."),
    packaging: l("Two lanes after the gate take width that storage could have used.", "Два канала после заслонки занимают ширину хранилища.", "Қақпақшадан кейінгі екі арна сақтау орнын алады."),
    failures: [
      l("Venue lighting shifts the readings", "Свет на площадке смещает показания", "Алаң жарығы көрсеткішті өзгертеді"),
      l("Two balls touch and are read as one", "Два соприкоснувшихся мяча читаются как один", "Жанасқан екі доп біреу болып оқылады"),
      l("Flap pinches a ball mid-move", "Заслонка зажимает мяч в движении", "Қақпақша қозғалыста допты қысып қалады"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("A robot may not control opponent NECTAR at all (G408). Sorting it out after intake is already too late", "Управлять чужим NECTAR нельзя совсем (G408). Отсортировать после захвата уже поздно", "Қарсыластың NECTAR-ын мүлде ұстауға болмайды (G408). Жинағаннан кейін сұрыптау кеш") },
      { evidence: "judgement", text: l("Keep the sensor for counting to four and for FLOWER order. That is where it earns its place", "Датчик полезен для счёта до четырёх и порядка в FLOWER", "Датчик төртке дейін санауға және FLOWER ретіне пайдалы") },
    ],
    suits: l("A team with working code for everything else and a clear reason to control order.", "Команда, у которой остальной код уже работает и есть причина управлять порядком.", "Қалған коды жұмыс істейтін және ретті басқаруға нақты себебі бар команда."),
    examples: [
      { team: "12527 Prototype", what: l("Explains distance, hue and median filtering", "Объясняет расстояние, оттенок и медианный фильтр", "Қашықтық, реңк және медианалық сүзгіні түсіндіреді"), source: "proto-colour" },
      { team: "11138 Robo Eclipse", what: l("Tracks three slots in code. DECODE robot", "Отслеживает три ячейки в коде. Робот DECODE", "Үш ұяшықты кодта қадағалайды. DECODE роботы"), source: "eclipse" },
    ],
    sources: ["proto-colour", "waldon-ramp", "eclipse", "rev-colour", "manual"],
  },
  {
    id: "serial-feed",
    family: "feeding",
    name: l("Serial magazine", "Линейный магазин", "Тізбекті магазин"),
    thesis: l("First in, first out", "Первый вошёл — первый вышел", "Бірінші кірген бірінші шығады"),
    how: l(
      "Balls queue in one powered lane. A gate at the end keeps the first ball off the flywheel until it is up to speed.",
      "Мячи стоят в очереди в одном приводном канале. Заслонка в конце не пускает первый мяч к маховику до набора скорости.",
      "Доптар бір жетекті арнада кезекке тұрады. Соңындағы қақпақша маховик жылдамдық алғанша бірінші допты жібермейді.",
    ),
    stages: [
      l("Rollers pull four balls up the lane.", "Ролики поднимают четыре мяча по каналу.", "Роликтер төрт допты арнамен көтереді."),
      l("Each ball stays in contact with a driven surface.", "Каждый мяч касается приводной поверхности.", "Әр доп жетекті бетке тиіп тұрады."),
      l("The gate holds the first ball away from the wheel.", "Заслонка держит первый мяч вдали от маховика.", "Қақпақша бірінші допты маховиктен алшақ ұстайды."),
      l("The gate lifts and one ball leaves.", "Заслонка поднимается, выходит один мяч.", "Қақпақша көтеріліп, бір доп шығады."),
      l("The queue moves up by one ball.", "Очередь сдвигается на один мяч.", "Кезек бір допқа жылжиды."),
    ],
    parts: [
      { id: "rollers", name: l("Feed rollers", "Ролики подачи", "Беру роликтері"), note: l("Spaced closer than one ball, so none stalls", "Шаг меньше диаметра мяча, чтобы не было мёртвых зон", "Доптан жиі орналасқан, сондықтан тоқтамайды") },
      { id: "gate", name: l("Gate", "Заслонка", "Қақпақша"), note: l("Stops early contact with the flywheel", "Не даёт раньше времени коснуться маховика", "Маховикке ерте тиюден сақтайды") },
      { id: "path", name: l("Lane floor", "Дно канала", "Арна түбі"), note: l("Smooth and continuous", "Гладкое и непрерывное", "Тегіс әрі үздіксіз") },
      frame,
    ],
    pros: [
      { evidence: "judgement", text: l("Few parts and the fastest burst of four", "Мало деталей и быстрая серия из четырёх", "Бөлшегі аз, төрт допты тез атады") },
      { evidence: "verified", source: "waldon-ramp", text: l("Team 12862 moved from a spindexer to this and kept it", "Команда 12862 перешла на такой вариант с барабана", "12862 командасы барабаннан осы нұсқаға көшті") },
    ],
    cons: [{ evidence: "judgement", text: l("Order is fixed once balls are inside", "Порядок внутри уже не изменить", "Ішке кірген соң ретін өзгертуге болмайды") }],
    mechanical: { level: 1, why: l("One lane, repeated rollers, one gate", "Один канал, одинаковые ролики, одна заслонка", "Бір арна, бірдей роликтер, бір қақпақша") },
    software: { level: 1, why: l("Count balls and wait for flywheel speed", "Считать мячи и ждать скорость маховика", "Допты санау және маховик жылдамдығын күту") },
    maintenance: l("Belt tension, roller grip, debris in the lane.", "Натяжение ремней, сцепление роликов, мусор в канале.", "Белдік керілуі, ролик ілінісі, арнадағы қоқыс."),
    packaging: l("Long and thin. A slope from front to back can double as the path up to the shooter.", "Длинный и узкий. Подъём спереди назад сразу ведёт к шутеру.", "Ұзын әрі жіңішке. Алдынан артына көтерілетін еңіс атқышқа апарады."),
    failures: [
      l("Dead spot between two rollers", "Мёртвая зона между роликами", "Екі ролик арасындағы өлі аймақ"),
      l("Ball touches the wheel early and robs its speed", "Мяч касается маховика раньше времени и гасит скорость", "Доп маховикке ерте тиіп, жылдамдығын азайтады"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Four is the legal maximum, so storage beyond four has no use (G407)", "Законный максимум — четыре, большее хранилище бесполезно (G407)", "Рұқсат етілгені — төрт, одан артық сақтау пайдасыз (G407)") },
      { evidence: "calculated", source: "field-check", text: l("A HIVE that starts empty needs about 8 POLLEN to tip: two full loads", "Пустому HIVE нужно около 8 POLLEN: две полные загрузки", "Бос HIVE аударылуы үшін шамамен 8 POLLEN керек: екі толық жүктеме") },
    ],
    suits: l("Most robots this season, because order rarely matters in the HIVE.", "Большинство роботов сезона: в HIVE порядок почти не важен.", "Осы маусымның көп роботына: HIVE-та рет маңызды емес."),
    examples: [
      { team: "32717 ThunderBolts", what: l("ENEL: four roller shafts on one rising path in our CAD", "ENEL: четыре роликовых вала на одном подъёме в нашем CAD", "ENEL: CAD-та бір көтерілу жолында төрт роликті білік"), source: "enel" },
      { team: "12862 Waldon Robotics", what: l("Spindexer replaced by a ramp before a championship", "Барабан заменён рампой перед чемпионатом", "Чемпионат алдында барабан рампаға ауыстырылды"), source: "waldon-ramp" },
      { team: "26581 Tundra Tech", what: l("Belt uptake. Wished for a way to clear a stuck ball", "Ременная подача. Не хватало способа убрать застрявший мяч", "Белдікті беру. Кептелген допты шығару тәсілі жетпеді"), source: "snowrover" },
    ],
    enel: "feed",
    sources: ["waldon-ramp", "snowrover", "gm0-transfer", "field-check", "manual", "enel"],
  },
  {
    id: "indexed-feed",
    family: "feeding",
    name: l("Indexed rotary magazine", "Барабан с ячейками", "Ұяшықты барабан"),
    thesis: l("Any ball, any time", "Любой мяч в любой момент", "Кез келген доп, кез келген сәтте"),
    how: l(
      "A drum with pockets, often called a spindexer, turns the chosen ball to the exit. The order of shots no longer depends on the order of pickup.",
      "Барабан с ячейками (spindexer) поворачивает нужный мяч к выходу. Порядок бросков не зависит от порядка сбора.",
      "Ұяшықты барабан (spindexer) таңдалған допты шығысқа бұрады. Ату реті жинау ретіне байланысты емес.",
    ),
    stages: [
      l("Each ball drops into its own pocket.", "Каждый мяч попадает в свою ячейку.", "Әр доп өз ұяшығына түседі."),
      l("Code remembers what sits where.", "Код помнит, что где лежит.", "Код қай жерде не барын есте сақтайды."),
      l("The drum turns the chosen pocket to the exit.", "Барабан подводит нужную ячейку к выходу.", "Барабан керек ұяшықты шығысқа әкеледі."),
      l("A kicker wheel pulls that ball out.", "Выталкивающий ролик забирает этот мяч.", "Шығару ролигі сол допты алып шығады."),
      l("The drum moves to the next pocket.", "Барабан переходит к следующей ячейке.", "Барабан келесі ұяшыққа өтеді."),
    ],
    parts: [
      { id: "drum", name: l("Pocket drum", "Барабан", "Барабан"), note: l("Four pockets for the four-element limit", "Четыре ячейки под предел в четыре элемента", "Төрт элемент шегіне сай төрт ұяшық") },
      { id: "kicker", name: l("Kicker", "Выталкиватель", "Итергіш"), note: l("Runs only when a pocket is aligned", "Работает только при точной остановке", "Ұяшық тураланғанда ғана жұмыс істейді") },
      { id: "wall", name: l("Outer wall", "Внешняя стенка", "Сыртқы қабырға"), note: l("Keeps balls in the pockets", "Удерживает мячи в ячейках", "Доптарды ұяшықта ұстайды") },
      { id: "motor", name: l("Index motor", "Мотор барабана", "Барабан моторы"), note: l("Needs a repeatable stop", "Нужна повторяемая остановка", "Тоқтауы қайталанып тұруы керек") },
    ],
    pros: [
      { evidence: "judgement", text: l("Shot order can be chosen", "Можно выбирать порядок бросков", "Ату ретін таңдауға болады") },
      { evidence: "judgement", text: l("Balls never push on each other", "Мячи не давят друг на друга", "Доптар бірін-бірі қыспайды") },
    ],
    cons: [
      { evidence: "judgement", text: l("Large footprint for four balls", "Много места ради четырёх мячей", "Төрт допқа көп орын алады") },
      { evidence: "verified", source: "waldon-ramp", text: l("Team 12862 judged its spindexer too complex and slow", "Команда 12862 сочла свой барабан сложным и медленным", "12862 командасы барабанын тым күрделі әрі баяу деп тапты") },
    ],
    mechanical: { level: 3, why: l("Pockets, an accurate stop and two alignments", "Ячейки, точная остановка и две точки совмещения", "Ұяшықтар, дәл тоқтау және екі туралау") },
    software: { level: 3, why: l("Homing, slot tracking and jam recovery", "Обнуление, учёт ячеек и устранение застреваний", "Нөлге келтіру, ұяшық есебі, кептелісті жою") },
    maintenance: l("Encoder coupling, pocket edges, drum bearing.", "Муфта энкодера, кромки ячеек, подшипник барабана.", "Энкодер муфтасы, ұяшық жиектері, барабан подшипнигі."),
    packaging: l("The drum sets the robot's layout. Place it first or not at all.", "Барабан определяет компоновку: ставьте его первым или не ставьте.", "Барабан бүкіл орналасуды белгілейді: алдымен соны қойыңыз немесе мүлде қоймаңыз."),
    failures: [
      l("Drum stops a few degrees off and the ball jams on the edge", "Барабан остановился с ошибкой, мяч заклинило на кромке", "Барабан қате тоқтап, доп жиекке кептеледі"),
      l("Position is lost after a slip", "После проскальзывания потеряно положение", "Сырғығаннан кейін орны жоғалады"),
    ],
    season: [
      { evidence: "judgement", text: l("It was built for games that score a pattern. BIOBUZZ has none, so the benefit is limited to FLOWER order", "Он нужен играм с узором. В BIOBUZZ узора нет: польза только для порядка во FLOWER", "Ол өрнек ұпай беретін ойынға арналған. BIOBUZZ-да өрнек жоқ: пайдасы тек FLOWER ретінде") },
    ],
    suits: l("A team that carries mixed balls and has a FLOWER strategy that depends on order.", "Команда со смешанными мячами и стратегией FLOWER, зависящей от порядка.", "Аралас доп таситын және FLOWER стратегиясы ретке тәуелді команда."),
    examples: [
      { team: "11138 Robo Eclipse", what: l("Three slots, moves to the nearest one so slips do not add up. DECODE", "Три ячейки, едет к ближайшей, ошибки не копятся. DECODE", "Үш ұяшық, ең жақынына барады, қате жиналмайды. DECODE"), source: "eclipse" },
      { team: "4729 EMU Robotics", what: l("291 mm rotary indexer, design stage. DECODE", "Барабан 291 мм, стадия проекта. DECODE", "291 мм барабан, жоба кезеңі. DECODE"), source: "emu-index" },
    ],
    sources: ["eclipse", "emu-index", "waldon-ramp", "manual"],
  },
  {
    id: "direct-feed",
    family: "feeding",
    name: l("Direct feed", "Прямая подача", "Тікелей беру"),
    thesis: l("No storage at all", "Совсем без хранилища", "Сақтаусыз"),
    how: l(
      "The intake hands the ball straight to the flywheel. It is the shortest possible path, and it only works if the shooter is always ready.",
      "Захват отдаёт мяч прямо маховику. Путь самый короткий, но шутер должен быть всегда готов.",
      "Жинағыш допты тікелей маховикке береді. Жол ең қысқа, бірақ атқыш әрдайым дайын болуы керек.",
    ),
    stages: [
      l("The intake grips a ball.", "Захват берёт мяч.", "Жинағыш допты алады."),
      l("There is no queue. The ball keeps moving.", "Очереди нет. Мяч не останавливается.", "Кезек жоқ. Доп тоқтамайды."),
      l("The wheel must already be at speed.", "Маховик уже должен быть на скорости.", "Маховик жылдамдықта болуы керек."),
      l("Intake and launch are one motion.", "Захват и бросок — одно движение.", "Алу мен лақтыру — бір қозғалыс."),
      l("The robot goes to find the next ball.", "Робот едет за следующим мячом.", "Робот келесі допқа барады."),
    ],
    parts: [
      { id: "roller", name: l("Intake roller", "Ролик захвата", "Жинағыш ролигі"), note: l("Also sets feed speed", "Он же задаёт скорость подачи", "Беру жылдамдығын да белгілейді") },
      { id: "transfer", name: l("Transfer roller", "Передаточный ролик", "Өткізу ролигі"), note: l("The only thing between floor and flywheel", "Единственное, что между полом и маховиком", "Еден мен маховик арасындағы жалғыз бөлшек") },
      { id: "flywheel", name: l("Flywheel", "Маховик", "Маховик"), note: l("Runs for the whole match", "Крутится весь матч", "Бүкіл матч бойы айналады") },
      { id: "path", name: l("Guide", "Направляющая", "Бағыттауыш"), note: l("Short, so little can jam", "Короткая, застревать негде", "Қысқа, кептелетін жері аз") },
    ],
    pros: [
      { evidence: "judgement", text: l("Lightest and quickest to build", "Легче и быстрее всего построить", "Ең жеңіл, ең тез жасалады") },
      { evidence: "judgement", text: l("A strong first prototype of the full ball path", "Хороший первый прототип всего пути мяча", "Доптың бүкіл жолының жақсы алғашқы прототипі") },
    ],
    cons: [
      { evidence: "judgement", text: l("One ball per trip unless the lane can hold more", "Один мяч за поездку, если канал не держит больше", "Арна көбірек ұстамаса, бір сапарда бір доп") },
      { evidence: "judgement", text: l("A pickup spot is rarely a good shooting spot", "Место сбора редко удобно для броска", "Жинайтын жер ату үшін сирек қолайлы") },
    ],
    mechanical: { level: 1, why: l("Two rollers and a wheel", "Два ролика и маховик", "Екі ролик және маховик") },
    software: { level: 1, why: l("Keep the wheel at speed", "Держать скорость маховика", "Маховик жылдамдығын ұстау") },
    maintenance: l("Flywheel surface, since it runs constantly.", "Поверхность маховика: он крутится постоянно.", "Маховик беті: ол үздіксіз айналады."),
    packaging: l("Smallest of all the feeds.", "Самый компактный вариант подачи.", "Берудің ең ықшам түрі."),
    failures: [
      l("Ball reaches a slow wheel and falls short", "Мяч попал на медленный маховик: недолёт", "Доп баяу маховикке түсіп, жетпей қалады"),
      l("Constant spin drains the battery", "Постоянное вращение сажает батарею", "Үздіксіз айналу батареяны отырғызады"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Each robot is staged with 4 POLLEN pre-loaded. A robot with no storage gives most of that up", "На старте в роботе 4 POLLEN. Без хранилища большую часть придётся отдать", "Басында роботта 4 POLLEN болады. Сақтаусыз робот соның көбінен айырылады") },
      { evidence: "verified", source: "manual", text: l("A TIP is worth 20 points and needs several balls in quick succession", "TIP даёт 20 очков и требует несколько мячей подряд", "TIP 20 ұпай береді, оған қатарынан бірнеше доп керек") },
    ],
    suits: l("Week one of the season, to learn how the ball behaves.", "Первая неделя сезона, чтобы понять поведение мяча.", "Маусымның алғашқы аптасы: доптың мінезін түсіну үшін."),
    examples: [{ team: "16010 Astra Machina", what: l("DECODE Robot in 3 Days with public CAD", "DECODE Robot in 3 Days, открытый CAD", "DECODE Robot in 3 Days, ашық CAD"), source: "ri3d-decode" }],
    sources: ["ri3d-decode", "manual"],
  },
];
