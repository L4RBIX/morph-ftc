import { l, type L } from "@/lib/i18n";
import type { Architecture, ArchitectureId, Level } from "./types";

const frame = l("Frame", "Рама", "Жақтау");
const lane = l("Feed lane", "Канал подачи", "Беру арнасы");
const wheel = l("Drive wheel", "Ведущее колесо", "Жетек дөңгелегі");
const arm = l("Swing arm", "Рычаг", "Иінтірек");
const labels = {
  frame, lane, wheel, arm,
  motor: l("Motor", "Мотор", "Мотор"),
  motors: l("Motors", "Моторы", "Моторлар"),
  hood: l("Hood", "Направляющая", "Бағыттауыш"),
  top: l("Upper wheel", "Верхнее колесо", "Үстіңгі дөңгелек"),
  spring: l("Return spring", "Возвратная пружина", "Қайтару серіппесі"),
  stop: l("Lower stop", "Нижний упор", "Төменгі тірек"),
  servo: l("Position servo", "Сервопривод", "Сервожетек"),
  bands: l("Elastic bands", "Жгуты", "Серпімді баулар"),
};
type Spec = {
  id: ArchitectureId; name: L; thesis: L; how: L; risk: L; checks: L;
  parts: (keyof typeof labels)[]; mechanical: Level; code: Level;
};
const specs: Spec[] = [
  {
    id: "fixed-hood", name: l("Fixed hood", "Неподвижная направляющая", "Бекітілген бағыттауыш"),
    thesis: l("One gap for one size", "Один зазор под один размер", "Бір өлшемге бір саңылау"),
    how: l("Set the gap to 66 mm. POLLEN needs 5.12 mm of give. Switch to NECTAR without moving the hood and the required squeeze rises to 25.44 mm.", "Поставьте зазор 66 мм. Для POLLEN нужно сжатие на 5,12 мм. С той же направляющей NECTAR требует уже 25,44 мм.", "Саңылауды 66 мм етіңіз. POLLEN үшін 5,12 мм қысу қажет. Бағыттауышты қозғамай NECTAR таңдасаңыз, 25,44 мм қысу керек."),
    risk: l("The larger ball can wedge at the entrance.", "Большой мяч может застрять на входе.", "Үлкен доп кіреберісте кептелуі мүмкін."),
    checks: l("Measure the clearance along the entire arc.", "Измерьте зазор по всей дуге.", "Саңылауды бүкіл доға бойымен өлшеңіз."),
    parts: ["wheel","hood","lane","motor","frame"], mechanical: 1, code: 1,
  },
  {
    id: "soft-wheels", name: l("Compliant wheel", "Податливое колесо", "Иілгіш дөңгелек"),
    thesis: l("One lane for both sizes", "Один канал для обоих размеров", "Екі өлшемге ортақ арна"),
    how: l("The rim folds inward as the larger ball arrives. Watch the two contact marks at the bend. The model assigns deformation to the rim first, then to the ball.", "Обод прогибается под большим мячом. Следите за двумя точками контакта на дуге. В модели сначала деформируется обод, затем мяч.", "Үлкен доп келгенде жиек ішке иіледі. Доғадағы екі жанасу нүктесін бақылаңыз. Үлгіде алдымен жиек, кейін доп деформацияланады."),
    risk: l("The hub can bottom out before the ball fits.", "Ступица может упереться в мяч.", "Доп сыймай тұрып күпшекке тірелуі мүмкін."),
    checks: l("Check the ribs for cracks and measure recovery between shots.", "Проверьте рёбра на трещины и замерьте восстановление между бросками.", "Қырлардың жарылуын тексеріп, екі атудың арасындағы қалпына келу уақытын өлшеңіз."),
    parts: ["wheel","hood","lane","motor","frame"], mechanical: 2, code: 1,
  },
  {
    id: "adjustable-gap", name: l("Adjustable compression", "Регулируемое поджатие", "Реттелетін қысу"),
    thesis: l("Set the gap before feeding", "Настройка зазора до подачи", "Допты бермей тұрып саңылауды реттеу"),
    how: l("Select the next ball. A servo moves the upper wheel through a linkage. Equal squeeze requires a 20.32 mm change in clearance.", "Выберите следующий мяч. Серво через тягу смещает верхнее колесо. Для одинакового поджатия зазор меняется на 20,32 мм.", "Келесі допты таңдаңыз. Сервожетек тартпа арқылы үстіңгі дөңгелекті жылжытады. Бірдей қысу үшін саңылау 20,32 мм өзгереді."),
    risk: l("A late size reading can send a large ball into a small gap.", "При позднем распознавании большой мяч попадёт в малый зазор.", "Өлшем кеш анықталса, үлкен доп тар саңылауға түсуі мүмкін."),
    checks: l("Check linkage play at both settings.", "Проверьте люфт тяги в обоих положениях.", "Тартпаның бос жүрісін екі қалыпта да тексеріңіз."),
    parts: ["servo","arm","wheel","lane","frame"], mechanical: 3, code: 2,
  },
  {
    id: "floating-wheel", name: l("Floating wheel", "Плавающее колесо", "Жылжымалы дөңгелек"),
    thesis: l("The ball lifts a spring-loaded arm", "Мяч поднимает подпружиненный рычаг", "Доп серіппелі иінді көтереді"),
    how: l("The stop sets the POLLEN gap. NECTAR lifts the upper wheel, then the spring returns it. The drawing prescribes arm motion and does not solve spring forces.", "Упор задаёт зазор для POLLEN. NECTAR поднимает колесо, затем пружина возвращает его. Движение задано без расчёта сил пружины.", "Тірек POLLEN саңылауын белгілейді. NECTAR дөңгелекті көтереді, кейін серіппе оны қайтарады. Қозғалыс серіппе күшін есептемей берілген."),
    risk: l("The arm may rebound into the next ball.", "Рычаг может отскочить в следующий мяч.", "Иін кері серпіліп, келесі допты соғуы мүмкін."),
    checks: l("Measure preload and settling time.", "Замерьте преднатяг и время успокоения.", "Алдын ала керілу мен тербелістің басылу уақытын өлшеңіз."),
    parts: ["spring","arm","stop","wheel","lane","frame"], mechanical: 2, code: 1,
  },
  {
    id: "twin-wheels", name: l("Differential flywheels", "Два маховика", "Қос маховик"),
    thesis: l("Tune spin with a speed difference", "Разница скоростей задаёт вращение", "Жылдамдық айырмасы айналуды реттейді"),
    how: l("Both rims push forward. Match their speeds for zero ideal spin. Slow the upper wheel for backspin, or the lower one for topspin.", "Оба обода толкают мяч вперёд. При равенстве скоростей в идеале нет вращения. Замедлите верхнее колесо для обратного вращения или нижнее для прямого.", "Екі жиек те допты алға итереді. Жылдамдықтар тең болса, идеал жағдайда доп айналмайды. Кері айналу үшін үстіңгі, алға айналу үшін төменгі дөңгелекті баяулатыңыз."),
    risk: l("Unequal speed recovery changes the spin.", "Неравномерный разгон меняет вращение.", "Жылдамдық әркелкі қалпына келсе, доптың айналуы өзгереді."),
    checks: l("Log both shaft speeds under load.", "Запишите обороты обоих валов под нагрузкой.", "Жүктемеде екі біліктің айналымын жазыңыз."),
    parts: ["wheel","top","lane","frame"], mechanical: 2, code: 2,
  },
  {
    id: "catapult", name: l("Multi-ball catapult", "Залповая катапульта", "Бірнеше допқа арналған катапульта"),
    thesis: l("One throw clears the cradle", "Один взмах освобождает лоток", "Бір сермеуде науа босайды"),
    how: l("Two rods support a row of balls. The arm accelerates to its stop. The balls continue along the tangent shown here for the first instant of flight.", "Два прутка держат ряд мячей. Рычаг разгоняется до упора. В первый миг полёта мячи движутся по касательной.", "Екі өзек бір қатар допты ұстайды. Иін тірекке дейін үдейді. Ұшудың алғашқы сәтінде доптар жанама бойымен қозғалады."),
    risk: l("Repeated impacts can loosen the stop.", "От ударов упор может разболтаться.", "Соққылар тіректі босатуы мүмкін."),
    checks: l("Inspect stop fasteners and band wear.", "Проверьте крепёж упора и износ жгутов.", "Тірек бекіткіштері мен баулардың тозуын тексеріңіз."),
    parts: ["arm","bands","motors","frame"], mechanical: 2, code: 1,
  },
];

const hints: Record<keyof typeof labels, L> = {
  frame: l("Keeps the shafts aligned", "Удерживает оси валов", "Біліктерді тура ұстайды"),
  wheel: l("Accelerates the ball", "Разгоняет мяч", "Допты үдетеді"),
  top: l("Sets spin against the lower rim", "Задаёт вращение вместе с нижним ободом", "Төменгі жиекпен бірге айналуды реттейді"),
  lane: l("Guides one ball at a time", "Направляет по одному мячу", "Доптарды бір-бірден өткізеді"),
  arm: l("Pivots about the shaft", "Качается на валу", "Білік бойымен бұрылады"),
  motor: l("Spins the wheel", "Вращает колесо", "Дөңгелекті айналдырады"),
  motors: l("Reset the arm", "Возвращают рычаг", "Иінді қайтарады"),
  bands: l("Store energy in tension", "Накапливают энергию при растяжении", "Созылғанда энергия жинайды"),
  hood: l("Keeps the ball against the rim", "Прижимает мяч к ободу", "Допты жиекке қысады"),
  spring: l("Returns the arm", "Возвращает рычаг", "Иінді қайтарады"),
  stop: l("Sets the minimum gap", "Задаёт минимальный зазор", "Ең тар саңылауды белгілейді"),
  servo: l("Adjusts the gap via a rod", "Меняет зазор через тягу", "Тартпа арқылы саңылауды өзгертеді"),
};

export const BENCHES: Architecture[] = specs.map((s) => {
  const cat = s.id === "catapult";
  const test = l("Test both sizes with worn and new balls.", "Проверьте оба размера на новых и изношенных мячах.", "Екі өлшемді де жаңа және тозған доптармен тексеріңіз.");
  return {
    id: s.id, family: "shooter", name: s.name, thesis: s.thesis, how: s.how,
    stages: cat ? [
      l("The balls settle on the rods.", "Мячи ложатся на прутки.", "Доптар өзектерге түседі."),
      l("The cradle holds the row.", "Лоток удерживает ряд мячей.", "Науа доптарды ұстайды."),
      l("The elastic bands are loaded.", "Жгуты натянуты.", "Баулар керілген."),
      l("The arm swings up.", "Рычаг идёт вверх.", "Иін көтеріледі."),
      l("The arm stops and the balls leave.", "Рычаг остановился, мячи летят дальше.", "Иін тоқтап, доптар ұшады."),
    ] : [
      l("A ball approaches the gate.", "Мяч подходит к заслонке.", "Доп қақпаға келеді."),
      s.thesis,
      l("The drive spins up.", "Привод разгоняется.", "Жетек үдейді."),
      l("The gate opens. Watch the contact marks.", "Заслонка открывается. Следите за точками контакта.", "Қақпа ашылады. Жанасу нүктелерін бақылаңыз."),
      l("Release depends on grip and clearance.", "Выход зависит от сцепления и зазора.", "Шығу ілініс пен саңылауға тәуелді."),
    ],
    parts: s.parts.map((id) => ({id, name: labels[id], note: hints[id]})),
    pros: [{ evidence: "judgement", text: s.thesis }], cons: [{ evidence: "judgement", text: s.risk }],
    mechanical: { level: s.mechanical, why: s.checks },
    software: { level: s.code, why: s.code === 1 ? l("Time one release.", "Выберите момент подачи.", "Беру сәтін таңдаңыз.") : s.id === "twin-wheels" ? l("Control two speeds.", "Контролируйте две скорости.", "Екі жылдамдықты басқарыңыз.") : l("Identify size before opening the gate.", "Определите размер до открытия заслонки.", "Қақпаны ашпай тұрып өлшемді анықтаңыз.") },
    maintenance: s.checks,
    packaging: cat ? l("Keep the arm sweep clear.", "Освободите сектор хода рычага.", "Иін жүретін секторды босатыңыз.") : l("Allow space for the feed lane and motor shafts.", "Оставьте место для канала и валов моторов.", "Арна мен мотор біліктеріне орын қалдырыңыз."),
    failures: [s.risk], season: [{evidence:"untested", text:test}], suits: s.thesis,
    examples: [], sources: cat ? ["manual"] : ["manual","flywheel-paper","proto-compression"],
  };
});
