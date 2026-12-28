import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://adriancontras.dev/";
const ARCHIVE = "https://github.com/adisimaimulte1/ftc-cad-archive";

export const sideswipe: Robot = {
  slug: "sideswipe-24310",
  name: "Sideswipe",
  revision: l("V3, CAD published 11 September 2026", "V3, CAD опубликован 11 сентября 2026", "V3, CAD 2026 ж. 11 қыркүйекте жарияланған"),
  teams: [{ number: 24310, name: "EXOROS" }],
  school: "Colegiul Tehnic \"George Baritiu\" Baia Mare",
  place: l("Baia Mare, Romania", "Бая-Маре, Румыния", "Бая-Маре, Румыния"),
  season: "decode",
  shelf: "archive",
  published: "2026-09-11",
  retrieved: "2026-12-25",
  thesis: l("One drum sorts, stores and feeds", "Один барабан сортирует, хранит и подаёт", "Бір барабан сұрыптайды, сақтайды және береді"),
  intro: l(
    "Sideswipe keeps three balls in a turning drum. Colour sensors read them, the drum gives the green one its place in the order, and a ramp lifts them to the flywheel. There is no turret: four steering wheels turn the whole robot to the goal.",
    "Sideswipe держит три мяча во вращающемся барабане. Датчики читают цвета, барабан ставит зелёный на нужное место в очереди, рампа поднимает мячи к маховику. Турели нет: к цели поворачивается весь робот на четырёх поворотных колёсах.",
    "Sideswipe үш допты айналмалы барабанда ұстайды. Датчиктер түсін анықтайды, барабан жасыл допты кезектегі өз орнына қояды, ал еңіс доптарды маховикке көтереді. Турель жоқ: төрт бұрылмалы дөңгелек бүкіл роботты нысанаға бұрады.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "artifact", hardware: ["single", "servo"],
    sorting: "active", storage: "drum", feed: "ramp", status: "competition", evidence: "team-and-cad",
  },
  tags: { drive: "swerve", launcher: "fixed", hood: "servo", intake: "roller", strategy: "one" },
  motors: 8,
  servos: 10,
  holds: l("3 balls, the DECODE limit", "3 мяча, предел DECODE", "3 доп, DECODE шегі"),
  groups: [
    {
      id: "drivetrain",
      note: l("Swerve: every wheel steers", "Swerve: поворачивается каждое колесо", "Swerve: әр дөңгелек бұрылады"),
      what: [
        { evidence: "verified", source: "page", text: l("The swerve modules are the designer's own and 3D-printed. In the CAD each has one motor to drive the wheel and one servo to steer it.", "Модули swerve собственной конструкции, напечатаны на 3D-принтере. В CAD у каждого один мотор на ход колеса и одно серво на поворот.", "Swerve модульдері өз құрастыруы, 3D-принтерде басылған. CAD-та әрқайсысында дөңгелекті айналдыратын бір мотор мен оны бұратын бір серво бар.") },
        { evidence: "calculated", source: "cad", text: l("Counted in teeth: 20 to 64 and 20 to 30 by belt, then 14 to 28 by bevel gears. That is 9.6:1, and a 6,000 rpm motor gives 625 rpm at the 56 mm wheel.", "По зубьям: ремнями с 20 на 64 и с 20 на 30, затем коническими шестернями с 14 на 28. Это 9,6:1, и мотор на 6000 об/мин даёт 625 об/мин на колесе 56 мм.", "Тіс саны бойынша: белдікпен 20-дан 64-ке және 20-дан 30-ға, сосын конус тегершікпен 14-тен 28-ге. Бұл 9,6:1, 6000 айн/мин мотор 56 мм дөңгелекте 625 айн/мин береді.") },
        { evidence: "calculated", source: "cad", text: l("The drive shaft runs down through the steering axis. To steer a wheel by 90° without rolling it, the drive motor has to follow with 0.8 of a turn.", "Приводной вал проходит сквозь ось поворота. Чтобы повернуть колесо на 90° и не прокатить его, мотор хода должен довернуть на 0,8 оборота.", "Жетек білігі бұрылу осінің ішінен өтеді. Дөңгелекті домалатпай 90° бұру үшін жүріс моторы 0,8 айналымға ілесуі керек.") },
        { evidence: "verified", source: "code", text: l("The code has a position with all wheels in an X, which makes a robot hard to push. In the published files nothing switches it on.", "В коде есть положение, где колёса стоят буквой X: такого робота трудно сдвинуть. В опубликованных файлах его ничто не включает.", "Кодта дөңгелектер X болып тұратын күй бар: ондай роботты итеру қиын. Жарияланған файлдарда оны ештеңе қоспайды.") },
      ],
    },
    {
      id: "intake",
      note: l("Soft wheels above, driven roller below", "Сверху мягкие колёса, снизу приводной ролик", "Үстінде жұмсақ дөңгелектер, астында жетекті ролик"),
      what: [
        { evidence: "calculated", source: "cad", text: l("One motor turns every roller. Belts of 20 to 40 and 27 to 54 teeth give 1,500 rpm at the front one, the figure the designer publishes.", "Один мотор крутит все ролики. Ремни с 20 на 40 и с 27 на 54 зуба дают на переднем 1500 об/мин. Такую цифру публикует и конструктор.", "Бір мотор барлық роликті айналдырады. 20-дан 40-қа және 27-ден 54-ке тісті белдіктер алдыңғысында 1500 айн/мин береді. Конструктор да осы санды жариялаған.") },
        { evidence: "judgement", text: l("Soft wheels sit in the middle of the front roller, wheels with slanted rollers at its ends. These should slide a ball towards the middle.", "В середине переднего ролика стоят мягкие колёса, по краям — колёса с косыми роликами. Они должны сдвигать мяч к середине.", "Алдыңғы роликтің ортасында жұмсақ дөңгелектер, шеттерінде қиғаш роликті дөңгелектер тұр. Олар допты ортаға жылжытуы керек.") },
        { evidence: "calculated", source: "cad", text: l("Between the second roller and the motor below it, the CAD leaves about 15 mm less than a ball needs. The soft wheels have to give there.", "Между вторым роликом и мотором под ним в CAD примерно на 15 мм меньше, чем нужно мячу. Здесь должны прогибаться мягкие колёса.", "Екінші ролик пен астындағы мотордың арасында CAD бойынша допқа керектен шамамен 15 мм аз орын бар. Мұнда жұмсақ дөңгелектер иілуі керек.") },
      ],
    },
    {
      id: "sorting",
      note: l("Drum with three slots", "Барабан на три ячейки", "Үш ұяшықты барабан"),
      what: [
        { evidence: "calculated", source: "cad", text: l("The motor turns the drum (spindexer) by a belt, 20 to 80 teeth, and a gear inside its ring, 40 to 120. That is 12:1, or 500 rpm, the published figure.", "Мотор вращает барабан (spindexer) ремнём с 20 на 80 зубьев и шестернёй внутри кольца, с 40 на 120. Это 12:1, то есть 500 об/мин, как и опубликовано.", "Мотор барабанды (spindexer) 20-дан 80-ге тісті белдікпен және сақина ішіндегі 40-тан 120-ға тегершікпен айналдырады. Бұл 12:1, яғни жарияланғандай 500 айн/мин.") },
        { evidence: "verified", source: "code", text: l("The drum stands still while balls come in. Once three colour sensors see three balls, the intake runs backwards for a moment and stops.", "Пока мячи заходят, барабан стоит. Когда три датчика цвета видят три мяча, захват на мгновение крутится назад и останавливается.", "Доптар кірген кезде барабан қозғалмайды. Үш түс датчигі үш допты көргенде, жинағыш сәл кері айналып, тоқтайды.") },
        { evidence: "verified", source: "code", text: l("The code knows which slot holds green. It turns the drum by one or two steps of 120° until green has the place the pattern asks for.", "Код знает, в какой ячейке зелёный. Он поворачивает барабан на один или два шага по 120°, пока зелёный не встанет на место, которое требует узор.", "Код жасыл доптың қай ұяшықта екенін біледі. Ол жасыл өрнек талап еткен орынға келгенше барабанды 120°-тан бір не екі қадамға бұрады.") },
      ],
    },
    {
      id: "feed",
      note: l("Ramp that swings into the drum", "Рампа, которая опускается в барабан", "Барабанға түсетін еңіс"),
      what: [
        { evidence: "verified", source: "code", text: l("To load, the drum backs off by 64°, the ramp comes down and the drum turns forward again.", "Для зарядки барабан отходит назад на 64°, рампа опускается, и барабан снова идёт вперёд.", "Оқтау үшін барабан 64° кері шегінеді, еңіс түседі де, барабан қайта алға бұрылады.") },
        { evidence: "calculated", source: "cad", text: l("The three blades of the drum lean back. Turning counter-clockwise, a blade gets under the ball and wedges it up the ramp to the flywheel.", "Три лопасти барабана отклонены назад. При вращении против часовой стрелки лопасть подходит под мяч и выталкивает его по рампе к маховику.", "Барабанның үш қалағы артқа еңкейген. Сағат тіліне қарсы айналғанда қалақ доптың астына кіріп, оны еңіспен маховикке көтереді.") },
        { evidence: "verified", source: "page", text: l("From there the drum turns without stopping. The designer gives about 0.3 s for three balls.", "Дальше барабан крутится без остановки. Конструктор указывает около 0,3 с на три мяча.", "Әрі қарай барабан тоқтамай айналады. Конструктор үш допқа шамамен 0,3 с деп көрсетеді.") },
        { evidence: "calculated", source: "cad", text: l("One servo moves the ramp through a belt, 28 to 18 teeth. A second belt swings a stopper into the intake opening at the same time.", "Рампу двигает одно серво через ремень с 28 на 18 зубьев. Второй ремень одновременно вводит упор в проём захвата.", "Еңісті бір серво 28-ден 18-ге тісті белдікпен қозғайды. Екінші белдік сол сәтте жинағыш аузына тіректі енгізеді.") },
      ],
    },
    {
      id: "shooter",
      note: l("One flywheel, moving hood", "Один маховик, подвижная направляющая", "Бір маховик, қозғалмалы бағыттауыш"),
      what: [
        { evidence: "verified", source: "cad", text: l("Two motors without gearboxes turn one 72 mm wheel by equal belts, so it spins as fast as they do. Weights on both sides store energy.", "Два мотора без редукторов крутят одно колесо 72 мм ремнями один к одному, с той же скоростью. Грузы по бокам запасают энергию.", "Редукторсыз екі мотор бір 72 мм дөңгелекті тістері тең белдіктермен, дәл өз жылдамдығымен айналдырады. Екі бүйіріндегі салмақтар энергия жинайды.") },
        { evidence: "calculated", source: "cad", text: l("The hood turns about the axis of the flywheel and has about 26° of travel. If a ball leaves at a right angle to its end, that means 62° above the horizontal at the bottom and 35° at the top.", "Направляющая поворачивается вокруг оси маховика, ход около 26°. Если мяч вылетает под прямым углом к её краю, это 62° к горизонту внизу хода и 35° вверху.", "Бағыттауыш маховик осін айнала бұрылады, жүрісі шамамен 26°. Доп оның шетіне тік бұрышпен шықса, бұл төменде көкжиекке 62°, жоғарыда 35° болады.") },
        { evidence: "verified", source: "code", text: l("A table of ten distances, from 74 to 365 cm, sets wheel power, hood and drum speed. The code fills in the values between the rows.", "Таблица из десяти дистанций, от 74 до 365 см, задаёт мощность маховика, направляющую и скорость барабана. Значения между строками код вычисляет.", "74-тен 365 см-ге дейінгі он қашықтық кестесі маховик қуатын, бағыттауышты және барабан жылдамдығын береді. Жолдар арасындағы мәндерді код есептейді.") },
      ],
    },
    {
      id: "lift",
      note: l("Two rails for the endgame", "Два рельса для конца матча", "Матч соңына арналған екі рельс"),
      what: [
        { evidence: "verified", source: "page", text: l("The endgame lift reaches 38 cm above the ground in about 1.5 s.", "Подъёмник для конца матча достаёт до 38 см над полом примерно за 1,5 с.", "Матч соңындағы көтергіш шамамен 1,5 с ішінде еденнен 38 см биіктікке жетеді.") },
        { evidence: "calculated", source: "cad", text: l("Four servos turn two spools through gears, 40 to 20 teeth. The cords are not drawn. The lift takes no part in the scoring cycle, so here it stands still.", "Четыре серво вращают две катушки через шестерни с 40 на 20 зубьев. Тросы не нарисованы. В цикле бросков подъёмник не участвует, поэтому здесь он неподвижен.", "Төрт серво екі катушканы 40-тан 20-ға тісті тегершіктермен айналдырады. Арқандар сызылмаған. Көтергіш лақтыру цикліне қатыспайды, сондықтан мұнда қозғалмайды.") },
      ],
    },
    {
      id: "control",
      note: l("Camera and two odometry pods", "Камера и два модуля одометрии", "Камера мен екі одометрия модулі"),
      what: [
        { evidence: "verified", source: "cad", text: l("A Limelight camera sits in front of the flywheel and looks ahead. Two odometry pods and a Pinpoint computer track where the robot is.", "Камера Limelight стоит перед маховиком и смотрит вперёд. Два модуля одометрии и вычислитель Pinpoint следят за положением робота.", "Limelight камерасы маховиктің алдында тұрып, алға қарайды. Екі одометрия модулі мен Pinpoint есептегіші роботтың орнын бақылайды.") },
        { evidence: "verified", source: "code", text: l("While the driver holds a trigger, the code keeps the robot turned to the goal. It can still drive in any direction.", "Пока водитель держит курок, код удерживает робота лицом к цели. Ехать при этом можно в любую сторону.", "Жүргізуші түймені басып тұрғанда, код роботты нысанаға қаратып ұстайды. Бұл кезде кез келген бағытқа жүруге болады.") },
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
    l("The drum stands still. Balls roll in and fill its three slots.", "Барабан стоит. Мячи закатываются и занимают три ячейки.", "Барабан қозғалмайды. Доптар домалап кіріп, үш ұяшықты толтырады."),
    l("Sensors read the colours. In this example green has to go first, so the drum brings it to the front.", "Датчики читают цвета. В этом примере зелёный должен лететь первым, и барабан выводит его вперёд.", "Датчиктер түстерді анықтайды. Бұл мысалда жасыл бірінші ұшуы керек, сондықтан барабан оны алға шығарады."),
    l("The whole robot turns to the goal. The hood moves, the flywheel spins up.", "К цели поворачивается весь робот. Направляющая двигается, маховик разгоняется.", "Нысанаға бүкіл робот бұрылады. Бағыттауыш қозғалады, маховик үдейді."),
    l("The drum backs off, the ramp comes down, and the drum wedges the first ball up to the wheel.", "Барабан отходит назад, рампа опускается, и барабан поднимает первый мяч к маховику.", "Барабан кері шегінеді, еңіс түседі, сосын барабан бірінші допты маховикке көтереді."),
    l("The drum turns on without stopping: green, purple, purple.", "Барабан крутится без остановки: зелёный, фиолетовый, фиолетовый.", "Барабан тоқтамай айналады: жасыл, күлгін, күлгін."),
  ],
  decisions: [
    {
      chose: l("Drop the turret", "Отказаться от турели", "Турельден бас тарту"),
      facts: [
        { evidence: "verified", source: "page", text: l("V1 aimed with a turret. From V2 on, the swerve base turns the whole robot instead.", "V1 наводился турелью. Начиная с V2 вместо неё весь робот поворачивает шасси swerve.", "V1 турельмен көздеген. V2-ден бастап оның орнына swerve шассиі бүкіл роботты бұрады.") },
        { evidence: "judgement", text: l("A swerve robot can face the goal and drive anywhere, so it loses little without a turret. It saves the weight and the moving cables. The price: aiming and driving now share the same four wheels.", "Робот на swerve может смотреть на цель и ехать куда угодно, поэтому без турели теряет мало. Зато нет лишнего веса и подвижных кабелей. Цена: наводка и езда теперь делят одни и те же четыре колеса.", "Swerve роботы нысанаға қарап тұрып, кез келген жаққа жүре алады, сондықтан турельсіз аз ұтылады. Артық салмақ та, қозғалатын кабель де жоқ. Бағасы: көздеу мен жүріс енді сол төрт дөңгелекті бөліседі.") },
      ],
    },
    {
      chose: l("Let one drum do three jobs", "Дать одному барабану три задачи", "Бір барабанға үш міндет беру"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("Sorting, storing and feeding cost one motor and one servo.", "Сортировка, хранение и подача обходятся в один мотор и одно серво.", "Сұрыптауға, сақтауға және беруге бір мотор мен бір серво ғана кетеді.") },
        { evidence: "judgement", text: l("The order of balls no longer depends on how they were picked up. But everything passes through one drum: if it jams, the robot neither collects nor shoots.", "Порядок мячей не зависит от того, как их подобрали. Но всё идёт через один барабан: если он заклинит, робот не соберёт и не бросит.", "Доптардың реті қалай жиналғанына байланысты емес. Бірақ бәрі бір барабан арқылы өтеді: ол кептелсе, робот жинай да, лақтыра да алмайды.") },
      ],
    },
    {
      chose: l("Take the weight out", "Убрать лишний вес", "Артық салмақты алып тастау"),
      facts: [
        { evidence: "verified", source: "page", text: l("V3 weighs 11 kg, V2 weighed about 14. The difference came from carbon plates full of pockets, motors without gearboxes and carbon shafts.", "V3 весит 11 кг, V2 весил около 14. Разницу дали карбоновые пластины с вырезами, моторы без редукторов и карбоновые валы.", "V3 салмағы 11 кг, V2 шамамен 14 болған. Айырма ойықтары көп карбон тақталардан, редукторсыз моторлардан және карбон біліктерден шықты.") },
        { evidence: "judgement", text: l("When the robot itself turns to aim, every kilogram saved also makes aiming quicker.", "Когда для наводки поворачивается сам робот, каждый снятый килограмм ускоряет и наводку.", "Көздеу үшін роботтың өзі бұрылатындықтан, әр азайған килограмм көздеуді де жылдамдатады.") },
      ],
    },
  ],
  learned: [
    { evidence: "verified", source: "page", text: l("The designer lists what V1 got wrong: weight, intake geometry, an unreliable drum, a flywheel slow to recover, and tight margins for extension.", "Конструктор перечисляет слабые места V1: вес, геометрия захвата, ненадёжный барабан, медленное восстановление маховика и малый запас по выдвижению.", "Конструктор V1-дің әлсіз жерлерін атайды: салмақ, жинағыш геометриясы, сенімсіз барабан, маховиктің баяу қалпына келуі және ұзаруға қалған аз қор.") },
    { evidence: "verified", source: "page", text: l("In one match at the regionals the robot went completely dead. The designer's note on it: a snapped cable.", "В одном матче на региональном этапе робот полностью отключился. Пометка конструктора: порвался кабель.", "Аймақтық кезеңдегі бір матчта робот мүлде өшіп қалған. Конструктордың белгісі: кабель үзілген.") },
  ],
  reading: [
    { evidence: "verified", source: "page", text: l("V1 was a prototype. It started on mecanum, moved to swerve and carried one flywheel on a turret above a three-slot drum.", "V1 был прототипом. Он начинал на меканумах, перешёл на swerve и нёс один маховик на турели над барабаном с тремя ячейками.", "V1 прототип болған. Ол меканумнан бастап, swerve-ге көшкен, үш ұяшықты барабан үстіндегі турельде бір маховик тұрған.") },
    { evidence: "verified", source: "page", text: l("V2 was the first one built in full and tested in competition. The turret was gone.", "V2 первым построили целиком и проверили на соревнованиях. Турели уже не было.", "V2 — толық жиналып, жарыста сыналған бірінші нұсқа. Онда турель болмаған.") },
    { evidence: "calculated", source: "page", text: l("V3 kept the idea and made it faster. The drum went from about 290 to 500 rpm, 72 % more, and the intake from about 1,150 to 1,500, 30 % more.", "V3 сохранил идею и ускорил её. Барабан: примерно с 290 до 500 об/мин, на 72 % быстрее. Захват: примерно с 1150 до 1500, на 30 %.", "V3 идеяны сақтап, жылдамдатты. Барабан шамамен 290-нан 500 айн/мин-ге, 72 % жылдамырақ. Жинағыш шамамен 1150-ден 1500-ге, 30 % жылдамырақ.") },
    { evidence: "calculated", source: "cad", text: l("All eight motors are used: four to drive, one for the intake, one for the drum, two for the flywheel. Steering, ramp, hood and lift run on ten servos.", "Заняты все восемь моторов: четыре на ход, один на захват, один на барабан, два на маховик. Поворот колёс, рампа, направляющая и подъёмник работают на десяти серво.", "Сегіз мотордың бәрі бос емес: төртеуі жүріске, бірі жинағышқа, бірі барабанға, екеуі маховикке. Дөңгелек бұру, еңіс, бағыттауыш және көтергіш он сервода жұмыс істейді.") },
  ],
  open: [
    { evidence: "calculated", source: "cad", text: l("How fast it drives. The designer gives 900 rpm at the wheels, the teeth in this file give 625. Another set of gears would explain it, but we cannot tell.", "Какова скорость хода. Конструктор указывает 900 об/мин на колёсах, зубья в этом файле дают 625. Это объяснил бы другой набор шестерён, но проверить мы не можем.", "Жүріс жылдамдығы қандай. Конструктор дөңгелекте 900 айн/мин дейді, осы файлдағы тістер 625 береді. Мұны басқа тегершік жинағы түсіндірер еді, бірақ тексере алмаймыз.") },
    { evidence: "untested", text: l("How far the ramp comes down. The code gives servo positions, not degrees. We show 59°: it fits a servo with 270° of range, and the ramp then just clears the blades.", "Насколько опускается рампа. В коде положения серво, а не градусы. Мы показываем 59°: это подходит серво с ходом 270°, и рампа при этом едва не задевает лопасти.", "Еңіс қанша түседі. Кодта градус емес, серво күйлері берілген. Біз 59° көрсетеміз: бұл жүрісі 270° сервоға сәйкес, әрі еңіс қалақтарға сәл ғана тимейді.") },
    { evidence: "calculated", source: "cad", text: l("With one ball already at the back, the next has about 9 mm less room than it needs to reach the other rear slot. Ball or blade must give. The file does not show which.", "Когда один мяч уже сзади, следующему на пути ко второй задней ячейке не хватает около 9 мм. Прогибается либо мяч, либо лопасть. По файлу этого не видно.", "Артында бір доп тұрса, келесісіне екінші артқы ұяшыққа өту үшін шамамен 9 мм жетпейді. Не доп, не қалақ иілуі керек. Файлдан қайсысы екені көрінбейді.") },
    { evidence: "judgement", text: l("The belt of the lower intake roller is not drawn. We turn that roller against the upper ones, because only then does it carry balls inwards.", "Ремень нижнего ролика захвата не нарисован. Мы вращаем этот ролик навстречу верхним: только так он тянет мячи внутрь.", "Төменгі жинағыш роликтің белдігі сызылмаған. Біз оны үстіңгілерге қарсы айналдырамыз: тек сонда ол доптарды ішке тартады.") },
  ],
  mechanical: { level: 3, why: l("Home-made swerve, a drum on bearings and carbon plates cut to size", "Самодельный swerve, барабан на подшипниках и карбоновые пластины по чертежу", "Қолдан жасалған swerve, мойынтіректегі барабан және сызба бойынша кесілген карбон тақталар") },
  software: { level: 3, why: l("Four steered wheels, colour reading, drum order and a hood corrected as it shoots", "Четыре поворотных колеса, чтение цвета, порядок в барабане и поправка направляющей на ходу", "Төрт бұрылмалы дөңгелек, түс анықтау, барабандағы рет және ату кезінде бағыттауышты түзету") },
  results: ["24310/2025"],
  resultsNote: l(
    "These are the team's results for the whole season. The designer lists matches from the regionals and the nationals under V3. Which version played the league meets before that is not stated.",
    "Это результаты команды за весь сезон. Под V3 конструктор приводит матчи регионального и национального этапов. Какая версия играла на встречах лиги до них, не указано.",
    "Бұл — команданың бүкіл маусымдағы нәтижелері. Конструктор V3 бөлімінде аймақтық және ұлттық кезең матчтарын келтіреді. Оған дейінгі лига кездесулерінде қай нұсқа ойнағаны айтылмаған.",
  ),
  rights: {
    kind: "licence",
    name: l("FTC Robot CAD Archive License", "Лицензия FTC Robot CAD Archive", "FTC Robot CAD Archive лицензиясы"),
    text: l(
      "© 2026 Adrian Contraș. You may use, change and show the design for learning, research and other non-commercial purposes. If you pass on a changed version, credit the designer, mark your changes, include the licence or a link to it, and do not suggest that the designer endorses you. Selling is not allowed. MORPH simplified the shapes for the web and left out the anti-slip sheet under the lift plate and the balls drawn for scale.",
      "© 2026 Adrian Contraș. Конструкцию можно использовать, менять и показывать для учёбы, исследований и других некоммерческих целей. Передавая изменённую версию, укажите автора, отметьте изменения, приложите лицензию или ссылку на неё и не создавайте впечатления, что автор вас поддерживает. Продавать нельзя. MORPH упростил формы для веба и убрал противоскользящий лист под плитой подъёмника и мячи, нарисованные для масштаба.",
      "© 2026 Adrian Contraș. Конструкцияны оқу, зерттеу және басқа коммерциялық емес мақсатта қолдануға, өзгертуге және көрсетуге болады. Өзгертілген нұсқаны таратсаңыз, авторын көрсетіңіз, өзгерістерді белгілеңіз, лицензияны не оған сілтемені қосыңыз және автор сізді қолдайды деген әсер қалдырмаңыз. Сатуға болмайды. MORPH веб үшін пішіндерді ықшамдап, көтергіш тақтасының астындағы сырғанамайтын парақ пен масштаб үшін сызылған доптарды алып тастады.",
    ),
    url: `${ARCHIVE}/blob/main/LICENSE.md`,
  },
  shows: { "active-sorting": ["sorting"], "indexed-feed": ["sorting", "feed"], "fixed-shooter": ["shooter"], "adjustable-hood": ["shooter"], "roller-intake": ["intake"], swerve: ["drivetrain"] },
  sources: {
    page: { title: "Sideswipe V1, V2 and V3, project pages", by: "Adrian Contraș, FTC 24310 EXOROS", url: PAGE },
    cad: { title: "Sideswipe V3, STEP file", by: "Adrian Contraș, FTC 24310 EXOROS", url: `${ARCHIVE}/releases/tag/sideswipe-v3`, date: "2026-09-11" },
    code: { title: "DeCodE, robot code", by: "FTC 24310 EXOROS", url: "https://github.com/exorosFTC/DeCodE", date: "2026-03-14" },
  },
};
