import { l, type L } from "@/lib/i18n";
import type { Claim } from "./types";

/** ARTEMIS (DECODE) next to VESPA (BIOBUZZ), both by WXYZ 19705. Sources are the ones named on the two robots' pages. */
export const EVOLUTION = {
  from: "artemis-19705",
  to: "vespa-19705",
  title: l("ARTEMIS became VESPA", "ARTEMIS стал VESPA", "ARTEMIS VESPA болды"),
  tail: l("one team, two seasons", "одна команда, два сезона", "бір команда, екі маусым"),
  intro: l(
    "WXYZ 19705 from Beijing publish the CAD of both robots. The same people met a new game, so the differences show which ideas they kept and which they dropped.",
    "WXYZ 19705 из Пекина открыли CAD обоих роботов. Те же люди, новая игра: по разнице видно, какие идеи они сохранили, а от каких отказались.",
    "Бейжіңдегі WXYZ 19705 екі роботтың да CAD-ын ашқан. Адамдар сол, ойын жаңа: айырмасынан қай идеяны сақтап, қайсысынан бас тартқаны көрінеді.",
  ),
  part: l("Mechanism", "Механизм", "Механизм"),
  rows: [
    [l("Game", "Игра", "Ойын"), l("DECODE: one ball, 127 mm", "DECODE: один мяч, 127 мм", "DECODE: бір доп, 127 мм"), l("BIOBUZZ: balls of 71 and 91 mm", "BIOBUZZ: мячи 71 и 91 мм", "BIOBUZZ: 71 және 91 мм доптар")],
    [l("Drivetrain", "Шасси", "Жүріс бөлігі"), l("Mecanum, 435 rpm. Motors with gearboxes, belts 1:1", "Меканум, 435 об/мин. Моторы с редукторами, ремни 1:1", "Меканум, 435 айн/мин. Редукторлы моторлар, белдік 1:1"), l("Mecanum, 461 rpm. Bare motors, two belt stages 13:1", "Меканум, 461 об/мин. Моторы без редукторов, две ступени ремней 13:1", "Меканум, 461 айн/мин. Редукторсыз моторлар, екі сатылы белдік 13:1")],
    [l("Intake", "Захват", "Жинағыш"), l("Two rows of silicone wheels, fixed height", "Два ряда силиконовых колёс на постоянной высоте", "Биіктігі тұрақты екі қатар силикон дөңгелек"), l("One silicone roller that can lift for the larger ball", "Один силиконовый ролик, который поднимается под большой мяч", "Үлкен допқа көтерілетін бір силикон ролик")],
    [l("Sorting", "Сортировка", "Сұрыптау"), l("None needed", "Не нужна", "Керек емес"), l("Two rails with a 74 mm gap, no motor of their own", "Две рейки с зазором 74 мм, без своего мотора", "Арасы 74 мм екі рейка, өз моторы жоқ")],
    [l("What turns to aim", "Что поворачивается", "Не бұрылады"), l("The whole shooter, with both motors and the camera", "Весь шутер вместе с двумя моторами и камерой", "Екі моторы мен камерасы бар бүкіл атқыш"), l("A light deflector above two flywheels that stay put", "Лёгкий отражатель над двумя неподвижными маховиками", "Орнынан қозғалмайтын екі маховик үстіндегі жеңіл шағылдырғыш")],
    [l("Cables to the turret", "Кабели к турели", "Турельге баратын кабель"), l("A chain of 37 links, about 370° of travel", "Цепь из 37 звеньев, ход около 370°", "37 буынды шынжыр, жүрісі шамамен 370°"), l("None, turns through 360° without winding up", "Нет, крутится на 360° и ничего не наматывает", "Жоқ, 360° айналады, ештеңе оралмайды")],
    [l("Exit angle", "Угол вылета", "Ұшу бұрышы"), l("41° to 67°, set by a servo", "От 41° до 67°, задаёт серво", "41°–67°, серво береді"), l("One angle, about 54°", "Один, около 54°", "Біреу, шамамен 54°")],
    [l("Lift", "Лифт", "Көтергіш"), l("Drive motors lift the robot", "Робота поднимают моторы шасси", "Роботты жүріс моторлары көтереді"), l("None in the CAD", "В CAD нет", "CAD-та жоқ")],
    [l("Motors and servos", "Моторы и серво", "Мотор мен серво"), l("8 and 4", "8 и 4", "8 және 4"), l("8 and 3", "8 и 3", "8 және 3")],
  ] as [L, L, L][],
  size: l("Length × width × height, mm", "Длина × ширина × высота, мм", "Ұзындығы × ені × биіктігі, мм"),
  read: [
    {
      title: l("Kept", "Сохранили", "Сақтағаны"),
      claims: [
        { evidence: "calculated", text: l("Mecanum with belts at almost the same wheel speed, silicone they make themselves, and one motor that does several jobs.", "Меканум на ремнях почти с той же скоростью колёс, собственный силикон и один мотор на несколько задач.", "Дөңгелек жылдамдығы дерлік бірдей белдікті меканум, өздері құйған силикон және бірнеше іс атқаратын бір мотор.") },
        { evidence: "calculated", text: l("All eight motors are used both times. What changed is where the turret's motor went: VESPA turns its deflector with a servo.", "Оба раза заняты все восемь моторов. Изменилось то, куда ушёл мотор турели: отражатель VESPA крутит серво.", "Екі жолы да сегіз мотордың бәрі қолданылған. Турель моторының орны өзгерді: VESPA шағылдырғышын серво бұрады.") },
      ],
    },
    {
      title: l("Turned round", "Развернули", "Керісінше жасағаны"),
      claims: [
        { evidence: "verified", text: l("The team says a wound-up cable is what the new turret gets rid of. Nothing on the turning part needs power.", "Команда пишет, что новая турель избавляет от скрученного кабеля. На поворотной части нет ничего, чему нужно питание.", "Команда жаңа турель оралған кабельден құтқарады деп жазады. Бұрылатын бөлікте қуат керек ететін ештеңе жоқ."), source: "vespa" },
        { evidence: "judgement", text: l("They paid for it with the moving hood. ARTEMIS adjusts speed and angle, VESPA only speed.", "Заплатили за это подвижной направляющей. ARTEMIS меняет скорость и угол, VESPA — только скорость.", "Оның бағасы — қозғалмалы бағыттауыш. ARTEMIS жылдамдық пен бұрышты өзгертеді, VESPA тек жылдамдықты.") },
      ],
    },
    {
      title: l("Forced by the game", "Заставила игра", "Ойын мәжбүр еткені"),
      claims: [
        { evidence: "judgement", text: l("Two sizes of ball are why VESPA has sorting rails and a second path. A ring that fits one ball exactly, as on ARTEMIS, would not do.", "Из-за мячей двух размеров у VESPA появились рейки и второй путь. Кольцо ровно под один мяч, как у ARTEMIS, тут не годится.", "Екі өлшемді доп болғандықтан VESPA-да сұрыптау рейкалары мен екінші жол бар. ARTEMIS-тегідей бір допқа дәл сақина мұнда жарамайды.") },
      ],
    },
    {
      title: l("And then again", "А потом ещё раз", "Сосын тағы да"),
      claims: [
        { evidence: "judgement", text: l("The model in the team's own simulator shows the next robot, VESPA 2. It has a turret with a moving hood once more, now with three flywheels. The light deflector lasted one version.", "В симуляторе самой команды стоит модель следующего робота, VESPA 2. У него снова турель с подвижной направляющей, теперь с тремя маховиками. Лёгкий отражатель прожил одну версию.", "Команданың өз симуляторында келесі робот — VESPA 2 моделі тұр. Онда қайтадан қозғалмалы бағыттауышы бар турель, енді үш маховикпен. Жеңіл шағылдырғыш бір нұсқаға ғана жетті."), source: "sim" },
      ],
    },
  ] as { title: L; claims: Claim[] }[],
  sources: {
    vespa: { title: "VESPA, season page", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/seasons/2027-en.html", date: "2026-11-26" },
    sim: { title: "BioBuzzSim", by: "FTC 19705 WXYZ", url: "https://github.com/ErmesLee/BioBuzzSim" },
  },
  note: l(
    "Numbers come from the two CAD files and the team's pages. The reasons are our reading, unless marked otherwise.",
    "Числа взяты из двух файлов CAD и со страниц команды. Причины — наше прочтение, если не отмечено иначе.",
    "Сандар екі CAD файлынан және команда беттерінен алынған. Себептері, басқаша белгіленбесе, — біздің түсінігіміз.",
  ),
  open: l("Open in Compare", "Открыть в сравнении", "Салыстыруда ашу"),
};
