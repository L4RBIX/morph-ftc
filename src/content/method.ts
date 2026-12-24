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
      l("The fourteen mechanisms are concept models drawn in code by our team. They explain a principle. None of them is a real robot.", "Четырнадцать механизмов — концепты, нарисованные нашей командой в коде. Они объясняют принцип. Ни один не является реальным роботом.", "Он төрт механизм — командамыз кодпен сызған концепттер. Принципті түсіндіреді. Ешқайсысы нақты робот емес."),
      l("ENEL is the real CAD assembly of ThunderBolts 32717, 1,184 parts, reduced for the web. Finishes were assigned by part, so they may differ from the built robot.", "ENEL — реальная CAD-сборка ThunderBolts 32717 из 1184 деталей, упрощённая для сайта. Материалы назначены по деталям и могут отличаться от построенного робота.", "ENEL — ThunderBolts 32717 командасының 1184 бөлшекті нақты CAD жинағы, сайт үшін жеңілдетілген. Материалдар бөлшек бойынша берілген, жиналған роботтан өзгеше болуы мүмкін."),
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
    l("ENEL CAD: ThunderBolts 32717. Used by the team that owns it. Ask us before reusing it.", "CAD ENEL: ThunderBolts 32717. Используется командой-владельцем. Спросите нас перед использованием.", "ENEL CAD: ThunderBolts 32717. Иесі — біздің команда. Қолданар алдында бізден сұраңыз."),
    l("Concept models, diagrams and text: ThunderBolts 32717.", "Концепты, схемы и тексты: ThunderBolts 32717.", "Концепттер, сызбалар, мәтіндер: ThunderBolts 32717."),
    l("Typefaces: Geologica and Martian Mono, SIL Open Font License.", "Шрифты: Geologica и Martian Mono, SIL Open Font License.", "Қаріптер: Geologica және Martian Mono, SIL Open Font License."),
    l("No FIRST logos, field CAD or photos from other teams are used.", "Логотипы FIRST, CAD поля и фото других команд не используются.", "FIRST логотиптері, алаң CAD-ы және басқа командалардың суреттері қолданылмаған."),
  ],
};
