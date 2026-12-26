import { l, type L } from "@/lib/i18n";
import type { Answers, Choice, Slot } from "@/lib/builder";

type One = { key: Exclude<keyof Answers, "parts" | "goals">; q: L; options: Record<string, L> };
type Many = { key: "parts" | "goals"; q: L; options: Record<string, L> };

export const QUESTIONS: (One | Many)[] = [
  { key: "experience", q: l("FTC seasons behind you", "Сколько сезонов FTC за плечами", "FTC-де неше маусым болдыңыз"), options: { first: l("This is the first", "Это первый", "Бұл алғашқысы"), some: l("One to three", "От одного до трёх", "Бірден үшке дейін"), veteran: l("Four or more", "Четыре и больше", "Төрт және одан көп") } },
  { key: "tools", q: l("What you can make parts with", "Чем вы делаете детали", "Бөлшектерді немен жасайсыз"), options: { hand: l("Hand tools and a kit", "Ручной инструмент и набор", "Қол құралы мен жинақ"), printer: l("3D printer", "3D-принтер", "3D принтер"), cnc: l("CNC or laser", "ЧПУ или лазер", "CNC не лазер") } },
  { key: "code", q: l("Your code today", "Ваш код сегодня", "Қазіргі кодыңыз"), options: { basic: l("Drives and runs motors", "Едет и крутит моторы", "Жүреді, мотор айналдырады"), pid: l("PID and sensors", "PID и датчики", "PID және датчиктер"), localisation: l("Knows where it is on the field", "Знает своё место на поле", "Алаңдағы орнын біледі") } },
  { key: "budget", q: l("Money for new parts", "Деньги на новые детали", "Жаңа бөлшектерге қаржы"), options: { low: l("Mostly what we own", "В основном то, что есть", "Негізінен барымыз"), mid: l("Some new parts", "Часть новых деталей", "Біраз жаңа бөлшек"), high: l("Most things we need", "Почти всё, что нужно", "Керектің көбі") } },
  { key: "service", q: l("Time to repair between matches", "Время на ремонт между матчами", "Матч арасында жөндеу уақыты"), options: { short: l("Has to be minutes", "Только минуты", "Тек бірнеше минут"), normal: l("We have a pit crew", "Есть команда в питах", "Пит командасы бар") } },
  { key: "priority", q: l("What matters most", "Что важнее всего", "Ең маңыздысы"), options: { reliability: l("Works in every match", "Работает в каждом матче", "Әр матчта жұмыс істеу"), ceiling: l("Highest possible score", "Максимум очков", "Ең жоғары ұпай"), learning: l("Learning the most", "Научиться большему", "Көбірек үйрену") } },
  { key: "goals", q: l("What the robot should do", "Что должен уметь робот", "Робот не істеуі керек"), options: { tips: l("Tip the HIVE often", "Часто опрокидывать HIVE", "HIVE-ты жиі аудару"), flower: l("Own FLOWERS", "Владеть FLOWER", "FLOWER иелену"), moving: l("Shoot while driving", "Стрелять на ходу", "Жүріп келе ату"), contact: l("Hold its place in contact", "Держать позицию в борьбе", "Қақтығыста орнын ұстау"), corners: l("Collect along walls", "Собирать у стен", "Қабырға жанынан жинау") } },
  { key: "parts", q: l("Parts you already own", "Что уже есть", "Қолда бар бөлшектер"), options: { mecanum: l("Mecanum wheels", "Колёса меканум", "Меканум дөңгелектері"), motors: l("Spare motors", "Запасные моторы", "Қосалқы моторлар"), servos: l("Spare servos", "Запасные серво", "Қосалқы серволар"), camera: l("Camera", "Камера", "Камера"), odometry: l("Odometry", "Одометрия", "Одометрия"), colour: l("Colour sensor", "Датчик цвета", "Түс датчигі") } },
];

export const SLOT_NAMES: Record<Slot, L> = {
  drivetrain: l("Drivetrain", "Шасси", "Жүріс бөлігі"),
  intake: l("Intake", "Захват", "Жинағыш"),
  sorting: l("Sorting", "Сортировка", "Сұрыптау"),
  feeding: l("Feed", "Подача", "Беру"),
  shooter: l("Shooter", "Шутер", "Атқыш"),
};

/** One open question and one bench test per choice, for the downloadable summary. */
export const NEXT_STEPS: Record<Choice, { ask: L; test: L }> = {
  mecanum: { ask: l("Does every wheel carry the same weight?", "Одинаково ли нагружены все колёса?", "Барлық дөңгелекке салмақ бірдей түсе ме?"), test: l("Strafe 2 m ten times without correction and measure the drift.", "Проехать вбок 2 м десять раз без коррекции и измерить увод.", "Түзетусіз бүйірге 2 м он рет жүріп, ауытқуды өлшеу.") },
  tank: { ask: l("How long does a sideways correction really take?", "Сколько на деле занимает смещение вбок?", "Бүйірге түзету шынымен қанша уақыт алады?"), test: l("Time ten line-ups at a FLOWER from 50 cm off centre.", "Засечь десять выравниваний у FLOWER со смещением 50 см.", "FLOWER жанында 50 см ауытқудан он рет туралану уақытын өлшеу.") },
  swerve: { ask: l("How much play is there between the steering servo and the wheel?", "Какой люфт между серво поворота и колесом?", "Бұру сервосы мен дөңгелек арасында қанша саңылау бар?"), test: l("Hold the servo, turn the wheel by hand and measure the play in degrees. Then drive 2 m ten times and measure the drift.", "Зафиксировать серво, повернуть колесо рукой и измерить люфт в градусах. Затем десять раз проехать 2 м и измерить увод.", "Сервоны бекітіп, дөңгелекті қолмен бұрап, саңылауды градуспен өлшеу. Содан кейін 2 м он рет жүріп, ауытқуды өлшеу.") },
  "roller-intake": { ask: l("Which squeeze grips POLLEN without stalling on NECTAR?", "Какое сжатие берёт POLLEN и не стопорится на NECTAR?", "Қай қысу POLLEN-ді алып, NECTAR-да тоқтап қалмайды?"), test: l("Try three gaps, twenty balls each, at full driving speed. Count misses.", "Три зазора, по двадцать мячей, на полной скорости. Считать промахи.", "Үш саңылау, әрқайсысына жиырма доп, толық жылдамдықта. Қатесін санау.") },
  "deployable-intake": { ask: l("What bends first when the arm hits a wall?", "Что согнётся первым при ударе рычага о стену?", "Иінтірек қабырғаға соғылса, алдымен не майысады?"), test: l("Drive the lowered arm into a padded wall at half speed, then check it is still level.", "Въехать опущенным рычагом в мягкую стену на половине скорости и проверить уровень.", "Түсірулі иінтірекпен жұмсақ қабырғаға жарты жылдамдықта соғылып, деңгейін тексеру.") },
  "flower-intake": { ask: l("How far off centre can the robot be and still collect?", "При каком смещении захват ещё работает?", "Қанша ауытқуда әлі жинай алады?"), test: l("Mock up the 3.55 in opening and collect four balls from five offsets.", "Собрать макет проёма 9 см и взять четыре мяча с пяти смещений.", "9 см саңылау макетін жасап, бес ауытқудан төрт доптан жинау.") },
  "no-sorting": { ask: l("How will drivers avoid opponent NECTAR?", "Как водители избегут чужого NECTAR?", "Жүргізушілер қарсылас NECTAR-ынан қалай аулақ болады?"), test: l("Scatter all three ball types and count wrong pickups in two minutes of driving.", "Рассыпать три типа мячей и считать ошибки за две минуты.", "Үш түрлі допты шашып, екі минутта қате алынғанын санау.") },
  "passive-sorting": { ask: l("How much do your real balls vary in size?", "Насколько отличаются размеры ваших мячей?", "Нақты доптарыңыздың өлшемі қаншалықты өзгереді?"), test: l("Measure twenty balls, set the gap, then run a hundred through and count errors.", "Измерить двадцать мячей, выставить зазор, пропустить сто и считать ошибки.", "Жиырма допты өлшеп, саңылауды қойып, жүзін өткізіп, қатесін санау.") },
  "active-sorting": { ask: l("How long before the ball reaches the flap?", "Сколько времени до заслонки?", "Доп қақпақшаға қанша уақытта жетеді?"), test: l("Log sensor values under three kinds of light and find where colours overlap.", "Записать показания при трёх видах света и найти пересечения цветов.", "Үш түрлі жарықта көрсеткішті жазып, түстер қай жерде қабаттасатынын табу.") },
  "serial-feed": { ask: l("Is any ball out of contact with a driven surface?", "Есть ли точка, где мяч не касается привода?", "Доп жетекті бетке тимейтін жер бар ма?"), test: l("Fire four balls in a row, twenty times. Note where each jam starts.", "Двадцать серий по четыре мяча. Отмечать место каждого застревания.", "Төрт доптан жиырма серия. Әр кептелістің орнын белгілеу.") },
  "indexed-feed": { ask: l("How will the drum find zero after a jam?", "Как барабан найдёт ноль после застревания?", "Кептелістен кейін барабан нөлді қалай табады?"), test: l("Index two hundred times and check the final angle against the first.", "Двести шагов и сравнение последнего угла с первым.", "Екі жүз қадам жасап, соңғы бұрышты біріншісімен салыстыру.") },
  "direct-feed": { ask: l("Can the flywheel stay at speed for a whole match?", "Выдержит ли маховик скорость весь матч?", "Маховик бүкіл матч жылдамдығын ұстай ала ма?"), test: l("Run the wheel for 2 min 30 s and log battery voltage at each shot.", "Крутить 2 мин 30 с и записывать напряжение при каждом броске.", "2 мин 30 с айналдырып, әр атуда кернеуді жазу.") },
  "fixed-shooter": { ask: l("From which one spot is your shot most repeatable?", "С какой точки бросок самый повторяемый?", "Қай нүктеден ату ең тұрақты?"), test: l("Twenty shots from each of three marks. Record in, out and bounce-out.", "По двадцать бросков с трёх отметок. Записать попадания, промахи и отскоки.", "Үш белгіден жиырма рет ату. Түсті, түспеді, секіріп шықты деп жазу.") },
  "adjustable-hood": { ask: l("How much does the hood move when a ball passes?", "Насколько сдвигается направляющая при броске?", "Доп өткенде бағыттауыш қаншалықты жылжиды?"), test: l("Film the hood in slow motion for ten shots at the steepest setting.", "Снять замедленно десять бросков на самом крутом угле.", "Ең тік бұрышта он атуды баяу түсіру.") },
  "single-turret": { ask: l("What happens to the cable at both ends of travel?", "Что с кабелем в крайних положениях?", "Екі шеткі күйде сымға не болады?"), test: l("Sweep end to end a hundred times, then check screws, zero and cable.", "Сто полных ходов, затем проверить винты, ноль и кабель.", "Жүз толық жүріс, содан кейін бұранда, нөл, сымды тексеру.") },
  "dual-turret": { ask: l("Is firing rate limited by shooters or by feeding?", "Темп ограничивают шутеры или подача?", "Ату қарқынын атқыш шектей ме, беру ме?"), test: l("Time a load of four with one shooter first. Build the second only if the wheel is the wait.", "Сначала засечь четыре мяча с одним шутером. Второй строить, только если ждёте маховик.", "Алдымен бір атқышпен төрт допты өлшеу. Маховикті күтсеңіз ғана екіншісін жасау.") },
};

export const SUMMARY = {
  title: l("Robot architecture summary", "Сводка архитектуры робота", "Робот архитектурасының қорытындысы"),
  given: l("What you told us", "Что вы указали", "Не айттыңыз"),
  chosen: l("Selected mechanisms", "Выбранные механизмы", "Таңдалған механизмдер"),
  why: l("Rationale", "Обоснование", "Негіздеме"),
  own: l("Your own choice. Our rules preferred something else", "Ваш выбор. Наши правила предпочли другое", "Өз таңдауыңыз. Ережелеріміз басқасын ұсынды"),
  pros: l("Advantages", "Преимущества", "Артықшылықтары"),
  cons: l("Limitations", "Ограничения", "Шектеулері"),
  conflicts: l("Conflicts to solve", "Конфликты", "Қайшылықтар"),
  real: l("Real robots that use them", "Реальные роботы с этими механизмами", "Осы механизмдері бар нақты роботтар"),
  notes: l("What other teams found out", "Что выяснили другие команды", "Басқа командалар не түйді"),
  ask: l("Questions to answer", "Вопросы, на которые нужен ответ", "Жауап керек сұрақтар"),
  test: l("Suggested experiments", "Предлагаемые эксперименты", "Ұсынылатын тәжірибелер"),
  sources: l("Sources", "Источники", "Дереккөздер"),
  link: l("Open this configuration", "Открыть эту конфигурацию", "Осы конфигурацияны ашу"),
};
