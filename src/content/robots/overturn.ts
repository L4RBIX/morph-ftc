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
  published: "2026-11-22",
  retrieved: "2026-12-25",
  thesis: l("One kind of ball, done well", "Один вид мяча, зато надёжно", "Доптың бір түрі, бірақ сенімді"),
  intro: l(
    "Fat Dragon built this robot for POLLEN only. A fixed shooter with a moving hood throws it, and the whole robot turns to aim.",
    "Fat Dragon построила робота только для POLLEN. Бросает неподвижный шутер с подвижной направляющей, а целится весь робот.",
    "Fat Dragon бұл роботты тек POLLEN үшін жасады. Бағыттауышы қозғалатын бекітілген атқыш лақтырады, ал көздеу үшін бүкіл робот бұрылады.",
  ),
  tags: { drive: "mecanum", launcher: "fixed", hood: "servo", intake: "roller-arm", strategy: "one" },
  motors: 8,
  servos: null,
  holds: l("4 balls, held to that by software", "4 мяча, предел держит программа", "4 доп, шекті бағдарлама ұстайды"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum, a motor on each wheel", "Меканум, мотор на каждом колесе", "Меканум, әр дөңгелекте мотор"),
      what: [
        { evidence: "verified", source: "code", text: l("Mecanum with one motor per wheel. Odometry pods and a Pinpoint track position, a Limelight corrects it.", "Меканум, по мотору на колесо. Положение считают одометры и Pinpoint, поправляет Limelight.", "Меканум, әр дөңгелекте мотор. Орынды одометр мен Pinpoint есептейді, Limelight түзетеді.") },
        { evidence: "verified", source: "code", text: l("Top speeds tuned in the code: 2.15 m/s forward, 1.74 m/s sideways.", "Предельные скорости в коде: 2,15 м/с вперёд, 1,74 м/с вбок.", "Кодтағы ең жоғары жылдамдық: алға 2,15 м/с, бүйірге 1,74 м/с.") },
      ],
    },
    {
      id: "intake",
      note: l("One motor, balls are counted", "Один мотор, мячи считаются", "Бір мотор, доптар саналады"),
      what: [
        { evidence: "verified", source: "code", text: l("One motor. A colour sensor measures distance and counts the balls going in.", "Один мотор. Датчик цвета измеряет расстояние и считает входящие мячи.", "Бір мотор. Түс датчигі қашықтықты өлшеп, кірген доптарды санайды.") },
      ],
    },
    {
      id: "arm",
      note: l("Two servos reach into a FLOWER", "Два серво тянутся к FLOWER", "Екі серво FLOWER-ге созылады"),
      what: [{ evidence: "verified", source: "code", text: l("A separate arm on two servos empties a FLOWER. The autonomous program empties two.", "Отдельный рычаг на двух серво опустошает FLOWER. Автономная программа опустошает две.", "Екі серводағы бөлек иінтірек FLOWER-ді босатады. Автономды бағдарлама екеуін босатады.") }],
    },
    {
      id: "feed",
      note: l("Transfer motor and a gate", "Мотор подачи и заслонка", "Беру моторы мен қақпақша"),
      what: [{ evidence: "verified", source: "code", text: l("One motor moves the balls and a servo gate holds them back. To shoot, the gate opens, the motor backs up for 0.1 s to free the first ball, then feeds.", "Мячи двигает один мотор, удерживает заслонка на серво. Для броска заслонка открывается, мотор 0,1 с крутит назад, чтобы освободить первый мяч, и начинает подачу.", "Доптарды бір мотор қозғайды, серводағы қақпақша ұстап тұрады. Лақтыру үшін қақпақша ашылып, мотор бірінші допты босату үшін 0,1 с кері айналады да, береді.") }],
    },
    {
      id: "shooter",
      note: l("Two motors, hood on a servo", "Два мотора, направляющая на серво", "Екі мотор, серводағы бағыттауыш"),
      what: [
        { evidence: "verified", source: "code", text: l("A fixed flywheel on two motors. A servo tilts the hood.", "Неподвижный маховик на двух моторах. Направляющую наклоняет серво.", "Екі мотордағы бекітілген маховик. Бағыттауышты серво еңкейтеді.") },
        { evidence: "verified", source: "code", text: l("The shot is allowed once wheel speed is within 2% of the target.", "Бросок разрешён, когда скорость маховика отличается от цели не больше чем на 2%.", "Маховик жылдамдығы мақсаттан 2%-дан аспай ауытқығанда ғана лақтыруға рұқсат.") },
      ],
    },
  ],
  cycle: [
    l("The intake pulls POLLEN in. A sensor counts each one.", "Захват втягивает POLLEN. Датчик считает каждый мяч.", "Жинағыш POLLEN-ді тартады. Датчик әрқайсысын санайды."),
    l("At four balls the intake runs backwards, so a fifth cannot enter.", "На четвёртом мяче захват крутится назад, чтобы пятый не вошёл.", "Төрт доптан кейін жинағыш кері айналады, бесіншісі кірмейді."),
    l("The whole robot turns. The hood tilts to suit the distance.", "Поворачивается весь робот. Направляющая наклоняется под дистанцию.", "Бүкіл робот бұрылады. Бағыттауыш қашықтыққа қарай еңкейеді."),
    l("The gate opens and the transfer pushes the balls up.", "Заслонка открывается, подача толкает мячи вверх.", "Қақпақша ашылып, беру жүйесі доптарды жоғары итереді."),
    l("Two motors hold the flywheel at speed while the balls go.", "Два мотора держат скорость маховика, пока вылетают мячи.", "Доптар ұшқанда екі мотор маховик жылдамдығын ұстап тұрады."),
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
  open: [{ evidence: "untested", text: l("The code is newer than the CAD, so details can differ.", "Код новее CAD, поэтому детали могут отличаться.", "Код CAD-тан жаңарақ, сондықтан бөлшектері өзгеше болуы мүмкін.") }],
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
