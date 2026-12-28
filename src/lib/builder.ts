import { l, type L } from "./i18n";
import type { ArchitectureId } from "@/content/types";
import type { SourceId } from "@/content/sources";

/** Sorting is optional, so its slot has an explicit "none". */
export type Slot = "drivetrain" | "intake" | "sorting" | "feeding" | "aiming" | "shooter";
export const SLOTS: Slot[] = ["drivetrain", "intake", "sorting", "feeding", "aiming", "shooter"];
export type Choice = ArchitectureId | "no-sorting";
export type Config = Record<Slot, Choice>;

export const OPTIONS: Record<Slot, Choice[]> = {
  drivetrain: ["mecanum", "tank", "swerve"],
  intake: ["roller-intake", "deployable-intake", "flower-intake"],
  sorting: ["no-sorting", "passive-sorting", "active-sorting"],
  feeding: ["serial-feed", "direct-feed", "indexed-feed"],
  aiming: ["fixed-shooter", "single-turret", "endless-turret", "dual-turret"],
  shooter: ["fixed-hood", "adjustable-hood", "soft-wheels", "floating-wheel", "adjustable-gap", "twin-wheels", "catapult"],
};

export type Answers = {
  experience: "first" | "some" | "veteran";
  tools: "hand" | "printer" | "cnc";
  code: "basic" | "pid" | "localisation";
  budget: "low" | "mid" | "high";
  parts: ("mecanum" | "motors" | "servos" | "camera" | "odometry" | "colour")[];
  goals: ("tips" | "flower" | "moving" | "contact" | "corners")[];
  service: "short" | "normal";
  priority: "reliability" | "ceiling" | "learning";
  /** Which balls the shooter has to throw. */
  balls: "pollen" | "both" | "nectar";
  /** Until the first event. */
  time: "weeks" | "months";
  motors: "4" | "5" | "6" | "7" | "8";
};

export const DEFAULT_ANSWERS: Answers = {
  experience: "some",
  tools: "printer",
  code: "pid",
  budget: "mid",
  parts: ["mecanum", "camera"],
  goals: ["tips"],
  service: "normal",
  priority: "reliability",
  balls: "pollen",
  time: "months",
  motors: "8",
};

type Rule = { when: (a: Answers) => boolean; pick: Choice; weight: number; why: L };

const has = <K extends "parts" | "goals">(k: K, v: Answers[K][number]) => (a: Answers) => (a[k] as string[]).includes(v);

/**
 * Transparent rules. A positive weight argues for a choice, a negative one against.
 * Weights only order the options and are never shown as a score.
 */
export const RULES: Rule[] = [
  // Drivetrain
  { pick: "mecanum", weight: 2, when: () => true, why: l("Strafing makes it easier to line up with a FLOWER or a shot", "Ход вбок упрощает выравнивание у FLOWER и перед броском", "Бүйірге жүру FLOWER мен атуға туралануды жеңілдетеді") },
  { pick: "mecanum", weight: 2, when: has("parts", "mecanum"), why: l("You already own mecanum wheels", "Колёса меканум у вас уже есть", "Меканум дөңгелектеріңіз бар") },
  { pick: "tank", weight: 3, when: has("goals", "contact"), why: l("You expect contact, and traction wheels resist a side push", "Вы ждёте контакта, а протектор держит толчок сбоку", "Қақтығыс күтесіз, протектор бүйірден итеруге төзеді") },
  { pick: "tank", weight: 1, when: (a) => a.budget === "low" && !a.parts.includes("mecanum"), why: l("It can run on two motors", "Может ехать на двух моторах", "Екі мотормен жүре алады") },
  { pick: "swerve", weight: 3, when: (a) => a.experience === "veteran" && a.code !== "basic" && a.tools !== "hand" && a.budget === "high", why: l("You have the experience, tools and budget for four modules and spares", "Опыт, инструмент и бюджет позволяют сделать четыре модуля и запасные", "Тәжірибе, құрал және бюджет төрт модуль мен қосалқысына жетеді") },
  { pick: "swerve", weight: 2, when: (a) => a.priority === "ceiling" && a.experience !== "first", why: l("It drives any way without giving up grip", "Едет куда угодно и не теряет сцепления", "Кез келген жаққа жүреді, ілінісін жоғалтпайды") },
  { pick: "swerve", weight: 1, when: has("goals", "contact"), why: l("With its wheels in an X it resists a push", "С колёсами буквой X держит толчок", "Дөңгелектері X болып тұрса, итеруге төзеді") },
  { pick: "swerve", weight: -1, when: () => true, why: l("Two teams in our field notes gave up their own swerve this season", "Две команды из наших заметок отказались от своего swerve в этом сезоне", "Жазбаларымыздағы екі команда осы маусымда өз swerve-інен бас тартты") },
  { pick: "swerve", weight: -3, when: (a) => a.experience === "first", why: l("Four steering modules on a first robot put the whole season at risk", "Четыре поворотных модуля на первом роботе ставят под риск весь сезон", "Алғашқы роботтағы төрт бұрылмалы модуль бүкіл маусымға қауіп төндіреді") },
  { pick: "swerve", weight: -1, when: (a) => a.service === "short", why: l("Four gearboxes and eight drives need checking after every match", "После каждого матча нужно проверять четыре редуктора и восемь приводов", "Әр матчтан кейін төрт редуктор мен сегіз жетекті тексеру керек") },
  // Intake
  { pick: "roller-intake", weight: 3, when: () => true, why: l("Everything else depends on a reliable ground intake", "Всё остальное зависит от надёжного напольного захвата", "Қалғанының бәрі сенімді еден жинағышына тәуелді") },
  { pick: "deployable-intake", weight: 3, when: has("goals", "corners"), why: l("You want balls from corners and along walls", "Вам нужны мячи из углов и у стен", "Бұрыштар мен қабырға жанындағы доптар керек") },
  { pick: "deployable-intake", weight: 1, when: (a) => a.tools === "cnc", why: l("You can cut stiff arms", "Вы можете вырезать жёсткие рычаги", "Қатты иінтірек кесе аласыз") },
  { pick: "deployable-intake", weight: -2, when: (a) => a.experience === "first", why: l("A hinge outside the frame is a lot for a first season", "Шарнир вне рамы — много для первого сезона", "Рамадан тыс топса алғашқы маусымға ауыр") },
  { pick: "deployable-intake", weight: -1, when: (a) => a.service === "short", why: l("Arms need checking after every hit", "Рычаги нужно проверять после каждого удара", "Иінтіректі әр соққыдан кейін тексеру керек") },
  // Sorting
  { pick: "no-sorting", weight: 3, when: () => true, why: l("Colour and order do not affect HIVE scoring", "Цвет и порядок не влияют на очки в HIVE", "Түс пен рет HIVE ұпайына әсер етпейді") },
  { pick: "passive-sorting", weight: 2, when: has("goals", "flower"), why: l("Your FLOWER plan uses both ball sizes", "План с FLOWER использует оба размера мячей", "FLOWER жоспары екі өлшемді допты да қолданады") },
  { pick: "passive-sorting", weight: 1, when: (a) => a.goals.includes("flower") && a.priority !== "ceiling", why: l("It has nothing to program", "Его не нужно программировать", "Оны бағдарламалаудың қажеті жоқ") },
  { pick: "passive-sorting", weight: 1, when: (a) => a.goals.includes("flower") && a.tools !== "hand", why: l("You can make rails to an exact spacing", "Вы можете сделать рельсы с точным шагом", "Рельстерді дәл арақашықтықпен жасай аласыз") },
  { pick: "active-sorting", weight: 3, when: (a) => a.goals.includes("flower") && a.code !== "basic", why: l("FLOWER ownership depends on order, and you can write the logic", "Владение FLOWER зависит от порядка, и логику вы напишете", "FLOWER иелігі ретке байланысты, логикасын жаза аласыз") },
  { pick: "active-sorting", weight: 1, when: (a) => a.parts.includes("colour") && a.goals.includes("flower"), why: l("You already own a colour sensor", "Датчик цвета у вас уже есть", "Түс датчигіңіз бар") },
  { pick: "active-sorting", weight: 1, when: (a) => a.priority === "ceiling" && a.goals.includes("flower"), why: l("The rule can change between matches", "Правило можно менять между матчами", "Ережені матч арасында өзгертуге болады") },
  // Feed
  { pick: "serial-feed", weight: 4, when: () => true, why: l("Holds the legal four with few parts", "Держит разрешённые четыре мяча малым числом деталей", "Рұқсат етілген төрт допты аз бөлшекпен ұстайды") },
  { pick: "direct-feed", weight: 3, when: (a) => a.priority === "learning" && a.experience === "first", why: l("The quickest way to learn the whole ball path", "Быстрый способ понять весь путь мяча", "Доптың бүкіл жолын түсінудің тез тәсілі") },
  { pick: "direct-feed", weight: 2, when: (a) => a.budget === "low" && a.tools === "hand" && a.experience === "first", why: l("Two rollers and a wheel can be built with hand tools", "Два ролика и маховик собираются ручным инструментом", "Екі ролик пен маховикті қол құралмен жинауға болады") },
  { pick: "indexed-feed", weight: 2, when: (a) => a.goals.includes("flower") && a.priority === "ceiling", why: l("You can choose which ball leaves next", "Можно выбрать, какой мяч выйдет следующим", "Келесі қай доп шығатынын таңдай аласыз") },
  { pick: "indexed-feed", weight: 2, when: (a) => a.goals.includes("flower") && a.experience === "veteran" && a.code !== "basic", why: l("Your team can handle homing and jam recovery", "Команда справится с обнулением и застреваниями", "Команда нөлге келтіру мен кептелісті меңгере алады") },
  { pick: "indexed-feed", weight: 1, when: (a) => a.goals.includes("flower") && a.tools === "cnc", why: l("You can machine an accurate drum", "Вы можете изготовить точный барабан", "Дәл барабан жасай аласыз") },
  // Aiming
  { pick: "fixed-shooter", weight: 3, when: () => true, why: l("One fewer thing to aim and repair", "На один узел меньше наводить и чинить", "Көздейтін де, жөндейтін де бір түйін кем") },
  { pick: "fixed-shooter", weight: 2, when: (a) => a.experience === "first" || a.code === "basic", why: l("Works with heading hold and a speed table", "Хватает удержания курса и таблицы скоростей", "Бағыт ұстау мен жылдамдық кестесі жеткілікті") },
  { pick: "fixed-shooter", weight: 2, when: (a) => a.time === "weeks", why: l("With weeks left, the time goes into a shot that repeats", "Когда остались недели, время лучше потратить на повторяемый бросок", "Бірнеше апта қалса, уақытты қайталанатын лақтыруға жұмсаған дұрыс") },
  { pick: "single-turret", weight: 3, when: has("goals", "moving"), why: l("You want to shoot while driving", "Вы хотите стрелять на ходу", "Жүріп келе атқыңыз келеді") },
  { pick: "single-turret", weight: 2, when: (a) => a.code === "localisation", why: l("Your code already knows where the robot is", "Ваш код уже знает, где робот", "Кодыңыз роботтың орнын біледі") },
  { pick: "single-turret", weight: 1, when: (a) => a.parts.includes("odometry") || a.priority === "ceiling", why: l("Your parts and goals support continuous aiming", "Ваши детали и цели подходят для постоянного наведения", "Бөлшектеріңіз бен мақсатыңыз үздіксіз көздеуге сай") },
  { pick: "single-turret", weight: -3, when: (a) => a.experience === "first", why: l("A turret on top of a first robot is a risk to the whole season", "Турель на первом роботе ставит под риск весь сезон", "Алғашқы роботтағы турель бүкіл маусымға қауіп төндіреді") },
  { pick: "single-turret", weight: -1, when: (a) => a.service === "short", why: l("Ring screws and cables need checking after every match", "Винты кольца и кабели проверяют после каждого матча", "Сақина бұрандалары мен сымдарды әр матчтан кейін тексеру керек") },
  { pick: "endless-turret", weight: 3, when: (a) => a.goals.includes("moving") && a.code === "localisation" && a.experience === "veteran", why: l("It can follow the target through any number of turns of the robot", "Она следит за целью при любом числе оборотов робота", "Робот қанша айналса да, нысананы қадағалайды") },
  { pick: "endless-turret", weight: 1, when: (a) => a.goals.includes("moving") && a.priority === "ceiling", why: l("It never has to go round the other way in the middle of a load", "Ей не нужно обходить с другой стороны посреди серии", "Серия ортасында екінші жақтан айналудың қажеті жоқ") },
  { pick: "endless-turret", weight: -3, when: () => true, why: l("Everything that turns with it needs power without a cable. A turret with stops covers every heading too and is simpler", "Всё, что крутится вместе с ней, надо приводить без кабеля. Турель с упорами тоже достаёт любое направление и устроена проще", "Онымен бірге айналатынның бәріне сымсыз жетек керек. Тіреуіші бар турель де кез келген бағытқа жетеді әрі қарапайым") },
  { pick: "endless-turret", weight: -3, when: (a) => a.tools === "hand" || a.experience === "first" || a.time === "weeks", why: l("The drive through the axis has to be designed, made and run in by you", "Привод через ось придётся спроектировать, изготовить и обкатать самим", "Ось арқылы өтетін жетекті өзіңіз жобалап, жасап, сынап баптайсыз") },
  { pick: "dual-turret", weight: -3, when: () => true, why: l("We found no FTC match data showing that a second turret pays off", "Нет данных матчей FTC, что вторая турель окупается", "Екінші турельдің ақталатынын көрсететін FTC дерегі жоқ") },
  { pick: "dual-turret", weight: 3, when: (a) => a.experience === "veteran" && a.code === "localisation" && a.budget === "high" && a.goals.includes("moving"), why: l("You have the experience, code and budget to test it", "Опыт, код и бюджет позволяют проверить её", "Тәжірибе, код және бюджет оны сынауға жетеді") },
  { pick: "dual-turret", weight: 1, when: (a) => a.balls === "both" && a.experience === "veteran", why: l("Each size of ball gets a shooter set for it alone", "Каждый размер мяча получает свой настроенный шутер", "Доптың әр өлшеміне өз бапталған атқышы болады") },
  { pick: "dual-turret", weight: -3, when: (a) => a.experience === "first" || a.time === "weeks", why: l("It is two shooters, two aiming loops and a sorter", "Это два шутера, два контура наведения и сортировка", "Бұл екі атқыш, екі көздеу контуры және сұрыптау") },
  // Shooter
  { pick: "fixed-hood", weight: 3, when: (a) => a.balls !== "both", why: l("One wheel, one plate, nothing to adjust", "Одно колесо, одна пластина, нечего настраивать", "Бір дөңгелек, бір тақта, баптайтын ештеңе жоқ") },
  { pick: "fixed-hood", weight: 1, when: (a) => a.experience === "first" || a.time === "weeks", why: l("The quickest shooter to get repeatable", "Быстрее всего добиться повторяемости", "Тұрақты нәтижеге ең тез жетеді") },
  { pick: "adjustable-hood", weight: 3, when: (a) => a.code !== "basic" && a.balls !== "both", why: l("Opens more than one shooting distance", "Даёт больше одной дистанции броска", "Бірнеше ату қашықтығын ашады") },
  { pick: "adjustable-hood", weight: 1, when: (a) => a.parts.includes("servos") && a.code !== "basic", why: l("You have a spare servo for it", "Для неё есть свободное серво", "Оған бос серво бар") },
  { pick: "adjustable-hood", weight: 1, when: (a) => a.code !== "basic" && a.priority !== "reliability" && a.balls !== "both", why: l("Range is worth more to you than one part less", "Дальность вам важнее, чем на одну деталь меньше", "Сізге бір бөлшек кемдігінен қашықтық маңызды") },
  ...(["fixed-hood", "adjustable-hood"] as const).map((pick): Rule => ({ pick, weight: -4, when: (a) => a.balls === "both", why: l("NECTAR is 20 mm wider than POLLEN. One gap with a firm wheel cannot suit both", "NECTAR на 20 мм шире POLLEN. Один зазор с жёстким колесом не подойдёт обоим", "NECTAR POLLEN-нен 20 мм кең. Қатты дөңгелегі бар бір саңылау екеуіне бірдей келмейді") })),
  { pick: "soft-wheels", weight: 4, when: (a) => a.balls === "both", why: l("The wheel gives way, so one gap can take both balls with no moving part", "Колесо проминается, и один зазор пропускает оба мяча без подвижных частей", "Дөңгелек майысады, сондықтан бір саңылау қозғалмалы бөліксіз екі допты да өткізеді") },
  { pick: "soft-wheels", weight: 2, when: (a) => a.balls === "both" && (a.experience === "first" || a.time === "weeks" || a.tools === "hand"), why: l("It can be tried in an afternoon with bought wheels", "Проверяется за день на покупных колёсах", "Сатып алынған дөңгелектермен бір күнде сынауға болады") },
  { pick: "floating-wheel", weight: 4, when: (a) => a.balls === "both" && a.tools !== "hand", why: l("A spring sets the squeeze for each ball by itself. No sensor, no code", "Пружина сама задаёт поджатие для каждого мяча. Без датчика и кода", "Серіппе әр доптың қысылуын өзі белгілейді. Датчик те, код та керек емес") },
  { pick: "floating-wheel", weight: 1, when: (a) => a.balls === "both" && a.experience !== "first" && a.time === "months", why: l("You have time to tune the spring against real balls", "Есть время подобрать пружину по настоящим мячам", "Серіппені нақты доппен таңдауға уақыт бар") },
  { pick: "adjustable-gap", weight: 3, when: (a) => a.balls === "both" && a.code !== "basic" && a.parts.includes("servos"), why: l("A spare servo can set the exact gap for each ball", "Свободное серво выставит точный зазор под каждый мяч", "Бос серво әр допқа дәл саңылау қояды") },
  { pick: "adjustable-gap", weight: 2, when: (a) => a.balls === "both" && a.parts.includes("colour") && a.code !== "basic", why: l("A colour sensor can tell it which ball comes next", "Датчик цвета подскажет, какой мяч следующий", "Түс датчигі келесі доптың қайсысы екенін айтады") },
  { pick: "twin-wheels", weight: 2, when: (a) => a.priority === "learning" && a.code !== "basic" && a.balls !== "both", why: l("Two speeds let you see what spin does to a shot", "Две скорости показывают, как вращение влияет на бросок", "Екі жылдамдық айналымның лақтыруға әсерін көрсетеді") },
  { pick: "twin-wheels", weight: -1, when: () => true, why: l("It needs a second flywheel motor", "Нужен второй мотор на маховик", "Маховикке екінші мотор керек") },
  { pick: "catapult", weight: 3, when: (a) => a.balls === "pollen" && a.experience === "first" && a.priority === "reliability" && a.budget === "low", why: l("Everybot publishes one that is made to be copied", "У Everybot есть готовая, созданная для повторения", "Everybot қайталауға арналған дайын нұсқасын жариялаған") },
  { pick: "catapult", weight: 1, when: (a) => a.balls === "both" && a.code === "basic", why: l("It has no gap, so the size of the ball matters less", "В ней нет зазора, поэтому размер мяча не так важен", "Онда саңылау жоқ, сондықтан доп өлшемі онша маңызды емес") },
  { pick: "catapult", weight: -2, when: (a) => a.goals.includes("moving"), why: l("The robot has to face the target for every throw", "Для каждого броска робот должен смотреть на цель", "Әр лақтыру үшін робот нысанаға қарауы керек") },
];

export type Reasoned = { id: Choice; for: L[]; against: L[] };
export type Suggestion = { config: Config; ranked: Record<Slot, Reasoned[]> };

export function recommend(a: Answers): Suggestion {
  const ranked = Object.fromEntries(
    SLOTS.map((slot) => {
      const rows = OPTIONS[slot].map((id, order) => {
        const hits = RULES.filter((r) => r.pick === id && r.when(a));
        return {
          id,
          order,
          total: hits.reduce((s, r) => s + r.weight, 0),
          for: hits.filter((r) => r.weight > 0).map((r) => r.why),
          against: hits.filter((r) => r.weight < 0).map((r) => r.why),
        };
      });
      // Ties go to the simpler option, which is listed first.
      rows.sort((x, y) => y.total - x.total || x.order - y.order);
      return [slot, rows.map(({ id, for: f, against }) => ({ id, for: f, against }))];
    }),
  ) as Record<Slot, Reasoned[]>;
  const config = Object.fromEntries(SLOTS.map((s) => [s, ranked[s][0].id])) as Config;
  // Keep the explanation, the chosen config and exported summary in the same order.
  function prefer(slot: Slot, id: Choice, reason: L) {
    if (config[slot] === id) return;
    const list = ranked[slot];
    const [row] = list.splice(list.findIndex((r) => r.id === id), 1);
    row.for.unshift(reason);
    list.unshift(row);
    config[slot] = id;
  }
  const over = () => actuatorTotal(config).motors > Number(a.motors);
  const save = l("This keeps more motors available for the ball path", "Так останется больше моторов для подачи и броска", "Допты беруге және лақтыруға көбірек мотор қалады");
  if (over() && ACTUATORS[config.shooter].motors > 1) prefer("shooter", a.balls === "both" ? "soft-wheels" : "fixed-hood", save);
  if (over() && !a.goals.includes("moving")) prefer("aiming", "fixed-shooter", save);
  if (over()) prefer("drivetrain", "tank", save);
  if (over()) prefer("aiming", "fixed-shooter", save);
  if (over()) prefer("feeding", "direct-feed", l("There is no motor left for storage", "На накопитель не осталось мотора", "Жинақтағышқа мотор қалмады"));
  if (config.feeding === "direct-feed") prefer("sorting", "no-sorting", l("There is no buffer for a sorted ball", "После сортировки негде хранить мяч", "Сұрыпталған допты сақтайтын орын жоқ"));
  if (config.sorting === "active-sorting") prefer("feeding", "indexed-feed", l("An indexed buffer can release the selected ball", "Индексатор позволяет выдать выбранный мяч", "Индексті жинақтағыш таңдалған допты бере алады"));
  return { config, ranked };
}

/** Typical actuator counts. Our planning assumption, stated on the page. */
export const ACTUATORS: Record<Choice, { motors: number; servos: number }> = {
  mecanum: { motors: 4, servos: 0 },
  tank: { motors: 2, servos: 0 },
  swerve: { motors: 4, servos: 4 },
  "roller-intake": { motors: 1, servos: 0 },
  "deployable-intake": { motors: 1, servos: 1 },
  "flower-intake": { motors: 1, servos: 1 },
  "no-sorting": { motors: 0, servos: 0 },
  "passive-sorting": { motors: 0, servos: 0 },
  "active-sorting": { motors: 0, servos: 1 },
  "serial-feed": { motors: 1, servos: 1 },
  "indexed-feed": { motors: 1, servos: 1 },
  "direct-feed": { motors: 0, servos: 0 },
  "fixed-shooter": { motors: 0, servos: 0 },
  "single-turret": { motors: 1, servos: 0 },
  "endless-turret": { motors: 1, servos: 0 },
  // One aiming servo per axis. The selected launcher is duplicated in actuatorTotal.
  "dual-turret": { motors: 0, servos: 2 },
  "fixed-hood": { motors: 1, servos: 0 },
  "adjustable-hood": { motors: 1, servos: 1 },
  "soft-wheels": { motors: 1, servos: 0 },
  "floating-wheel": { motors: 1, servos: 0 },
  "adjustable-gap": { motors: 1, servos: 1 },
  "twin-wheels": { motors: 2, servos: 0 },
  catapult: { motors: 2, servos: 0 },
};
export const LIMITS = { motors: 8, servos: 8 };

export const actuatorTotal = (c: Config) =>
  SLOTS.reduce((s, k) => {
    const count = k === "shooter" && c.aiming === "dual-turret" ? 2 : 1;
    return { motors: s.motors + count * ACTUATORS[c[k]].motors, servos: s.servos + count * ACTUATORS[c[k]].servos };
  }, { motors: 0, servos: 0 });

export type Issue = { level: "blocked" | "caution"; text: L; source?: SourceId };

/** Combinations that break a rule or have a known engineering conflict. */
export function check(c: Config, a: Answers): Issue[] {
  const out: Issue[] = [];
  const total = actuatorTotal(c);
  const add = (level: Issue["level"], text: L, source?: SourceId) => out.push({ level, text, source });
  if (total.motors > Number(a.motors) && total.motors <= LIMITS.motors)
    add("blocked", l(`Needs ${total.motors} motors. You have ${a.motors}`, `Нужно моторов — ${total.motors}. В наличии — ${a.motors}`, `${total.motors} мотор қажет. Қолда ${a.motors} мотор бар`));
  if (total.motors > LIMITS.motors)
    add("blocked", l(`Needs about ${total.motors} motors. The limit is 8 (R503)`, `Нужно около ${total.motors} моторов. Предел — 8 (R503)`, `Шамамен ${total.motors} мотор керек. Шек — 8 (R503)`), "manual");
  else if (total.motors === LIMITS.motors)
    add("caution", l("Uses all 8 motors. No spare motor remains", "Заняты все 8 моторов. Резерва нет", "8 мотордың бәрі қолданылды: маховиктің екінші моторына ештеңе қалмады"), "manual");
  if (total.servos > LIMITS.servos)
    add("blocked", l(`Needs about ${total.servos} servos. The limit is 8 (R503)`, `Нужно около ${total.servos} серво. Предел — 8 (R503)`, `Шамамен ${total.servos} серво керек. Шек — 8 (R503)`), "manual");
  const turret = c.aiming !== "fixed-shooter", firm = c.shooter === "fixed-hood" || c.shooter === "adjustable-hood" || c.shooter === "twin-wheels";
  if (a.balls === "both" && firm && c.aiming !== "dual-turret")
    add("caution", l("You want both balls, but this shooter has one fixed gap. NECTAR is 20 mm wider than POLLEN: it may jam, or POLLEN may slip", "Вам нужны оба мяча, а у этого шутера один постоянный зазор. NECTAR на 20 мм шире POLLEN: он может застрять, а POLLEN — проскользнуть", "Сізге екі доп та керек, ал бұл атқыштың саңылауы біреу. NECTAR POLLEN-нен 20 мм кең: ол кептелуі немесе POLLEN сырғуы мүмкін"), "manual");
  if (a.goals.includes("moving") && !turret)
    add("caution", l("The launcher follows the chassis. Test steering and shot timing together before trying to score on the move.", "Шутер поворачивается вместе с шасси. Перед броском на ходу проверьте согласование поворота и подачи.", "Атқыш шассимен бірге бұрылады. Жүріп келе ату үшін бұрылыс пен доп беру уақытын бірге тексеріңіз."));
  if (a.balls !== "pollen" && c.shooter === "catapult")
    add("caution", l("Everybot launches POLLEN. Check NECTAR clearance and release separately on a prototype.", "Everybot бросает POLLEN. Для NECTAR отдельно проверьте зазор и момент выпуска на прототипе.", "Everybot POLLEN атады. NECTAR үшін саңылау мен босату сәтін прототипте бөлек тексеріңіз."));
  if (c.feeding === "direct-feed" && a.goals.includes("flower"))
    add("caution", l("A direct feed cannot hold a second ball for a selected FLOWER sequence.", "Прямая подача не удержит второй мяч для выбранной очереди FLOWER.", "Тікелей беру FLOWER ретіне қажет екінші допты ұстап тұра алмайды."));
  if (c.shooter === "soft-wheels" && a.balls === "both")
    add("caution", l("Check both sizes under load. With a fixed gap, NECTAR needs 20.32 mm more combined deformation than POLLEN.", "Испытайте оба размера под нагрузкой. При одном зазоре суммарная деформация с NECTAR на 20,32 мм больше, чем с POLLEN.", "Екі өлшемді де жүктемемен сынаңыз. Бірдей саңылауда NECTAR үшін жалпы деформация POLLEN-ге қарағанда 20,32 мм артық."));
  if (c.aiming === "dual-turret" && c.sorting === "no-sorting")
    add("blocked", l("Two shooters set for two ball sizes need the balls split first. Add sorting", "Двум шутерам под разные мячи нужно разделение до них. Добавьте сортировку", "Екі өлшемге арналған екі атқышқа доптарды алдын ала бөлу керек. Сұрыптау қосыңыз"));
  if (c.aiming === "dual-turret" && c.feeding === "indexed-feed")
    add("caution", l("Two turret circles and a drum compete for the same 18 in", "Два круга турелей и барабан делят одни и те же 45,7 см", "Екі турель шеңбері мен барабан бір 45,7 см орынға таласады"), "manual");
  if (c.drivetrain === "tank" && !turret)
    add("caution", l("Without strafing or a turret, every aim correction turns the whole robot", "Без хода вбок и турели любая поправка крутит всего робота", "Бүйірге жүрмей, турельсіз әр түзету бүкіл роботты бұрады"), "gm0-tank");
  if (c.drivetrain === "swerve")
    add("caution", l("Build a mecanum chassis first and keep it as a backup. One team's swerve broke twice in one practice day", "Сначала соберите шасси меканум и держите его в запасе. У одной команды swerve сломался дважды за день", "Алдымен меканум шассиін жинап, қосалқыға ұстаңыз. Бір команданың swerve-і бір күнде екі рет сынды"), "ghosttt-16");
  if (c.drivetrain === "swerve" && turret)
    add("caution", l("Swerve and a turret both do the aiming. EXOROS removed its turret and aims with the chassis", "Целятся и swerve, и турель. EXOROS убрали турель и целятся шасси", "Swerve де, турель де көздейді. EXOROS турельді алып тастап, шассимен көздейді"), "sideswipe");
  if (c.sorting === "active-sorting" && c.feeding === "serial-feed")
    add("caution", l("A single lane cannot use sorted order. Plan two lanes or an indexed feed", "Один канал не использует порядок. Нужны два канала или барабан", "Бір арна сұрыпталған ретті қолдана алмайды. Екі арна не барабан керек"));
  if (c.sorting !== "no-sorting" && c.feeding === "direct-feed")
    add("caution", l("With no storage there is nowhere to put a sorted ball", "Без хранилища отсортированный мяч некуда деть", "Сақтаусыз сұрыпталған допты қоятын жер жоқ"));
  if (c.intake === "flower-intake")
    add("caution", l("A FLOWER tool alone leaves loose balls on the floor. Most robots pair it with a ground roller", "Только захват FLOWER оставляет мячи на полу. Обычно его дополняют роликом", "Тек FLOWER құралы доптарды еденде қалдырады. Оған еден ролигін қосқан жөн"));
  if (turret && !a.parts.includes("camera") && !a.parts.includes("odometry"))
    add("caution", l("A turret needs a camera or odometry to know where to point", "Турели нужна камера или одометрия, чтобы знать направление", "Турельге қайда қарау керегін білу үшін камера не одометрия керек"));
  if (turret && c.feeding !== "direct-feed")
    add("caution", l("The feed has to enter through the turret centre, or work at every angle", "Подача должна идти через центр турели или работать при любом угле", "Беру турель ортасынан өтуі немесе кез келген бұрышта істеуі керек"), "gm0-turret");
  if (c.aiming === "endless-turret" && (c.shooter === "adjustable-hood" || c.shooter === "adjustable-gap"))
    add("caution", l("A servo on a turret without stops needs power across the turning joint: a slip ring, or a drive from below", "Серво на турели без упоров нужно питание через вращающийся узел: токосъёмник или привод снизу", "Тіреуішсіз турельдегі сервоға айналмалы түйін арқылы қуат керек: сырғанақ түйіспе не астынан жетек"));
  if (c.aiming === "endless-turret" && a.parts.includes("camera"))
    add("caution", l("Keep the camera on the robot. Its cable would wind up on the turret", "Камеру оставьте на роботе. На турели её кабель намотается", "Камераны роботта қалдырыңыз. Турельде сымы оралып қалады"));
  if (c.shooter === "catapult" && turret)
    add("caution", l("A catapult needs room for its whole swing at every angle of the turret", "Катапульте нужно место для полного взмаха при любом угле турели", "Катапультаға турельдің кез келген бұрышында толық сермеуге орын керек"));
  return out;
}

/** Aiming and shooter were one choice until December 2026. */
const BEFORE: Record<string, [Choice, Choice]> = {
  "fixed-shooter": ["fixed-shooter", "fixed-hood"],
  "adjustable-hood": ["fixed-shooter", "adjustable-hood"],
  "single-turret": ["single-turret", "fixed-hood"],
  "dual-turret": ["dual-turret", "fixed-hood"],
};

/** Compact, shareable form of a configuration. */
export const encodeConfig = (c: Config) => SLOTS.map((s) => c[s]).join(".");
export function decodeConfig(v: string | null): Config | null {
  let ids = v?.split(".") ?? [];
  if (ids.length === 5 && BEFORE[ids[4]]) ids = [...ids.slice(0, 4), ...BEFORE[ids[4]]];
  if (ids.length !== SLOTS.length) return null;
  if (!SLOTS.every((s, i) => (OPTIONS[s] as string[]).includes(ids[i]))) return null;
  return Object.fromEntries(SLOTS.map((s, i) => [s, ids[i]])) as Config;
}
