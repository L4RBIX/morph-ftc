import { l } from "@/lib/i18n";
import type { Architecture } from "./types";

const ramp = { id: "ramp", name: l("Ramp", "Рампа", "Рампа"), note: l("Gives the roller something to squeeze against", "Опора, к которой ролик прижимает мяч", "Ролик допты қысатын тірек") };
const transfer = { id: "transfer", name: l("Transfer roller", "Передаточный ролик", "Өткізу ролигі"), note: l("Takes over before the first roller lets go", "Подхватывает мяч раньше, чем отпустит первый ролик", "Бірінші ролик жібермей тұрып іліп алады") };

export const INTAKES: Architecture[] = [
  {
    id: "roller-intake",
    family: "intake",
    name: l("Ground roller intake", "Напольный роликовый захват", "Еден роликті жинағышы"),
    thesis: l("Touch it, own it", "Коснулся — забрал", "Тисе — алды"),
    how: l(
      "A full-width powered roller pulls balls up a ramp. Soft wheels or tubing deform around the ball and grip it.",
      "Приводной ролик во всю ширину затягивает мячи на рампу. Мягкие колёса или трубки обжимают мяч.",
      "Толық енді жетекті ролик доптарды рампамен тартады. Жұмсақ дөңгелектер не түтіктер допты қысып ұстайды.",
    ),
    stages: [
      l("The robot drives at the balls. Nothing unfolds.", "Робот едет на мячи. Ничего не раскладывается.", "Робот доптарға қарай жүреді. Ештеңе ашылмайды."),
      l("The roller surface must move faster than the robot.", "Поверхность ролика должна двигаться быстрее робота.", "Ролик беті роботтан жылдам қозғалуы керек."),
      l("Compression turns wheel torque into pull.", "Сжатие превращает момент колеса в тягу.", "Қысу дөңгелек моментін тартуға айналдырады."),
      l("The ball climbs the ramp to the transfer roller.", "Мяч поднимается по рампе к передаточному ролику.", "Доп рампамен өткізу ролигіне көтеріледі."),
      l("Rollers stop when four elements are inside.", "При четырёх элементах внутри ролики останавливаются.", "Ішінде төрт элемент болғанда роликтер тоқтайды."),
    ],
    parts: [
      { id: "roller", name: l("Front roller", "Передний ролик", "Алдыңғы ролик"), note: l("Compliant wheels across the full width", "Мягкие колёса по всей ширине", "Бүкіл енімен жұмсақ дөңгелектер") },
      ramp, transfer,
      { id: "motor", name: l("Intake motor", "Мотор захвата", "Жинағыш моторы"), note: l("Reverses to clear a jam", "Реверс убирает застрявший мяч", "Кері айналып, кептелісті шығарады") },
    ],
    pros: [
      { evidence: "judgement", text: l("Wide, tolerant and quick to build", "Широкий, прощает ошибки, быстро собирается", "Кең, қатені кешіреді, тез жиналады") },
      { evidence: "verified", source: "gm0-intake", text: l("Game Manual 0 rates rubber-band rollers very good with balls", "Game Manual 0 высоко оценивает ролики с резинками для мячей", "Game Manual 0 резеңкелі роликтерді доптарға өте жақсы деп бағалайды") },
    ],
    cons: [
      { evidence: "judgement", text: l("Bands and tubing wear and need replacing", "Резинки и трубки изнашиваются", "Резеңкелер мен түтіктер тозады") },
      { evidence: "judgement", text: l("Takes whatever it meets, including opponent NECTAR", "Берёт всё подряд, включая чужой NECTAR", "Кездескеннің бәрін, соның ішінде қарсыластың NECTAR-ын да алады") },
    ],
    mechanical: { level: 1, why: l("One or two shafts and a ramp", "Один-два вала и рампа", "Бір-екі білік пен рампа") },
    software: { level: 1, why: l("On, off, reverse, plus a count of four", "Вкл, выкл, реверс и счёт до четырёх", "Қосу, өшіру, кері айналу және төртке дейін санау") },
    maintenance: l("Replace bands or wheels, clear hair from shafts, check set screws.", "Менять резинки или колёса, чистить валы, проверять стопорные винты.", "Резеңкені не дөңгелекті ауыстыру, біліктерді тазалау, бұрандаларды тексеру."),
    packaging: l("Uses the full front of the robot and has to start inside 18 in.", "Занимает весь перед робота и должен стартовать внутри 45,7 см.", "Роботтың алдын түгел алады және 45,7 см ішінен басталуы керек."),
    failures: [
      l("Roller slips on its shaft (12862 fixed loose set screws with threadlocker)", "Ролик проскальзывает на валу (12862 решила это фиксатором резьбы)", "Ролик білікте сырғиды (12862 бұранда желімімен шешті)"),
      l("Robot outruns the roller and pushes balls away", "Робот быстрее ролика и отталкивает мячи", "Робот роликтен озып, доптарды итереді"),
      l("Extra balls trapped under the bar still count as controlled", "Мячи, застрявшие под захватом, тоже считаются удержанием", "Жинағыш астында қалған доптар да ұстау болып саналады"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Four elements is the limit (G407). Stop the fifth before it enters", "Предел — четыре элемента (G407). Пятый нужно остановить до входа", "Шек — төрт элемент (G407). Бесіншісін кіргізбей тоқтату керек") },
      { evidence: "verified", source: "ev-card", text: l("Team 14343 received a yellow card because its robot could hold six", "Команда 14343 получила жёлтую карточку: робот мог держать шесть", "14343 командасы сары қағаз алды: роботы алты доп ұстай алған") },
    ],
    suits: l("Every team. Build this first and make it boringly reliable.", "Любая команда. Начните с него и доведите до скучной надёжности.", "Кез келген команда. Алдымен осыны жасап, әбден сенімді етіңіз."),
    examples: [
      { team: "26463 H.E.R.O.", what: l("Three-stage intake with surgical tubing", "Трёхступенчатый захват с хирургической трубкой", "Хирургиялық түтікті үш сатылы жинағыш"), source: "hero" },
      { team: "12737 Electric Mayhem White", what: l("Rubber-band rollers on two sides", "Ролики с резинками с двух сторон", "Екі жағынан резеңкелі роликтер"), source: "white" },
      { team: "4729 EMU Robotics", what: l("Tested compliant wheels against each other", "Сравнили мягкие колёса между собой", "Жұмсақ дөңгелектерді өзара салыстырды"), source: "emu" },
    ],
    sources: ["gm0-intake", "hero", "white", "emu", "waldon-roller", "ev-card", "manual"],
  },
  {
    id: "deployable-intake",
    family: "intake",
    name: l("Deployable intake", "Откидной захват", "Ашылмалы жинағыш"),
    thesis: l("Start small, reach far", "Старт компактный, вылет большой", "Ықшам бастап, алысқа жету"),
    how: l(
      "The roller sits on arms that fold inside the starting cube, then drop past the frame. More reach, in exchange for a hinge that takes the hits.",
      "Ролик стоит на рычагах, сложенных в стартовый куб, а затем опускается за раму. Больше вылет, но удары принимает шарнир.",
      "Ролик бастапқы текшеге жиналатын иінтіректерде тұрып, кейін рамадан асып түседі. Алысқа жетеді, бірақ соққыны топса қабылдайды.",
    ),
    stages: [
      l("The arm swings down past the starting-size plane.", "Рычаг опускается за плоскость стартового размера.", "Иінтірек бастапқы өлшем жазықтығынан асып түседі."),
      l("The roller meets the ball ahead of the frame.", "Ролик встречает мяч перед рамой.", "Ролик допты рама алдында қарсы алады."),
      l("Arm weight or a spring sets compression.", "Сжатие задаёт вес рычага или пружина.", "Қысуды иінтірек салмағы не серіппе береді."),
      l("The ball crosses the gap between arm and ramp.", "Мяч проходит зазор между рычагом и рампой.", "Доп иінтірек пен рампа арасындағы саңылаудан өтеді."),
      l("The arm folds back before contact with other robots.", "Рычаг убирается до контакта с другими роботами.", "Басқа роботтармен соқтығыспай тұрып иінтірек жиналады."),
    ],
    parts: [
      { id: "arm", name: l("Arms", "Рычаги", "Иінтіректер"), note: l("Take hits outside the frame", "Принимают удары вне рамы", "Рамадан тыс соққыны қабылдайды") },
      { id: "roller", name: l("Roller", "Ролик", "Ролик"), note: l("Turns outward, over the ball", "Вращается над мячом", "Доптың үстімен айналады") },
      { id: "pivot", name: l("Pivot and hard stop", "Шарнир и упор", "Топса мен тірек"), note: l("The stop must be mechanical, not code", "Упор механический, а не программный", "Тірек бағдарламалық емес, механикалық") },
      { id: "envelope", name: l("Starting limit", "Стартовый предел", "Бастапқы шек"), note: l("18 in cube", "Куб 45,7 см", "45,7 см текше") },
      ramp, transfer,
    ],
    pros: [
      { evidence: "judgement", text: l("Reaches along walls and into corners", "Достаёт у стен и в углах", "Қабырға мен бұрыштағы доптарға жетеді") },
      { evidence: "judgement", text: l("Frees starting volume for the shooter", "Освобождает стартовый объём для шутера", "Атқышқа бастапқы көлемді босатады") },
    ],
    cons: [
      { evidence: "verified", source: "manual", text: l("The manual puts damage to exposed intakes at your own risk (G419)", "По правилам повреждение выступающего захвата — ваш риск (G419)", "Ереже бойынша шығып тұрған жинағыштың зақымы — өз тәуекеліңіз (G419)") },
      { evidence: "untested", text: l("We found no fully documented fold-out ball intake on a finished robot from this season or last", "Мы не нашли полностью описанного откидного захвата на готовом роботе этого и прошлого сезона", "Осы және өткен маусымның дайын роботынан толық сипатталған ашылмалы жинағыш таппадық") },
    ],
    mechanical: { level: 2, why: l("Hinge, stop, latch and wiring across a pivot", "Шарнир, упор, фиксатор и проводка через ось", "Топса, тірек, бекіткіш және ось арқылы өтетін сым") },
    software: { level: 2, why: l("Deploy state plus an interlock with driving", "Состояние развёртки и блокировка с движением", "Ашылу күйі және жүріспен өзара бұғаттау") },
    maintenance: l("Hinge play, arm straightness and the wire loop at the pivot.", "Люфт шарнира, прямота рычагов, петля провода у оси.", "Топса люфті, иінтіректің түзулігі, ось жанындағы сым ілмегі."),
    packaging: l("Needs stowed volume and a clear swing path. Extended size must stay within 18 × 24 in.", "Нужны место в сложенном виде и свободная траектория. В развёрнутом виде не больше 45,7 × 61 см.", "Жиналған күйге орын және бос траектория керек. Ашылғанда 45,7 × 61 см-ден аспауы тиіс."),
    failures: [
      l("Arm bends in a collision and the roller no longer sits level", "Рычаг гнётся при столкновении, ролик перекошен", "Соқтығыста иінтірек майысып, ролик қисаяды"),
      l("Ball stalls in the gap between arm and ramp", "Мяч застревает между рычагом и рампой", "Доп иінтірек пен рампа арасында тұрып қалады"),
      l("Driver pushes a wall with the arm down", "Водитель упирается в стену с опущенным рычагом", "Жүргізуші түсірулі иінтірекпен қабырғаға тіреледі"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Expansion must be stopped by hardware. A software limit does not count (R105)", "Вылет ограничивает механика. Программный предел не считается (R105)", "Ұзаруды механика шектеуі керек. Бағдарламалық шек есептелмейді (R105)") },
    ],
    suits: l("A team whose fixed intake already works and who keeps losing balls along the wall.", "Команда с рабочим фиксированным захватом, которая теряет мячи у стен.", "Бекітілген жинағышы істеп тұрған, бірақ қабырға жанында доп жоғалтатын команда."),
    examples: [
      { team: "32717 ThunderBolts", what: l("ENEL's front arms rotate about the second roller axis in our CAD", "В нашем CAD передние рычаги ENEL вращаются вокруг оси второго ролика", "Біздің CAD-та ENEL-дің алдыңғы иінтіректері екінші ролик осінде бұрылады"), source: "enel" },
      { team: "6165 MSET Cuttlefish", what: l("Flip-up intake from Freight Frenzy, not a ball shooter", "Откидной захват Freight Frenzy, не для стрельбы мячами", "Freight Frenzy-дегі ашылмалы жинағыш, доп ататын робот емес"), source: "gm0-transfer" },
    ],
    enel: "intake",
    sources: ["gm0-transfer", "manual", "enel"],
  },
  {
    id: "flower-intake",
    family: "intake",
    name: l("FLOWER intake", "Захват из FLOWER", "FLOWER жинағышы"),
    thesis: l("Four balls waiting in a tube", "Четыре мяча ждут в трубе", "Түтікте төрт доп күтіп тұр"),
    how: l(
      "A narrow tool enters the opening at the base of a FLOWER, lifts the bottom POLLEN over the lip and pulls it into the robot. The stack drops and the next ball is ready.",
      "Узкий захват входит в проём у основания FLOWER, поднимает нижний POLLEN через бортик и тянет в робота. Столб опускается, следующий мяч готов.",
      "Тар құрал FLOWER түбіндегі саңылауға кіріп, төменгі POLLEN-ді ернеуден асырып, роботқа тартады. Баған түсіп, келесі доп дайын болады.",
    ),
    stages: [
      l("The robot lines up with the tube.", "Робот выравнивается по трубе.", "Робот түтікке тураланады."),
      l("The tip enters an opening 3.55 in tall.", "Наконечник входит в проём высотой 9 см.", "Ұшы биіктігі 9 см саңылауға кіреді."),
      l("The roller grips the bottom ball and lifts it over the lip.", "Ролик берёт нижний мяч и поднимает через бортик.", "Ролик төменгі допты қысып, ернеуден асырады."),
      l("The ball travels up the ramp. The stack drops by one.", "Мяч идёт по рампе. Столб опускается на один.", "Доп рампамен жүреді. Баған біреуге түседі."),
      l("The robot backs away when it has enough.", "Набрав достаточно, робот отъезжает.", "Жеткілікті алған соң робот шегінеді."),
    ],
    parts: [
      { id: "flower", name: l("FLOWER", "FLOWER", "FLOWER"), note: l("Schematic drawn from manual dimensions", "Схема по размерам из правил", "Ереже өлшемдері бойынша сызба") },
      { id: "roller", name: l("Tip roller", "Ролик наконечника", "Ұш ролигі"), note: l("Has to fit a 3.55 × 3.57 in opening", "Должен входить в проём 9,0 × 9,1 см", "9,0 × 9,1 см саңылауға сыюы керек") },
      { id: "arm", name: l("Arm", "Рычаг", "Иінтірек"), note: l("Keeps the tip at the right height", "Держит наконечник на нужной высоте", "Ұшты керек биіктікте ұстайды") },
      ramp, transfer,
    ],
    pros: [
      { evidence: "verified", source: "manual", text: l("Each FLOWER starts with 4 POLLEN in one known place", "В каждом FLOWER на старте 4 POLLEN в известном месте", "Әр FLOWER-де басында белгілі жерде 4 POLLEN тұрады") },
      { evidence: "verified", source: "ev-sizes", text: l("Team 14343 later named the missing FLOWER intake as its main weakness", "Команда 14343 позже назвала отсутствие такого захвата главной слабостью", "14343 командасы кейін мұндай жинағыштың жоқтығын басты әлсіздігі деп атады") },
    ],
    cons: [
      { evidence: "judgement", text: l("Costs driver time to line up", "Тратит время водителя на выравнивание", "Туралауға жүргізушінің уақыты кетеді") },
      { evidence: "verified", source: "ev-meet", text: l("Team 14343's string-released version skipped and broke", "Вариант 14343 со спуском на нити проскакивал и сломался", "14343-тің жіппен босатылатын нұсқасы сырғып, сынды") },
    ],
    mechanical: { level: 2, why: l("A small mechanism that has to reach a tight opening", "Небольшой механизм для узкого проёма", "Тар саңылауға жететін шағын механизм") },
    software: { level: 2, why: l("Alignment assist and a timed sequence", "Помощь в выравнивании и последовательность по времени", "Туралауға көмек және уақыт бойынша реттілік") },
    maintenance: l("Tip height, linkage wear and the soft roller.", "Высота наконечника, износ тяг, мягкий ролик.", "Ұш биіктігі, тартқыш тозуы, жұмсақ ролик."),
    packaging: l("Claims one side of the robot at floor level, often the same side as the ground intake.", "Занимает одну сторону у пола, часто ту же, где напольный захват.", "Еден деңгейінде бір жақты алады, көбіне ол еден жинағышымен бір жақ."),
    failures: [
      l("Tip catches the lip instead of the ball", "Наконечник цепляет бортик вместо мяча", "Ұшы доптың орнына ернеуге ілінеді"),
      l("Robot parks a few centimetres off and nothing moves", "Робот встал на пару сантиметров мимо, и ничего не идёт", "Робот бірнеше сантиметр қате тұрып, ештеңе қозғалмайды"),
    ],
    season: [
      { evidence: "verified", source: "manual", text: l("Only POLLEN may come out, only from the bottom (G418)", "Забирать можно только POLLEN и только снизу (G418)", "Тек POLLEN-ді, тек төменнен алуға болады (G418)") },
      { evidence: "verified", source: "manual", text: l("Do not grab or attach to the FLOWER. A shape that partly wraps it for alignment is allowed (G415)", "Нельзя хватать FLOWER. Выемка для выравнивания разрешена (G415)", "FLOWER-ді ұстауға болмайды. Туралауға арналған ойық рұқсат (G415)") },
    ],
    suits: l("A team with a dependable ground intake that wants a predictable second source of POLLEN.", "Команда с надёжным напольным захватом, которой нужен второй источник POLLEN.", "Еден жинағышы сенімді, POLLEN-нің екінші көзі керек команда."),
    examples: [
      { team: "goBILDA StarterBot", what: l("Kit robot that pulls POLLEN into its intake", "Робот из набора, тянет POLLEN в захват", "POLLEN-ді жинағышқа тартатын жинақ роботы"), source: "gobilda-starter" },
      { team: "12527 and 16095", what: l("Open CAD test robot with a FLOWER intake", "Тестовый робот с открытым CAD и захватом из FLOWER", "FLOWER жинағышы бар ашық CAD сынақ роботы"), source: "proto-flower" },
    ],
    sources: ["manual", "ev-sizes", "ev-meet", "gobilda-starter", "proto-flower"],
  },
];
