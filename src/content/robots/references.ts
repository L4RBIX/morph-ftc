import { l, type L } from "@/lib/i18n";
import type { Evidence } from "../types";
import type { Shelf } from "./types";

/** Why there is no model of a robot here. One reason each: the one that would have to change first. */
export type Why = "export" | "private" | "terms" | "reserved" | "unpublished" | "partial" | "mesh" | "format" | "account";

export const WHY: Record<Why, L> = {
  export: l("The CAD can be viewed, but the team has switched export off.", "CAD можно смотреть, но экспорт команда отключила.", "CAD-ты көруге болады, бірақ команда экспортты өшірген."),
  private: l("The CAD link now asks for a sign-in.", "Ссылка на CAD теперь требует входа.", "CAD сілтемесі енді кіруді талап етеді."),
  terms: l("The CAD is public, but nothing says that others may show it.", "CAD открыт, но нигде не сказано, что его можно показывать другим.", "CAD ашық, бірақ оны басқаларға көрсетуге болатыны еш жерде айтылмаған."),
  reserved: l("The owner keeps all rights to the CAD.", "Все права на CAD сохраняет владелец.", "CAD-тың барлық құқығы иесінде."),
  unpublished: l("The team has not published its CAD.", "Команда не публиковала CAD.", "Команда CAD-ын жарияламаған."),
  partial: l("Only some parts are public, not the whole robot.", "Открыты только отдельные детали, не весь робот.", "Тек жекелеген бөлшектері ашық, бүкіл робот емес."),
  mesh: l("Public only as a simplified mesh with holes in it, made for a simulator.", "Открыта только упрощённая сетка с дырами, сделанная для симулятора.", "Тек симуляторға жасалған, тесіктері бар жеңілдетілген тор ашық."),
  format: l("Published only as a Fusion file, which our tools cannot open.", "Опубликован только файл Fusion, наши инструменты его не открывают.", "Тек Fusion файлы жарияланған, біздің құралдар оны аша алмайды."),
  account: l("The download needs an account with the maker.", "Для скачивания нужен аккаунт у автора.", "Жүктеу үшін автордың сайтында аккаунт керек."),
};

/** A robot we can describe and link to, but not show: its geometry is not ours to publish. */
export type Reference = {
  id: string;
  shelf: Exclude<Shelf, "archive">;
  name: string;
  team: string | null;
  number: number | null;
  place: L;
  /** What is worth looking at, in one or two sentences. */
  text: L;
  /** verified: the team says so. judgement: read off its pictures. */
  evidence: Extract<Evidence, "verified" | "judgement">;
  why: Why;
  links: { label: "page" | "cad" | "code" | "files"; url: string }[];
  /** Key in results.json, for robots that compete. */
  results?: string;
};

const CN = l("China", "Китай", "Қытай"), US = l("USA", "США", "АҚШ"), NL = l("Netherlands", "Нидерланды", "Нидерланд"), MX = l("Mexico", "Мексика", "Мексика");
const NOBODY = l("Author not named", "Автор не указан", "Авторы көрсетілмеген");

export const REFERENCES: Reference[] = [
  {
    id: "crossbotics", shelf: "current", name: "BIOBUZZ v8.1GB", team: "Crossbotics", number: null,
    place: l("Turret assembly", "Узел турели", "Мұнара торабы"), evidence: "verified", why: "reserved",
    text: l(
      "The upper flywheel swings against a spring to admit the larger ball. An eccentric stop sets the minimum gap. The Gecko wheels here are larger than ENEL’s intake wheels.",
      "Верхний маховик на подпружиненном рычаге отходит под большой мяч. Эксцентрик задаёт минимальный зазор. Колёса Gecko здесь крупнее, чем на захвате ENEL.",
      "Үлкен доп өткенде серіппелі иінтіректегі үстіңгі маховик көтеріледі. Эксцентрик ең кіші саңылауды белгілейді. Мұндағы Gecko дөңгелектері ENEL қабылдағышындағыдан үлкен.",
    ),
    links: [
      { label: "page", url: "https://crossbotics.com/parts/turret/" },
      { label: "code", url: "https://github.com/crossbotics/ftc-part-designs/blob/main/2026-2027-BioBuzz/turret/turret.py" },
    ],
  },
  {
    id: "technototes", shelf: "current", name: "Technototes", team: "Technototes", number: 16750, place: US, evidence: "verified", why: "partial",
    text: l(
      "The team tested its control code on this turret. The test report leaves the number of consecutive turns open.",
      "Команда испытала код управления на своей турели. В отчёте не указано, сколько оборотов подряд она может сделать.",
      "Команда басқару кодын өз мұнарасында сынады. Есепте мұнара қатарынан қанша айналым жасай алатыны көрсетілмеген.",
    ),
    links: [{ label: "code", url: "https://github.com/technototes/BioBuzz2026/pull/15" }],
  },
  {
    id: "hornet", shelf: "current", name: "Hornet", team: "Cartesian Robotics", number: 25153, place: l("Türkiye", "Турция", "Түркия"), evidence: "verified", why: "reserved", results: "25153/2026",
    text: l(
      "One turret per size. Both travel past 360° and home on magnetic switches. Cable twist still limits their travel.",
      "У каждого размера своя турель. Обе поворачиваются больше чем на 360° и находят ноль по магнитным датчикам. Ход ограничен скручиванием проводов.",
      "Әр өлшемге жеке мұнара арналған. Екеуі де 360°-тан артық бұрылып, магниттік датчикпен бастапқы орнын табады. Сымдардың бұралуы жүрісін шектейді.",
    ),
    links: [{ label: "page", url: "https://team25153.com/robots/hornet" }],
  },
  {
    id: "swb", shelf: "current", name: "Silver Bullet Blaster", team: "SWB", number: 21094, place: l("Astana, Kazakhstan", "Астана, Казахстан", "Астана, Қазақстан"), evidence: "judgement", why: "format", results: "21094/2026",
    text: l(
      "A dual-turret robot from Kazakhstan. The team shares it on BotSpot together with its earlier Bumble V.",
      "Робот с двумя турелями из Казахстана. Команда выложила его на BotSpot вместе с более ранним Bumble V.",
      "Қазақстандық екі турельді робот. Команда оны BotSpot-та бұрынғы Bumble V-мен бірге жариялаған.",
    ),
    links: [{ label: "files", url: "https://www.botspot.kz/en/cad/biobuzz/biobuzz-swb" }],
  },
  {
    id: "tornado", shelf: "current", name: "VESPA 2 TORNADO", team: "WXYZ", number: 19705, place: CN, evidence: "judgement", why: "mesh", results: "19705/2026",
    text: l(
      "The next VESPA. It gives up the turning deflector for a turret that turns 260° each way, a hood that moves between 48° and 78° and three flywheels. We read this off the simplified model in the team's simulator.",
      "Следующая VESPA. Вместо поворотного отражателя — турель на 260° в каждую сторону, направляющая от 48° до 78° и три маховика. Это видно по упрощённой модели из симулятора команды.",
      "Келесі VESPA. Бұрылатын шағылдырғыштың орнына әр жаққа 260° бұрылатын турель, 48°–78° бағыттауыш және үш маховик. Мұны команда симуляторындағы жеңілдетілген модельден көрдік.",
    ),
    links: [{ label: "code", url: "https://github.com/ErmesLee/BioBuzzSim" }],
  },
  {
    id: "prototype", shelf: "current", name: "Prototype", team: "Prototype", number: 12527, place: CN, evidence: "verified", why: "export", results: "12527/2026",
    text: l(
      "Sister team of Fat Dragon, a different answer. A low shooter rides on a turret turned by servos, and the whole intake can lift.",
      "Сестринская команда Fat Dragon, но другой ответ. Низкий шутер стоит на турели, которую крутят серво, а захват целиком поднимается.",
      "Fat Dragon-ның бауырлас командасы, бірақ жауабы басқа. Аласа атқыш серволар бұратын турельде тұр, ал жинағыш түгел көтеріледі.",
    ),
    links: [
      { label: "page", url: "https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/6" },
      { label: "cad", url: "https://cad.onshape.com/documents/22be76a700fda42adfaa2341/w/cdcc4e13183d93d7ff58a572/e/6e8aa394e3e928b991eb558a" },
    ],
  },
  {
    id: "talos", shelf: "current", name: "TALOS", team: "TALOS", number: 25070, place: l("Greece", "Греция", "Грекия"), evidence: "verified", why: "export",
    text: l(
      "One servo turns the turret 1:1, a second moves the hood. A separate FLOWER mechanism on two servos has three positions, one of them for shooting.",
      "Одно серво крутит турель 1:1, второе двигает направляющую. Отдельный механизм для FLOWER на двух серво имеет три положения, одно из них для броска.",
      "Бір серво турельді 1:1 бұрады, екіншісі бағыттауышты жылжытады. FLOWER-ге арналған екі серволы бөлек механизмнің үш қалпы бар, бірі лақтыруға.",
    ),
    links: [
      { label: "code", url: "https://github.com/Talos-Edurobots/BIOBUZZ" },
      { label: "cad", url: "https://cad.onshape.com/documents/5946d503ee37a0ac02193290/w/4f80ba17502276eff41696b0/e/f2125581bf6db6ea9e1f4e03" },
    ],
  },
  {
    id: "bitflip", shelf: "current", name: "Bitflip V1", team: "Bitflip", number: 30380, place: US, evidence: "verified", why: "export",
    text: l(
      "A turret on one 320° servo with a fixed 14° hood. Distance is covered by wheel speed alone, taken from a table in the code.",
      "Турель на одном серво 320° и неподвижная направляющая 14°. Дальность задаёт только скорость маховика из таблицы в коде.",
      "320° бір серводағы турель және бекітілген 14° бағыттауыш. Қашықтықты тек кодтағы кестеден алынған маховик жылдамдығы береді.",
    ),
    links: [
      { label: "code", url: "https://github.com/BitflipFTC/BioBuzz" },
      { label: "cad", url: "https://cad.onshape.com/documents/311e7074d942f0567dca8747/w/0ca9b9601718a20f3ceddd6b/e/9e32ef4765607d91f417e043" },
    ],
  },
  {
    id: "robonoodles", shelf: "current", name: "BIOBUZZ V1", team: "RoboNoodles", number: 18365, place: US, evidence: "verified", why: "private", results: "18365/2026",
    text: l(
      "The turret turns on two continuous servos, so nothing in the servos limits how far it goes. The published test program steers it by hand.",
      "Турель крутят два серво непрерывного вращения, поэтому сами серво её ход не ограничивают. В открытой тестовой программе ею управляют вручную.",
      "Турельді үздіксіз айналатын екі серво бұрады, сондықтан серволар оның жүрісін шектемейді. Ашық сынақ бағдарламасында оны қолмен басқарады.",
    ),
    links: [{ label: "code", url: "https://github.com/dapperrobonoodles18365/RoboNoodles26-27" }],
  },
  {
    id: "cameron", shelf: "current", name: "Robot two", team: "Cameron Robotics", number: 37081, place: l("Canada", "Канада", "Канада"), evidence: "verified", why: "terms", results: "37081/2026",
    text: l(
      "Their first robot had a swerve drive they machined themselves. The second went back to mecanum and put the effort into a turret that stays locked on the goal, with a moving hood.",
      "У первого робота было swerve-шасси, выточенное самой командой. Второй вернулся к меканум, а силы ушли в турель, которая держит цель, и подвижную направляющую.",
      "Бірінші роботта команда өзі жонған swerve жүрісі болды. Екіншісі меканумға оралды, ал күш нысананы ұстап тұратын турель мен қозғалмалы бағыттауышқа жұмсалды.",
    ),
    links: [{ label: "page", url: "https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5" }],
  },
  {
    id: "winnie", shelf: "current", name: "Winnie", team: "Beargineers", number: 27628, place: NL, evidence: "verified", why: "unpublished",
    text: l(
      "No turret, but two flywheels, one per size of ball, at a fixed 60°. The robot parks with its side to the HIVE. Balls sort themselves by where they roll off the table.",
      "Турели нет, зато два маховика, по одному на размер мяча, под постоянным углом 60°. Робот встаёт к HIVE боком. Мячи сортируются сами: важно, где они скатятся со стола.",
      "Турель жоқ, бірақ екі маховик бар, әр өлшемге бірден, тұрақты 60° бұрышпен. Робот HIVE-ға бүйірімен тұрады. Доптар үстелден қай жерден домалап түсуіне қарай өзі сұрыпталады.",
    ),
    links: [{ label: "code", url: "https://github.com/Beargineers/Biobuzz" }],
  },
  {
    id: "cantus", shelf: "current", name: "Cantus", team: "Electric Mayhem White", number: 12737, place: US, evidence: "verified", why: "unpublished", results: "12737/2026",
    text: l(
      "Everything twice: an intake, a path and a shooter for POLLEN and another set for NECTAR. A ball cannot reach the wrong shooter.",
      "Всё по два: захват, канал и шутер для POLLEN и такой же набор для NECTAR. Мяч не может попасть не в тот шутер.",
      "Бәрі екеуден: POLLEN үшін жинағыш, арна және атқыш, NECTAR үшін де сондай жинақ. Доп басқа атқышқа түсе алмайды.",
    ),
    links: [{ label: "page", url: "https://www.chiefdelphi.com/t/12737-2026-2027-season-build-thread-biobuzz/524059/1" }],
  },
  {
    id: "aperoei", shelf: "current", name: "Aperoei", team: "Team Orange", number: 16409, place: NL, evidence: "verified", why: "unpublished", results: "16409/2026",
    text: l(
      "The same idea as VESPA: POLLEN falls through to a lower level and NECTAR stays on top.",
      "Та же идея, что у VESPA: POLLEN проваливается на нижний уровень, NECTAR остаётся сверху.",
      "VESPA-дағы идея: POLLEN төменгі деңгейге түсіп кетеді, NECTAR үстінде қалады.",
    ),
    links: [{ label: "page", url: "https://www.ftcteamorange.com/ri1w-biobuzz-2026-2027-robot" }],
  },
  {
    id: "stuypoofs", shelf: "current", name: "StuyPoofs", team: "StuyPoofs", number: 37245, place: US, evidence: "verified", why: "terms", results: "37245/2026",
    text: l(
      "Throws backwards. Small wheels in the hood run faster than the flywheel, which gives the ball topspin. A ramp drops in front to empty a FLOWER.",
      "Бросает назад. Маленькие колёса в направляющей крутятся быстрее маховика и закручивают мяч вперёд. Спереди опускается скат, чтобы опустошить FLOWER.",
      "Артқа лақтырады. Бағыттауыштағы кіші дөңгелектер маховиктен жылдам айналып, допқа алға айналым береді. FLOWER-ді босату үшін алдынан еңіс түседі.",
    ),
    links: [
      { label: "page", url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1" },
      { label: "cad", url: "https://cad.onshape.com/documents/2133dd596725f9288a16be01/w/034c13750029583ecd359033/e/b1e08542315841107b60a53f" },
    ],
  },
  {
    id: "genesis", shelf: "current", name: "Bensalem Ball Juggler", team: "Universal Genesis", number: 37152, place: US, evidence: "verified", why: "terms",
    text: l(
      "The code refuses to feed a ball until the flywheel has held 4000 rpm, give or take 150, for 0.15 s. The turret is still aimed by hand.",
      "Код не подаёт мяч, пока маховик не продержит 4000 об/мин ± 150 в течение 0,15 с. Турель пока наводят вручную.",
      "Маховик 4000 ± 150 айн/мин-ты 0,15 с ұстап тұрмайынша, код доп бермейді. Турельді әзірге қолмен көздейді.",
    ),
    links: [
      { label: "code", url: "https://github.com/FTC-37152-Universal-Genesis/Biobuzz" },
      { label: "cad", url: "https://cad.onshape.com/documents/46d62bb56122ce5bc5e441cb/w/e87792f018e93ca3ca5eb7a7" },
    ],
  },
  {
    id: "overture", shelf: "current", name: "OVERTURE", team: "Overture", number: 23619, place: MX, evidence: "judgement", why: "terms", results: "23619/2026",
    text: l(
      "In the team's CAD picture the shooter rides on a large geared ring together with its motors and a camera, the same choice as ENEL.",
      "На картинке CAD шутер стоит на большом зубчатом кольце вместе с моторами и камерой, как у ENEL.",
      "CAD суретінде атқыш моторларымен және камерасымен бірге үлкен тісті сақинада тұр, ENEL-дегідей.",
    ),
    links: [
      { label: "page", url: "https://www.chiefdelphi.com/t/overture-23619-ftc-build-blog-2026-2027-open-alliance/524046/1" },
      { label: "cad", url: "https://cad.onshape.com/documents/e7e7665d44ea06dec7272c2c/w/c0a9d4ca8aed0e86f2df057e/e/102406d20c6494e8694d3807" },
    ],
  },
  {
    id: "ghosttt", shelf: "current", name: "Ghosttt!", team: "Ghosttt!", number: 17134, place: NL, evidence: "verified", why: "partial", results: "17134/2026",
    text: l(
      "They tested backspin with both sizes before choosing POLLEN for the first robot. A 3D-printed differential swerve kept breaking, so mecanum went in a week before the first scrimmage. The shooter is fixed at 74°. Only the swerve is public.",
      "Обратную закрутку испытали с обоими размерами. Для первого робота выбрали POLLEN. Напечатанный дифференциальный swerve всё время ломался, и за неделю до первых игр его сменили на меканум. Шутер стоит под 74°. Открыт только swerve.",
      "Екі өлшемді де кері айналдырып сынады. Алғашқы роботқа POLLEN таңдады. Басып шығарылған дифференциалды swerve сына берген соң, алғашқы ойындарға бір апта қалғанда меканум қойылды. Атқыш 74°-та бекітілген. Тек swerve ашық.",
    ),
    links: [
      { label: "page", url: "https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966" },
      { label: "cad", url: "https://cad.onshape.com/documents/1d9cf2fa888717abafae0592/w/a869243fac2e7fede12e0998/e/a38f176789c1105a5e9fff49" },
    ],
  },
  {
    id: "pinions", shelf: "current", name: "The Pinions", team: "The Pinions", number: 23414, place: US, evidence: "verified", why: "partial", results: "23414/2026",
    text: l(
      "Their foam-lined DECODE hood passed POLLEN but trapped NECTAR. A goBILDA StarterBot, improved step by step: a stiffer hood, more flywheel weight, wheels cast from silicone. A light turns green when the flywheel is up to speed.",
      "В направляющей DECODE с пеной POLLEN проходил, а NECTAR застревал. goBILDA StarterBot, который улучшают по шагам: жёстче направляющая, тяжелее маховик, колёса отлиты из силикона. Лампа загорается зелёным, когда маховик набрал скорость.",
      "Жұмсақ төсемі бар DECODE бағыттауышынан POLLEN өтті, NECTAR кептелді. Қадамдап жетілдірілген goBILDA StarterBot: қаттырақ бағыттауыш, ауырлау маховик, силиконнан құйылған дөңгелектер. Маховик жылдамдығын алғанда шам жасыл жанады.",
    ),
    links: [
      { label: "page", url: "https://www.chiefdelphi.com/t/ftc-23414-the-pinions-2026-2027-build-thread/523925/1" },
      { label: "cad", url: "https://cad.onshape.com/documents/6cfb9b102665af9a32750773/w/587f90795fdc29b9fec01353/e/f2553662791f9a645101eeae" },
    ],
  },
  {
    id: "robits", shelf: "starter", name: "Robits StarterBot", team: "AndyMark", number: null, place: US, evidence: "verified", why: "reserved",
    text: l(
      "The only catapult here. One motor winds up elastic and lets go, so there is no flywheel to bring up to speed.",
      "Единственная здесь катапульта. Один мотор натягивает резину и отпускает, поэтому разгонять маховик не нужно.",
      "Мұндағы жалғыз катапульта. Бір мотор резеңкені тартып, жібере салады, сондықтан маховикті үдетудің қажеті жоқ.",
    ),
    links: [{ label: "page", url: "https://andymark.com/pages/2026-2027-robits-starterbot-base" }],
  },
  {
    id: "gobilda", shelf: "starter", name: "goBILDA StarterBot", team: "goBILDA", number: null, place: US, evidence: "verified", why: "terms",
    text: l(
      "Six-wheel tank drive with one motor per side. Two wheels on fast servos reach into corners for balls. A mecanum version exists too.",
      "Шестиколёсное танковое шасси, мотор на сторону. Два колеса на быстрых серво достают мячи из углов. Есть и вариант с меканум.",
      "Алты дөңгелекті танк жүрісі, әр жағына бір мотор. Жылдам серволардағы екі дөңгелек доптарды бұрыштан алады. Меканум нұсқасы да бар.",
    ),
    links: [{ label: "page", url: "https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/" }],
  },
  {
    id: "rev-duo", shelf: "starter", name: "DUO Starter Bot", team: "REV Robotics", number: null, place: US, evidence: "verified", why: "terms",
    text: l(
      "Six wheels linked by chain on each side, rubber flaps for an intake and one motor straight on the flywheel shaft. The build guide covers every step.",
      "Шесть колёс, на каждой стороне связаны цепью, резиновые лопасти вместо роликов и мотор прямо на валу маховика. Инструкция описывает каждый шаг.",
      "Алты дөңгелек, әр жағында шынжырмен байланысқан, роликтің орнына резеңке қалақтар, мотор тікелей маховик білігінде. Нұсқаулық әр қадамды сипаттайды.",
    ),
    links: [
      { label: "page", url: "https://www.revrobotics.com/content/technical-resources/DUO/FTC-Kickoff-Concepts/2026-27/2026-27_REV_DUO_FTC_Starter_Bot-Build_Guide_1567.pdf" },
      { label: "cad", url: "https://cad.onshape.com/documents/9cb9eb90e973fd37d10ee178/w/b9c02b0f4e09998f08becbd2/e/a55c018c62564f3ea8812a47" },
    ],
  },
  {
    id: "offset", shelf: "starter", name: "BIOBUZZ Concept Robot", team: "Offset Robotics", number: null, place: l("Australia", "Австралия", "Аустралия"), evidence: "verified", why: "account",
    text: l(
      "A frame of carbon tubes, an intake wide enough for four POLLEN and a turret with a moving hood. The licence allows non-commercial use with credit.",
      "Рама из карбоновых труб, захват шириной в четыре POLLEN и турель с подвижной направляющей. Лицензия разрешает некоммерческое использование с указанием автора.",
      "Карбон түтіктерден жасалған рама, ені төрт POLLEN сыятын жинағыш, қозғалмалы бағыттауышы бар турель. Лицензия авторын атап, коммерциялық емес пайдалануға рұқсат береді.",
    ),
    links: [{ label: "page", url: "https://offsetrobotics.com/biobuzz-robot-cad" }],
  },
  {
    id: "astra", shelf: "starter", name: "Astra Machina Ri3D", team: "Astra Machina", number: 16010, place: US, evidence: "verified", why: "terms",
    text: l(
      "A robot in three days. Vector wheels at the sides push POLLEN to the middle, and one bare motor throws it at a fixed angle.",
      "Робот за три дня. Векторные колёса по бокам сгоняют POLLEN к середине, один мотор без редуктора бросает его под постоянным углом.",
      "Үш күндік робот. Бүйірдегі векторлық дөңгелектер POLLEN-ді ортаға ығыстырады, редукторсыз бір мотор оны тұрақты бұрышпен лақтырады.",
    ),
    links: [{ label: "page", url: "https://roboftc.github.io/robots/2astrari3d.html" }, { label: "cad", url: "https://a360.co/4xZz0o4" }],
  },
  {
    id: "crepe", shelf: "starter", name: "Crêpe", team: null, number: null, place: NOBODY, evidence: "judgement", why: "export",
    text: l(
      "The shooter sinks into a turret ring almost as wide as the robot, which keeps everything very low.",
      "Шутер утоплен в кольцо турели почти во всю ширину робота, поэтому всё получилось очень низким.",
      "Атқыш ені роботпен шамалас турель сақинасына батырылған, сондықтан бәрі өте аласа.",
    ),
    links: [{ label: "cad", url: "https://cad.onshape.com/documents/143cb861045cbdddd8c0feba/w/6d66aab782fd75f5b6057b17/e/0a7d39cc104c5c9f0680d6e8" }],
  },
  {
    id: "polaris", shelf: "starter", name: "Polaris", team: null, number: null, place: NOBODY, evidence: "judgement", why: "terms",
    text: l(
      "A narrow shooter head stands alone on a truss frame, with a roller across the full width below.",
      "Узкая голова шутера стоит отдельно на ферменной раме, внизу ролик во всю ширину.",
      "Атқыштың тар басы фермалы рамада жеке тұр, төменде бүкіл еніне созылған ролик.",
    ),
    links: [{ label: "cad", url: "https://cad.onshape.com/documents/b5a139068ac8353239181286/w/dbe9e4718d26dd67d91d1af5/e/2e6d0962debec50d03a9560e" }],
  },
];
