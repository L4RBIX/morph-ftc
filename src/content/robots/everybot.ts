import { l } from "@/lib/i18n";
import type { Robot } from "./types";

const THREAD = "https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058";
const CREW = "Robonauts Everybot (FRC 118)";
const doc = (id: string) => `https://docs.google.com/document/d/${id}/edit`;

export const everybot: Robot = {
  slug: "everybot-118",
  name: "Everybot",
  revision: l("CAD exported 25 December 2026", "Экспорт CAD от 25 декабря 2026", "CAD экспорты, 2026 ж. 25 желтоқсан"),
  teams: [{ number: null, name: CREW }],
  place: l("USA", "США", "АҚШ"),
  season: "biobuzz",
  shelf: "starter",
  published: "2026-10-21",
  retrieved: "2026-12-25",
  thesis: l("Four balls in one throw", "Четыре мяча одним броском", "Төрт доп бір лақтырумен"),
  intro: l(
    "The Robonauts, FRC team 118, design this robot so that other teams can build it with common tools and a 3D printer. Five rollers pull in both sizes of ball, and one gap sorts them: POLLEN falls back to the catapult, NECTAR rides up the tower.",
    "Robonauts, команда FRC 118, проектирует этого робота, чтобы его могли собрать другие: хватит обычных инструментов и 3D-принтера. Пять роликов втягивают мячи обоих размеров, а сортирует их один зазор: POLLEN падает назад, к катапульте, NECTAR едет вверх по башне.",
    "Robonauts, FRC 118 командасы, бұл роботты басқа командалар да жинай алуы үшін жобалайды: қарапайым құралдар мен 3D принтер жетеді. Бес ролик екі өлшемді допты да тартады, оларды бір саңылау сұрыптайды: POLLEN артқа, катапультаға түседі, NECTAR мұнарамен жоғары көтеріледі.",
  ),
  toBuild: l(
    "Its designers publish the CAD, step-by-step guides, the code and a parts list, so that other teams can build it. The listed parts cost $1,254.88, without the hubs and the screws. Their advice: first build the starter robot of your kit maker, then this one.",
    "Авторы выложили CAD, пошаговые инструкции, код и список деталей, чтобы робота могли собрать другие команды. Детали по списку стоят $1254,88, без хабов и крепежа. Их совет: сначала соберите стартового робота от производителя, потом этого.",
    "Авторлары басқа командалар да жинай алсын деп CAD-ты, қадамдық нұсқаулықты, кодты және бөлшектер тізімін жариялаған. Тізімдегі бөлшектер $1254,88 тұрады, хабтар мен бұрандаларсыз. Кеңестері: алдымен өндірушінің бастапқы роботын, содан кейін осыны жинаңыз.",
  ),
  profile: {
    aim: "chassis", travel: null, launch: "pollen", hardware: ["catapult", "volley"],
    sorting: "passive", storage: "hopper", feed: "gravity", status: "starter", evidence: "team-and-cad",
  },
  tags: { drive: "mecanum", launcher: "catapult", hood: "none", intake: "roller", strategy: "both" },
  motors: 7,
  servos: 2,
  holds: l("4 POLLEN, one throw", "4 POLLEN на один бросок", "Бір лақтыруға 4 POLLEN"),
  groups: [
    {
      id: "drivetrain",
      note: l("Mecanum on a printed frame", "Меканум на напечатанной раме", "Басып шығарылған рамадағы меканум"),
      what: [
        { evidence: "verified", source: "chassis", text: l("Printed shells clamp around square tubes from above and below.", "Напечатанные половинки зажимают квадратные трубки сверху и снизу.", "Басып шығарылған жартылар төртқырлы түтіктерді үстінен және астынан қысып ұстайды.") },
        { evidence: "calculated", source: "cad", text: l("The tubes have no holes in the CAD, so nothing there asks for drilling them.", "В CAD в трубках нет отверстий: судя по нему, сверлить их не нужно.", "CAD-та түтіктерде тесік жоқ: соған қарағанда, оларды бұрғылаудың қажеті жоқ.") },
        { evidence: "verified", source: "chassis", text: l("Zip ties hold the drive motors. The bolts at the front of a motor only stop it from turning.", "Моторы шасси держат кабельные стяжки. Болты спереди только не дают мотору провернуться.", "Жүріс моторларын пластик қамыттар ұстайды. Алдындағы болттар мотордың айналып кетуіне ғана жол бермейді.") },
        { evidence: "calculated", source: "bom", text: l("Each wheel sits straight on its motor. The parts list names 312 rpm motors, the wheels are 104 mm: about 1.7 m/s with no load.", "Каждое колесо стоит прямо на своём моторе. В списке деталей моторы 312 об/мин, колёса 104 мм: около 1,7 м/с без нагрузки.", "Әр дөңгелек өз моторына тікелей отырғызылған. Бөлшектер тізімінде 312 айн/мин моторлар, дөңгелектер 104 мм: жүктемесіз шамамен 1,7 м/с.") },
      ],
    },
    {
      id: "intake",
      note: l("One motor turns five rollers", "Один мотор крутит пять роликов", "Бір мотор бес роликті айналдырады"),
      what: [
        { evidence: "verified", source: "intake", text: l("A roller here is two printed discs with 16 rubber bands stretched between them. The guide says not to make the bands very tight.", "Ролик здесь — два напечатанных диска, между которыми натянуты 16 резинок. Сильно натягивать их инструкция не советует.", "Мұндағы ролик — басып шығарылған екі диск және олардың арасына керілген 16 резеңке. Нұсқаулық оларды қатты кермеуді айтады.") },
        { evidence: "calculated", source: "cad", text: l("Chains carry the turning upwards. The motor and the three lower rollers have 12 teeth each, so they turn equally fast, 435 rpm by the guide. The two rollers of the tower have 24 teeth and turn at half that speed.", "Вращение идёт наверх по цепям. На моторе и трёх нижних роликах по 12 зубьев, поэтому скорость у них одна, по инструкции 435 об/мин. На двух роликах башни по 24 зуба, они крутятся вдвое медленнее.", "Айналысты жоғары қарай шынжырлар жеткізеді. Мотор мен төменгі үш роликте 12 тістен, сондықтан жылдамдығы бірдей, нұсқаулық бойынша 435 айн/мин. Мұнараның екі ролигінде 24 тістен, олар екі есе баяу айналады.") },
        { evidence: "calculated", source: "cad", text: l("The ramp curves around the two lowest rollers, 53 mm away from the bands. A POLLEN is 71 mm, so it pushes about 18 mm into them.", "Скат огибает два нижних ролика, от него до резинок 53 мм. POLLEN — 71 мм, поэтому он вдавливается в резинки примерно на 18 мм.", "Еңіс төменгі екі роликті доғамен айналады, одан резеңкелерге дейін 53 мм. POLLEN 71 мм, сондықтан ол резеңкелерге шамамен 18 мм батады.") },
      ],
    },
    {
      id: "arm",
      note: l("Two servos, a rod with rollers", "Два серво, стержень с роликами", "Екі серво, роликті өзек"),
      what: [
        { evidence: "verified", source: "cad", text: l("Two servos lower two arms with a fibreglass rod between them. Seven printed rollers sit on the rod.", "Два серво опускают два рычага со стеклопластиковым стержнем между ними. На стержне семь напечатанных роликов.", "Екі серво екі иінтіректі түсіреді, олардың арасында шыныпластик өзек бар. Өзекте басып шығарылған жеті ролик тұр.") },
        { evidence: "calculated", source: "cad", text: l("In the CAD the arms swing through 90° and then touch the servo mounts. At the bottom the rod is 15 mm above the floor, lower than the middle of a POLLEN.", "В CAD рычаги проходят 90° и упираются в крепления серво. Внизу стержень висит в 15 мм от пола, ниже середины POLLEN.", "CAD-та иінтіректер 90° бұрылып, серво бекіткіштеріне тіреледі. Төменде өзек еденнен 15 мм биіктікте, POLLEN ортасынан төмен тұрады.") },
        { evidence: "verified", source: "code", text: l("The program can also stop the arm half-way, at 50°. A comment in the code says why: to keep NECTAR away from the robot.", "Программа может остановить рычаг и на полпути, на 50°. В комментарии к коду сказано зачем: чтобы не подпускать NECTAR к роботу.", "Бағдарлама иінтіректі жарты жолда, 50°-та да тоқтата алады. Кодтағы түсініктемеде себебі жазылған: NECTAR-ды роботқа жақындатпау үшін.") },
        { evidence: "calculated", source: "cad", text: l("There the rod hangs 93 mm above the floor. POLLEN, 71 mm, fits under it. NECTAR, 91 mm, is almost as tall as the opening.", "Стержень тогда висит в 93 мм от пола. POLLEN, 71 мм, под ним проходит. NECTAR, 91 мм, почти вровень с ним.", "Бұл кезде өзек еденнен 93 мм биіктікте тұрады. 71 мм POLLEN оның астынан өтеді. 91 мм NECTAR онымен деңгейлес дерлік.") },
      ],
    },
    {
      id: "sorting",
      note: l("One gap decides", "Решает один зазор", "Бір саңылау шешеді"),
      what: [
        { evidence: "calculated", source: "cad", text: l("Behind the second roller a lip and a bar stand 75.6 mm apart. POLLEN, 71 mm, falls back between them. NECTAR, 91 mm, cannot, so it goes on up.", "За вторым роликом стоят бортик и планка, между ними 75,6 мм. POLLEN, 71 мм, проваливается туда назад. NECTAR, 91 мм, не проходит и едет выше.", "Екінші роликтің артында жиек пен тақтайша тұр, олардың арасы 75,6 мм. 71 мм POLLEN сол жерден артқа түседі. 91 мм NECTAR сыймай, одан әрі көтеріледі.") },
        { evidence: "calculated", source: "cad", text: l("On its way NECTAR has to squeeze past the lip: from there to the shaft of the roller it is only 89 mm.", "По пути NECTAR протискивается мимо бортика: от него до вала ролика всего 89 мм.", "Жолай NECTAR жиектің жанынан қысылып өтеді: одан ролик білігіне дейін небәрі 89 мм.") },
        { evidence: "verified", source: "sort", text: l("Lip and bar are small parts on purpose, the team explains, so that each robot can be tuned. A strip of foam on the bar belongs to it.", "Бортик и планка специально сделаны небольшими, объясняет команда: так их легче подогнать под своего робота. На планку ещё клеят полоску поролона.", "Жиек пен тақтайша әдейі шағын жасалған, деп түсіндіреді команда: оларды өз роботыңа баптау оңай. Тақтайшаға көбік жолағы да жапсырылады.") },
        { evidence: "verified", source: "hood", text: l("The tower rises without a motor: rubber bands pull it up all the time. A hook on a roller holds it down for the start and lets go when the intake first turns.", "Башня поднимается без мотора: её всё время тянут вверх резинки. На старте её держит крючок на ролике, он отпускает, когда захват начинает крутиться.", "Мұнара моторсыз көтеріледі: оны резеңкелер үнемі жоғары тартып тұрады. Бастапқыда оны роликтегі ілмек ұстайды, жинағыш айнала бастағанда ол босатады.") },
        { evidence: "calculated", source: "cad", text: l("The CAD shows the tower up, 577 mm above the floor. The rules allow that during a match, up to 737 mm (29 inches). At the start a robot has to fit a cube of 457 mm, so the tower begins folded down.", "В CAD башня поднята, до верха 577 мм. Во время матча правила это разрешают, предел 737 мм (29 дюймов). На старте робот должен помещаться в куб 457 мм, поэтому матч он начинает со сложенной башней.", "CAD-та мұнара көтерулі, төбесіне дейін 577 мм. Матч кезінде ереже бұған рұқсат етеді, шегі 737 мм (29 дюйм). Бастапқыда робот 457 мм кубқа сыюы керек, сондықтан матчты мұнарасын жинап бастайды.") },
      ],
    },
    {
      id: "feed",
      note: l("A hopper, no motor of its own", "Бункер без своего мотора", "Өз моторы жоқ бункер"),
      what: [
        { evidence: "calculated", source: "cad", text: l("POLLEN rolls down a chute that slopes by 10° and comes to rest on the two rods of the catapult. Nothing has to push it.", "POLLEN скатывается по лотку с наклоном 10° и ложится на два стержня катапульты. Толкать его не нужно.", "POLLEN 10° еңіс науамен домалап, катапультаның екі өзегіне жатады. Оны итерудің қажеті жоқ.") },
        { evidence: "calculated", source: "cad", text: l("The hopper is 416 mm wide inside. Four POLLEN side by side need 284 mm.", "Внутри бункер шириной 416 мм. Четырём POLLEN в ряд нужно 284 мм.", "Бункердің ішкі ені 416 мм. Қатар жатқан төрт POLLEN-ге 284 мм керек.") },
        { evidence: "verified", source: "hopper", text: l("Flat-head screws hold the back panels. The guide insists on them: otherwise the robot would not fit the 18-inch starting cube.", "Задние панели держат винты с потайной головкой. Инструкция на них настаивает: иначе робот не поместится в стартовый куб 18 дюймов.", "Артқы панельдерді жасырын басты бұрандалар ұстайды. Нұсқаулық дәл соларды талап етеді: әйтпесе робот 18 дюймдік бастапқы кубқа сыймайды.") },
      ],
    },
    {
      id: "shooter",
      note: l("Two motors and rubber bands", "Два мотора и резинки", "Екі мотор және резеңкелер"),
      what: [
        { evidence: "verified", source: "catapult", text: l("Two 223 rpm motors swing two arms. Two fibreglass rods join the arms, and the balls lie on the rods.", "Два мотора 223 об/мин поворачивают два рычага. Рычаги соединены двумя стеклопластиковыми стержнями, на них лежат мячи.", "223 айн/мин екі мотор екі иінтіректі бұрады. Иінтіректерді екі шыныпластик өзек қосады, доптар соларда жатады.") },
        { evidence: "calculated", source: "cad", text: l("The arms swing 71° up out of the hopper until they meet the frame. The balls fly on at about 66° above level.", "Рычаги поднимаются из бункера на 71° и упираются в корпус. Мячи летят дальше под углом около 66° к горизонту.", "Иінтіректер бункерден 71° көтеріліп, корпусқа тіреледі. Доптар көкжиекке шамамен 66° бұрышпен ұшып кетеді.") },
        { evidence: "calculated", source: "cad", text: l("At rest the bands run just behind the pivot and hold the arms down. The motors lift them by about 11°, and from there the bands pull up as well.", "В покое резинки проходят чуть позади оси и прижимают рычаги вниз. Моторы поднимают их примерно на 11°, а дальше резинки тоже тянут вверх.", "Тыныш күйде резеңкелер осьтің сәл артынан өтіп, иінтіректерді төмен басып тұрады. Моторлар оларды шамамен 11° көтереді, содан әрі резеңкелер де жоғары тартады.") },
        { evidence: "verified", source: "code", text: l("One button makes one throw: 0.25 s of power up, 0.3 s down, then none. Four balls get full power, three 96%, two 89%, one 85%.", "Одна кнопка — один бросок: 0,25 с мощности вверх, 0,3 с вниз, потом моторы выключены. Для четырёх мячей мощность полная, для трёх 96%, для двух 89%, для одного 85%.", "Бір түйме — бір лақтыру: 0,25 с жоғары, 0,3 с төмен, сосын моторлар өшеді. Төрт допқа толық қуат, үшеуіне 96%, екеуіне 89%, біреуіне 85% беріледі.") },
      ],
    },
    {
      id: "control",
      note: l("Two hubs, no sensors", "Два хаба, датчиков нет", "Екі хаб, датчик жоқ"),
      what: [
        { evidence: "verified", source: "wiring", text: l("Four drive motors and two servos plug into the Control Hub, two catapult motors and the intake motor into the Expansion Hub. One motor port stays free.", "К Control Hub подключены четыре мотора шасси и два серво, к Expansion Hub — два мотора катапульты и мотор захвата. Один порт для мотора свободен.", "Control Hub-қа төрт жүріс моторы мен екі серво, Expansion Hub-қа екі катапульта моторы мен жинағыш моторы қосылады. Мотордың бір порты бос қалады.") },
        { evidence: "verified", source: "code", text: l("The published program is for driver control only. It reads no sensor and no camera: the throw runs on a timer.", "Опубликована только программа для управления с геймпада. Датчиков и камеры в ней нет: бросок идёт по таймеру.", "Тек геймпадпен басқаруға арналған бағдарлама жарияланған. Онда датчик те, камера да жоқ: лақтыру таймермен жүреді.") },
      ],
    },
  ],
  stages: [
    l("Collect", "Сбор", "Жинау"),
    l("Sort", "Сортировка", "Сұрыптау"),
    l("Aim", "Наведение", "Көздеу"),
    l("Lift", "Подъём", "Көтеру"),
    l("Throw", "Бросок", "Лақтыру"),
  ],
  cycle: [
    l("The arm lowers its rod into a FLOWER. The rollers pull the POLLEN up the ramp.", "Рычаг опускает стержень в FLOWER. Ролики тянут POLLEN вверх по скату.", "Иінтірек өзекті FLOWER-ге түсіреді. Роликтер POLLEN-ді еңіспен жоғары тартады."),
    l("POLLEN falls back through the gap into the hopper. NECTAR rides on up and leaves at the top.", "POLLEN проваливается через зазор назад, в бункер. NECTAR едет дальше вверх и выходит наверху.", "POLLEN саңылау арқылы артқа, бункерге түседі. NECTAR одан әрі көтеріліп, жоғарыдан шығады."),
    l("There is no turret. The driver turns the whole robot to the goal.", "Турели нет. Водитель поворачивает к цели всего робота.", "Турель жоқ. Жүргізуші нысанаға бүкіл роботты бұрады."),
    l("All four POLLEN lie side by side on two rods. The motors lift them against the rubber bands, 11° up.", "Все четыре POLLEN лежат в ряд на двух стержнях. Моторы поднимают их на 11°, пока резинки тянут вниз.", "Төрт POLLEN да екі өзекте қатар жатыр. Резеңкелер төмен тартып тұрғанда моторлар оларды 11° көтереді."),
    l("From here the bands pull up too. The arms hit the frame, four balls fly on, and the motors pull the arms back down.", "Дальше помогают и резинки. Рычаги упираются в корпус, мячи летят, моторы опускают рычаги.", "Осы жерден резеңкелер де жоғары тартады. Иінтірек корпусқа тіреліп, төрт доп ұшады, моторлар оны қайта түсіреді."),
  ],
  decisions: [
    {
      chose: l("One throw for all four", "Один бросок на все четыре мяча", "Төрт допқа бір лақтыру"),
      facts: [
        { evidence: "verified", source: "start", text: l("The team says the catapult can be tuned to throw all four POLLEN from the edge of the field or from up to about 36 cm (14 inches) in front of it.", "По словам команды, катапульту можно настроить на бросок всех четырёх POLLEN от самого борта поля или не дальше 36 см (14 дюймов) от него.", "Команданың айтуынша, катапультаны төрт POLLEN-ді алаң шетінің дәл жанынан немесе одан 36 см-ге (14 дюймге) дейінгі жерден лақтыруға баптауға болады.") },
        { evidence: "judgement", text: l("No flywheel has to spin up and no ball has to be fed. The price: if the aim is wrong, all four miss together.", "Не нужно разгонять маховик и подавать мячи по одному. Цена: при неточной наводке мимо летят сразу все четыре.", "Маховикті үдетудің де, доптарды бір-бірлеп берудің де қажеті жоқ. Бағасы: көздеу дәл болмаса, төртеуі бірден мүлт кетеді.") },
      ],
    },
    {
      chose: l("Rubber bands help the motors", "Резинки помогают моторам", "Резеңкелер моторларға көмектеседі"),
      facts: [
        { evidence: "verified", source: "table", text: l("An arm has only about 90° to reach its speed. In the team's own table no motor manages that alone, so every version needs the bands.", "Чтобы набрать скорость, у рычага есть лишь около 90°. В таблице команды ни один мотор не справляется сам, поэтому резинки нужны в любом варианте.", "Жылдамдық алуға иінтіректе небәрі 90° шамасы бар. Команда кестесінде бірде-бір мотор мұны жалғыз істей алмайды, сондықтан резеңке кез келген нұсқада керек.") },
        { evidence: "calculated", source: "sheet", text: l("The table wants the balls to leave at 5.3 m/s. The motors alone, at 223 rpm, would give about 5.0 m/s.", "По таблице мячи должны вылетать со скоростью 5,3 м/с. Одни моторы при 223 об/мин дали бы около 5,0 м/с.", "Кесте бойынша доптар 5,3 м/с жылдамдықпен ұшуы керек. 223 айн/мин моторлардың өзі шамамен 5,0 м/с берер еді.") },
        { evidence: "verified", source: "bands", text: l("There is a limit. Another team added more bands, and the same motors could no longer pull the catapult back down.", "Есть и предел. Другая команда добавила резинок, и те же моторы уже не смогли оттянуть катапульту назад.", "Шегі де бар. Басқа команда резеңке қосты, сонда сол моторлар катапультаны кері тарта алмай қалды.") },
      ],
    },
    {
      chose: l("A tower for NECTAR, or a version without it", "Башня для NECTAR или вариант без неё", "NECTAR үшін мұнара немесе мұнарасыз нұсқа"),
      facts: [
        { evidence: "verified", source: "start", text: l("NECTAR in a FLOWER is worth little by itself, the team writes. It pays when a FLOWER already holds many points, or when the opponents cannot score there or clear it.", "Сам по себе NECTAR в FLOWER стоит немного, пишет команда. Он выгоден, когда на этой FLOWER уже много очков или когда соперник не может ни забить туда, ни очистить её.", "FLOWER-дегі NECTAR өз алдына көп ұпай бермейді, деп жазады команда. Ол сол FLOWER-де ұпай көп болғанда немесе қарсылас оған доп сала алмай, босата алмағанда тиімді.") },
        { evidence: "verified", source: "option", text: l("Two days after the release a version without the tower followed. It is simpler, and its catapult takes NECTAR too.", "Через два дня после релиза вышел вариант без башни. Он проще, и его катапульта берёт и NECTAR.", "Шығарылымнан екі күн өткен соң мұнарасыз нұсқасы шықты. Ол қарапайымырақ, оның катапультасы NECTAR-ды да алады.") },
      ],
    },
    {
      chose: l("Print it instead of buying it", "Печатать, а не покупать", "Сатып алмай, басып шығару"),
      facts: [
        { evidence: "verified", source: "print", text: l("Five rolls of filament at about $12 a kilogram make about $60 for the whole robot. Long parts are towel rods and fibreglass driveway markers.", "Пять катушек пластика примерно по $12 за килограмм — около $60 на всего робота. Длинные детали сделаны из штанг для полотенец и стеклопластиковых дорожных вешек.", "Килограмы шамамен $12 тұратын бес орам пластик — бүкіл роботқа $60 шамасы. Ұзын бөлшектер сүлгі ілетін түтіктер мен шыныпластик жол қадаларынан жасалған.") },
        { evidence: "verified", source: "bom", text: l("The team's parts list adds up to $1,254.88, without screws and without the hubs. Read on 26 December 2026.", "По списку команды детали стоят $1254,88 — без крепежа и без хабов. Смотрели 26 декабря 2026 года.", "Команда тізімі бойынша бөлшектер $1254,88 тұрады — бұрандалар мен хабтарсыз. 2026 жылғы 26 желтоқсанда қаралды.") },
        { evidence: "verified", source: "release", text: l("The CAD can be switched between more than 600 variants, for different motors, tubes and shafts.", "CAD переключается между более чем 600 вариантами: под разные моторы, трубки и валы.", "CAD-ты 600-ден астам нұсқаға ауыстыруға болады: әртүрлі моторға, түтікке және білікке.") },
      ],
    },
  ],
  learned: [
    { evidence: "verified", source: "print", text: l("The hardest part, the team says, was to make printed parts that survive the forces and are still easy to print.", "Труднее всего, по словам команды, было сделать печатные детали, которые выдерживают нагрузки и при этом легко печатаются.", "Команданың айтуынша, ең қиыны — жүктемеге төзетін, бірақ оңай басылатын бөлшектер жасау болды.") },
    { evidence: "verified", source: "catapult", text: l("Each catapult arm has two bolts that matter most: one in the hard stop, one in the anchor of the bands. Without them the printed parts will fail, the guide warns.", "В каждом рычаге катапульты есть два самых важных болта: один в упоре, другой в креплении резинок. Без них напечатанные детали сломаются, предупреждает инструкция.", "Катапультаның әр иінтірегінде ең маңызды екі болт бар: бірі тіреуде, бірі резеңке бекітілетін жерде. Оларсыз басылған бөлшектер сынады, деп ескертеді нұсқаулық.") },
    { evidence: "verified", source: "width", text: l("The intake is narrower than the robot only because the chains need the room. A full-width intake would be a huge improvement, the team writes.", "Захват уже робота только потому, что рядом должны пройти цепи. Захват во всю ширину, пишет команда, стал бы огромным улучшением.", "Жинағыштың роботтан тар болуының жалғыз себебі — жанынан шынжырлар өтуі керек. Бүкіл енін алатын жинағыш үлкен жақсарту болар еді, деп жазады команда.") },
    { evidence: "verified", source: "spread", text: l("Do the balls spread sideways? Film the throw in slow motion, the team advises. Usually the balls hit each other. If not, the catapult probably bends.", "Мячи разлетаются в стороны? Снимите бросок замедленно, советует команда. Чаще всего мячи задевают друг друга. Если нет, скорее всего, гнётся катапульта.", "Доптар жан-жаққа шашырай ма? Лақтыруды баяу түсіріңіз, деп кеңес береді команда. Көбіне доптар бір-біріне соғылады. Олай болмаса, катапульта иілетін шығар.") },
    { evidence: "verified", source: "fix", text: l("One day after the release four parts had to be corrected: choosing other tubes in the CAD had moved the places where they are fixed.", "Через день после релиза пришлось исправить четыре детали: при выборе других трубок в CAD сдвигались места их крепления.", "Шығарылымнан бір күн өткен соң төрт бөлшекті түзетуге тура келді: CAD-та басқа түтік таңдалса, олардың бекіту орындары жылжып кететін.") },
    { evidence: "verified", source: "arc", text: l("From another team: ARC 18858 built its own version without the tower. Its catapult arm snapped the day before the event. Most likely their own fault, they write: they printed it in PETG, and the Everybot team recommends PLA+. The new one was cut from aluminium.", "Опыт другой команды: ARC 18858 собрала свой вариант без башни. Рычаг катапульты сломался за день до соревнований. Скорее всего, сами виноваты, пишет команда: напечатали из PETG, а авторы Everybot советуют PLA+. Новый вырезали из алюминия.", "Басқа команданың тәжірибесі: ARC 18858 мұнарасыз өз нұсқасын жасады. Катапульта иінтірегі жарыстан бір күн бұрын сынды. Кінә өзімізде болар, деп жазады команда: PETG-ден басып шығарған, ал Everybot авторлары PLA+ қолдануға кеңес береді. Жаңасын алюминийден кесті.") },
    { evidence: "verified", source: "arc", text: l("ARC also gave its intake a 1,150 rpm motor instead of 435. That was far too fast. Bigger sprockets had to slow the rollers so that balls would not fly out of the top.", "ARC также поставила на захват мотор 1150 об/мин вместо 435. Это оказалось слишком быстро. Ролики пришлось замедлить большими звёздочками, чтобы мячи не вылетали сверху.", "ARC жинағышқа 435 орнына 1150 айн/мин мотор да қойды. Ол тым жылдам болды. Доптар үстінен ұшып кетпеуі үшін роликтерді үлкен жұлдызшалармен баяулатуға тура келді.") },
  ],
  reading: [
    { evidence: "calculated", source: "vespa", text: l("Two teams arrived at almost the same sorting gap: 75.6 mm here, 74 mm in VESPA. Neither needs a motor or a sensor for it.", "Две команды пришли почти к одному зазору для сортировки: здесь 75,6 мм, у VESPA 74 мм. Ни той, ни другой не нужен для этого ни мотор, ни датчик.", "Екі команда бірдей дерлік сұрыптау саңылауына келді: мұнда 75,6 мм, VESPA-да 74 мм. Екеуіне де бұл үшін мотор да, датчик те керек емес.") },
    { evidence: "judgement", text: l("One motor drives five rollers through chains that follow one another. That saves motors. But if the lowest chain comes off, everything above it stops.", "Один мотор крутит пять роликов через цепи, которые идут одна за другой. Это экономит моторы. Но если слетит нижняя цепь, встанет всё, что выше.", "Бір мотор бес роликті бірінен кейін бірі жалғасқан шынжырлармен айналдырады. Бұл мотор үнемдейді. Бірақ төменгі шынжыр түсіп кетсе, одан жоғарының бәрі тоқтайды.") },
    { evidence: "verified", source: "step", text: l("Not a first robot, by the team's own words. A starter robot from a supplier should come first, the Everybot is the step after it.", "По словам самой команды, это не первый робот. Начать стоит со стартового робота от производителя, а Everybot — следующий шаг.", "Команданың өз айтуынша, бұл — алғашқы робот емес. Алдымен өндірушінің бастапқы роботын жасаған жөн, Everybot — одан кейінгі қадам.") },
  ],
  open: [
    { evidence: "untested", text: l("How the rod gets POLLEN out of a FLOWER. The written guide shows how to build the arm, not how to use it. That the balls roll over the rod here is our guess.", "Как стержень достаёт POLLEN из FLOWER. Инструкция показывает, как собрать рычаг, но не как им работать. То, что мячи здесь перекатываются через стержень, — наше предположение.", "Өзек POLLEN-ді FLOWER-ден қалай шығаратыны. Нұсқаулық иінтіректі қалай жинауды көрсетеді, бірақ қалай қолдануды айтпайды. Мұнда доптардың өзектен асып домалауы — біздің болжамымыз.") },
    { evidence: "untested", text: l("How often it scores and how long one cycle takes. We found no measurements by the team.", "Как часто он попадает и сколько длится один цикл. Измерений команды мы не нашли.", "Қаншалықты жиі тигізетіні және бір цикл қанша созылатыны. Команданың өлшеулерін таппадық.") },
    { evidence: "verified", source: "cad", text: l("Rubber bands, foam and grip tape are not in the CAD, although sorting and throwing depend on them.", "Резинок, поролона и противоскользящей ленты в CAD нет, хотя от них зависят и сортировка, и бросок.", "CAD-та резеңке, көбік және тайғанамайтын таспа жоқ, бірақ сұрыптау да, лақтыру да соларға байланысты.") },
    { evidence: "calculated", source: "code", text: l("The program turns the FLOWER arm by 105°, the CAD leaves it only 90°. Where the real arm starts and stops is not written down.", "Программа поворачивает рычаг для FLOWER на 105°, а CAD оставляет ему только 90°. Где настоящий рычаг начинает и заканчивает ход, не указано.", "Бағдарлама FLOWER иінтірегін 105° бұрады, ал CAD оған тек 90° орын қалдырады. Нағыз иінтіректің қай жерден бастап, қай жерде тоқтайтыны жазылмаған.") },
    { evidence: "verified", source: "cad", text: l("The CAD holds a third hub, a REV Servo Hub. Neither the wiring guide nor the parts list mentions it.", "В CAD есть и третий хаб, REV Servo Hub. Ни в схеме подключения, ни в списке деталей его нет.", "CAD-та үшінші хаб та бар, ол — REV Servo Hub. Қосу нұсқаулығында да, бөлшектер тізімінде де ол жоқ.") },
  ],
  mechanical: { level: 2, why: l("Simple tools and printed parts, but five rollers on chains, a folding tower and a catapult", "Простые инструменты и печатные детали, но пять роликов на цепях, складная башня и катапульта", "Құралдары қарапайым, бөлшектері басып шығарылған, бірақ шынжырлы бес ролик, жиналмалы мұнара және катапульта бар") },
  software: { level: 1, why: l("One program for driver control, no sensors, the throw runs on a timer", "Одна программа для управления с геймпада, без датчиков, бросок по таймеру", "Геймпадпен басқаруға бір бағдарлама, датчик жоқ, лақтыру таймермен") },
  results: [],
  resultsNote: l(
    "The Everybot has no team number of its own, so there are no match results for it. Teams that build it play under their own numbers.",
    "У Everybot нет своего номера команды, поэтому нет и результатов матчей. Команды, которые его собирают, играют под своими номерами.",
    "Everybot-тың өз команда нөмірі жоқ, сондықтан матч нәтижелері де жоқ. Оны жинаған командалар өз нөмірімен ойнайды.",
  ),
  rights: {
    kind: "statement",
    name: l("Teams are invited to study and change it", "Команда приглашает изучать и менять CAD", "Команда CAD-ты зерттеуге және өзгертуге шақырады"),
    text: l(
      "The team invites everyone to open the CAD, study it, modify it and improve it. No licence is named and nothing is said about reposting, so treat this copy as shown for study and use the team's own link.",
      "Команда приглашает всех открыть CAD, изучить его, изменить и улучшить. Лицензия не указана, о повторной публикации ничего не сказано. Считайте эту копию учебной и пользуйтесь ссылкой команды.",
      "Команда барлығын CAD-ты ашып, зерттеп, өзгертіп, жақсартуға шақырады. Лицензия аталмаған, қайта жариялау туралы айтылмаған. Бұл көшірмені оқу үшін деп санап, команданың сілтемесін қолданыңыз.",
    ),
    url: `${THREAD}/21`,
  },
  shows: { "catapult": ["shooter"], "roller-intake": ["intake"], "flower-intake": ["arm"], "passive-sorting": ["sorting"], mecanum: ["drivetrain"] },
  sources: {
    cad: { title: "2026-2027 FTC Everybot, Onshape document", by: CREW, url: "https://cad.onshape.com/documents/c40bc43ecc02e7dfec90dc2c/w/9992f4c6dc5bd529d4dfe21f/e/055657638df373143b51c6b2", date: "2026-10-21" },
    start: { title: "Before You Get Started", by: CREW, url: doc("15aQHJDQvTuAgnHOmESaiiWHTNtZgq50UwnIzDrLxdW4"), date: "2026-10-22" },
    chassis: { title: "Build guide, chassis", by: CREW, url: doc("15dTgP-JaSpS591onDqw0CsaY7c6LzTcZXh2CSY6LoAw"), date: "2026-10-27" },
    intake: { title: "Build guide, intake", by: CREW, url: doc("1MstO2Llk1x8sqY46ZE-7jjqq5tKF0DyjVkbvauGtflA"), date: "2026-10-29" },
    hopper: { title: "Build guide, hopper", by: CREW, url: doc("1JLPNHKP13Rm1SuUwTrGNZyNE5jQ3o-jVSMId8ZIteOo"), date: "2026-10-28" },
    catapult: { title: "Build guide, catapult", by: CREW, url: doc("1UKIr064mOyhVWhqdhc512tGViR4IItZi7sdrJfMtm9k"), date: "2026-10-29" },
    wiring: { title: "Build guide, electronics", by: CREW, url: doc("1ObFrXZsZUDIGbVdo20J-RjoKXbCKBqxWSAFxB6-QJ1g"), date: "2026-11-13" },
    bom: { title: "Parts list and prices", by: CREW, url: "https://docs.google.com/spreadsheets/d/1vz-5RpuROS-aPabNO95m7qj_UTY7vDBOJyZJIL7TisE/edit", date: "2026-10-21" },
    sheet: { title: "Catapult calculator", by: CREW, url: "https://docs.google.com/spreadsheets/d/1dvKgAOESjXkpeG_6tzrsBe2bvbqrbwbwu_sxFWLFsuQ/edit", date: "2026-12-10" },
    code: { title: "Everybot code on GitHub", by: CREW, url: "https://github.com/Robonauts-Everybot/FTC-Everybot-Code-2026-BIOBUZZ", date: "2026-11-13" },
    release: { title: "Build thread, release", by: CREW, url: `${THREAD}/19`, date: "2026-10-21" },
    hood: { title: "Build thread, how the tower rises", by: CREW, url: `${THREAD}/32`, date: "2026-10-22" },
    fix: { title: "Build thread, CAD update", by: CREW, url: `${THREAD}/36`, date: "2026-10-22" },
    step: { title: "Build thread, who it is for", by: CREW, url: `${THREAD}/41`, date: "2026-10-24" },
    option: { title: "Build thread, version without the tower", by: CREW, url: `${THREAD}/42`, date: "2026-10-23" },
    sort: { title: "Build thread, the sorting gap", by: CREW, url: `${THREAD}/46`, date: "2026-10-24" },
    print: { title: "Build thread, printed parts and cost", by: CREW, url: `${THREAD}/59`, date: "2026-10-30" },
    width: { title: "Build thread, width of the intake", by: CREW, url: `${THREAD}/64`, date: "2026-10-30" },
    arc: { title: "Build thread, first event with an Everybot", by: "FTC 18858 ARC", url: `${THREAD}/69`, date: "2026-11-02" },
    spread: { title: "Build thread, answers after the first events", by: CREW, url: `${THREAD}/84`, date: "2026-11-12" },
    bands: { title: "Build thread, too many rubber bands", by: "A team building its own Everybot", url: `${THREAD}/86`, date: "2026-12-07" },
    table: { title: "Build thread, choosing the catapult motor", by: CREW, url: `${THREAD}/89`, date: "2026-12-10" },
    vespa: { title: "VESPA, STEP file", by: "FTC 19705 WXYZ", url: "https://wxyz19705.xyz/downloads/2027-cad.zip", date: "2026-11-26" },
  },
};
