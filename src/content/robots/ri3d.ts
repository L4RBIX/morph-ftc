import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://wxyz19705.xyz/seasons/2027-en.html";

export const ri3d: Robot = {
  slug: "ri3d-19705",
  name: "Ri3D",
  revision: l("CAD exported 17 September 2026", "Экспорт CAD от 17 сентября 2026", "CAD экспорты, 2026 ж. 17 қыркүйек"),
  teams: [{ number: 19705, name: "WXYZ" }],
  place: l("Beijing, China", "Пекин, Китай", "Бейжің, Қытай"),
  season: "biobuzz",
  shelf: "starter",
  published: "2026-11-26",
  retrieved: "2026-12-25",
  thesis: l("Three days, one path for the ball", "Три дня и один путь для мяча", "Үш күн және допқа бір жол"),
  intro: l(
    "WXYZ built this robot within 72 hours of the season's rules coming out. It takes only POLLEN and turns its whole shooter to aim. Two months later the same team had VESPA, so here you can see what they kept and what they changed.",
    "WXYZ построила этого робота за 72 часа после выхода правил сезона. Он берёт только POLLEN и для наводки поворачивает весь шутер. Через два месяца у той же команды была готова VESPA, и здесь видно, что она сохранила, а что изменила.",
    "WXYZ бұл роботты маусым ережелері шыққаннан кейін 72 сағатта жасады. Ол тек POLLEN алады, көздеу үшін бүкіл атқышты бұрады. Екі айдан кейін сол командада VESPA дайын болды, сондықтан мұнда не қалғаны, не өзгергені көрінеді.",
  ),
  profile: {
    aim: "limited", travel: { degrees: 200, source: "cad" }, launch: "pollen", hardware: ["single", "roller", "fixed"],
    sorting: "none", storage: "queue", feed: "gate", status: "prototype", evidence: "cad",
  },
  tags: { drive: "mecanum", launcher: "turret", hood: "fixed", intake: "roller", strategy: "one" },
  motors: 7,
  servos: 5,
  holds: l("Not stated. Four fit in the CAD", "Не указано. В CAD помещаются 4", "Көрсетілмеген. CAD-қа 4 доп сияды"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum, gear motors, 1:1 belts", "Меканум, моторы с редуктором, ремни 1:1", "Меканум, редукторлы моторлар, 1:1 белдік"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Four gear motors lie low in the middle. A belt runs from each to its wheel, with 24 teeth at both ends. It only carries the power across: 1:1.", "Четыре мотора с редуктором лежат внизу посередине. От каждого к своему колесу идёт ремень, на обоих концах по 24 зуба. Он только передаёт вращение: 1:1.", "Редукторлы төрт мотор төменде, ортада жатыр. Әрқайсысынан өз дөңгелегіне белдік барады, екі ұшында да 24 тістен. Ол айналысты тек жеткізеді: 1:1.") },
        { evidence: "verified", source: "cad", text: l("104 mm mecanum wheels with soft rollers. VESPA uses the same ones.", "Колёса меканум 104 мм с мягкими роликами. На VESPA стоят такие же.", "Жұмсақ роликті 104 мм меканум дөңгелектер. VESPA-да да дәл осындай.") },
      ],
    },
    {
      id: "intake",
      note: l("Eight soft wheels on one shaft", "Восемь мягких колёс на одном валу", "Бір біліктегі сегіз жұмсақ дөңгелек"),
      what: [
        { evidence: "calculated", source: "cad", text: l("The wheels are 50 mm across and turn 69 mm above the floor. A POLLEN is 71 mm and gets a light squeeze. A NECTAR is 91 mm and does not fit under them.", "Диаметр колёс 50 мм, они крутятся в 69 мм над полом. POLLEN, 71 мм, слегка сжимается. NECTAR, 91 мм, под ними не проходит.", "Дөңгелектердің диаметрі 50 мм, олар еденнен 69 мм биіктікте айналады. 71 мм POLLEN сәл қысылады. 91 мм NECTAR олардың астынан өтпейді.") },
        { evidence: "verified", source: "fun", text: l("The announcement of the robot names a custom moulded intake. The team shares mould files for silicone wheels on its site.", "В анонсе робота упомянут захват собственной отливки. Файлы форм для силиконовых колёс команда выложила на своём сайте.", "Робот туралы хабарландыруда жинағыш арнайы құйылғаны айтылған. Силикон дөңгелектің қалып файлдарын команда өз сайтына салған.") },
      ],
    },
    {
      id: "feed",
      note: l("One motor, four shafts, one gate", "Один мотор, четыре вала, одна заслонка", "Бір мотор, төрт білік, бір қақпақша"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Equal 43-tooth pulleys link the intake roller to three shafts with paddles. One bare motor turns all four at the same speed. Neighbouring shafts are always 60 mm apart, so one belt size fits everywhere.", "Одинаковые шкивы на 43 зуба связывают ролик захвата с тремя валами с лопастями. Один мотор без редуктора крутит все четыре с одной скоростью. Между соседними валами всюду 60 мм, поэтому хватает одного размера ремня.", "43 тісті бірдей шкивтер жинағыш ролигін қалақтары бар үш білікпен байланыстырады. Редукторсыз бір мотор төртеуін бірдей жылдамдықпен айналдырады. Көрші біліктердің арасы барлық жерде 60 мм, сондықтан белдіктің бір өлшемі жетеді.") },
        { evidence: "calculated", source: "cad", text: l("The walls of the channel curve around those shafts and leave 67 to 70 mm. A POLLEN is pressed by 1 to 4 mm all the way up.", "Стенки канала идут по дуге вокруг этих валов и оставляют 67–70 мм. POLLEN сжат на 1–4 мм на всём пути наверх.", "Арна қабырғалары осы біліктерді доғамен айналып, 67–70 мм орын қалдырады. POLLEN жоғарыға дейін 1–4 мм қысылып отырады.") },
        { evidence: "judgement", text: l("A small servo holds a finger in the way, just below the turret. We read it as the gate that keeps the balls back. About 6° is enough to let one through.", "Маленькое серво держит палец на пути мяча, прямо под турелью. Мы читаем это как заслонку, которая задерживает мячи. Чтобы пропустить мяч, хватает поворота примерно на 6°.", "Кішкентай серво доп жолында, турельдің дәл астында саусақ ұстап тұрады. Біз мұны доптарды тоқтататын қақпақша деп түсінеміз. Допты өткізуге шамамен 6° бұрылу жеткілікті.") },
      ],
    },
    {
      id: "turret",
      note: l("The whole shooter turns", "Поворачивается весь шутер", "Бүкіл атқыш бұрылады"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Flywheel, upper roller and both their motors stand on the turning plate. Balls come up through the middle of its gear, an opening of 80 mm.", "Маховик, верхний ролик и оба их мотора стоят на поворотной пластине. Мячи поднимаются через середину её шестерни, через отверстие 80 мм.", "Маховик, жоғарғы ролик және екеуінің моторлары бұрылатын тақтада тұр. Доптар оның тегершігінің ортасындағы 80 мм тесіктен көтеріледі.") },
        { evidence: "calculated", source: "cad", text: l("60 teeth on the servo, 90 on the turret: one degree of servo gives two thirds of a degree of aim. A second servo is drawn on the other side, without its gear.", "На серво 60 зубьев, на турели 90: градус серво даёт две трети градуса наводки. С другой стороны нарисовано второе серво, но без шестерни.", "Сервода 60 тіс, турельде 90: сервоның бір градусы турельді градустың үштен екісіне бұрады. Екінші жағында тағы бір серво сызылған, бірақ тегершігі жоқ.") },
        { evidence: "calculated", source: "cad", text: l("In the CAD it turns about 100° each way. After that a motor meets a side plate.", "В CAD она поворачивается примерно на 100° в каждую сторону. Дальше мотор упирается в боковую пластину.", "CAD-та ол әр жаққа шамамен 100° бұрылады. Одан әрі мотор бүйір тақтасына тіреледі.") },
      ],
    },
    {
      id: "shooter",
      note: l("A flywheel and a small roller above", "Маховик и малый ролик над ним", "Маховик және үстіндегі кіші ролик"),
      what: [
        { evidence: "calculated", source: "cad", text: l("A 78 mm flywheel drives the ball up along a curved wall. At the top a 42 mm roller touches it from the other side. Each has its own motor. The flywheel turns at 0.8 of its motor's speed: 40 teeth to 50.", "Маховик 78 мм гонит мяч вверх вдоль изогнутой стенки. Наверху с другой стороны его касается ролик 42 мм. У каждого свой мотор. Маховик крутится в 0,8 скорости мотора: с 40 зубьев на 50.", "78 мм маховик допты иілген қабырға бойымен жоғары айдайды. Жоғарыда екінші жағынан оған 42 мм ролик тиеді. Әрқайсысының өз моторы бар. Маховик мотор жылдамдығының 0,8 бөлігімен айналады: 40 тістен 50 тіске.") },
        { evidence: "calculated", source: "cad", text: l("The squeeze is light, about 1 mm. The ball leaves at about 60°, and nothing in the CAD can change that angle.", "Сжатие слабое, около 1 мм. Мяч вылетает под углом около 60°, и ничто в CAD не может изменить этот угол.", "Қысу аз, шамамен 1 мм. Доп шамамен 60° бұрышпен ұшады, CAD-та бұл бұрышты өзгертетін ештеңе жоқ.") },
        { evidence: "judgement", text: l("Two motors mean two speeds. Changing one against the other should change how the ball spins in flight.", "Два мотора — это две скорости. Если менять одну относительно другой, должно меняться и вращение мяча в полёте.", "Екі мотор — екі жылдамдық. Бірін екіншісіне қарай өзгертсе, доптың ұшқандағы айналуы да өзгеруі керек.") },
      ],
    },
    {
      id: "flap",
      note: l("A wide bar on two servos", "Широкая планка на двух серво", "Екі серводағы кең тақта"),
      what: [
        { evidence: "calculated", source: "cad", text: l("A wedge-shaped bar, 304 mm wide, swings on two arms in front of the robot. In the CAD it can fold back over the intake and come right down to the floor, more than 100° in all.", "Перед роботом на двух рычагах качается клиновидная планка шириной 304 мм. В CAD она может сложиться назад над захватом и опуститься до самого пола, всего больше 100°.", "Робот алдында екі иінтіректе ені 304 мм сына тәрізді тақта қозғалады. CAD-та ол артқа, жинағыштың үстіне жиналып, еденге дейін түсе алады, барлығы 100°-тан астам.") },
        { evidence: "calculated", source: "cad", text: l("As drawn the robot is 476 mm long, more than the 457 mm start limit. With the bar folded it is 420 mm.", "Как нарисовано, длина робота 476 мм, это больше стартовых 457 мм. Со сложенной планкой — 420 мм.", "Сызылған күйінде робот ұзындығы 476 мм, бұл бастапқы 457 мм шегінен артық. Тақта жиналғанда — 420 мм.") },
        { evidence: "judgement", text: l("Each servo carries a grooved spool, so a cord probably pulls the arm up. No cord is drawn.", "На каждом серво стоит катушка с канавкой. Скорее всего, рычаг поднимает шнур, но в файле его нет.", "Әр сервода ойығы бар катушка тұр. Иінтіректі бау көтеретін болуы керек, бірақ файлда бау жоқ.") },
      ],
    },
    {
      id: "lift",
      note: l("Slides with nothing mounted", "Направляющие, на которых ничего нет", "Үстінде ештеңе жоқ сырғытпалар"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Two pairs of slides, 400 mm long, stand at the back and lean back by 10°. Nothing is mounted on them, and no motor or cord leads to them.", "Сзади стоят две пары телескопических направляющих длиной 400 мм с наклоном назад 10°. На них ничего не закреплено, к ним не идёт ни мотор, ни шнур.", "Артында ұзындығы 400 мм екі жұп сырғытпа 10° артқа еңкейіп тұр. Оларға ештеңе бекітілмеген, мотор да, бау да бармайды.") },
      ],
    },
  ],
  cycle: [
    l("The roller pulls POLLEN in under the raised bar.", "Ролик втягивает POLLEN под поднятой планкой.", "Ролик POLLEN-ді көтерулі тақтаның астынан тартады."),
    l("Four balls wait in line at the gate. The bar can fold back.", "Четыре мяча ждут в ряд перед заслонкой. Планка может сложиться назад.", "Төрт доп қақпақша алдында қатарда күтеді. Тақта артқа жинала алады."),
    l("A servo turns the ring, and the whole shooter goes with it.", "Серво поворачивает кольцо, а с ним и весь шутер.", "Серво сақинаны бұрады, онымен бірге бүкіл атқыш бұрылады."),
    l("The gate opens. Paddles push the balls up through the ring.", "Заслонка открывается. Лопасти толкают мячи вверх сквозь кольцо.", "Қақпақша ашылады. Қалақтар доптарды сақина арқылы жоғары итереді."),
    l("The flywheel drives each ball along the wall and out at about 60°.", "Маховик гонит каждый мяч вдоль стенки и выбрасывает под углом около 60°.", "Маховик әр допты қабырға бойымен айдап, шамамен 60° бұрышпен шығарады."),
  ],
  decisions: [
    {
      chose: l("One size of ball", "Один размер мяча", "Доптың бір өлшемі"),
      facts: [
        { evidence: "calculated", source: "cad", text: l("The ball channel is 74 mm wide. POLLEN fits, NECTAR does not.", "Ширина канала для мячей 74 мм. POLLEN проходит, NECTAR нет.", "Доп арнасының ені 74 мм. POLLEN өтеді, NECTAR өтпейді.") },
        { evidence: "judgement", text: l("With one size there is nothing to sort. One path and one motor are enough from the floor to the turret, and that can be done in three days.", "Когда размер один, сортировать нечего. От пола до турели хватает одного пути и одного мотора, и это можно успеть за три дня.", "Өлшем біреу болса, сұрыптайтын ештеңе жоқ. Еденнен турельге дейін бір жол мен бір мотор жетеді, оған үш күнде үлгеруге болады.") },
      ],
    },
    {
      chose: l("Turn the whole shooter", "Поворачивать весь шутер", "Бүкіл атқышты бұру"),
      facts: [
        { evidence: "judgement", text: l("The ball always meets the wheels the same way, wherever the turret points. That makes the shot easier to tune.", "Куда бы ни смотрела турель, мяч встречает колёса одинаково. Так бросок проще настроить.", "Турель қай жаққа қараса да, доп дөңгелектерге бірдей тиеді. Сондықтан лақтыруды баптау оңайырақ.") },
        { evidence: "judgement", text: l("The price: two motors ride on the turret and their cables follow every turn. A full circle is not possible.", "Цена: два мотора едут на турели, и кабели тянутся за каждым поворотом. Полный круг невозможен.", "Бағасы: екі мотор турельмен бірге айналады, кабельдер әр бұрылысқа ілеседі. Толық шеңбер мүмкін емес.") },
      ],
    },
    {
      chose: l("Kept for VESPA", "Осталось в VESPA", "VESPA-да қалды"),
      facts: [
        { evidence: "calculated", source: "vespa", text: l("The outline. With the bar folded this robot is 420 × 332 × 443 mm. VESPA is 422 × 352 × 413 mm.", "Габариты. Со сложенной планкой этот робот — 420 × 332 × 443 мм, VESPA — 422 × 352 × 413 мм.", "Өлшемдері. Тақтасы жиналғанда бұл робот 420 × 332 × 443 мм, VESPA 422 × 352 × 413 мм.") },
        { evidence: "calculated", source: "vespa", text: l("The front. One soft roller at almost the same height: 69 mm above the floor here, 71 mm in VESPA.", "Захват спереди. Один мягкий ролик почти на той же высоте: здесь 69 мм над полом, у VESPA 71 мм.", "Алдындағы жинағыш. Бір жұмсақ ролик, биіктігі бірдей дерлік: мұнда еденнен 69 мм, VESPA-да 71 мм.") },
        { evidence: "calculated", source: "vespa", text: l("The way up. Balls go through the middle of a ring gear, and each launching wheel has its own motor.", "Путь наверх. Мячи проходят через середину кольцевой шестерни, и у каждого бросающего колеса свой мотор.", "Жоғарыға жол. Доптар сақиналы тегершіктің ортасынан өтеді, әр лақтыратын дөңгелектің өз моторы бар.") },
        { evidence: "calculated", source: "vespa", text: l("The number 74. Here it is the width of the ball channel in millimetres. In VESPA it is the gap that sorts.", "Число 74. Здесь это ширина канала для мячей в миллиметрах. У VESPA это зазор, который сортирует.", "74 саны. Мұнда бұл — доп арнасының миллиметрмен өлшенген ені. VESPA-да бұл — сұрыптайтын саңылау.") },
      ],
    },
    {
      chose: l("Changed for VESPA", "Изменилось в VESPA", "VESPA-да өзгерді"),
      facts: [
        { evidence: "calculated", source: "page", text: l("Aiming. Here the whole shooter turns, about 100° each way. VESPA turns only a deflector, all the way round and with no cable to it.", "Наводка. Здесь поворачивается весь шутер, примерно на 100° в каждую сторону. У VESPA — только отражатель, на полный круг и без кабеля.", "Көздеу. Мұнда бүкіл атқыш бұрылады, әр жаққа шамамен 100°. VESPA-да тек шағылдырғыш бұрылады: толық шеңбер, кабельсіз.") },
        { evidence: "calculated", source: "vespa", text: l("Balls. Here only POLLEN. VESPA takes both sizes and sorts them without a motor of its own: POLLEN falls through the gap, NECTAR stays on top.", "Мячи. Здесь только POLLEN. VESPA берёт оба размера и сортирует их без отдельного мотора: POLLEN проваливается в зазор, NECTAR остаётся сверху.", "Доптар. Мұнда тек POLLEN. VESPA екі өлшемді де алып, бөлек моторсыз сұрыптайды: POLLEN саңылаудан түседі, NECTAR үстінде қалады.") },
        { evidence: "calculated", source: "vespa", text: l("Motors: 7 here, 8 in VESPA. The one motor for all rollers became two, one for intake and sorting, one for the feed. Servos: 5 here, 3 in VESPA.", "Моторы: здесь 7, у VESPA 8. Вместо одного мотора на все ролики стало два: один на захват и сортировку, другой на подачу. Серво: здесь 5, у VESPA 3.", "Моторлар: мұнда 7, VESPA-да 8. Барлық роликке ортақ бір мотордың орнына екеу болды: бірі жинағыш пен сұрыптауға, екіншісі беруге. Серво: мұнда 5, VESPA-да 3.") },
        { evidence: "calculated", source: "vespa", text: l("Drive. Gear motors and 1:1 belts gave way to bare motors with two stages of belts, 13:1. The slides are gone, two odometry pods are new.", "Шасси. Вместо моторов с редуктором и ремней 1:1 — моторы без редуктора и две ступени ремней, 13:1. Телескопические направляющие исчезли, появились два модуля одометрии.", "Жүріс бөлігі. Редукторлы моторлар мен 1:1 белдіктің орнына — редукторсыз моторлар мен екі сатылы белдік, 13:1. Сырғытпалар жоқ, екі одометрия модулі қосылған.") },
        { evidence: "calculated", source: "vespa", text: l("Parts: 895 here, 1,037 in VESPA. Different parts: 170 here, 244 in VESPA.", "Деталей: здесь 895, у VESPA 1037. Разных деталей: здесь 170, у VESPA 244.", "Бөлшектер: мұнда 895, VESPA-да 1037. Әртүрлі бөлшектер: мұнда 170, VESPA-да 244.") },
      ],
    },
  ],
  learned: [],
  reading: [
    { evidence: "judgement", text: l("Equal pulleys, equal distances, motors with the gearbox already on: almost everything here repeats. That saves drawing, printing and thinking when there are only three days.", "Одинаковые шкивы, одинаковые расстояния, моторы с готовым редуктором: почти всё здесь повторяется. Когда есть только три дня, это экономит время на чертежи, печать и раздумья.", "Бірдей шкивтер, бірдей қашықтықтар, дайын редукторлы моторлар: мұнда бәрі дерлік қайталанады. Үш күн ғана болғанда бұл сызуға, басып шығаруға және ойлануға кететін уақытты үнемдейді.") },
    { evidence: "judgement", text: l("A good pattern for a first robot: one size of ball, one path, one motor for intake and feed. Build the ball path first and leave the turret for later.", "Хороший образец для первого робота: один размер мяча, один путь, один мотор на захват и подачу. Начните с пути мяча, а турель оставьте на потом.", "Алғашқы роботқа жақсы үлгі: доптың бір өлшемі, бір жол, жинағыш пен беруге бір мотор. Доп жолынан бастаңыз, турельді кейінге қалдырыңыз.") },
    { evidence: "judgement", text: l("Compare it with ENEL: there, too, the flywheel and both motors ride on the turret. WXYZ moved away from that, ENEL stayed with it.", "Сравните с ENEL: там маховик и оба мотора тоже едут на турели. WXYZ от этого отказалась, ENEL — нет.", "ENEL-мен салыстырыңыз: онда да маховик пен екі мотор турельмен бірге айналады. WXYZ бұдан бас тартты, ENEL қалдырды.") },
  ],
  open: [
    { evidence: "untested", text: l("What the front bar is for. The team does not say. POLLEN may be taken from a FLOWER only at the bottom, near the floor, and the bar gets down there.", "Для чего передняя планка. Команда не пишет. Брать POLLEN из FLOWER можно только снизу, у пола, и планка туда достаёт.", "Алдыңғы тақта не үшін керек. Команда жазбаған. FLOWER-ден POLLEN-ді тек астынан, еден маңынан алуға болады, ал тақта сонда жетеді.") },
    { evidence: "untested", text: l("What the slides were meant to carry.", "Что должны были нести направляющие.", "Сырғытпалар нені көтеруі керек болғаны.") },
    { evidence: "untested", text: l("How it finds its target. The file shows no camera, no odometry and no ball sensor.", "Как он находит цель. В файле нет ни камеры, ни одометрии, ни датчика мяча.", "Нысананы қалай табатыны. Файлда камера да, одометрия да, доп датчигі де жоқ.") },
    { evidence: "verified", source: "cad", text: l("Some parts are missing in the file: the belts between the four shafts, the pulley the feed motor drives, the gear of the second turret servo. The ratio of the drive gearboxes is not named, so the top speed cannot be worked out.", "Часть деталей в файле не нарисована: ремни между четырьмя валами, шкив, который крутит мотор подачи, шестерня второго серво турели. Передаточное число редукторов шасси не указано, поэтому скорость не посчитать.", "Файлда кейбір бөлшек жоқ: төрт білік арасындағы белдіктер, беру моторы айналдыратын шкив, турельдің екінші сервосының тегершігі. Жүріс редукторларының беріліс саны көрсетілмеген, сондықтан жылдамдықты есептеуге болмайды.") },
    { evidence: "calculated", source: "cad", text: l("The belt of the upper roller does not match its pulleys: 97 teeth are drawn, about 103 are needed. So the speed of that roller stays open.", "Ремень верхнего ролика не подходит к своим шкивам: нарисовано 97 зубьев, нужно около 103. Поэтому скорость этого ролика неизвестна.", "Жоғарғы роликтің белдігі шкивтеріне сай емес: 97 тіс сызылған, шамамен 103 керек. Сондықтан бұл роликтің жылдамдығы белгісіз.") },
  ],
  mechanical: { level: 2, why: l("Equal pulleys and a plain frame, but the turret carries two motors", "Одинаковые шкивы и простая рама, но турель несёт два мотора", "Бірдей шкивтер мен қарапайым рама, бірақ турель екі мотор көтереді") },
  software: { level: 2, why: l("Aim the turret, match two wheel speeds, open the gate in time", "Навести турель, согласовать две скорости, вовремя открыть заслонку", "Турельді көздеу, екі жылдамдықты үйлестіру, қақпақшаны дер кезінде ашу") },
  results: [],
  resultsNote: l(
    "Built for the Robot in 3 Days challenge. We found no official match with this robot. The team lists this season's event results under VESPA.",
    "Построен для вызова «робот за 3 дня». Официальных матчей с этим роботом мы не нашли. Результаты этого сезона команда указывает у VESPA.",
    "«3 күнде робот» сынағы үшін жасалған. Бұл робот қатысқан ресми матч таппадық. Осы маусымның нәтижелерін команда VESPA бөлімінде көрсеткен.",
  ),
  rights: {
    kind: "statement",
    name: l("Opened by the team", "Файлы открыла команда", "Файлдарды команда ашқан"),
    text: l("The team writes that it has open-sourced the complete Ri3D design files to help more teams, as a place to start from. No licence is named. Take the files from the team, and ask before you publish them again.", "Команда пишет, что открыла все файлы Ri3D, чтобы помочь другим командам, как отправную точку. Лицензия не указана. Берите файлы у команды и спрашивайте, прежде чем публиковать их снова.", "Команда басқа командаларға көмектесу үшін Ri3D-нің барлық файлдарын бастау нүктесі ретінде ашқанын жазады. Лицензия аталмаған. Файлдарды командадан алыңыз, қайта жарияламас бұрын сұраңыз."),
    url: PAGE,
  },
  shows: { "fixed-hood": ["shooter"], "single-turret": ["turret", "shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], mecanum: ["drivetrain"] },
  sources: {
    page: { title: "Season page, Ri3D section", by: "FTC 19705 WXYZ", url: PAGE, date: "2026-11-26" },
    cad: { title: "Ri3D, STEP file", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/downloads/2027-ri3d.zip", date: "2026-11-26" },
    onshape: { title: "Ri3D, Onshape document", by: "FTC 19705 WXYZ", url: "https://cad.onshape.com/documents/4247920abb66e691adf15ee0/w/2ab93e2f57ea6fcc18249fd4/e/bf14b7e5bb84765824be77c2" },
    fun: { title: "Announcement of the Ri3D interview", by: "FUN Robotics Network", url: "https://www.chiefdelphi.com/t/fun-ftc-biobuzz-content-thread/524050/20", date: "2026-09-19" },
    moulds: { title: "Resources, silicone wheel moulds", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/resources-en.html" },
    video: { title: "Ri3D robot, driver-controlled video", by: "FTC 19705 WXYZ", url: "https://www.youtube.com/watch?v=Cw-tVeKDDIo" },
    vespa: { title: "VESPA, STEP file", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/downloads/2027-cad.zip", date: "2026-11-26" },
  },
};
