import { l } from "@/lib/i18n";
import type { Architecture } from "./types";

const flywheel = { id: "flywheel", name: l("Flywheel", "Маховик", "Маховик"), note: l("Stores the energy that a shot takes out", "Хранит энергию, которую забирает бросок", "Лақтыру жұмсайтын энергияны сақтайды") };
const chassis = { id: "chassis", name: l("Chassis", "Шасси", "Шасси"), note: l("Carries every reaction force", "Воспринимает все силы реакции", "Барлық реакция күшін көтереді") };
const camera = { id: "camera", name: l("Camera", "Камера", "Камера"), note: l("Finds the target tags", "Находит метки цели", "Нысана белгілерін табады") };
const goal = { id: "target", name: l("CELL opening", "Проём CELL", "CELL саңылауы"), note: l("Shown small, not to scale", "Уменьшен, без масштаба", "Кішірейтілген, масштабсыз") };

export const SHOOTERS: Architecture[] = [
  {
    id: "fixed-shooter",
    family: "shooter",
    name: l("Fixed shooter", "Неподвижный шутер", "Бекітілген атқыш"),
    thesis: l("The whole robot is the aiming device", "Весь робот — это прицел", "Бүкіл робот — көздеуіш"),
    how: l(
      "Flywheel and hood are bolted to the chassis. The robot turns to face the target, and wheel speed sets the range.",
      "Маховик и направляющая жёстко закреплены на шасси. Робот поворачивается к цели, а дальность задаёт скорость маховика.",
      "Маховик пен бағыттауыш шассиге қатты бекітілген. Робот нысанаға бұрылады, ал қашықтықты маховик жылдамдығы белгілейді.",
    ),
    stages: [
      l("The camera measures heading error to the target.", "Камера измеряет ошибку курса до цели.", "Камера нысанаға дейінгі бағыт қатесін өлшейді."),
      l("The whole chassis turns until the error is small enough.", "Всё шасси поворачивается, пока ошибка не станет малой.", "Қате азайғанша бүкіл шасси бұрылады."),
      l("The flywheel reaches the speed set for this distance.", "Маховик набирает скорость для этой дистанции.", "Маховик осы қашықтыққа арналған жылдамдыққа жетеді."),
      l("The feed pushes a ball into the wheel.", "Подача вталкивает мяч в маховик.", "Беру жүйесі допты маховикке итереді."),
      l("The ball leaves. The robot must hold heading until it does.", "Мяч вылетает. До этого робот обязан держать курс.", "Доп ұшып шығады. Оған дейін робот бағытын сақтауы керек."),
    ],
    parts: [flywheel, { id: "hood", name: l("Fixed hood", "Неподвижная направляющая", "Бекітілген бағыттауыш"), note: l("Sets one launch angle for good", "Навсегда задаёт один угол вылета", "Бір ғана ұшу бұрышын береді") }, chassis, camera, goal],
    pros: [
      { evidence: "judgement", text: l("Fewest actuators and no rotating wiring", "Минимум приводов, нет вращающейся проводки", "Жетек саны ең аз, айналатын сым жоқ") },
      { evidence: "judgement", text: l("Rigid mount and a straight feed path", "Жёсткое крепление и прямая подача", "Қатты бекіту және тік беру жолы") },
      { evidence: "verified", source: "raptors", text: l("Team 28395 went 6-0 with its turret locked straight", "Команда 28395 выиграла 6 из 6 с заблокированной турелью", "28395 командасы турелі бекітілген күйде 6-0 нәтиже көрсетті") },
    ],
    cons: [
      { evidence: "judgement", text: l("Cannot drive one way and aim another", "Нельзя ехать в одну сторону, а целиться в другую", "Бір жаққа жүріп, екінші жаққа көздей алмайды") },
      { evidence: "verified", source: "ghosttt-17", text: l("Team 17134 reported that light defence made its fixed shooter miss", "Команда 17134: даже лёгкая защита соперника сбивала прицел", "17134 командасы: қарсыластың жеңіл қорғанысы да көздеуді бұзды") },
      { evidence: "calculated", text: l("Heading error grows with range: 2° at 100 in is a 3.5 in miss", "Ошибка курса растёт с дистанцией: 2° на 2,54 м дают промах 8,9 см", "Бағыт қатесі қашықтықпен өседі: 2,54 м-де 2° — 8,9 см ауытқу") },
    ],
    mechanical: { level: 1, why: l("One powered wheel and a static hood", "Один приводной маховик и статичная направляющая", "Бір жетекті маховик пен қозғалмайтын бағыттауыш") },
    software: { level: 1, why: l("Heading hold plus a distance-to-speed table", "Удержание курса и таблица «дистанция — скорость»", "Бағытты ұстау және «қашықтық — жылдамдық» кестесі") },
    maintenance: l("Wheel wear, hood surface, belts and set screws.", "Износ маховика, поверхность направляющей, ремни и стопорные винты.", "Маховиктің тозуы, бағыттауыш беті, белдіктер мен бекіту бұрандалары."),
    packaging: l("Can sit low and in line with the intake, which keeps the centre of mass down.", "Ставится низко, на одной линии с захватом: центр масс остаётся внизу.", "Төмен, жинағышпен бір сызыққа қойылады, сондықтан масса центрі төмен болады."),
    failures: [
      l("Robot is bumped between aiming and release", "Робота толкнули между наведением и выпуском", "Көздеу мен жіберу арасында роботты итеріп жібереді"),
      l("Backspin makes the ball bounce back out of the CELL", "Из-за обратного вращения мяч выскакивает из CELL", "Кері айналу салдарынан доп CELL-ден секіріп шығады"),
      l("Dead spot in the feed leaves a ball short of the wheel", "Мёртвая зона подачи: мяч не доходит до маховика", "Берудегі өлі аймақ: доп маховикке жетпейді"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("No launch zone was found in the manual, so a robot may pick one strong spot and drill it", "В правилах не найдена зона броска: можно отработать одну удобную точку", "Ережеде лақтыру аймағы табылмады: бір ыңғайлы нүктені жаттықтыруға болады") },
      { evidence: "verified", source: "manual", text: l("The upward CELL switches ends after every TIP, so the robot must re-aim", "После каждого TIP верхняя CELL меняет сторону: нужно наводиться заново", "Әр TIP-тен кейін жоғарғы CELL екінші жаққа ауысады: қайта көздеу керек") },
    ],
    suits: l("A first shooter, a small budget, or a team whose drivers can reach the same spot every time.", "Первый шутер, небольшой бюджет или водители, стабильно приезжающие в одну точку.", "Алғашқы атқыш, шағын бюджет немесе бір нүктеге тұрақты жететін жүргізушілер."),
    examples: [
      { team: "17134 Ghosttt!", what: l("Fixed shooter, 5 wins and 1 loss in scrimmage qualification", "Неподвижный шутер, 5 побед и 1 поражение в квалификации скримиджа", "Бекітілген атқыш, скримидж іріктеуінде 5 жеңіс, 1 жеңіліс"), source: "ghosttt-17" },
      { team: "16010 Astra Machina", what: l("Fixed-angle flywheel with public CAD", "Маховик с фиксированным углом, открытый CAD", "Бұрышы тұрақты маховик, ашық CAD"), source: "ri3d-biobuzz" },
    ],
    sources: ["ghosttt-17", "raptors", "ri3d-biobuzz", "manual"],
  },
  {
    id: "single-turret",
    family: "shooter",
    name: l("Single turret", "Одна турель", "Бір турель"),
    thesis: l("Drive one way, shoot another", "Ехать в одну сторону, стрелять в другую", "Бір жаққа жүріп, екінші жаққа ату"),
    how: l(
      "The shooter rides on a bearing and yaws independently of the chassis. Balls enter through the middle so feeding works at any angle.",
      "Шутер стоит на подшипнике и вращается независимо от шасси. Мячи входят через центр, поэтому подача работает при любом угле.",
      "Атқыш подшипникте тұрып, шассиден тәуелсіз бұрылады. Доптар ортасынан кіреді, сондықтан беру кез келген бұрышта жұмыс істейді.",
    ),
    stages: [
      l("The camera or odometry finds the target while driving.", "Камера или одометрия находит цель на ходу.", "Камера немесе одометрия жүріс кезінде нысананы табады."),
      l("Only the turret turns. The chassis keeps moving.", "Поворачивается только турель. Шасси продолжает ехать.", "Тек турель бұрылады. Шасси қозғала береді."),
      l("Flywheel speed follows the changing distance.", "Скорость маховика следует за меняющейся дистанцией.", "Маховик жылдамдығы өзгеріп тұрған қашықтыққа ілеседі."),
      l("A ball rises through the centre of the ring.", "Мяч поднимается через центр кольца.", "Доп сақинаның ортасы арқылы көтеріледі."),
      l("The shot leaves on the move, led by the robot's velocity.", "Бросок на ходу с упреждением на скорость робота.", "Робот жылдамдығын ескеріп, жүріс үстінде лақтырылады."),
    ],
    parts: [
      { id: "ring", name: l("Ring gear and bearing", "Зубчатый венец и подшипник", "Тісті сақина мен подшипник"), note: l("Takes thrust, radial and tipping loads", "Держит осевую, радиальную и опрокидывающую нагрузку", "Осьтік, радиалды және аударушы күшті көтереді") },
      { id: "pinion", name: l("Pinion drive", "Приводная шестерня", "Жетек тегершігі"), note: l("Small gear on a large ring: slow and strong", "Малая шестерня на большом венце: медленно и сильно", "Үлкен сақинадағы кіші тегершік: баяу, бірақ күшті") },
      flywheel, camera, chassis, goal,
    ],
    pros: [
      { evidence: "judgement", text: l("Holds aim while driving or being pushed", "Держит прицел в движении и под давлением соперника", "Жүргенде де, итергенде де көздеуді сақтайды") },
      { evidence: "judgement", text: l("Intake direction and shot direction stop competing", "Направление захвата и броска больше не конфликтуют", "Жинау бағыты мен ату бағыты бір-біріне кедергі болмайды") },
    ],
    cons: [
      { evidence: "judgement", text: l("Adds an actuator, height, wiring and a second thing to tune", "Плюс привод, высота, проводка и ещё одна настройка", "Қосымша жетек, биіктік, сым және тағы бір баптау") },
      { evidence: "verified", source: "gm0-turret", text: l("Lazy susan bearings are not designed for sideways load, and a shooter pushes sideways", "Подшипники lazy susan не рассчитаны на боковую нагрузку, а шутер её создаёт", "Lazy susan подшипниктері бүйір жүктемеге арналмаған, ал атқыш дәл соны тудырады") },
      { evidence: "verified", source: "ev-meet", text: l("Team 14343's turret fell off in two matches. The team blamed low rigidity", "Турель команды 14343 отвалилась в двух матчах из-за малой жёсткости", "14343 командасының турелі қаттылығы жетпей, екі матчта түсіп қалды") },
    ],
    mechanical: { level: 2, why: l("A stiff bearing mount and a clear centre for the ball", "Жёсткое крепление подшипника и свободный центр для мяча", "Подшипникті қатты бекіту және доп өтетін бос орта") },
    software: { level: 3, why: l("Localisation, angle limits, unwrap moves and velocity lead", "Локализация, пределы угла, раскрутка кабеля и упреждение", "Орынды анықтау, бұрыш шектері, сымды тарқату және озу есебі") },
    maintenance: l("Ring fasteners after every match, bearing play, gear mesh, cable strain relief, zero position.", "После каждого матча: крепёж кольца, люфт подшипника, зацепление, разгрузка кабеля, нулевая точка.", "Әр матчтан кейін: сақина бекітпелері, подшипник люфті, тістер ілінісі, сым бекітуі, нөлдік орын."),
    packaging: l("The swept circle must stay inside the 18 in starting cube, with a hole in the middle wide enough for a 3.6 in NECTAR.", "Круг вращения должен помещаться в стартовый куб 45,7 см, а центр пропускать NECTAR диаметром 9,1 см.", "Айналу шеңбері 45,7 см бастапқы текшеге сыюы, ал ортасынан 9,1 см NECTAR өтуі керек."),
    failures: [
      l("Bearing screws loosen and the ring rocks", "Винты подшипника ослабевают, кольцо качается", "Подшипник бұрандалары босап, сақина шайқалады"),
      l("Cable snags at the end of travel", "Кабель цепляется в крайнем положении", "Шеткі күйде сым ілініп қалады"),
      l("Zero is lost, so every shot is off by the same angle", "Потерян ноль: все броски мимо на один угол", "Нөлдік орын жоғалып, барлық ату бірдей бұрышқа ауытқиды"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Slip rings on power or control lines must be unmodified off-the-shelf parts (R612)", "Контактные кольца в цепях питания и управления — только готовые, без переделки (R612)", "Қуат пен басқару тізбегіндегі сырғанау сақиналары тек дайын, өзгертілмеген болуы керек (R612)") },
      { evidence: "verified", source: "manual", text: l("CELL tags sit on the underside and face down, so camera angle needs planning", "Метки CELL расположены снизу и смотрят вниз: угол камеры нужно продумать", "CELL белгілері астыңғы жағында, төмен қарайды: камера бұрышын ойластыру керек") },
    ],
    suits: l("A team with a reliable drivetrain and intake already working, and someone who enjoys control code.", "Команда, у которой шасси и захват уже надёжны и есть любитель кода управления.", "Шасси мен жинағышы сенімді жұмыс істейтін және басқару кодын жақсы көретін адамы бар команда."),
    examples: [
      { team: "32717 ThunderBolts", what: l("ENEL, our own robot. The CAD is on this site", "ENEL, наш робот. CAD есть на этом сайте", "ENEL, біздің робот. CAD осы сайтта"), source: "enel" },
      { team: "11138 Robo Eclipse", what: l("Open code: aiming, shot tables, jam recovery", "Открытый код: наведение, таблицы бросков, устранение застреваний", "Ашық код: көздеу, ату кестелері, кептелісті жою"), source: "eclipse" },
      { team: "28395 Pixel Raptors", what: l("Fixed shooter, then a locked turret, then 300° of travel", "Сначала неподвижный шутер, затем заблокированная турель, затем ход 300°", "Алдымен бекітілген атқыш, кейін құлыпталған турель, сосын 300° жүріс"), source: "raptors" },
      { team: "16010 Astra Machina", what: l("Lazy susan, 16T to 84T drive, public CAD", "Lazy susan, привод 16:84, открытый CAD", "Lazy susan, 16:84 жетек, ашық CAD"), source: "explorer" },
    ],
    enel: "turret",
    sources: ["gm0-turret", "eclipse", "raptors", "explorer", "ev-meet", "manual", "enel"],
  },
  {
    id: "dual-turret",
    family: "shooter",
    name: l("Dual turret", "Две турели", "Екі турель"),
    thesis: l("One shooter per ball size", "По шутеру на каждый размер мяча", "Әр доп өлшеміне бөлек атқыш"),
    how: l(
      "Two smaller shooters aim independently. In BIOBUZZ the natural split is POLLEN on one side and NECTAR on the other, so each has fixed compression.",
      "Два небольших шутера наводятся независимо. В BIOBUZZ логично делить: POLLEN с одной стороны, NECTAR с другой, и у каждого своё сжатие.",
      "Екі шағын атқыш бір-бірінен тәуелсіз көздейді. BIOBUZZ-да POLLEN бір жаққа, NECTAR екінші жаққа бөлінеді, әрқайсысының қысуы тұрақты.",
    ),
    stages: [
      l("One target estimate feeds two aiming solutions.", "Одна оценка цели даёт два решения наведения.", "Нысананың бір бағасынан екі көздеу шешімі шығады."),
      l("Each turret corrects for its own offset from centre.", "Каждая турель учитывает своё смещение от центра.", "Әр турель ортадан өз ығысуын ескереді."),
      l("Two wheels draw current at the same time.", "Два маховика одновременно потребляют ток.", "Екі маховик бір уақытта ток тұтынады."),
      l("Balls must already be split between the two sides.", "Мячи к этому моменту уже должны быть разделены.", "Доптар бұған дейін екі жаққа бөлініп қоюы керек."),
      l("Shots leave nearly together.", "Броски почти одновременны.", "Екі доп бірге дерлік ұшады."),
    ],
    parts: [
      { id: "ring", name: l("Turret A", "Турель A", "A турелі"), note: l("Set for POLLEN compression", "Настроена на сжатие POLLEN", "POLLEN қысуына бапталған") },
      { id: "ring2", name: l("Turret B", "Турель B", "B турелі"), note: l("Set for NECTAR compression", "Настроена на сжатие NECTAR", "NECTAR қысуына бапталған") },
      camera, chassis, goal,
    ],
    pros: [
      { evidence: "judgement", text: l("No compression change between ball sizes", "Не нужно менять сжатие под размер мяча", "Доп өлшеміне қарай қысуды өзгерту қажет емес") },
      { evidence: "judgement", text: l("One side can keep shooting if the other fails", "При отказе одной стороны другая продолжает", "Бір жағы істен шықса, екіншісі ата береді") },
    ],
    cons: [
      { evidence: "calculated", source: "manual", text: l("Four drive, one intake and two flywheel motors use 7 of the 8 allowed", "4 мотора шасси, 1 захвата и 2 маховика — это 7 из 8 разрешённых", "Шассидің 4, жинағыштың 1, маховиктің 2 моторы — рұқсат етілген 8-дің 7-еуі") },
      { evidence: "verified", source: "ev-dual", text: l("Team 14343 considered it and declined, citing actuator count and added complexity", "Команда 14343 рассмотрела вариант и отказалась: слишком много приводов и сложности", "14343 командасы қарастырып, жетек саны мен күрделілігіне байланысты бас тартты") },
      { evidence: "untested", text: l("We found no FTC match results that show it pays off", "Мы не нашли результатов матчей FTC, подтверждающих выигрыш", "Мұның тиімділігін көрсететін FTC матч нәтижелерін таппадық") },
    ],
    mechanical: { level: 3, why: l("Everything in a turret, twice, inside the same cube", "Всё, что есть в турели, дважды и в том же кубе", "Турельдегі бәрі екі рет, сол бір текшенің ішінде") },
    software: { level: 3, why: l("Two aim solutions, two zeros, and routing between them", "Два наведения, два нуля и распределение мячей", "Екі көздеу, екі нөлдік орын және доптарды бөлу") },
    maintenance: l("Two rings, two wire loops, two zero positions to check in the same pit time.", "Два кольца, две петли проводки, две нулевые точки за то же время в питах.", "Питтегі сол уақытта екі сақина, екі сым ілмегі, екі нөлдік орын тексеріледі."),
    packaging: l("Two swept circles inside 18 in leave little room for storage.", "Два круга вращения в 45,7 см почти не оставляют места для хранения.", "45,7 см ішіндегі екі айналу шеңбері сақтауға орын қалдырмайды."),
    failures: [
      l("A ball reaches the wrong shooter", "Мяч попадает не в тот шутер", "Доп басқа атқышқа түседі"),
      l("Battery voltage sags when both wheels recover", "Напряжение проседает, когда разгоняются оба маховика", "Екі маховик қатар үдегенде кернеу төмендейді"),
      l("One feed outruns the other", "Одна подача обгоняет другую", "Бір беру екіншісінен озып кетеді"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("A robot may hold only 4 elements, so two shooters share a small supply (G407)", "Роботу можно держать только 4 элемента: два шутера делят небольшой запас (G407)", "Робот тек 4 элемент ұстай алады: екі атқыш аз қорды бөліседі (G407)") },
      { evidence: "judgement", text: l("Your own NECTAR mostly enters from the alliance area, so the second shooter may wait idle", "Свой NECTAR в основном вводят из зоны альянса: второй шутер может простаивать", "Өз NECTAR-ыңыз негізінен альянс аймағынан кіреді: екінші атқыш бос тұруы мүмкін") },
    ],
    suits: l("An experienced team that has already finished a single turret and can show with its own data that feeding is not the limit.", "Опытная команда с готовой одиночной турелью и собственными данными, что ограничивает не подача.", "Бір турельді аяқтаған және шектеу беруде емес екенін өз деректерімен көрсете алатын тәжірибелі команда."),
    examples: [
      { team: "12736 Electric Mayhem Green", what: l("Published description names dual turrets. Match use not confirmed", "В описании указаны две турели. Использование в матчах не подтверждено", "Сипаттамада екі турель аталған. Матчта қолданылғаны расталмаған"), source: "green" },
      { team: "17011 Mercenary Robotics", what: l("Video title only. We could not check the mechanism", "Только название видео. Механизм проверить не удалось", "Тек бейне атауы. Механизмді тексере алмадық"), source: "mercenary" },
      { team: "FRC 9072 TigerBots", what: l("FRC, not FTC: larger robots and different limits", "FRC, а не FTC: роботы больше, ограничения другие", "FTC емес, FRC: роботтар үлкен, шектеулер басқа"), source: "tigerbots" },
    ],
    sources: ["ev-dual", "green", "mercenary", "tigerbots", "manual"],
  },
  {
    id: "adjustable-hood",
    family: "shooter",
    name: l("Adjustable hood", "Регулируемая направляющая", "Реттелетін бағыттауыш"),
    thesis: l("A second way to control range", "Второй способ управлять дальностью", "Қашықтықты басқарудың екінші тәсілі"),
    how: l(
      "A curved backing moves around the flywheel and changes where the ball lets go, so the launch angle changes with distance.",
      "Изогнутая направляющая движется вокруг маховика и меняет точку отрыва мяча, а значит, и угол вылета.",
      "Иілген бағыттауыш маховик айналасында қозғалып, доптың ажырау нүктесін, яғни ұшу бұрышын өзгертеді.",
    ),
    stages: [
      l("Distance is measured, not only heading.", "Измеряется не только курс, но и дистанция.", "Бағыт қана емес, қашықтық та өлшенеді."),
      l("A servo moves the hood to the angle for this distance.", "Серво ставит направляющую в угол для этой дистанции.", "Серво бағыттауышты осы қашықтыққа сай бұрышқа қояды."),
      l("Wheel speed is set together with the angle.", "Скорость маховика задаётся вместе с углом.", "Маховик жылдамдығы бұрышпен бірге беріледі."),
      l("Firing waits for both speed and hood position.", "Выстрел ждёт и скорость, и положение направляющей.", "Ату жылдамдықты да, бағыттауыш орнын да күтеді."),
      l("A steeper shot drops into the CELL from above.", "Крутой бросок падает в CELL сверху.", "Тік лақтырылған доп CELL-ге жоғарыдан түседі."),
    ],
    parts: [
      { id: "hood", name: l("Moving hood", "Подвижная направляющая", "Қозғалмалы бағыттауыш"), note: l("Must stay concentric with the wheel", "Должна оставаться соосной с маховиком", "Маховикпен осьтес қалуы керек") },
      { id: "servo", name: l("Hood servo", "Серво направляющей", "Бағыттауыш сервосы"), note: l("Position has to be repeatable", "Положение должно повторяться", "Орны қайталанып тұруы керек") },
      flywheel, camera, goal,
    ],
    pros: [
      { evidence: "verified", source: "waldon-angle", text: l("Covers close and far. Team 12862's fixed 55° launcher was reliable only from 108 in", "Работает вблизи и издали. Фиксированные 55° команды 12862 были надёжны только с 2,74 м", "Жақыннан да, алыстан да жұмыс істейді. 12862-нің 55° тұрақты бұрышы тек 2,74 м-ден сенімді болды") },
      { evidence: "judgement", text: l("A steep drop leaves more margin at the opening", "Крутое падение даёт больший запас в проёме", "Тік құлау саңылауда көбірек қор қалдырады") },
    ],
    cons: [
      { evidence: "judgement", text: l("Slop in the hood shows up as scatter at range", "Люфт направляющей превращается в разброс на дистанции", "Бағыттауыш люфті алыста шашырауға айналады") },
      { evidence: "verified", source: "ev-meet", text: l("Team 14343 reported flex on every shot and a hood that did not work at its first meet", "Команда 14343: прогиб при каждом броске и неработающая направляющая на первой встрече", "14343 командасы: әр атқанда иілу, алғашқы кездесуде бағыттауыш істемеді") },
    ],
    mechanical: { level: 2, why: l("One servo and an arc that must keep constant compression", "Одно серво и дуга с постоянным сжатием", "Бір серво және қысуы тұрақты доға") },
    software: { level: 2, why: l("A two-variable table instead of one", "Таблица с двумя переменными вместо одной", "Бір емес, екі айнымалысы бар кесте") },
    maintenance: l("Gear mesh, servo spline and hood liner.", "Зацепление, шлиц серво и накладка направляющей.", "Тістер ілінісі, серво шлицы және бағыттауыш төсемі."),
    packaging: l("Needs clear space behind and above the wheel for the full travel.", "Нужно свободное место за маховиком и над ним на весь ход.", "Маховиктің артында және үстінде толық жүріске бос орын керек."),
    failures: [
      l("Servo spline strips after a hard hit", "Шлиц серво срезается после удара", "Соққыдан кейін серво шлицы жонылады"),
      l("Hood moves under load, so the same command gives different shots", "Направляющая смещается под нагрузкой: одна команда — разные броски", "Бағыттауыш жүктемемен жылжып, бір бұйрық әртүрлі ату береді"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("The upward opening starts 53.5 in above the tiles and leans back 30°", "Верхний проём начинается в 135,9 см над полем и наклонён на 30°", "Жоғарғы саңылау алаңнан 135,9 см биіктен басталып, 30° еңкейген") },
      { evidence: "verified", source: "ev-bounce", text: l("With a fixed solid hood, 14343 counted only 24 of 43 landed shots staying in", "С жёсткой направляющей у 14343 внутри остались лишь 24 из 43 попавших мячей", "Қатты бағыттауышпен 14343-те түскен 43 доптың тек 24-і ішінде қалды") },
    ],
    suits: l("A team that wants to score from more than one distance without adding a turret yet.", "Команда, которой нужны броски с разных дистанций без турели.", "Турельсіз-ақ әртүрлі қашықтықтан атқысы келетін команда."),
    examples: [
      { team: "23511 Seattle Solvers", what: l("Servo hood and turret, public CAD", "Направляющая на серво и турель, открытый CAD", "Серволы бағыттауыш пен турель, ашық CAD"), source: "cypher" },
      { team: "11138 Robo Eclipse", what: l("Fires only when speed and hood are both ready", "Стреляет, только когда готовы и скорость, и угол", "Жылдамдық пен бұрыш екеуі де дайын болғанда ғана атады"), source: "eclipse" },
    ],
    sources: ["waldon-angle", "ev-meet", "ev-bounce", "cypher", "eclipse", "manual"],
  },
];
