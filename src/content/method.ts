import { l, type L } from "@/lib/i18n";
import type { Evidence } from "./types";

export const EVIDENCE_TEXT: Record<Evidence, L> = {
  verified: l("We opened the source and it says this. Follow the link and check.", "Мы открыли источник, и там это написано. Перейдите по ссылке и проверьте.", "Дереккөзді ашып, солай жазылғанын көрдік. Сілтеме арқылы тексеріңіз."),
  calculated: l("Arithmetic from published numbers. The formula is in the lab or in the sentence.", "Расчёт по опубликованным числам. Формула в лаборатории или в самой фразе.", "Жарияланған сандардан есептелген. Формуласы зертханада немесе сөйлемнің өзінде."),
  judgement: l("Engineering reasoning by our team. You may disagree, and testing beats it.", "Инженерное рассуждение нашей команды. Можно не согласиться, а испытание важнее.", "Командамыздың инженерлік пайымы. Келіспеуге болады, сынақ одан маңызды."),
  untested: l("Nobody we know of has published evidence. Treat it as a question.", "Опубликованных доказательств мы не нашли. Считайте это вопросом.", "Жарияланған дәлел таппадық. Мұны сұрақ деп қабылдаңыз."),
};

type Block = { title: L; items: L[] };

export const METHOD: Block[] = [
  {
    title: l("How the models are made", "Как сделаны модели", "Модельдер қалай жасалды"),
    items: [
      l("Every robot is its team's own CAD. Shapes, sizes and positions are theirs. The robot's page names the source, the terms and what we changed.", "Каждый робот — CAD самой команды. Формы, размеры и положение деталей оттуда. На странице робота указаны источник, условия и наши изменения.", "Әр робот — команданың өз CAD-ы. Пішіні, өлшемі мен бөлшектердің орны сонда қалай болса, солай. Робот бетінде дереккөзі, шарттары және біз өзгерткен нәрселер жазылған."),
      l("For the web we thin the mesh and leave out parts that are hidden or smaller than 5.5 mm. We chose the finishes, so colours may differ from the built robot.", "Для веба мы облегчаем сетку и убираем детали, которые не видны или меньше 5,5 мм. Материалы выбрали мы, поэтому цвета могут отличаться от построенного робота.", "Веб үшін торды жеңілдетіп, көрінбейтін не 5,5 мм-ден кіші бөлшектерді алып тастаймыз. Материалдарды өзіміз таңдадық, сондықтан түстер жиналған роботтан өзгеше болуы мүмкін."),
      l("The studio pictures are rendered from the same CAD. They are not photographs of built robots.", "Студийные кадры отрендерены из того же CAD. Это не фотографии построенных роботов.", "Студиялық кадрлар сол CAD-тан рендерленген. Олар жиналған роботтардың фотосуреті емес."),
      l("All twenty-two mechanisms also have a concept model, drawn in code by our team. It explains a principle and is not a real robot.", "У всех двадцати двух механизмов есть и концепт, нарисованный нашей командой в коде. Он объясняет принцип и не является реальным роботом.", "Жиырма екі механизмнің командамыз кодпен сызған концепті де бар. Ол принципті түсіндіреді, нақты робот емес."),
      l("In the exploded view, group positions are chosen for clarity. They are not an assembly order.", "В разобранном виде положения выбраны для наглядности, это не порядок сборки.", "Бөлшектелген көріністегі орындар түсінікті болу үшін таңдалған, жинау реті емес."),
      l("Animation timing is illustrative. We did not measure cycle times.", "Время анимации условное. Циклы мы не измеряли.", "Анимация уақыты шартты. Цикл уақытын өлшеген жоқпыз."),
    ],
  },
  {
    title: l("What we do not know", "Чего мы не знаем", "Нені білмейміз"),
    items: [
      l("Whether two turrets outscore one in real FTC matches.", "Набирают ли две турели больше одной в реальных матчах FTC.", "Нақты FTC матчтарында екі турель біреуінен көп ұпай жинай ма."),
      l("The best roller squeeze for POLLEN and NECTAR.", "Лучшее сжатие ролика для POLLEN и NECTAR.", "POLLEN мен NECTAR үшін роликтің ең жақсы қысуы."),
      l("How much air drag and spin change a shot with these balls.", "Насколько воздух и вращение меняют полёт этих мячей.", "Ауа мен айналу бұл доптардың ұшуын қаншалықты өзгертеді."),
      l("Accuracy or speed of passive sorting. Nobody we found has published it.", "Точность и скорость пассивной сортировки. Публикаций мы не нашли.", "Пассив сұрыптаудың дәлдігі мен жылдамдығы. Жарияланғанын таппадық."),
    ],
  },
  {
    title: l("MORPH and FTC awards", "MORPH и награды FTC", "MORPH және FTC марапаттары"),
    items: [
      l("Judges do not score websites or portfolio links. MORPH helps a team reason and document. It earns nothing by itself.", "Судьи не оценивают сайты и ссылки в портфолио. MORPH помогает рассуждать и документировать, но сам ничего не приносит.", "Төрешілер сайттар мен портфолиодағы сілтемелерді бағаламайды. MORPH ойлауға және құжаттауға көмектеседі, өздігінен ұпай әкелмейді."),
      l("Think: comparing options and recording trade-offs could support an engineering section, if the team adds its own tests.", "Think: сравнение вариантов и запись компромиссов могут поддержать инженерный раздел, если добавить свои испытания.", "Think: нұсқаларды салыстыру мен таңдау себебін жазу инженерлік бөлімге көмектесе алады, егер өз сынақтарыңызды қоссаңыз."),
      l("Connect and Inspire: sharing an open resource could be outreach. It counts only when real teams use it and that is documented.", "Connect и Inspire: открытый ресурс может стать аутричем, но только когда им пользуются реальные команды и это задокументировано.", "Connect және Inspire: ашық ресурс аутрич бола алады, бірақ нақты командалар қолданып, құжатталғанда ғана."),
      l("As of today we claim no users, partners or results.", "На сегодня мы не заявляем ни пользователей, ни партнёров, ни результатов.", "Бүгінге дейін пайдаланушы, серіктес не нәтиже туралы мәлімдемейміз."),
    ],
  },
];

export const KIND_NAMES: Record<string, L> = {
  rules: l("Rules", "Правила", "Ережелер"),
  team: l("Teams", "Команды", "Командалар"),
  reference: l("Engineering references", "Инженерные справочники", "Инженерлік анықтамалар"),
  vendor: l("Manufacturers", "Производители", "Өндірушілер"),
  ours: l("Our own", "Наше", "Өзіміздікі"),
};

export const KITS = {
  title: l("Asset credits", "Использованные материалы", "Қолданылған материалдар"),
  items: [
    l("The ENEL model belongs to ThunderBolts 32717. Ask us before reusing it.", "Модель ENEL принадлежит ThunderBolts 32717. Спросите нас перед использованием.", "ENEL моделі ThunderBolts 32717 командасына тиесілі. Қолданар алдында бізден сұраңыз."),
    l("The other robots belong to the teams that drew them.", "Остальные роботы принадлежат командам, которые их нарисовали.", "Басқа роботтар оларды сызған командаларға тиесілі."),
    l("Concept models, diagrams and text: ThunderBolts 32717.", "Концепты, схемы и тексты: ThunderBolts 32717.", "Концепттер, сызбалар, мәтіндер: ThunderBolts 32717."),
    l("POLLEN and NECTAR: our own drawing, from the manual's sizes and the hole pattern measured in AndyMark's CAD.", "POLLEN и NECTAR нарисованы нами: размеры из правил, расположение отверстий измерено по CAD AndyMark.", "POLLEN мен NECTAR-ды өзіміз сыздық: өлшемдері ережеден, тесіктердің орны AndyMark CAD-ынан өлшенген."),
    l("Typefaces: Geologica and Martian Mono, SIL Open Font License.", "Шрифты: Geologica и Martian Mono, SIL Open Font License.", "Қаріптер: Geologica және Martian Mono, SIL Open Font License."),
    l("No FIRST logos, field CAD or photographs by other teams are used.", "Логотипы FIRST, CAD поля и фотографии других команд не используются.", "FIRST логотиптері, алаң CAD-ы және басқа командалардың фотосуреттері қолданылмаған."),
  ],
};
