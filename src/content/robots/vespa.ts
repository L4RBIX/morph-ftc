import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://wxyz19705.xyz/seasons/2027-en.html";

export const vespa: Robot = {
  slug: "vespa-19705",
  name: "VESPA",
  revision: l("CAD exported 17 November 2026", "Экспорт CAD от 17 ноября 2026", "CAD экспорты, 2026 ж. 17 қараша"),
  teams: [{ number: 19705, name: "WXYZ" }],
  place: l("Beijing, China", "Пекин, Китай", "Бейжің, Қытай"),
  season: "biobuzz",
  shelf: "current",
  published: "2026-11-26",
  retrieved: "2026-12-25",
  thesis: l("A gap does the sorting", "Сортирует зазор", "Сұрыптайтын — саңылау"),
  intro: l(
    "VESPA takes both sizes of ball. POLLEN drops between two rails on its way to the flywheels. NECTAR stays on the rails and rides up another way. On top, only a light deflector turns to aim.",
    "VESPA берёт мячи обоих размеров. POLLEN проваливается между двумя рельсами и идёт к маховикам. NECTAR остаётся на рельсах и едет наверх другим путём. Для наводки поворачивается только лёгкий отражатель сверху.",
    "VESPA доптың екі өлшемін де алады. POLLEN екі рельстің арасынан түсіп, маховиктерге барады. NECTAR рельс үстінде қалып, басқа жолмен жоғары көтеріледі. Көздеу үшін үстіндегі жеңіл шағылдырғыш қана бұрылады.",
  ),
  profile: {
    aim: "deflector", travel: { degrees: 360, source: "page" }, launch: "pollen", hardware: ["multiple"],
    sorting: "passive", storage: "unknown", feed: "rollers", status: "unknown", evidence: "team-and-cad",
  },
  tags: { drive: "mecanum", launcher: "turret", hood: "fixed", intake: "roller", strategy: "both" },
  motors: 8,
  servos: 3,
  holds: l("Not stated by the team", "Команда не указывает", "Команда көрсетпеген"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum, belts in place of gearboxes", "Меканум, ремни вместо редукторов", "Меканум, редуктор орнына белдік"),
      what: [
        { evidence: "verified", source: "page", text: l("The wheels are driven by bare motors. Two stages of belts do the work of a gearbox.", "Колёса крутят моторы без редукторов. Их работу делают две ступени ремней.", "Дөңгелектерді редукторсыз моторлар айналдырады. Редуктордың жұмысын екі сатылы белдік атқарады.") },
        { evidence: "calculated", source: "cad", text: l("Counted in teeth: 16 to 80, then 20 to 52. That is 13:1, and a 6,000 rpm motor gives 461 rpm at the wheel, the figure the team publishes.", "По зубьям: с 16 на 80, затем с 20 на 52. Это 13:1, и мотор на 6000 об/мин даёт на колесе 461 об/мин. Такую цифру публикует и команда.", "Тіс саны бойынша: 16-дан 80-ге, сосын 20-дан 52-ге. Бұл 13:1, 6000 айн/мин мотор дөңгелекте 461 айн/мин береді. Команда да осы санды жариялаған.") },
        { evidence: "verified", source: "cad", text: l("Two odometry pods with 32 mm omni wheels sit at the back.", "Сзади стоят два модуля одометрии с омни-колёсами 32 мм.", "Артында 32 мм омни дөңгелекті екі одометрия модулі тұр.") },
      ],
    },
    {
      id: "intake",
      note: l("Silicone roller that can lift", "Силиконовый ролик, может подниматься", "Көтеріле алатын силикон ролик"),
      what: [
        { evidence: "verified", source: "page", text: l("The team moulds its own silicone rollers so that they grip both sizes of ball.", "Команда сама отливает силиконовые ролики, чтобы они держали мячи обоих размеров.", "Команда екі өлшемді допты да ұстайтын силикон роликтерді өзі құяды.") },
        { evidence: "calculated", source: "cad", text: l("The roller hangs 71 mm above the floor, exactly one POLLEN.", "Ролик висит в 71 мм над полом, ровно на высоте POLLEN.", "Ролик еденнен 71 мм биіктікте, дәл бір POLLEN.") },
        { evidence: "judgement", text: l("Its side plates hang on bearings around the drive shaft. We read that as a floating intake: a NECTAR lifts the roller by about 20 mm as it passes.", "Боковые пластины висят на подшипниках вокруг приводного вала. Мы читаем это как плавающий захват: NECTAR, проходя, поднимает ролик примерно на 20 мм.", "Бүйір тақталары жетек білігінің айналасындағы мойынтіректерде ілулі. Біз мұны қалқымалы жинағыш деп түсінеміз: NECTAR өткенде роликті шамамен 20 мм көтереді.") },
      ],
    },
    {
      id: "sorting",
      note: l("Two rails, 74 mm apart", "Два рельса с зазором 74 мм", "Аралығы 74 мм екі рельс"),
      what: [
        { evidence: "calculated", source: "cad", text: l("The rails stand 74 mm apart. A POLLEN is 71 mm across and drops through. A NECTAR is 91 mm and stays on top.", "Между рельсами 74 мм. POLLEN шириной 71 мм проваливается. NECTAR — 91 мм, он остаётся сверху.", "Рельстердің арасы 74 мм. Диаметрі 71 мм POLLEN түсіп кетеді. Диаметрі 91 мм NECTAR үстінде қалады.") },
        { evidence: "calculated", source: "cad", text: l("Both rails follow a circle around a soft paddle wheel. It pushes NECTAR along them, up the back and round to the front.", "Оба рельса идут по дуге вокруг мягкого лопастного колеса. Оно толкает NECTAR по ним вверх сзади и дальше к передней части.", "Екі рельс те жұмсақ қалақты дөңгелекті айнала доға бойымен өтеді. Дөңгелек NECTAR-ды олармен артынан жоғары, одан алға қарай итереді.") },
        { evidence: "verified", source: "cad", text: l("No motor of its own: belts and one pair of gears take the drive from the intake motor.", "Своего мотора нет: привод идёт от мотора захвата через ремни и пару шестерён.", "Өз моторы жоқ: қозғалыс жинағыш моторынан белдіктер мен бір жұп тегершік арқылы келеді.") },
      ],
    },
    {
      id: "feed",
      note: l("Rollers inside, rubber bands outside", "Внутри ролики, снаружи резинки", "Ішінде роликтер, сыртында резеңке"),
      what: [
        { evidence: "verified", source: "cad", text: l("One motor turns every roller through belts. Two equal gears reverse half of them, so both sides of a ball are pushed the same way.", "Один мотор крутит все ролики через ремни. Две одинаковые шестерни разворачивают половину из них, поэтому мяч толкает в одну сторону с обеих сторон.", "Бір мотор барлық роликті белдіктермен айналдырады. Екі бірдей тегершік жартысын кері бұрады, сондықтан доп екі жағынан бір бағытқа итеріледі.") },
        { evidence: "verified", source: "cad", text: l("The outer wall is two printed combs that hold rubber bands.", "Наружная стенка — две печатные гребёнки, на которых натянуты резинки.", "Сыртқы қабырға — резеңке таспа ұстайтын екі басылған тарақ.") },
        { evidence: "judgement", text: l("A servo with a gear and a toothed rack looks like a gate below the flywheels. The rack lies outside the robot in the file, so we left it out.", "Серво с шестернёй и зубчатой рейкой похоже на затвор под маховиками. В файле рейка лежит вне робота, поэтому мы её убрали.", "Тегершігі бар серво мен тісті рейка маховиктер астындағы бекітпеге ұқсайды. Файлда рейка роботтан тыс жатыр, сондықтан оны алып тастадық.") },
      ],
    },
    {
      id: "shooter",
      note: l("Two flywheels, straight up", "Два маховика, бросок вверх", "Екі маховик, тік жоғары"),
      what: [
        { evidence: "verified", source: "page", text: l("The flywheels never turn with the aim. Their weight can be changed to store more or less energy.", "Маховики при наводке не поворачиваются. Их вес можно менять, чтобы запасать больше или меньше энергии.", "Көздегенде маховиктер бұрылмайды. Энергия қорын өзгерту үшін салмағын ауыстыруға болады.") },
        { evidence: "calculated", source: "cad", text: l("Each wheel is drawn with 20 pins in a circle of 60 mm across. One motor per wheel.", "В каждом колесе нарисовано 20 штифтов по кругу диаметром 60 мм. По одному мотору на колесо.", "Әр дөңгелекте диаметрі 60 мм шеңбер бойымен 20 істік сызылған. Әр дөңгелекке бір мотор.") },
        { evidence: "calculated", source: "cad", text: l("The gap between the wheels is 72 mm, about one POLLEN. The tread is not drawn, so the real squeeze cannot be read from the file.", "Зазор между колёсами 72 мм, почти размер POLLEN. Протектор не нарисован, поэтому реальное сжатие по файлу не узнать.", "Дөңгелектер арасы 72 мм, шамамен бір POLLEN. Протекторы сызылмаған, сондықтан нақты қысуды файлдан білуге болмайды.") },
      ],
    },
    {
      id: "turret",
      note: l("Only the deflector turns", "Поворачивается только отражатель", "Тек шағылдырғыш бұрылады"),
      what: [
        { evidence: "verified", source: "page", text: l("Balls fly up through a ring gear and bounce off a plate that turns through 360°. No cable goes to it, so nothing can wind up.", "Мячи летят вверх сквозь кольцевую шестерню и отскакивают от пластины, которая поворачивается на 360°. К ней не идёт ни один кабель, закручиваться нечему.", "Доптар сақиналы тегершік арқылы жоғары ұшып, 360° бұрылатын тақтадан шағылады. Оған бірде-бір кабель бармайды, оралып қалатын ештеңе жоқ.") },
        { evidence: "calculated", source: "cad", text: l("One servo turns the ring through two equal 84-tooth gears, so a degree at the servo is a degree at the deflector.", "Кольцо поворачивает одно серво через две одинаковые шестерни по 84 зуба: градус на серво — градус на отражателе.", "Сақинаны бір серво 84 тісті екі бірдей тегершікпен бұрады: серводағы бір градус — шағылдырғыштағы бір градус.") },
        { evidence: "calculated", source: "cad", text: l("The plate leans 18° from vertical and is fixed at that. A ball that bounced like light off a mirror would leave at about 54°.", "Пластина отклонена от вертикали на 18° и закреплена. Если бы мяч отражался как свет от зеркала, он вылетал бы под углом около 54°.", "Тақта тіктен 18° еңкейіп бекітілген. Доп айнадағы жарықтай шағылса, шамамен 54° бұрышпен ұшар еді.") },
      ],
    },
    {
      id: "flap",
      note: l("Folds down to the floor", "Откидывается до пола", "Еденге дейін ашылады"),
      what: [
        { evidence: "calculated", source: "cad", text: l("One servo swings a scoop in front of the robot through a four-bar linkage. In the CAD it can go all the way to the floor, about 105°.", "Одно серво откидывает ковш перед роботом через четырёхзвенный механизм. В CAD он доходит до самого пола, это около 105°.", "Бір серво робот алдындағы шөмішті төртбуынды механизм арқылы түсіреді. CAD-та ол еденге дейін жетеді, шамамен 105°.") },
        { evidence: "untested", text: l("The team does not say what it is for. It could empty a FLOWER, stop the NECTAR that arrives behind it, or both.", "Для чего он, команда не пишет. Он мог бы опустошать FLOWER, удерживать NECTAR, который приходит за ним, или и то и другое.", "Команда оның не үшін екенін жазбаған. Ол FLOWER-ді босатуы, артына келген NECTAR-ды ұстауы немесе екеуі де мүмкін.") },
      ],
    },
  ],
  stages: [
    l("Collect", "Сбор", "Жинау"),
    l("Sort", "Сортировка", "Сұрыптау"),
    l("Aim", "Наведение", "Көздеу"),
    l("Feed", "Подача", "Беру"),
    l("Launch", "Бросок", "Лақтыру"),
  ],
  cycle: [
    l("The roller pulls in both sizes. A NECTAR lifts it a little.", "Ролик втягивает оба размера. NECTAR его немного приподнимает.", "Ролик екі өлшемді де тартады. NECTAR оны сәл көтереді."),
    l("POLLEN drops between the rails. NECTAR rides round the paddle wheel to the top.", "POLLEN проваливается между рельсами. NECTAR едет вокруг лопастного колеса наверх.", "POLLEN рельс арасынан түседі. NECTAR қалақты дөңгелекті айналып, жоғары шығады."),
    l("A servo turns the deflector. The flywheels and the robot stay where they are.", "Серво поворачивает отражатель. Маховики и сам робот остаются на месте.", "Серво шағылдырғышты бұрады. Маховиктер мен роботтың өзі орнында қалады."),
    l("Rollers lift POLLEN up between the flywheels.", "Ролики поднимают POLLEN вверх, между маховиками.", "Роликтер POLLEN-ді жоғары, маховиктердің арасына көтереді."),
    l("The ball flies up, hits the deflector and leaves at an angle.", "Мяч летит вверх, ударяется об отражатель и уходит под углом.", "Доп жоғары ұшып, шағылдырғышқа соғылып, бұрышпен кетеді."),
  ],
  decisions: [
    {
      chose: l("Sort with a gap, not a sensor", "Сортировать зазором, а не датчиком", "Датчикпен емес, саңылаумен сұрыптау"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("It costs no motor and no code. The room for error is small: the gap is only 3 mm wider than a POLLEN.", "На это не уходит ни мотор, ни код. Но запас мал: зазор всего на 3 мм шире POLLEN.", "Бұған мотор да, код та жұмсалмайды. Бірақ қателесуге орын аз: саңылау POLLEN-нен небәрі 3 мм кең.") },
        { evidence: "judgement", text: l("A narrow gap keeps NECTAR out for sure. An oversized or squashed POLLEN is the ball to worry about.", "Узкий зазор точно не пропустит NECTAR. Опасаться стоит крупного или сплющенного POLLEN.", "Тар саңылау NECTAR-ды сөзсіз өткізбейді. Қауіптісі — ірірек немесе жаншылған POLLEN.") },
      ],
    },
    {
      chose: l("Turn the deflector, not the shooter", "Поворачивать отражатель, а не шутер", "Атқышты емес, шағылдырғышты бұру"),
      facts: [
        { evidence: "verified", source: "page", text: l("Motors and cables stay on the robot. The team names this as the way out of the wound-up cable.", "Моторы и кабели остаются на роботе. Команда называет это выходом из проблемы закрученного кабеля.", "Моторлар мен кабельдер роботта қалады. Команда мұны оралған кабель мәселесінің шешімі деп атайды.") },
        { evidence: "judgement", text: l("The turning part is light, so one servo is enough. The price is a bounce: some speed is lost and the ball leaves less exactly.", "Поворотная часть лёгкая, хватает одного серво. Цена — отскок: теряется часть скорости, и мяч вылетает не так точно.", "Бұрылатын бөлігі жеңіл, бір серво жетеді. Бағасы — шағылу: жылдамдықтың бір бөлігі жоғалып, доп дәлдігі төмендейді.") },
      ],
    },
    {
      chose: l("Flywheels with changeable weight", "Маховики со сменным весом", "Салмағы ауысатын маховиктер"),
      facts: [
        { evidence: "verified", source: "page", text: l("The team built its own modular flywheels to tune how much energy they hold.", "Команда сделала свои модульные маховики, чтобы подбирать запас энергии.", "Команда энергия қорын реттеу үшін өз модульді маховиктерін жасады.") },
        { evidence: "judgement", text: l("A heavier wheel slows less with every shot but takes longer to spin up. With this design the team can try both.", "Тяжёлое колесо меньше замедляется от каждого броска, но дольше разгоняется. Здесь можно попробовать оба варианта.", "Ауыр дөңгелек әр лақтырудан аз баяулайды, бірақ ұзақ үдейді. Мұнда екеуін де сынап көруге болады.") },
      ],
    },
  ],
  learned: [],
  reading: [
    { evidence: "calculated", source: "cad", text: l("Sorting is free, yet all eight motors are used: four to drive, one for intake and sorting, one to feed, two to launch.", "Сортировка не стоит мотора, но заняты все восемь: четыре на шасси, один на захват и сортировку, один на подачу, два на бросок.", "Сұрыптауға мотор кетпейді, бірақ сегізі де бос емес: төртеуі жүріске, бірі жинағыш пен сұрыптауға, бірі беруге, екеуі лақтыруға.") },
    { evidence: "judgement", text: l("With the deflector at one angle, distance has to come from flywheel speed alone. A robot with a moving hood has two ways to adjust.", "Отражатель стоит под одним углом, поэтому дальность задаёт только скорость маховиков. У робота с подвижной направляющей способов два.", "Шағылдырғыш бір бұрышта тұрады, сондықтан қашықтықты тек маховик жылдамдығы береді. Қозғалмалы бағыттауышы бар роботта екі тәсіл бар.") },
    { evidence: "judgement", text: l("Compare it with ENEL: there the flywheel and both its motors ride on the turret.", "Сравните с ENEL: там маховик и оба его мотора едут на турели.", "ENEL-мен салыстырыңыз: онда маховик пен оның екі моторы турельмен бірге айналады.") },
  ],
  open: [
    { evidence: "untested", text: l("How often a ball takes the wrong way. The team has not published tests.", "Как часто мяч идёт не тем путём. Тестов команда не публиковала.", "Доптың қаншалықты жиі қате жолмен кететіні. Команда сынақ жарияламаған.") },
    { evidence: "verified", source: "page", text: l("The team gives 0.2 s to take in a set of balls and 0.2 s to launch it. How this was timed is not stated.", "Команда указывает 0,2 с на сбор набора мячей и 0,2 с на бросок. Как это измеряли, не сказано.", "Команда бір жинақ допты алуға 0,2 с, лақтыруға 0,2 с деп көрсетеді. Қалай өлшенгені айтылмаған.") },
    { evidence: "verified", source: "cad", text: l("Some parts are missing in the file: belts to the flywheels, the belt to the first feed roller, and what holds NECTAR at the top.", "Часть деталей в файле не нарисована: ремни маховиков, ремень первого ролика подачи и то, что держит NECTAR наверху.", "Файлда кейбір бөлшек жоқ: маховик белдіктері, бірінші беру ролигінің белдігі және NECTAR-ды жоғарыда ұстайтын бөлшек.") },
  ],
  mechanical: { level: 3, why: l("Six driven rollers, two ball paths and printed parts made to a tight gap", "Шесть приводных роликов, два пути мячей и печатные детали под точный зазор", "Алты жетекті ролик, екі доп жолы, дәл саңылауға жасалған басылған бөлшектер") },
  software: { level: 2, why: l("Automatic aiming and wheel speed. Sorting needs no code", "Автоматическая наводка и скорость маховиков. Сортировке код не нужен", "Автоматты көздеу және маховик жылдамдығы. Сұрыптауға код керек емес") },
  results: ["19705/2026"],
  rights: {
    kind: "statement",
    name: l("Opened by the team", "Файлы открыла команда", "Файлдарды команда ашқан"),
    text: l("The team's page says it has open-sourced this season's design files and welcomes exchange. No licence is named. Take the files from the team, and ask before you publish them again.", "На странице команды сказано, что файлы этого сезона открыты и что она рада обмену. Лицензия не указана. Берите файлы у команды и спрашивайте, прежде чем публиковать их снова.", "Команда бетінде осы маусым файлдары ашық екені және тәжірибе алмасуға қуанышты екені жазылған. Лицензия аталмаған. Файлдарды командадан алыңыз, қайта жарияламас бұрын сұраңыз."),
    url: PAGE,
  },
  shows: { "twin-wheels": ["shooter"], "passive-sorting": ["sorting"], "single-turret": ["turret", "shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: {
    page: { title: "VESPA, season page", by: "FTC 19705 WXYZ", url: PAGE, date: "2026-11-26" },
    cad: { title: "VESPA, STEP file", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/downloads/2027-cad.zip", date: "2026-11-26" },
    onshape: { title: "VESPA, Onshape document", by: "FTC 19705 WXYZ", url: "https://cad.onshape.com/documents/66b4766ed85cf02a76237542/w/646bde103caf8651794ac380/e/4813c7bedbb1ddda5360f24a" },
  },
};
