import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const THREAD = "https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608";

export const overturn: Robot = {
  slug: "overturn-16095",
  name: "Overturn",
  revision: l("After the Shanghai qualifier", "После отборочных в Шанхае", "Шанхай іріктеуінен кейін"),
  teams: [{ number: 16095, name: "Fat Dragon" }],
  school: "The High School Affiliated to Renmin University of China",
  place: l("Beijing, China", "Пекин, Китай", "Бейжің, Қытай"),
  season: "biobuzz",
  shelf: "current",
  published: "2026-11-22",
  retrieved: "2026-12-25",
  thesis: l("One kind of ball, done well", "Один вид мяча, зато надёжно", "Доптың бір түрі, бірақ сенімді"),
  intro: l(
    "Fat Dragon built this robot for POLLEN only. It picks up at the front, throws over its back, and turns as a whole to aim.",
    "Fat Dragon построила робота только для POLLEN. Он собирает спереди, бросает через спину и целится всем корпусом.",
    "Fat Dragon бұл роботты тек POLLEN үшін жасады. Ол алдынан жинап, арқасынан асыра лақтырады, көздеу үшін тұтас бұрылады.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "pollen", hardware: ["single", "servo"],
    sorting: "none", storage: "queue", feed: "gate", status: "unknown", evidence: "team-and-cad",
  },
  tags: { drive: "mecanum", launcher: "fixed", hood: "servo", intake: "roller-arm", strategy: "one" },
  motors: 8,
  servos: 5,
  holds: l("4 balls, held to that by software", "4 мяча, предел держит программа", "4 доп, шекті бағдарлама ұстайды"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum, a motor on each wheel", "Меканум, мотор на каждом колесе", "Меканум, әр дөңгелекте мотор"),
      what: [
        { evidence: "verified", source: "code", text: l("Mecanum with one motor per wheel. Odometry pods and a Pinpoint track position, a Limelight corrects it.", "Меканум, по мотору на колесо. Положение считают одометры и Pinpoint, поправляет Limelight.", "Меканум, әр дөңгелекте мотор. Орынды одометр мен Pinpoint есептейді, Limelight түзетеді.") },
        { evidence: "verified", source: "code", text: l("Top speeds tuned in the code: 2.15 m/s forward, 1.74 m/s sideways.", "Предельные скорости в коде: 2,15 м/с вперёд, 1,74 м/с вбок.", "Кодтағы ең жоғары жылдамдық: алға 2,15 м/с, бүйірге 1,74 м/с.") },
        { evidence: "calculated", source: "cad", text: l("Belts gear each motor down 8.33:1. Counted in teeth: 16 to 80, then 30 to 50.", "Ремни понижают обороты каждого мотора в 8,33 раза. По зубьям: с 16 на 80, затем с 30 на 50.", "Белдіктер әр мотордың айналымын 8,33 есе төмендетеді. Тіс саны бойынша: 16-дан 80-ге, сосын 30-дан 50-ге.") },
      ],
    },
    {
      id: "intake",
      note: l("One motor, balls are counted", "Один мотор, мячи считаются", "Бір мотор, доптар саналады"),
      what: [
        { evidence: "verified", source: "cad", text: l("Two rows of rollers behind each other. The front one spans almost the full width.", "Два ряда роликов друг за другом. Передний занимает почти всю ширину.", "Бірінің артында бірі тұрған екі қатар ролик. Алдыңғысы ені бойынша түгелге жуық.") },
        { evidence: "verified", source: "code", text: l("One motor. A colour sensor measures distance and counts the balls going in.", "Один мотор. Датчик цвета измеряет расстояние и считает входящие мячи.", "Бір мотор. Түс датчигі қашықтықты өлшеп, кірген доптарды санайды.") },
      ],
    },
    {
      id: "arm",
      note: l("Two servos reach into a FLOWER", "Два серво тянутся к FLOWER", "Екі серво FLOWER-ге созылады"),
      what: [
        { evidence: "verified", source: "code", text: l("A separate arm on two servos empties a FLOWER. The autonomous program empties two.", "Отдельный рычаг на двух серво опустошает FLOWER. Автономная программа опустошает две.", "Екі серводағы бөлек иінтірек FLOWER-ді босатады. Автономды бағдарлама екеуін босатады.") },
        { evidence: "calculated", source: "cad", text: l("Each servo moves it through a four-bar linkage. In the CAD the arm folds up by about 110° before it meets the camera mount.", "Каждое серво двигает его через четырёхзвенный механизм. В CAD рычаг поднимается примерно на 110°, дальше мешает крепление камеры.", "Әр серво оны төртбуынды механизм арқылы қозғайды. CAD-та иінтірек шамамен 110° көтеріледі, әрі қарай камера бекіткіші кедергі.") },
        { evidence: "calculated", source: "cad", text: l("Folded, the robot is 423 mm long and fits the 457 mm start limit. With the arm out it is 525 mm.", "Со сложенным рычагом длина робота 423 мм, это меньше стартовых 457 мм. С опущенным — 525 мм.", "Иінтірек жиналғанда робот ұзындығы 423 мм, бастапқы 457 мм шегіне сияды. Түсірілгенде — 525 мм.") },
      ],
    },
    {
      id: "feed",
      note: l("Transfer motor and a gate", "Мотор подачи и заслонка", "Беру моторы мен қақпақша"),
      what: [
        { evidence: "verified", source: "cad", text: l("The balls climb in an S: up behind the first pair of wheels, then in front of the second. Two equal gears make the second pair turn the other way.", "Мячи поднимаются буквой S: позади первой пары колёс, затем впереди второй. Две одинаковые шестерни заставляют вторую пару крутиться в обратную сторону.", "Доптар S тәрізді көтеріледі: бірінші жұп дөңгелектің артымен, сосын екіншісінің алдымен. Екі бірдей тегершік екінші жұпты кері айналдырады.") },
        { evidence: "verified", source: "code", text: l("One motor moves the balls and a servo gate holds them back. To shoot, the gate opens, the motor backs up for 0.1 s to free the first ball, then feeds.", "Мячи двигает один мотор, удерживает заслонка на серво. Для броска заслонка открывается, мотор 0,1 с крутит назад, чтобы освободить первый мяч, и начинает подачу.", "Доптарды бір мотор қозғайды, серводағы қақпақша ұстап тұрады. Лақтыру үшін қақпақша ашылып, мотор бірінші допты босату үшін 0,1 с кері айналады да, береді.") },
      ],
    },
    {
      id: "shooter",
      note: l("Two motors, hood on a servo", "Два мотора, направляющая на серво", "Екі мотор, серводағы бағыттауыш"),
      what: [
        { evidence: "verified", source: "code", text: l("A fixed flywheel on two motors. It faces backwards, so the robot turns its back to the HIVE.", "Неподвижный маховик на двух моторах. Он смотрит назад, поэтому к HIVE робот поворачивается спиной.", "Екі мотордағы бекітілген маховик. Ол артқа қарайды, сондықтан робот HIVE-ға арқасымен бұрылады.") },
        { evidence: "calculated", source: "cad", text: l("A servo drives the hood along a toothed arc centred on the flywheel. The arc lets it rise by about 34°.", "Серво двигает направляющую по зубчатой дуге с центром на оси маховика. Дуга позволяет поднять её примерно на 34°.", "Серво бағыттауышты центрі маховик осінде жатқан тісті доғамен жылжытады. Доға оны шамамен 34° көтеруге мүмкіндік береді.") },
        { evidence: "verified", source: "code", text: l("The shot is allowed once wheel speed is within 2% of the target.", "Бросок разрешён, когда скорость маховика отличается от цели не больше чем на 2%.", "Маховик жылдамдығы мақсаттан 2%-дан аспай ауытқығанда ғана лақтыруға рұқсат.") },
      ],
    },
  ],
  cycle: [
    l("The intake pulls POLLEN in. A sensor counts each one.", "Захват втягивает POLLEN. Датчик считает каждый мяч.", "Жинағыш POLLEN-ді тартады. Датчик әрқайсысын санайды."),
    l("At four balls the intake runs backwards, so a fifth cannot enter.", "На четвёртом мяче захват крутится назад, чтобы пятый не вошёл.", "Төрт доптан кейін жинағыш кері айналады, бесіншісі кірмейді."),
    l("The robot turns its back to the goal. The hood moves to suit the distance.", "Робот поворачивается к цели спиной. Направляющая сдвигается под дистанцию.", "Робот нысанаға арқасымен бұрылады. Бағыттауыш қашықтыққа қарай жылжиды."),
    l("The gate opens and the transfer pushes the balls up.", "Заслонка открывается, подача толкает мячи вверх.", "Қақпақша ашылып, беру жүйесі доптарды жоғары итереді."),
    l("Balls pass under the flywheel and leave over the back.", "Мячи проходят под маховиком и вылетают через спину.", "Доптар маховиктің астынан өтіп, арқадан асыра ұшады."),
  ],
  decisions: [
    {
      chose: l("POLLEN only, to begin with", "Сначала только POLLEN", "Алдымен тек POLLEN"),
      facts: [{ evidence: "verified", source: "plan", text: l("The team planned a reliable POLLEN robot for the qualifier. Sorting and both sizes were left for the national championship.", "Команда запланировала для отборочных надёжного робота под POLLEN. Сортировку и оба размера отложили до национального чемпионата.", "Команда іріктеуге сенімді POLLEN роботын жоспарлады. Сұрыптау мен екі өлшемді ұлттық чемпионатқа қалдырды.") }],
    },
    {
      chose: l("A fixed shooter with a hood that moves", "Неподвижный шутер, подвижная направляющая", "Бекітілген атқыш, қозғалмалы бағыттауыш"),
      facts: [
        { evidence: "verified", source: "code", text: l("A table of ten distances, from 0.58 to 2.16 m, sets wheel speed and hood angle.", "Скорость маховика и угол направляющей задаёт таблица из десяти дистанций от 0,58 до 2,16 м.", "Маховик жылдамдығы мен бағыттауыш бұрышын 0,58–2,16 м аралығындағы он қашықтық кестесі береді.") },
        { evidence: "calculated", source: "code", text: l("Four drive, one intake, one transfer and two flywheel motors already make eight, the FTC limit.", "Четыре мотора шасси, один захвата, один подачи и два маховика — уже восемь, предел FTC.", "Төрт жүріс, бір жинағыш, бір беру, екі маховик моторы — қазірдің өзінде сегіз, FTC шегі.") },
      ],
    },
    {
      chose: l("Throwing over the back, with topspin", "Бросок через спину с прямым вращением", "Арқадан асыра, алға айналдырып лақтыру"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("The flywheel sits above the ball on its way out, so the ball leaves with topspin.", "Маховик проходит над мячом, поэтому мяч вылетает с прямым вращением.", "Маховик доптың үстінен өтеді, сондықтан доп алға айналып ұшады.") },
        { evidence: "judgement", text: l("The price is a longer path: the balls travel from the front to the back of the robot and change direction twice.", "Цена — длинный путь: мячи идут через всего робота спереди назад и дважды меняют направление.", "Бағасы — ұзақ жол: доптар роботтың алдынан артына дейін өтіп, бағытын екі рет өзгертеді.") },
      ],
    },
    {
      chose: l("Software keeps the limit of four", "Предел в четыре мяча держит программа", "Төрт доп шегін бағдарлама ұстайды"),
      facts: [{ evidence: "verified", source: "code", text: l("The count goes up when a ball comes closer than 2.0 cm and down when it is past 2.5 cm.", "Счёт растёт, когда мяч ближе 2,0 см, и уменьшается, когда он дальше 2,5 см.", "Доп 2,0 см-ден жақындағанда сан өседі, 2,5 см-ден алыстағанда кемиді.") }],
    },
  ],
  learned: [
    { evidence: "verified", source: "plan", text: l("Early tests suggested that backspin costs points, so they went looking for topspin instead of repeating last season's shooter.", "Первые тесты показали, что обратное вращение отнимает очки. Вместо прошлогоднего шутера команда стала искать прямое вращение.", "Алғашқы сынақтар кері айналу ұпай алатынын көрсетті. Команда өткен маусымның атқышын қайталамай, алға айналуды іздеді.") },
    { evidence: "verified", source: "code", text: l("Driving a path well did not mean aiming well. The first camera aim kept swinging and was switched off.", "Точная езда по траектории не означала точного наведения. Первая наводка по камере раскачивалась, и её отключили.", "Траекториямен жақсы жүру жақсы көздеуді білдірмеді. Алғашқы камералық көздеу тербеліп, өшірілді.") },
    { evidence: "verified", source: "test", text: l("Two sister teams first built one test robot with easily changed plates to try intake, turret and shooter together.", "Две команды-сестры сначала построили одного тестового робота со сменными пластинами, чтобы проверить захват, турель и шутер вместе.", "Екі әпкелі-сіңлілі команда алдымен тақталары оңай ауысатын бір сынақ роботын жасап, жинағыш, турель және атқышты бірге тексерді.") },
  ],
  reading: [
    { evidence: "judgement", text: l("Compare it with ENEL: the same four motors that ENEL spends on intake and flywheel buy Overturn a separate transfer, but no turret.", "Сравните с ENEL: из тех же четырёх моторов Overturn получает отдельную подачу, но остаётся без турели.", "ENEL-мен салыстырыңыз: сол төрт мотордан Overturn бөлек беру жүйесін алады, бірақ турелі жоқ.") },
    { evidence: "judgement", text: l("A push on the chassis also moves the shot, because chassis and shooter turn as one.", "Толчок в шасси сбивает и бросок: шасси и шутер поворачиваются вместе.", "Шассиді итеру лақтыруды да бұзады: шасси мен атқыш бірге бұрылады.") },
  ],
  open: [
    { evidence: "untested", text: l("The code is newer than the CAD, so details can differ. The CAD shows the servo of the gate but not its flap.", "Код новее CAD, поэтому детали могут отличаться. В CAD есть серво заслонки, но нет самой створки.", "Код CAD-тан жаңарақ, сондықтан бөлшектері өзгеше болуы мүмкін. CAD-та қақпақшаның сервосы бар, бірақ жапқышы жоқ.") },
    { evidence: "verified", source: "cad", text: l("The team drew a 92 mm ball inside the robot. That is the size of a NECTAR, although this version was planned for POLLEN.", "Внутри робота команда нарисовала мяч 92 мм. Это размер NECTAR, хотя эта версия задумана под POLLEN.", "Команда робот ішіне 92 мм доп салған. Бұл NECTAR өлшемі, бірақ бұл нұсқа POLLEN үшін жоспарланған.") },
  ],
  mechanical: { level: 2, why: l("Common parts, no turret, one moving hood and one arm", "Обычные детали, без турели, одна подвижная направляющая и один рычаг", "Қарапайым бөлшектер, турель жоқ, бір қозғалмалы бағыттауыш, бір иінтірек") },
  software: { level: 3, why: l("Camera correction, heading lock, shot table and ball counting", "Поправка по камере, удержание курса, таблица бросков и счёт мячей", "Камера түзетуі, бағытты ұстау, лақтыру кестесі және доп санау") },
  results: ["16095/2026"],
  rights: {
    kind: "statement",
    name: l("Called open source by the team", "Команда называет CAD открытым", "Команда CAD-ты ашық деп атайды"),
    text: l("The release poster says the CAD is open source. No licence is named and nothing is said about reposting, so treat this copy as shown for study and use the team's own link.", "На постере релиза сказано, что CAD открыт. Лицензия не указана, о повторной публикации ничего не сказано. Считайте эту копию учебной и пользуйтесь ссылкой команды.", "Шығарылым постерінде CAD ашық делінген. Лицензия аталмаған, қайта жариялау туралы айтылмаған. Бұл көшірмені оқу үшін деп санап, команданың сілтемесін қолданыңыз."),
    url: `${THREAD}/5`,
  },
  shows: { "fixed-shooter": ["shooter"], "adjustable-hood": ["shooter"], "roller-intake": ["intake"], "flower-intake": ["arm"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: {
    cad: { title: "Overturn, Onshape document", by: "FTC 16095 Fat Dragon", url: "https://cad.onshape.com/documents/40637a2b9fc2c8edd36e3ea8/w/b5d09ae35a489304447fe2a9/e/4484509e8693031c2f17779a", date: "2026-11-22" },
    code: { title: "Build thread, code release", by: "FTC 16095 Fat Dragon", url: `${THREAD}/20`, date: "2026-12-03" },
    plan: { title: "Build thread, season plan", by: "FTC 12527 and 16095", url: `${THREAD}/2`, date: "2026-10-25" },
    test: { title: "Build thread, test robot", by: "FTC 12527 and 16095", url: `${THREAD}/4`, date: "2026-11-06" },
  },
};
