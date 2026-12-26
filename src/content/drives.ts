import { l } from "@/lib/i18n";
import type { Architecture } from "./types";

export const DRIVES: Architecture[] = [
  {
    id: "mecanum",
    family: "drivetrain",
    name: l("Mecanum", "Меканум", "Меканум"),
    thesis: l("Every direction, less grip", "Любое направление, меньше сцепления", "Кез келген бағыт, ілініс аз"),
    how: l(
      "Rollers sit at 45° on each wheel. Mixing four wheel speeds moves the robot forward, sideways and around at the same time.",
      "Ролики стоят под 45°. Сочетание четырёх скоростей двигает робота вперёд, вбок и вокруг оси одновременно.",
      "Роликтер 45° бұрышта тұрады. Төрт дөңгелек жылдамдығын араластырып, робот алға, бүйірге және айнала бірдей қозғалады.",
    ),
    stages: [
      l("All four wheels turn the same way.", "Все четыре колеса крутятся в одну сторону.", "Төрт дөңгелек бір бағытта айналады."),
      l("Diagonal pairs turn against each other. The robot slides sideways.", "Диагональные пары крутятся навстречу: робот едет вбок.", "Диагональ жұптар қарама-қарсы айналып, робот бүйірге жылжиды."),
      l("Left and right sides oppose.", "Левая и правая стороны крутятся встречно.", "Сол және оң жақ қарама-қарсы айналады."),
      l("Translation and rotation add up on each wheel.", "Движение и поворот складываются на каждом колесе.", "Жылжу мен бұрылу әр дөңгелекте қосылады."),
      l("Rollers give way, so a push moves the robot.", "Ролики проворачиваются, поэтому робота можно сдвинуть.", "Роликтер айналып кетеді, сондықтан роботты итеруге болады."),
    ],
    parts: [
      { id: "wheel", name: l("Mecanum wheel", "Колесо меканум", "Меканум дөңгелегі"), note: l("Rollers form an X seen from above", "Сверху ролики образуют X", "Жоғарыдан роликтер X құрайды") },
      { id: "wheel-motor", name: l("Drive motor", "Мотор колеса", "Дөңгелек моторы"), note: l("One per wheel, no redundancy", "По одному на колесо, без резерва", "Әр дөңгелекке бір, қорсыз") },
      { id: "frame", name: l("Frame", "Рама", "Рама"), note: l("Must load all four wheels evenly", "Должна нагружать все колёса поровну", "Төрт дөңгелекке салмақты тең түсіруі керек") },
    ],
    pros: [
      { evidence: "verified", source: "gm0-holonomic", text: l("Strafes, and is supported by kits and libraries", "Едет вбок, есть наборы и библиотеки", "Бүйірге жүреді, жинақтар мен кітапханалар бар") },
      { evidence: "judgement", text: l("Lines up with a FLOWER without backing out", "Выравнивается у FLOWER без отъезда назад", "FLOWER-ге шегінбей-ақ тураланады") },
    ],
    cons: [
      { evidence: "verified", source: "gm0-holonomic", text: l("Less traction than ordinary wheels, and slower sideways than forward", "Сцепление хуже обычных колёс, вбок медленнее, чем вперёд", "Ілінісі кәдімгі дөңгелектен аз, бүйірге алғаннан баяу") },
      { evidence: "judgement", text: l("One lightly loaded wheel makes the robot drift", "Одно недогруженное колесо уводит робота", "Бір дөңгелекке салмақ аз түссе, робот ауытқиды") },
    ],
    mechanical: { level: 1, why: l("Kit chassis exist. Four motors on four wheels", "Есть готовые шасси. Четыре мотора на четыре колеса", "Дайын шассилер бар. Төрт дөңгелекке төрт мотор") },
    software: { level: 2, why: l("Mixing is simple. Straight strafing needs heading hold", "Смешивание простое. Для ровного хода вбок нужно держать курс", "Араластыру оңай. Бүйірге түзу жүру үшін бағытты ұстау керек") },
    maintenance: l("Roller bearings, debris, loose hubs.", "Подшипники роликов, мусор, ослабшие ступицы.", "Ролик подшипниктері, қоқыс, босаған күпшектер."),
    packaging: l("Wheels at four corners leave the centre open for the ball path.", "Колёса по углам, центр свободен для пути мяча.", "Дөңгелектер бұрышта, ортасы доп жолына бос."),
    failures: [
      l("Roller jams with thread or carpet", "Ролик забивается нитками", "Ролик жіпке оралып қалады"),
      l("One motor dies and driving straight is gone", "Отказ одного мотора — и прямо уже не поехать", "Бір мотор істен шықса, түзу жүре алмайды"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Four drive motors use half of the 8 allowed (R503)", "Четыре мотора шасси — половина из 8 разрешённых (R503)", "Шассидің төрт моторы — рұқсат етілген 8-дің жартысы (R503)") },
      { evidence: "calculated", source: "manual", text: l("A 29 in tall robot has about 1.6 in under a lowered CELL. Lower is safer", "Робот высотой 73,7 см проходит под опущенной CELL с запасом около 4 см. Ниже — надёжнее", "Биіктігі 73,7 см робот түскен CELL астынан шамамен 4 см қормен өтеді. Аласа болғаны сенімді") },
    ],
    suits: l("Most teams, especially with a fixed shooter that needs fine alignment.", "Большинству команд, особенно с неподвижным шутером.", "Көп командаға, әсіресе атқышы бекітілгендерге."),
    examples: [
      { team: "32717 ThunderBolts", what: l("ENEL, four custom mecanum wheels in our CAD", "ENEL, четыре собственных колеса меканум в CAD", "ENEL, CAD-та төрт арнайы меканум дөңгелегі"), source: "enel" },
      { team: "17134 Ghosttt!", what: l("Swerve broke twice in a day, replaced by mecanum", "Swerve сломался дважды за день, заменили на меканум", "Swerve бір күнде екі рет сынып, меканумға ауыстырылды"), source: "ghosttt-16" },
      { team: "goBILDA Strafer V5", what: l("Kit data: 96 mm wheels, 312 rpm, 5.14 ft/s theoretical", "Данные набора: колёса 96 мм, 312 об/мин, 1,57 м/с в теории", "Жинақ дерегі: 96 мм дөңгелек, 312 айн/мин, теория бойынша 1,57 м/с"), source: "strafer" },
    ],
    sources: ["gm0-holonomic", "kinematics", "strafer", "ghosttt-16", "manual", "enel"],
  },
  {
    id: "tank",
    family: "drivetrain",
    name: l("Tank drive", "Танковое шасси", "Танк жүрісі"),
    thesis: l("Grip first", "Сначала сцепление", "Алдымен ілініс"),
    how: l(
      "Left and right sides are driven separately. To turn without scrubbing, six-wheel robots set the middle pair slightly lower, and four-wheel robots put omni wheels at one end.",
      "Левая и правая стороны приводятся отдельно. Чтобы поворот шёл без лишнего трения, у шестиколёсных средняя пара чуть ниже, а у четырёхколёсных с одного конца стоят омни-колёса.",
      "Сол және оң жағы бөлек жетектеледі. Артық үйкеліссіз бұрылу үшін алты дөңгелектіде ортаңғы жұп сәл төмен, ал төрт дөңгелектіде бір шетіне омни дөңгелек қойылады.",
    ),
    stages: [
      l("Both sides drive together.", "Обе стороны едут вместе.", "Екі жағы бірге жүреді."),
      l("Sideways takes three moves: turn, drive, turn back.", "Вбок — это три действия: повернуть, проехать, вернуть курс.", "Бүйірге үш қимыл: бұрылу, жүру, қайта бұрылу."),
      l("Sides oppose and the robot turns on the spot.", "Стороны крутятся встречно, робот поворачивается на месте.", "Жақтары қарсы айналып, робот орнында бұрылады."),
      l("Driving and turning together always makes an arc.", "Движение с поворотом — всегда дуга.", "Жүріп бұрылу әрдайым доға болады."),
      l("Rubber resists a side push, omni wheels give way.", "Резина держит толчок сбоку, омни-колёса уступают.", "Резеңке бүйірден итеруге қарсы тұрады, омни дөңгелек беріледі."),
    ],
    parts: [
      { id: "wheel", name: l("Traction wheel", "Колесо с протектором", "Протекторлы дөңгелек"), note: l("Grips in every direction", "Держит во всех направлениях", "Барлық бағытта ұстайды") },
      { id: "wheel-mr", name: l("Dropped centre wheel", "Опущенное среднее колесо", "Төмендетілген ортаңғы дөңгелек"), note: l("Game Manual 0 suggests about 1/8 in", "Game Manual 0 советует около 3 мм", "Game Manual 0 шамамен 3 мм ұсынады") },
      { id: "frame", name: l("Frame", "Рама", "Рама"), note: l("Side rails carry the chain or belt", "В боковинах идёт цепь или ремень", "Бүйірлерінде шынжыр не белдік жүреді") },
    ],
    pros: [
      { evidence: "verified", source: "gm0-tank", text: l("More traction and a simple build", "Больше сцепления и простая конструкция", "Ілінісі көп, құрылымы қарапайым") },
      { evidence: "verified", source: "rev-starter", text: l("Can run on two motors, as REV's DUO StarterBot does", "Может работать на двух моторах, как REV DUO StarterBot", "REV DUO StarterBot сияқты екі мотормен жүре алады") },
    ],
    cons: [
      { evidence: "verified", source: "gm0-tank", text: l("No strafing", "Не едет вбок", "Бүйірге жүрмейді") },
      { evidence: "judgement", text: l("A fixed shooter has to turn the whole robot to correct aim", "С неподвижным шутером для поправки нужно крутить всего робота", "Бекітілген атқышпен түзету үшін бүкіл роботты бұру керек") },
    ],
    mechanical: { level: 2, why: l("Chain or belt on each side", "Цепь или ремень на каждой стороне", "Әр жағында шынжыр не белдік") },
    software: { level: 1, why: l("The simplest drive code there is", "Самый простой код управления", "Ең қарапайым басқару коды") },
    maintenance: l("Chain or belt tension and tread wear.", "Натяжение цепи или ремня, износ протектора.", "Шынжыр не белдік керілуі, протектор тозуы."),
    packaging: l("Side rails are thick, the centre stays open.", "Боковины толстые, центр свободен.", "Бүйірлері қалың, ортасы бос."),
    failures: [
      l("Chain jumps after a hit", "Цепь слетает после удара", "Соққыдан кейін шынжыр түсіп қалады"),
      l("Turning scrubs and draws high current", "Поворот с проскальзыванием берёт большой ток", "Бұрылғанда сырғып, көп ток алады"),
    ],
    season: [
      { evidence: "judgement", text: l("FLOWERS stand on the wall, so lining up without strafing takes practice", "FLOWER стоят у стены: выравниваться без хода вбок нужно тренироваться", "FLOWER қабырғада тұрады: бүйірге жүрмей туралануға жаттығу керек") },
      { evidence: "untested", text: l("A turret would remove much of the aiming cost. We found no verified FTC robot that pairs them", "Турель сняла бы проблему прицела. Подтверждённого робота FTC с такой парой мы не нашли", "Турель көздеу мәселесін азайтар еді. Мұндай жұбы расталған FTC роботын таппадық") },
    ],
    suits: l("A team that needs two free motors or expects heavy contact.", "Команде, которой нужны два свободных мотора или ждущей плотной борьбы.", "Екі бос мотор керек немесе қатты қақтығыс күтетін командаға."),
    examples: [
      { team: "REV DUO StarterBot", what: l("Two motors, six wheels. 2025-26 kit robot", "Два мотора, шесть колёс. Набор 2025–26", "Екі мотор, алты дөңгелек. 2025–26 жинағы"), source: "rev-starter" },
      { team: "7236 Recharged Green", what: l("Dropped-centre six-wheel drive from Rover Ruckus", "Шесть колёс с опущенным центром, Rover Ruckus", "Ортасы төмен алты дөңгелек, Rover Ruckus"), source: "gm0-tank" },
    ],
    sources: ["gm0-tank", "rev-starter", "manual"],
  },
  {
    id: "swerve",
    family: "drivetrain",
    name: l("Swerve", "Swerve", "Swerve"),
    thesis: l("Every wheel steers", "Каждое колесо поворачивается", "Әр дөңгелек өзі бұрылады"),
    how: l(
      "Each of the four wheels has one drive to roll and one to steer. All wheels point where the robot is going, so ordinary tread works in every direction.",
      "У каждого из четырёх колёс два привода: один катит колесо, другой его поворачивает. Все колёса смотрят туда, куда едет робот, поэтому обычный протектор работает в любом направлении.",
      "Төрт дөңгелектің әрқайсысында екі жетек бар: бірі айналдырады, бірі бұрады. Барлық дөңгелек робот баратын жаққа қарайды, сондықтан кәдімгі протектор кез келген бағытта жұмыс істейді.",
    ),
    stages: [
      l("All wheels point forward and roll.", "Все колёса смотрят вперёд и катятся.", "Барлық дөңгелек алға қарап айналады."),
      l("The wheels steer first. Then the robot drives sideways.", "Сначала поворачиваются колёса, потом робот едет вбок.", "Алдымен дөңгелектер бұрылады, содан кейін робот бүйірге жүреді."),
      l("The wheels line up on a circle, and the robot turns on the spot.", "Колёса встают по кругу, и робот поворачивается на месте.", "Дөңгелектер шеңбер бойымен тұрып, робот орнында бұрылады."),
      l("Each wheel gets its own angle and speed, so the robot drives and turns at once.", "У каждого колеса свой угол и своя скорость: робот едет и поворачивается сразу.", "Әр дөңгелектің өз бұрышы мен жылдамдығы бар: робот бірден жүріп әрі бұрылады."),
      l("The wheels stand in an X, and the tread resists a push.", "Колёса стоят буквой X, и протектор держит толчок.", "Дөңгелектер X болып тұрып, протектор итеруге қарсы тұрады."),
    ],
    parts: [
      { id: "wheel", name: l("Swerve module", "Поворотный модуль", "Бұрылмалы модуль"), note: l("Wheel, fork and gears turn as one", "Колесо, вилка и шестерни поворачиваются вместе", "Дөңгелек, айыр және тегершіктер бірге бұрылады") },
      { id: "wheel-motor", name: l("Drive motor", "Мотор хода", "Жүріс моторы"), note: l("One per module. The shaft runs down through the steering axis", "По одному на модуль. Вал идёт вниз через ось поворота", "Әр модульге бір. Білік бұрылу осі арқылы төмен түседі") },
      { id: "wheel-servo", name: l("Steering servo", "Серво поворота", "Бұру сервосы"), note: l("Needs a sensor that knows the wheel's angle", "Нужен датчик угла колеса", "Дөңгелек бұрышын білетін датчик керек") },
      { id: "frame", name: l("Frame", "Рама", "Рама"), note: l("Holds four steering axes exactly upright", "Держит четыре оси поворота строго вертикально", "Төрт бұрылу осін дәл тік ұстайды") },
    ],
    pros: [
      { evidence: "verified", source: "kinematics", text: l("Drives any way and turns at the same time, without sliding on its wheels", "Едет куда угодно и одновременно поворачивается, колёса не скользят", "Кез келген жаққа жүріп, бірден бұрылады, дөңгелегі сырғымайды") },
      { evidence: "judgement", text: l("Keeps the grip of ordinary tread in every direction", "Сохраняет сцепление обычного протектора в любом направлении", "Кәдімгі протектордың ілінісін кез келген бағытта сақтайды") },
      { evidence: "verified", source: "sideswipe", text: l("Can replace a turret: EXOROS dropped its turret and lets the chassis aim", "Может заменить турель: EXOROS убрали её, и целится само шасси", "Турельді алмастыра алады: EXOROS турельді алып тастап, шассимен көздейді") },
    ],
    cons: [
      { evidence: "verified", source: "ghosttt-16", text: l("Fragile until it is proven: Ghosttt!'s own swerve broke twice in one practice day", "Ненадёжно, пока не отлажено: swerve команды Ghosttt! сломался дважды за день тренировки", "Пысықталғанша сынғыш: Ghosttt! командасының swerve-і бір жаттығу күнінде екі рет сынды") },
      { evidence: "verified", source: "cameron", text: l("Small play adds up: 0.4 mm between gears became about 3° of drift", "Малые зазоры складываются: 0,4 мм между шестернями дали около 3° увода", "Ұсақ саңылау жиналады: тегершіктер арасындағы 0,4 мм шамамен 3° ауытқу берді") },
      { evidence: "judgement", text: l("The wheels need a moment to steer before the robot can change direction", "Перед сменой направления колёсам нужно время на поворот", "Бағыт ауыстырар алдында дөңгелектерге бұрылуға уақыт керек") },
    ],
    mechanical: { level: 3, why: l("Four modules, each with two drives, bearings and bevel gears or belts", "Четыре модуля, в каждом два привода, подшипники и конические шестерни или ремни", "Төрт модуль, әрқайсысында екі жетек, подшипник, конустық тегершік не белдік") },
    software: { level: 3, why: l("Four angles and four speeds at once. If a wheel would have to steer more than 90°, it runs backwards instead", "Четыре угла и четыре скорости сразу. Если колесу пришлось бы повернуться больше чем на 90°, оно крутится назад", "Бірден төрт бұрыш пен төрт жылдамдық. Дөңгелекке 90°-тан артық бұрылу керек болса, ол кері айналады") },
    maintenance: l("Play in the gears, dirt in the bearings, loose screws and the zero angle of every wheel.", "Зазоры в шестернях, грязь в подшипниках, ослабшие винты и нулевой угол каждого колеса.", "Тегершік саңылауы, подшипниктегі кір, босаған бұрандалар және әр дөңгелектің нөлдік бұрышы."),
    packaging: l("Modules fill the four corners and are taller than a wheel. The middle stays open.", "Модули занимают четыре угла и выше самого колеса. Середина свободна.", "Модульдер төрт бұрышты алады және дөңгелектен биік. Ортасы бос."),
    failures: [
      l("Screws shake loose inside a module", "Винты внутри модуля откручиваются от вибрации", "Модуль ішіндегі бұрандалар дірілден босайды"),
      l("One wheel loses its zero angle and drags sideways", "Одно колесо теряет нулевой угол, и его тащит боком", "Бір дөңгелек нөлдік бұрышын жоғалтып, бүйірімен сүйреледі"),
      l("A steering gear breaks and the robot can no longer drive straight", "Ломается шестерня поворота, и робот больше не едет прямо", "Бұру тегершігі сынса, робот түзу жүре алмайды"),
    ],
    season: [
      { evidence: "calculated", source: "manual", text: l("Four motors and four steering servos use half of both limits (R503)", "Четыре мотора и четыре серво занимают половину обоих лимитов (R503)", "Төрт мотор мен төрт серво екі шектің де жартысын алады (R503)") },
      { evidence: "verified", source: "cameron", text: l("After its first BIOBUZZ event Cameron Robotics wrote that this game does not need swerve", "После первого турнира BIOBUZZ Cameron Robotics написали, что для этой игры swerve не нужен", "Алғашқы BIOBUZZ турнирінен кейін Cameron Robotics бұл ойынға swerve керек емес деп жазды") },
    ],
    suits: l(
      "An experienced team that can make its own spare modules and keeps a mecanum chassis as a backup. Not a first robot.",
      "Опытной команде, которая сама делает запасные модули и держит наготове шасси меканум. Не для первого робота.",
      "Қосалқы модульдерін өзі жасай алатын, меканум шассиін дайын ұстайтын тәжірибелі командаға. Алғашқы роботқа емес.",
    ),
    examples: [
      { team: "24310 EXOROS", what: l("Sideswipe V3, 3D-printed modules", "Sideswipe V3, модули напечатаны на 3D-принтере", "Sideswipe V3, модульдері 3D-принтерде басылған"), source: "sideswipe" },
      { team: "23511 Seattle Solvers", what: l("Cypher, wheels steered by servos", "Cypher, колёса поворачивают серво", "Cypher, дөңгелектерін серво бұрады"), source: "cypher" },
      { team: "37081 Cameron Robotics", what: l("First robot of the season on self-made swerve, given up after one event", "Первый робот сезона на своём swerve, от него отказались после одного турнира", "Маусымның өз swerve-індегі алғашқы роботы, бір турнирден кейін одан бас тартты"), source: "cameron" },
    ],
    sources: ["kinematics", "sideswipe", "cypher", "ghosttt-16", "ghosttt-8", "cameron", "perpetuum", "manual"],
  },
];
