import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const PAGE = "https://www.seattlesolvers.com/robots/decode-2025-26";
const DESIGNS = "https://www.seattlesolvers.com/resources/designs";
const THREAD = "https://www.chiefdelphi.com/t/ftc-23511-seattle-solvers-decode-oa-season-thread/506155";
const TEAM = "FTC 23511 Seattle Solvers";

export const cypher: Robot = {
  slug: "cypher-23511",
  name: "Cypher",
  revision: l("Version 2, CAD exported 25 December 2026", "Версия 2, экспорт CAD от 25 декабря 2026", "2-нұсқа, CAD экспорты, 2026 ж. 25 желтоқсан"),
  teams: [{ number: 23511, name: "Seattle Solvers" }],
  place: l("Sammamish, Washington, USA", "Саммамиш, штат Вашингтон, США", "Саммамиш, Вашингтон штаты, АҚШ"),
  season: "decode",
  shelf: "archive",
  published: "2025-09-10",
  retrieved: "2026-12-25",
  thesis: l("A ramp decides when to shoot", "Когда бросать, решает рампа", "Қашан лақтыру керегін еңіс шешеді"),
  intro: l(
    "Cypher played DECODE, the season before BIOBUZZ, with balls 127 mm across. Three of them wait on a ramp under a roller that keeps turning. When the ramp comes up, the roller grips them and all three fly. Below are four steering wheels, on top is a launcher that turns to the goal by itself.",
    "Cypher играл в DECODE, сезоне перед BIOBUZZ, мячами диаметром 127 мм. Три мяча ждут на рампе под роликом, который не останавливается. Когда рампа поднимается, ролик захватывает их, и все три улетают. Снизу четыре поворотных колеса, сверху шутер, который сам поворачивается к цели.",
    "Cypher BIOBUZZ алдындағы DECODE маусымында диаметрі 127 мм доптармен ойнаған. Үш доп тоқтамайтын роликтің астындағы еңісте күтіп тұрады. Еңіс көтерілгенде ролик оларды іліп алады да, үшеуі де ұшады. Төменде төрт бұрылмалы дөңгелек, жоғарыда нысанаға өзі бұрылатын атқыш.",
  ),
  profile: {
    aim: "limited", travel: { degrees: 300, source: "page" }, launch: "artifact", hardware: ["single", "roller", "servo"],
    sorting: "unknown", storage: "queue", feed: "ramp", status: "competition", evidence: "team-and-cad",
  },
  tags: { drive: "swerve", launcher: "turret", hood: "servo", intake: "roller", strategy: "one" },
  motors: 8,
  servos: 9,
  holds: l("3 balls, the DECODE limit", "3 мяча, предел DECODE", "3 доп, DECODE шегі"),
  groups: [
    {
      id: "drivetrain",
      note: l("Swerve: every wheel steers", "Swerve: поворачивается каждое колесо", "Swerve: әр дөңгелек бұрылады"),
      what: [
        { evidence: "verified", source: "page", text: l("It was the team's first robot on swerve. In every corner a motor drives the wheel and a servo steers it.", "Это первый робот команды на swerve. В каждом углу мотор крутит колесо, а серво его поворачивает.", "Бұл — команданың swerve-дегі алғашқы роботы. Әр бұрышта мотор дөңгелекті айналдырады, ал серво оны бұрады.") },
        { evidence: "calculated", source: "cad", text: l("Counted in teeth: 12 to 20 by belt, 15 to 24, then 18 to 52 by bevel gears. That is 7.7:1, and a 6,000 rpm motor gives 779 rpm at the 60 mm wheel.", "По зубьям: ремнём с 12 на 20, шестернями с 15 на 24 и коническими с 18 на 52. Это 7,7:1, и мотор на 6000 об/мин даёт 779 об/мин на колесе 60 мм.", "Тіс саны бойынша: белдікпен 12-ден 20-ға, тегершікпен 15-тен 24-ке, конус тегершікпен 18-ден 52-ге. Бұл 7,7:1, 6000 айн/мин мотор 60 мм дөңгелекте 779 айн/мин береді.") },
        { evidence: "calculated", source: "code", text: l("Without load that makes 2.4 m/s. The top speed in the team's code is 7.75 feet per second, which is 2.4 m/s too.", "Без нагрузки это 2,4 м/с. Максимальная скорость в коде команды — 7,75 фута в секунду, то есть те же 2,4 м/с.", "Жүктемесіз бұл 2,4 м/с. Команда кодындағы ең жоғары жылдамдық — секундына 7,75 фут, яғни сол 2,4 м/с.") },
        { evidence: "verified", source: "code", text: l("While the driver holds a button, the wheels stand in an X. A robot like that is hard to push.", "Пока водитель держит кнопку, колёса стоят буквой X. Такого робота трудно сдвинуть.", "Жүргізуші түймені басып тұрғанда дөңгелектер X болып тұрады. Ондай роботты итеру қиын.") },
      ],
    },
    {
      id: "intake",
      note: l("Fixed in place, two motors", "Закреплён, два мотора", "Бекітілген, екі мотор"),
      what: [
        { evidence: "verified", source: "page", text: l("In version 1 the intake could pivot. Version 2 holds it fixed, because that is more reliable.", "В первой версии захват мог поворачиваться. Во второй он закреплён: так надёжнее.", "Бірінші нұсқада жинағыш бұрыла алатын. Екінші нұсқада ол бекітілген, өйткені бұл сенімдірек.") },
        { evidence: "calculated", source: "cad", text: l("Two motors turn one shaft, and belts carry it on to the rollers. By the teeth the front one makes 2,250 rpm, so its 51 mm wheels pull at 6 m/s.", "Два мотора крутят один вал, дальше к роликам идут ремни. По зубьям передний делает 2250 об/мин, и его колёса диаметром 51 мм тянут со скоростью 6 м/с.", "Екі мотор бір білікті айналдырады, одан роликтерге белдіктер барады. Тіс саны бойынша алдыңғысы 2250 айн/мин жасайды, сонда оның 51 мм дөңгелектері 6 м/с жылдамдықпен тартады.") },
        { evidence: "calculated", source: "intake", text: l("The team's rule: at least twice as fast as the robot drives, or the intake pushes balls away. Here it comes to about 2.5 times.", "Правило команды: минимум вдвое быстрее хода робота, иначе захват отталкивает мячи. Здесь выходит примерно в 2,5 раза.", "Команданың ережесі: робот жүрісінен кемінде екі есе жылдам, әйтпесе жинағыш допты итеріп жібереді. Мұнда шамамен 2,5 есе шығады.") },
        { evidence: "judgement", text: l("Soft wheels sit in the middle of the front roller, mecanum wheels at its ends. Their slanted rollers should slide a ball to the middle.", "В середине переднего ролика стоят мягкие колёса, по краям — меканум-колёса. Их косые ролики должны сдвигать мяч к середине.", "Алдыңғы роликтің ортасында жұмсақ дөңгелектер, шеттерінде меканум дөңгелектер тұр. Олардың қиғаш роликтері допты ортаға жылжытуы керек.") },
      ],
    },
    {
      id: "feed",
      note: l("A ramp that leans back", "Рампа отклоняется назад", "Артқа шалқаятын еңіс"),
      what: [
        { evidence: "verified", source: "code", text: l("One servo moves the ramp: back to hold the balls, up to launch them. Between shots the code keeps the feed motor running.", "Рампу двигает одно серво: назад — держать мячи, вверх — бросать. Между бросками код не выключает мотор подачи.", "Еңісті бір серво қозғайды: артқа — доптарды ұстау үшін, жоғары — лақтыру үшін. Лақтырулар арасында код беру моторын өшірмейді.") },
        { evidence: "calculated", source: "cad", text: l("Raised, the ramp leaves 123 mm for a 127 mm ball, so the last roller grips it. A slot lets the ramp lean back by 7.6°. Then the first ball rests 8 mm away from the roller.", "Поднятая рампа оставляет 123 мм для мяча 127 мм, и последний ролик его цепляет. Прорезь даёт рампе отклониться назад на 7,6°. Тогда первый мяч лежит в 8 мм от ролика.", "Көтерілген еңіс 127 мм допқа 123 мм орын қалдырады, сондықтан соңғы ролик оны іліп алады. Ойығы еңіске артқа 7,6° шалқаюға мүмкіндік береді. Сонда бірінші доп роликтен 8 мм қашықта жатады.") },
        { evidence: "verified", source: "code", text: l("There are two ways to launch. Rapid fire sends all three without waiting, its timer is 0.64 s. The precise way pauses the rollers whenever the flywheel is too slow, its timer is 1.07 s.", "Бросать можно двумя способами. Быстрый отправляет все три без ожидания, его таймер — 0,64 с. Точный останавливает ролики, если маховик слишком медленный, его таймер — 1,07 с.", "Лақтырудың екі жолы бар. Жылдамы үшеуін де күтпей жібереді, таймері — 0,64 с. Дәлі маховик баяуласа роликтерді тоқтатады, таймері — 1,07 с.") },
        { evidence: "judgement", text: l("The yellow finger behind the first ball has no motor. In the CAD it can swing out only while the ramp is up, so we read it as a lock.", "У жёлтого пальца за первым мячом нет мотора. В CAD он может отойти, только когда рампа поднята, поэтому мы считаем его замком.", "Бірінші доптың артындағы сары саусақтың моторы жоқ. CAD-та ол тек еңіс көтерілгенде ашыла алады, сондықтан біз оны құлып деп түсінеміз.") },
      ],
    },
    {
      id: "turret",
      note: l("Two servos, up to 300°", "Два серво, до 300°", "Екі серво, 300°-қа дейін"),
      what: [
        { evidence: "verified", source: "page", text: l("Two Axon servos turn the launcher by up to 300°. In version 1 it was 270°.", "Два серво Axon поворачивают шутер на угол до 300°. В первой версии было 270°.", "Екі Axon серво атқышты 300°-қа дейін бұрады. Бірінші нұсқада 270° болған.") },
        { evidence: "calculated", source: "cad", text: l("Counted in teeth: 96 to 20, then 25 to 120. That is exactly 1:1, so the launcher turns as far as the servos do.", "По зубьям: с 96 на 20, затем с 25 на 120. Это ровно 1:1, шутер поворачивается на тот же угол, что и серво.", "Тіс саны бойынша: 96-дан 20-ға, сосын 25-тен 120-ға. Бұл дәл 1:1, атқыш серво қанша бұрылса, сонша бұрылады.") },
        { evidence: "calculated", source: "cad", text: l("The balls come up through the hole of the bearing, 177 mm wide. The ramp stays where it is, only the launcher above it turns.", "Мячи поднимаются сквозь отверстие подшипника шириной 177 мм. Рампа остаётся на месте, поворачивается только шутер над ней.", "Доптар мойынтіректің ені 177 мм тесігі арқылы жоғары шығады. Еңіс орнында қалады, тек үстіндегі атқыш бұрылады.") },
        { evidence: "verified", source: "code", text: l("Near a launch zone the code aims all the time. It allows for the speed of the robot and the flight time of the ball.", "Рядом с зоной броска код наводит шутер непрерывно. Он учитывает скорость робота и время полёта мяча.", "Лақтыру аймағының жанында код атқышты үздіксіз көздейді. Ол робот жылдамдығы мен доптың ұшу уақытын ескереді.") },
      ],
    },
    {
      id: "shooter",
      note: l("One flywheel, two rollers in the hood", "Один маховик, два ролика в направляющей", "Бір маховик, бағыттауышта екі ролик"),
      what: [
        { evidence: "verified", source: "page", text: l("The hood carries two small rollers that turn against the flywheel. The team added them in version 2 to cut backspin.", "В направляющей стоят два маленьких ролика, они крутятся навстречу маховику. Команда добавила их во второй версии, чтобы уменьшить обратное вращение.", "Бағыттауышта маховикке қарсы айналатын екі кішкентай ролик бар. Команда оларды екінші нұсқада кері айналуды азайту үшін қосқан.") },
        { evidence: "calculated", source: "cad", text: l("A belt from 60 to 20 teeth turns them three times as fast as the flywheel. They are three times smaller, 25 mm against 76, so both surfaces move at the same speed.", "Ремень с 60 на 20 зубьев крутит их втрое быстрее маховика. Они втрое меньше, 25 мм против 76, поэтому обе поверхности движутся с одной скоростью.", "60-тан 20-ға тісті белдік оларды маховиктен үш есе жылдам айналдырады. Диаметрі үш есе кіші: 25 мм, маховикте 76 мм. Сондықтан екі беттің жылдамдығы бірдей.") },
        { evidence: "calculated", source: "cad", text: l("Two motors drive the flywheel through belts of 14 to 20 teeth. A 6,000 rpm motor gives it 4,200 rpm without load.", "Маховик крутят два мотора через ремни с 14 на 20 зубьев. Мотор на 6000 об/мин даёт ему без нагрузки 4200 об/мин.", "Маховикті екі мотор 14-тен 20-ға тісті белдіктермен айналдырады. 6000 айн/мин мотор оған жүктемесіз 4200 айн/мин береді.") },
        { evidence: "verified", source: "code", text: l("A servo sets the hood between 20° and 45° from vertical. If the flywheel is slower than planned, the code moves the hood to make up for it.", "Серво ставит направляющую под углом от 20° до 45° к вертикали. Если маховик крутится медленнее нужного, код поправляет бросок направляющей.", "Серво бағыттауышты тіктен 20° пен 45° аралығына қояды. Маховик керектен баяу айналса, код лақтыруды бағыттауышпен түзетеді.") },
      ],
    },
    {
      id: "lift",
      note: l("A foot for parking", "Опора для парковки", "Тұраққа арналған тіреуіш"),
      what: [
        { evidence: "verified", source: "page", text: l("The end of the match has its own mechanism. The team calls it a tilt park: the robot parks leaning over.", "Для конца матча есть отдельный механизм. Команда называет его tilt park: робот паркуется с наклоном.", "Матч соңына арналған бөлек механизм бар. Команда оны tilt park деп атайды: робот еңкейіп тұраққа тұрады.") },
        { evidence: "calculated", source: "cad", text: l("The CAD shows a triangular foot 36 mm below the wheels, under an opening of the same shape. We show it pulled in, and it does not move here.", "В CAD треугольная опора стоит на 36 мм ниже колёс, под отверстием такой же формы. Мы показываем её убранной, здесь она не движется.", "CAD-та үшбұрышты тіреуіш дөңгелектерден 36 мм төмен, пішіні дәл сондай тесіктің астында тұр. Біз оны ішке тартылған күйде көрсетеміз, мұнда ол қозғалмайды.") },
      ],
    },
    {
      id: "control",
      note: l("Two odometry pods, one ball sensor", "Два модуля одометрии, один датчик мяча", "Екі одометрия модулі, бір доп датчигі"),
      what: [
        { evidence: "verified", source: "page", text: l("Odometry tracks where the robot is. For the World Championship the team changed its computer from a Pinpoint to an OctoQuad.", "За положением робота следит одометрия. К чемпионату мира команда сменила её вычислитель: вместо Pinpoint поставила OctoQuad.", "Роботтың орнын одометрия бақылайды. Әлем чемпионатына команда оның есептегішін ауыстырды: Pinpoint орнына OctoQuad қойды.") },
        { evidence: "verified", source: "code", text: l("A distance sensor and the current of the intake motor tell when the robot is full. Then the driver's gamepad shakes and turns red.", "Датчик расстояния и ток мотора захвата показывают, что робот полон. Тогда геймпад водителя вибрирует и загорается красным.", "Қашықтық датчигі мен жинағыш моторының тогы роботтың толғанын көрсетеді. Сонда жүргізушінің геймпады дірілдеп, қызыл жанады.") },
        { evidence: "verified", source: "code", text: l("A camera rides on the launcher. The published code has a part written for it, but leaves it switched off.", "На шутере стоит камера. В опубликованном коде для неё есть своя часть, но она выключена.", "Атқышта камера тұр. Жарияланған кодта оған арналған бөлім бар, бірақ ол өшірулі.") },
      ],
    },
  ],
  cycle: [
    l("The rollers pull in three balls. They line up on the way to the ramp.", "Ролики втягивают три мяча. Они выстраиваются друг за другом перед рампой.", "Роликтер үш допты ішке тартады. Олар еңіс алдында бірінің артына бірі тізіледі."),
    l("The ramp leans back. The last roller keeps turning and does not touch the first ball.", "Рампа отклонена назад. Последний ролик крутится, но первого мяча не касается.", "Еңіс артқа шалқайған. Соңғы ролик айнала береді, бірақ бірінші допқа тимейді."),
    l("The launcher turns to the goal, the hood moves, the flywheel spins up. The robot itself can stand any way.", "Шутер поворачивается к цели, направляющая двигается, маховик разгоняется. Сам робот может стоять как угодно.", "Атқыш нысанаға бұрылады, бағыттауыш қозғалады, маховик үдейді. Роботтың өзі кез келген қалыпта тұра алады."),
    l("The ramp comes up and presses the first ball against the roller.", "Рампа поднимается и прижимает первый мяч к ролику.", "Еңіс көтеріліп, бірінші допты роликке қысады."),
    l("One after another the balls rise through the turret and leave between flywheel and hood.", "Мячи один за другим поднимаются сквозь турель и вылетают между маховиком и направляющей.", "Доптар бірінен соң бірі турель арқылы көтеріліп, маховик пен бағыттауыштың арасынан ұшып шығады."),
  ],
  decisions: [
    {
      chose: l("Stop the balls, not the rollers", "Останавливать мячи, а не ролики", "Роликтерді емес, доптарды тоқтату"),
      facts: [
        { evidence: "verified", source: "intake", text: l("The team had such a ramp in its first complete intake. A linkage tips it, and that decides when the balls go to the launcher.", "Такая рампа была уже в первом полном захвате команды. Её наклоняет рычажный механизм, и это решает, когда мячи пойдут к шутеру.", "Мұндай еңіс команданың алғашқы толық жинағышында-ақ болған. Оны иінтіректі механизм еңкейтеді, доптардың атқышқа қашан баратынын осы шешеді.") },
        { evidence: "judgement", text: l("Rollers that keep turning need no time to speed up, so three balls can leave in one go. The price is a ramp that has to sit right to a few millimetres.", "Роликам, которые не останавливаются, не нужно время на разгон, и три мяча уходят одной очередью. Цена: рампа должна стоять с точностью до нескольких миллиметров.", "Тоқтамайтын роликтерге үдеу уақыты керек емес, сондықтан үш доп бірден кете алады. Бағасы: еңіс бірнеше миллиметр дәлдікпен тұруы керек.") },
      ],
    },
    {
      chose: l("Leave the colours unsorted", "Не сортировать цвета", "Түстерді сұрыптамау"),
      facts: [
        { evidence: "verified", source: "page", text: l("Cypher has no sorting. The team put driving time first.", "Сортировки у Cypher нет. На первое место команда поставила время за рулём.", "Cypher-де сұрыптау жоқ. Команда бірінші орынға жүргізу уақытын қойған.") },
        { evidence: "verified", source: "page", text: l("For the World Championship it also built Enigma, a second robot with a drum that can sort. In Houston it played Cypher.", "К чемпионату мира она построила и второго робота, Enigma, с барабаном, который умеет сортировать. В Хьюстоне играл Cypher.", "Әлем чемпионатына ол сұрыптай алатын барабаны бар екінші робот — Enigma-ны да жасады. Хьюстонда Cypher ойнады.") },
        { evidence: "judgement", text: l("The balls leave in the order they came in. To match a pattern, the driver has to pick them up in that order.", "Мячи вылетают в том порядке, в каком вошли. Чтобы сложить узор, водитель должен и подбирать их в этом порядке.", "Доптар кірген ретімен ұшып шығады. Өрнекті құрау үшін жүргізуші оларды сол ретпен жинауы керек.") },
      ],
    },
    {
      chose: l("Swerve and a turret together", "Swerve и турель вместе", "Swerve мен турель бірге"),
      facts: [
        { evidence: "verified", source: "kickoff", text: l("At kickoff the team noted that a robot with one shooting direction has to turn around by 180° in some cycles. A turret avoids that.", "В начале сезона команда отметила: роботу, который бросает только в одну сторону, в части циклов нужно разворачиваться на 180°. Турель от этого избавляет.", "Маусым басында команда мынаны жазған: бір бағытқа ғана лақтыратын робот кейбір циклде 180° бұрылуы керек. Турель одан құтқарады.") },
        { evidence: "judgement", text: l("The robot can drive one way, face another and shoot a third. The price: six servos only to turn wheels and launcher, and a lot of code.", "Робот может ехать в одну сторону, смотреть в другую и бросать в третью. Цена: шесть серво только на поворот колёс и шутера и много кода.", "Робот бір жаққа жүріп, екінші жаққа қарап, үшіншісіне лақтыра алады. Бағасы: дөңгелектер мен атқышты бұруға ғана алты серво және көп код.") },
      ],
    },
  ],
  learned: [
    { evidence: "verified", source: "launcher", text: l("Foam makes a launch faster, but on a spinning wheel it tore. Fixed to the wall behind the ball it held.", "Поролон ускоряет бросок, но на вращающемся колесе он порвался. На стенке за мячом он держался.", "Көбік лақтыруды жылдамдатады, бірақ айналып тұрған дөңгелекте жыртылып қалды. Доптың артындағы қабырғада ол мықты тұрды.") },
    { evidence: "verified", source: "launcher", text: l("More than 90° of contact with the wheel gives the ball time to speed up.", "Контакт с колесом больше 90° даёт мячу время разогнаться.", "Дөңгелекпен 90°-тан артық жанасу допқа үдеуге уақыт береді.") },
    { evidence: "verified", source: "launcher", text: l("With one motor the prototype was too slow to spin up again between shots. The robot has two.", "С одним мотором прототип слишком медленно разгонялся между бросками. На роботе их два.", "Бір мотормен прототип лақтырулар арасында тым баяу үдеді. Роботта олар екеу.") },
    { evidence: "verified", source: "intake", text: l("A loose, unpowered pivot on the front roller made picking up worse. It had to be stiff.", "Свободный, неприводной шарнир переднего ролика ухудшил сбор. Он должен быть жёстким.", "Алдыңғы роликтің бос, жетексіз топсасы жинауды нашарлатты. Ол қатты болуы керек еді.") },
    { evidence: "verified", source: "intake", text: l("Tubing cut a little too long jammed the intake and broke a printed part.", "Слишком длинные отрезки трубки заклинили захват и сломали печатную деталь.", "Сәл ұзын кесілген түтіктер жинағышты кептеліп қалдырып, басылған бөлшекті сындырды.") },
    { evidence: "verified", source: "mentor", text: l("After the World Championship a mentor wrote that some of the designers would now take a motor or a cheaper servo for the turret. They were happy with how Cypher did.", "После чемпионата мира наставник написал, что часть конструкторов теперь поставила бы на турель мотор или серво дешевле. Тем, как выступил Cypher, они довольны.", "Әлем чемпионатынан кейін тәлімгер кейбір конструкторлар енді турельге мотор немесе арзанырақ серво қояр еді деп жазды. Cypher-дің нәтижесіне олар риза.") },
  ],
  reading: [
    { evidence: "calculated", source: "cad", text: l("All eight motors are used: four to drive, two for intake and feed, two for the flywheel. Nine servos steer the wheels and move turret, hood, ramp and parking foot.", "Заняты все восемь моторов: четыре на ход, два на захват и подачу, два на маховик. Девять серво поворачивают колёса и двигают турель, направляющую, рампу и опору для парковки.", "Сегіз мотордың бәрі бос емес: төртеуі жүріске, екеуі жинағыш пен беруге, екеуі маховикке. Тоғыз серво дөңгелектерді бұрып, турельді, бағыттауышты, еңісті және тұрақ тіреуішін қозғайды.") },
    { evidence: "calculated", source: "code", text: l("A table in the code pairs ball speed with motor speed: 9 m/s goes with about 5,360 rpm. By that the ball leaves with some 60 % of the speed of the wheel's surface. We assume 28 encoder counts per turn, as on a motor without gearbox.", "Таблица в коде связывает скорость мяча со скоростью мотора: 9 м/с — примерно 5360 об/мин. По ней мяч вылетает примерно с 60 % скорости поверхности маховика. Мы считаем 28 импульсов энкодера на оборот, как у мотора без редуктора.", "Кодтағы кесте доп жылдамдығын мотор жылдамдығымен байланыстырады: 9 м/с — шамамен 5360 айн/мин. Сол бойынша доп маховик беті жылдамдығының шамамен 60 %-ымен ұшады. Біз редукторсыз мотордағыдай бір айналымға 28 энкодер импульсін алдық.") },
    { evidence: "judgement", text: l("Compare it with Sideswipe from the same season. Both drive on swerve. Sideswipe aims with the whole robot and sorts its balls, Cypher turns only the launcher and does not sort.", "Сравните со Sideswipe из того же сезона. Оба ездят на swerve. Sideswipe наводится всем корпусом и сортирует мячи, Cypher поворачивает только шутер и не сортирует.", "Сол маусымдағы Sideswipe-пен салыстырыңыз. Екеуі де swerve-пен жүреді. Sideswipe бүкіл корпусымен көздеп, доптарды сұрыптайды, Cypher атқышты ғана бұрады әрі сұрыптамайды.") },
    { evidence: "judgement", text: l("DECODE is over, and its balls were larger than both sizes of BIOBUZZ. The idea of the ramp can be borrowed. Every gap has to be found anew.", "DECODE закончился, его мячи были крупнее обоих размеров BIOBUZZ. Идею рампы можно взять, а каждый зазор придётся подбирать заново.", "DECODE аяқталды, оның доптары BIOBUZZ-тың екі өлшемінен де үлкен болған. Еңіс идеясын алуға болады, ал әр саңылауды қайта табу керек.") },
  ],
  open: [
    { evidence: "untested", text: l("How the parking foot moves. The CAD has a servo and a toothed rack but nothing that joins them, and the published code does not use that servo.", "Как движется опора для парковки. В CAD есть серво и зубчатая рейка, но нет передачи между ними, а опубликованный код это серво не использует.", "Тұрақ тіреуіші қалай қозғалады. CAD-та серво мен тісті рейка бар, бірақ оларды байланыстыратын ештеңе жоқ, ал жарияланған код бұл сервоны қолданбайды.") },
    { evidence: "untested", text: l("How far the yellow finger gives way. A ball needs about 30° to get past it, so that is what we show.", "Насколько отходит жёлтый палец. Чтобы пропустить мяч, нужно около 30°, столько мы и показываем.", "Сары саусақтың қанша ашылатыны. Доп өтуі үшін шамамен 30° керек, біз соны көрсетеміз.") },
    { evidence: "calculated", source: "cad", text: l("How the balls get past the narrow place between the last roller and the flywheel. In the CAD a ball cuts about 10 mm into the parts on both sides there. Something has to give, and the file does not say how soft the wheels are.", "Как мячи проходят узкое место между последним роликом и маховиком. В CAD мяч заходит там примерно на 10 мм в детали с обеих сторон. Значит, что-то должно прогибаться, а насколько мягкие колёса, в файле не сказано.", "Доптар соңғы ролик пен маховиктің арасындағы тар жерден қалай өтетіні. CAD-та доп сол жерде екі жақтағы бөлшектерге шамамен 10 мм кіріп тұрады. Демек, бірдеңе иілуі керек, ал дөңгелектердің қаншалықты жұмсақ екені файлда айтылмаған.") },
    { evidence: "untested", text: l("How fast three balls really leave. The code holds timers, not measurements.", "За сколько на самом деле вылетают три мяча. В коде таймеры, а не измерения.", "Үш доптың шын мәнінде қанша уақытта ұшып шығатыны. Кодта өлшем емес, таймерлер бар.") },
    { evidence: "verified", source: "roboftc", text: l("How close the file is to the real robot. RoboFTC, which presents the CAD, warns that the two may differ. The document can also still change; ours is from December 2026.", "Насколько файл совпадает с настоящим роботом. RoboFTC, где представлен CAD, предупреждает о возможных отличиях. К тому же документ может меняться, наша копия от декабря 2026.", "Файлдың нақты роботқа қаншалықты сай екені. CAD-ты таныстырған RoboFTC айырма болуы мүмкін деп ескертеді. Құжат та өзгеруі мүмкін, біздің көшірме 2026 жылдың желтоқсанынан.") },
  ],
  mechanical: { level: 3, why: l("Machined swerve modules, a turret on a thin bearing, and belts that run inside a moving hood", "Фрезерованные модули swerve, турель на тонком подшипнике и ремни внутри подвижной направляющей", "Фрезерленген swerve модульдері, жұқа мойынтіректегі турель және қозғалмалы бағыттауыш ішіндегі белдіктер") },
  software: { level: 3, why: l("Four steered wheels, aiming on the move, and a hood that follows the speed of the flywheel", "Четыре поворотных колеса, наводка на ходу и направляющая, которая следит за скоростью маховика", "Төрт бұрылмалы дөңгелек, жүріп бара жатып көздеу және маховик жылдамдығына ілесетін бағыттауыш") },
  results: ["23511/2025"],
  resultsNote: l(
    "These are the team's results for the whole DECODE season. Version 1 played in the autumn, version 2 came in January 2026. Which robot played in July is not stated.",
    "Это результаты команды за весь сезон DECODE. Осенью играла первая версия, вторая появилась в январе 2026. Какой робот играл в июле, не указано.",
    "Бұл — команданың бүкіл DECODE маусымындағы нәтижелері. Күзде бірінші нұсқа ойнаған, екіншісі 2026 жылдың қаңтарында шықты. Шілдеде қай робот ойнағаны айтылмаған.",
  ),
  rights: {
    kind: "statement",
    name: l("Free to study and build on", "Можно изучать и развивать", "Зерттеуге және дамытуға болады"),
    text: l(
      "The team writes that any team may study its designs, copy them and build on them. No licence is named, and it does not say whether the files may be published again. Take them from the team, and ask before you publish them. The code is a separate matter: it has a BSD licence.",
      "Команда пишет, что любая команда может изучать её конструкции, копировать их и развивать. Лицензия не названа, о повторной публикации файлов ничего не сказано. Берите их у команды и спрашивайте, прежде чем публиковать. Код — отдельно: у него лицензия BSD.",
      "Команда өз конструкцияларын кез келген команда зерттеп, көшіріп, дамыта алады деп жазады. Лицензия аталмаған, файлдарды қайта жариялау туралы ештеңе айтылмаған. Оларды командадан алыңыз, жарияламас бұрын сұраңыз. Код бөлек: оның BSD лицензиясы бар.",
    ),
    url: DESIGNS,
  },
  gallery: [
    { shot: "rear", caption: l("From behind: a camera above the flywheel, and further down the ramp the balls climb", "Сзади: камера над маховиком, а ниже рампа, по которой поднимаются мячи", "Артынан: маховиктің үстінде камера, төменіректе доптар көтерілетін еңіс") },
  ],
  shows: { "single-turret": ["turret", "shooter"], "adjustable-hood": ["shooter"], "roller-intake": ["intake"], "serial-feed": ["feed"], swerve: ["drivetrain"] },
  sources: {
    page: { title: "Cypher, season page", by: TEAM, url: PAGE },
    cad: { title: "Cypher, Onshape document", by: TEAM, url: "https://cad.onshape.com/documents/c021b03986672773c2100272/w/e693f3949bf6e50777651f00/e/b8bffd930c2a2d8248794936", date: "2025-09-10" },
    code: { title: "Decode-2026, robot code", by: TEAM, url: "https://github.com/FTC-23511/Decode-2026", date: "2026-07-10" },
    roboftc: { title: "Cypher, CAD release page", by: "RoboFTC", url: "https://roboftc.github.io/robots/cypher.html", date: "2025-12-29" },
    kickoff: { title: "Build thread, kickoff", by: TEAM, url: `${THREAD}/3`, date: "2025-09-10" },
    launcher: { title: "Build thread, launcher prototypes", by: TEAM, url: `${THREAD}/7`, date: "2025-09-11" },
    intake: { title: "Build thread, intake", by: TEAM, url: `${THREAD}/13`, date: "2025-10-09" },
    mentor: { title: "FTC program retrospective, reply by a mentor", by: "Chief Delphi", url: "https://www.chiefdelphi.com/t/an-ftc-students-program-retrospective/520303/72", date: "2026-05-08" },
  },
};
