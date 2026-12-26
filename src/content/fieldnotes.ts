import { l, type L } from "@/lib/i18n";
import type { SeasonId } from "./robots/types";
import type { ArchitectureId } from "./types";

export const TOPICS = ["shooter", "turret", "feeding", "intake", "sorting", "drivetrain", "parts", "plan"] as const;
export type Topic = (typeof TOPICS)[number];
export type Country = "ca" | "cn" | "gr" | "kz" | "mx" | "nl" | "ro" | "tr" | "us";

/**
 * One thing a team learned the hard way and wrote down in public. `text` is our summary, `url` is the page where the team
 * says it. The full research records are in docs/research/robots.
 */
export type FieldNote = { topic: Topic; team: string; number: number | null; country: Country; season: SeasonId; about: ArchitectureId[]; text: L; url: string };

export const NOTES: FieldNote[] = [
  {
    topic: "shooter", team: "Escape Velocity", number: 14343, country: "us", season: "biobuzz", about: ["fixed-shooter", "adjustable-hood"],
    text: l("Of 43 balls that landed in the HIVE, 19 bounced back out. The cause was backspin, so powered counter-rollers went in.", "Из 43 мячей, попавших в HIVE, 19 выскочили обратно. Причина — обратное вращение, и команда поставила приводные встречные ролики.", "HIVE-қа түскен 43 доптың 19-ы қайта секіріп шықты. Себебі — кері айналыс, сондықтан жетекті қарсы роликтер қойылды."),
    url: "https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/12",
  },
  {
    topic: "shooter", team: "Cartesian Robotics", number: 25153, country: "tr", season: "biobuzz", about: ["adjustable-hood", "fixed-shooter"],
    text: l("Nearly half the balls left the HIVE again. A new hood shape reversed the spin, without a powered roller.", "Почти половина мячей вылетала из HIVE. Новая форма направляющей изменила вращение без приводного ролика.", "Доптардың жартысына жуығы HIVE-тан қайта ұшып шықты. Бағыттауыштың жаңа пішіні айналысты жетекті роликсіз өзгертті."),
    url: "https://team25153.com/portfolios/canopy.pdf",
  },
  {
    topic: "shooter", team: "Fat Dragon", number: 16095, country: "cn", season: "biobuzz", about: ["fixed-shooter"],
    text: l("Early tests suggested that backspin hurts scoring, so they tested topspin instead of reusing last season's shooter.", "Первые тесты показали, что обратное вращение мешает. Команда не стала повторять прошлогодний шутер и проверила верхнее вращение.", "Алғашқы сынақтар кері айналыстың кедергі екенін көрсетті. Команда былтырғы атқышты қайталамай, алға айналысты сынап көрді."),
    url: "https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/2",
  },
  {
    topic: "shooter", team: "Ghosttt!", number: 17134, country: "nl", season: "biobuzz", about: ["fixed-shooter", "adjustable-hood"],
    text: l("At 60° the ball flew almost straight and needed an exact position. At 74° it curves, and there is more room for error.", "При 60° мяч летел почти по прямой и требовал точной позиции. При 74° он летит дугой, и запас на ошибку больше.", "60°-та доп түзу дерлік ұшып, дәл орынды талап етті. 74°-та ол доғамен ұшады, қатеге орын көбірек."),
    url: "https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/15",
  },
  {
    topic: "shooter", team: "Electric Mayhem White", number: 12737, country: "us", season: "biobuzz", about: ["fixed-shooter", "dual-turret"],
    text: l("With one shooter for both sizes, one type sometimes flew much higher or lower than the other. They now have a shooter per type.", "С одним шутером на оба размера один тип мячей порой летел гораздо выше или ниже другого. Теперь у каждого типа свой шутер.", "Екі өлшемге бір атқыш болғанда, бір түрі кейде екіншісінен әлдеқайда жоғары не төмен ұшты. Енді әр түрдің өз атқышы бар."),
    url: "https://www.chiefdelphi.com/t/12737-2026-2027-season-build-thread-biobuzz/524059/4",
  },
  {
    topic: "shooter", team: "The Pinions", number: 23414, country: "us", season: "biobuzz", about: ["fixed-shooter"],
    text: l("Foam let last season's shooter throw POLLEN. Then a NECTAR jammed, stopped the flywheel and was destroyed.", "С поролоном прошлогодний шутер бросал POLLEN. Но NECTAR застрял, остановил маховик и разрушился.", "Поролон былтырғы атқышқа POLLEN лақтыруға мүмкіндік берді. Кейін NECTAR кептеліп, маховикті тоқтатып, бүлінді."),
    url: "https://www.chiefdelphi.com/t/ftc-23414-the-pinions-2026-2027-build-thread/523925/3",
  },
  {
    topic: "shooter", team: "Infinity Tech", number: 13684, country: "us", season: "decode", about: ["fixed-shooter", "single-turret", "adjustable-hood"],
    text: l("After each shot the flywheel needed 4 to 5 seconds. Tuned speed control cut that to one. Extra weight had only slowed the recovery.", "После каждого броска маховику требовалось 4–5 секунд. Настроенный регулятор сократил это до одной. Дополнительный вес только замедлял разгон.", "Әр атудан кейін маховикке 4–5 секунд керек болды. Бапталған реттегіш мұны бір секундқа түсірді. Қосымша салмақ қалпына келуді тек баяулатты."),
    url: "https://www.infinitytechrobotics.com/wp-content/uploads/2025-26-Decode-Team-Portfolio-Worlds-1.pdf",
  },
  {
    topic: "shooter", team: "Frozen Code", number: 18535, country: "us", season: "decode", about: ["fixed-shooter"],
    text: l("A 4-inch wheel reached only 66 cm. The ball got to the goal once it stayed in contact with the wheel for longer.", "Колесо 4 дюйма давало всего 66 см. До цели мяч долетел, когда стал дольше касаться колеса.", "4 дюймдік дөңгелек небәрі 66 см берді. Доп дөңгелекке ұзағырақ тиіп тұрғанда ғана нысанаға жетті."),
    url: "https://docs.google.com/presentation/d/1GxxhBzBl_LQl841tJ58Lo9VuUVoH_T0-1kFDdEUiMyM/edit?usp=sharing",
  },
  {
    topic: "shooter", team: "Seattle Solvers", number: 23511, country: "us", season: "decode", about: ["fixed-shooter", "adjustable-hood"],
    text: l("Foam on the spinning wheel tore at 6,000 rpm. Fixed to the still surface behind the ball, it held.", "Поролон на вращающемся колесе рвался при 6000 об/мин. На неподвижной стенке за мячом он выдержал.", "Айналатын дөңгелектегі поролон 6000 айн/мин-та жыртылды. Доп артындағы қозғалмайтын бетке бекітілгенде төзді."),
    url: "https://www.chiefdelphi.com/t/506155/7",
  },
  {
    topic: "shooter", team: "StuyPoofs", number: 37245, country: "us", season: "biobuzz", about: ["fixed-shooter"],
    text: l("Tuning the controller went nowhere: balls were clipping a part at the exit, and the batteries were not equal.", "Настройка регулятора ничего не давала: мячи задевали деталь на выходе, а аккумуляторы были неодинаковыми.", "Реттегішті баптау нәтиже бермеді: доптар шығар жерде бір бөлшекке тиіп жүрді, аккумуляторлар да бірдей болмады."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/30",
  },
  {
    topic: "shooter", team: "StuyTown Robotics", number: 37244, country: "us", season: "biobuzz", about: ["fixed-shooter"],
    text: l("Geared up, the first shooter threw far over the HIVE. They swapped the pulleys to slow it down.", "С повышающей передачей первый шутер бросал далеко за HIVE. Шкивы поменяли местами, чтобы его замедлить.", "Жылдамдататын берілісі бар алғашқы атқыш HIVE-тан асыра лақтырды. Баяулату үшін шкивтердің орнын ауыстырды."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/19",
  },
  {
    topic: "shooter", team: "Helix", number: 17860, country: "ro", season: "biobuzz", about: ["single-turret", "fixed-shooter"],
    text: l("The raw wheel speed jumped more than the allowed band, so the robot almost never called itself ready. Smoothing the reading fixed it.", "Скорость колеса без фильтра прыгала сильнее допуска, и робот почти никогда не считал себя готовым. Помогло сглаживание.", "Дөңгелектің сүзгісіз жылдамдығы рұқсат етілген шектен көп секіріп, робот өзін дайын деп санамады дерлік. Көрсеткішті тегістеу көмектесті."),
    url: "https://github.com/TRXAlpha/helix-17860-biobuzz/blob/master/TeamCode/src/main/java/org/firstinspires/ftc/teamcode/Flywheel.java",
  },
  {
    topic: "turret", team: "Overture", number: 23619, country: "mx", season: "biobuzz", about: ["single-turret", "dual-turret"],
    text: l("The turret cable stuck out of the frame and held up inspection. Plan its path when you draw the turret.", "Кабель турели торчал за раму и задержал инспекцию. Продумайте его путь, когда рисуете турель.", "Турель кабелі рамадан шығып тұрып, тексерісті кешіктірді. Оның жолын турельді сызғанда ойластырыңыз."),
    url: "https://www.chiefdelphi.com/t/overture-23619-ftc-build-blog-2026-2027-open-alliance/524046/7",
  },
  {
    topic: "turret", team: "WXYZ", number: 19705, country: "cn", season: "biobuzz", about: ["single-turret"],
    text: l("Only a deflector plate turns; the flywheels stay put. No wire crosses the joint, so it never has to unwind.", "Поворачивается только отражатель, маховики стоят на месте. Провода не проходят через поворотный узел, и раскручиваться назад не нужно.", "Тек бағыттаушы тақта бұрылады, маховиктер орнында тұрады. Бұрылатын түйін арқылы сым өтпейді, сондықтан кері оралудың қажеті жоқ."),
    url: "https://wxyz19705.xyz/seasons/2027-en.html",
  },
  {
    topic: "turret", team: "Meta^Infinity", number: 18221, country: "us", season: "decode", about: ["single-turret"],
    text: l("Their code lets the turret turn 550°. It passes a full turn before it has to unwind.", "Их код разрешает турели 550°. Она делает больше полного оборота, прежде чем раскрутиться назад.", "Олардың коды турельге 550° бұрылуға рұқсат береді. Кері оралмас бұрын ол толық айналымнан асады."),
    url: "https://github.com/Meta-Infinity/DecodePublicRelease/blob/main/TeamCode/src/main/java/org/firstinspires/ftc/teamcode/util/RobotConstants.java",
  },
  {
    topic: "turret", team: "EXOROS", number: 24310, country: "ro", season: "decode", about: ["swerve", "single-turret", "fixed-shooter"],
    text: l("The second robot has no turret. A swerve base does the aiming instead.", "У второго робота турели нет. Вместо неё целится всё шасси на swerve.", "Екінші роботта турель жоқ. Оның орнына swerve шассидің өзі көздейді."),
    url: "https://adriancontras.dev/",
  },
  {
    topic: "turret", team: "Astra Machina", number: 16010, country: "us", season: "decode", about: ["single-turret"],
    text: l("From one robot to the next, the turret went from one motor on a lazy susan to two servos on an X-contact bearing.", "От одного робота к другому турель сменила один мотор и поворотный круг на два серво и подшипник с X-контактом.", "Бір роботтан келесісіне турель бір мотор мен айналмалы тұғырдан екі серво мен X-контактілі подшипникке ауысты."),
    url: "https://roboftc.github.io/robots/cant.html",
  },
  {
    topic: "turret", team: "TALOS EduRobots", number: 25070, country: "gr", season: "biobuzz", about: ["single-turret"],
    text: l("In December they set the turret's front position three times. Plan time to recalibrate.", "За декабрь команда трижды заново задавала переднее положение турели. Закладывайте время на калибровку.", "Желтоқсанда турельдің алдыңғы қалпын үш рет қайта орнатты. Калибрлеуге уақыт қалдырыңыз."),
    url: "https://github.com/Talos-Edurobots/BIOBUZZ/commits/bccdbefd4f7a571142a9229aa99f4794b8cf3098/TeamCode/src/main/java/org/firstinspires/ftc/teamcode/subsystems/Turret.java",
  },
  {
    topic: "feeding", team: "Escape Velocity", number: 14343, country: "us", season: "biobuzz", about: ["serial-feed", "direct-feed"],
    text: l("Stopping the feed whenever the wheel slowed left balls touching it, and those shots fell short. Once a volley starts, keep feeding.", "Подачу останавливали при каждом падении скорости, мячи касались колеса и летели недалеко. Начали серию — не прерывайте подачу.", "Дөңгелек баяулаған сайын беруді тоқтатқанда, доптар оған тиіп тұрып, қысқа ұшты. Серия басталса, беруді үзбеңіз."),
    url: "https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/32",
  },
  {
    topic: "feeding", team: "The Pink Flamingos", number: 37247, country: "us", season: "biobuzz", about: ["serial-feed", "direct-feed"],
    text: l("How a ball enters the shooter changes the shot. They built a consistent feeder first and judged angles after.", "То, как мяч входит в шутер, меняет бросок. Сначала сделали стабильную подачу и только потом оценивали углы.", "Доптың атқышқа қалай кіретіні атуды өзгертеді. Алдымен тұрақты беруді жасап, бұрыштарды кейін бағалады."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1",
  },
  {
    topic: "feeding", team: "StuyTide", number: 37246, country: "us", season: "biobuzz", about: ["serial-feed"],
    text: l("The gate before the shooter bent upwards under the balls. A small stop against the plate above now holds it flat.", "Заслонка перед шутером выгибалась вверх под давлением мячей. Теперь её держит небольшой упор в верхнюю пластину.", "Атқыш алдындағы қақпақша доптардың қысымынан жоғары иілді. Енді оны үстіңгі тақтаға тірелген шағын тірек ұстайды."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/20",
  },
  {
    topic: "feeding", team: "Cameron Robotics", number: 37081, country: "ca", season: "biobuzz", about: ["serial-feed"],
    text: l("In simulation, most failures came from squeezing the ball too much or too little on its way to the shooter.", "В симуляции большинство сбоев давало слишком сильное или слишком слабое сжатие мяча на пути к шутеру.", "Симуляцияда ақаулардың көбі доптың атқышқа барар жолда тым қатты не тым әлсіз қысылуынан болды."),
    url: "https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5",
  },
  {
    topic: "feeding", team: "ARC Lightning", number: 4410, country: "us", season: "decode", about: ["indexed-feed", "active-sorting"],
    text: l("Three holders, each with its own kicker. Any ball can go first, and nothing has to rotate.", "Три ячейки, у каждой свой толкатель. Первым может вылететь любой мяч, и вращать ничего не нужно.", "Үш ұяшық, әрқайсысының өз итергіші бар. Кез келген доп бірінші ұша алады, ештеңені айналдырудың қажеті жоқ."),
    url: "https://github.com/Andover-Robotics/4410-Decode/blob/v3-pre-worlds/TeamCode/src/main/java/org/firstinspires/ftc/teamcode/teleop/subsystems/Indexer.java",
  },
  {
    topic: "feeding", team: "Infinity Tech", number: 13684, country: "us", season: "decode", about: ["serial-feed"],
    text: l("Belts and pulleys in the transfer were unreliable. A simple narrow ramp replaced them.", "Ремни и шкивы в подаче оказались ненадёжными. Их заменил простой узкий скат.", "Берудегі белдіктер мен шкивтер сенімсіз болды. Оларды қарапайым тар еңіс алмастырды."),
    url: "https://www.infinitytechrobotics.com/wp-content/uploads/2025-26-Decode-Team-Portfolio-Worlds-1.pdf",
  },
  {
    topic: "intake", team: "ARC", number: 18858, country: "us", season: "biobuzz", about: ["roller-intake"],
    text: l("At 1,150 rpm the intake threw balls out of the top. Sprockets slowed it down.", "При 1150 об/мин захват выбрасывал мячи через верх. Его замедлили звёздочками.", "1150 айн/мин-та жинағыш доптарды үстінен лақтырып жіберді. Оны жұлдызшалармен баяулатты."),
    url: "https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058/69",
  },
  {
    topic: "intake", team: "Cartesian Robotics", number: 25153, country: "tr", season: "biobuzz", about: ["roller-intake"],
    text: l("Balls climbing over each other usually mean the gate is open too far. Close it a little before you slow the intake.", "Если мячи лезут друг на друга, заслонка обычно открыта слишком сильно. Прикройте её, прежде чем замедлять захват.", "Доптар бірінің үстіне бірі шықса, әдетте қақпақша тым ашық тұр. Жинағышты баяулатпас бұрын оны сәл жабыңыз."),
    url: "https://team25153.com/starterbot",
  },
  {
    topic: "intake", team: "StuyTide", number: 37246, country: "us", season: "biobuzz", about: ["flower-intake", "deployable-intake"],
    text: l("The PLA ramp for the FLOWER broke after a few hits. The next one was printed in TPU.", "Скат для FLOWER из PLA сломался после нескольких ударов. Следующий напечатали из TPU.", "FLOWER-ге арналған PLA еңіс бірнеше соққыдан кейін сынды. Келесісі TPU-дан басылды."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/24",
  },
  {
    topic: "intake", team: "StuyPoofs", number: 37245, country: "us", season: "biobuzz", about: ["flower-intake"],
    text: l("Three FLOWER ramps: a printed one, 1.6 mm polycarbonate that was too flimsy, and 3.2 mm that stayed.", "Три ската для FLOWER: печатный, поликарбонат 1,6 мм — слишком хлипкий, и 3,2 мм, который остался.", "FLOWER-ге үш еңіс: басып шығарылғаны, тым жұмсақ 1,6 мм поликарбонат және қалған 3,2 мм нұсқасы."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/30",
  },
  {
    topic: "intake", team: "Marcus Bartholomew the Third Senior", number: 32314, country: "us", season: "decode", about: ["roller-intake"],
    text: l("The intake ran too long, picked up a fourth ball and earned fouls. It now stops by itself at three.", "Захват работал слишком долго, брал четвёртый мяч и приносил штрафы. Теперь он сам останавливается на трёх.", "Жинағыш тым ұзақ істеп, төртінші допты алып, айыппұл әкелді. Енді үшеуде өзі тоқтайды."),
    url: "https://wccarobotics.github.io/ftc/ftc-decode-portfolio-32314-v1.0.pdf",
  },
  {
    topic: "intake", team: "Escape Velocity", number: 14343, country: "us", season: "biobuzz", about: ["roller-intake", "serial-feed"],
    text: l("The robot could hold six POLLEN and got a yellow card. Limit the number in the mechanism or in code.", "Робот мог удерживать шесть POLLEN и получил жёлтую карточку. Ограничьте число механикой или кодом.", "Робот алты POLLEN ұстай алатын болып, сары карточка алды. Санын механикамен не кодпен шектеңіз."),
    url: "https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/31",
  },
  {
    topic: "intake", team: "Hydraulic Hydras", number: 9384, country: "us", season: "powerplay", about: [],
    text: l("Soft wheels let some cones fall. A claw held them and stayed until the end of the season.", "Мягкие колёса роняли часть конусов. Клешня удерживала их и осталась до конца сезона.", "Жұмсақ дөңгелектер кейбір конустарды түсіріп алды. Қысқыш оларды ұстап, маусым соңына дейін қалды."),
    url: "https://github.com/AloeVeraZ/FTC9384-2023-Robot-Crabby/blob/main/docs/design-history.md",
  },
  {
    topic: "sorting", team: "Cartesian Robotics", number: 25153, country: "tr", season: "biobuzz", about: ["passive-sorting", "active-sorting"],
    text: l("In their passive funnel NECTAR took about four times longer to sort than POLLEN. Active rollers replaced it.", "В пассивной воронке NECTAR сортировался примерно вчетверо дольше, чем POLLEN. Её заменили активные ролики.", "Пассив воронкада NECTAR POLLEN-нен шамамен төрт есе ұзақ сұрыпталды. Оны активті роликтер алмастырды."),
    url: "https://team25153.com/portfolios/canopy.pdf",
  },
  {
    topic: "sorting", team: "Marcus Bartholomew the Third Senior", number: 32314, country: "us", season: "decode", about: ["passive-sorting"],
    text: l("Their diverter jammed. Extra supports cured it, and they still judged it not worth having.", "Делитель потока заклинивал. Опоры это исправили, но команда всё равно решила, что он того не стоит.", "Ағын бөлгіш кептеле берді. Қосымша тіректер түзетті, бірақ команда бәрібір оның қажеті жоқ деп шешті."),
    url: "https://wccarobotics.github.io/ftc/ftc-decode-portfolio-32314-v1.0.pdf",
  },
  {
    topic: "sorting", team: "Artificial unIntelligence", number: 30501, country: "us", season: "decode", about: ["active-sorting", "indexed-feed"],
    text: l("A colour reading counts only while the carousel is within 10° of its loading position.", "Показание датчика цвета засчитывается, только пока карусель не дальше 10° от положения загрузки.", "Түс датчигінің көрсеткіші карусель жүктеу қалпынан 10°-тан алыстамағанда ғана есептеледі."),
    url: "https://www.chiefdelphi.com/t/ftc-30501-build-thread/509673",
  },
  {
    topic: "sorting", team: "Droid Force", number: 23849, country: "us", season: "decode", about: ["active-sorting"],
    text: l("The kicker runs backwards to send a ball round again. That sorts, but the code waits up to 2 seconds for it.", "Толкатель вращается назад и отправляет мяч на второй круг. Так можно сортировать, но код ждёт до 2 секунд.", "Итергіш кері айналып, допты қайта айналымға жібереді. Сұрыптауға болады, бірақ код 2 секундқа дейін күтеді."),
    url: "https://github.com/FTC-23849/FTC-23849-DECODE/blob/Worlds/TeamCode/src/main/java/org/firstinspires/ftc/teamcode/opmode/TeleOp/FinalTeleopFixedRecyclingAutoStopIntake.java",
  },
  {
    topic: "drivetrain", team: "Artificial unIntelligence", number: 30501, country: "us", season: "decode", about: ["mecanum"],
    text: l("Measured on their robot: 1.8 m/s forwards, 1.4 m/s sideways. Mecanum loses about a quarter when it strafes.", "Замер на их роботе: 1,8 м/с вперёд и 1,4 м/с вбок. Боком меканум теряет около четверти скорости.", "Өз роботында өлшегені: алға 1,8 м/с, бүйірге 1,4 м/с. Бүйірге жүргенде меканум жылдамдықтың төрттен біріндей бөлігін жоғалтады."),
    url: "https://www.chiefdelphi.com/t/ftc-30501-build-thread/509673",
  },
  {
    topic: "drivetrain", team: "Ghosttt!", number: 17134, country: "nl", season: "biobuzz", about: ["swerve", "mecanum"],
    text: l("Their own swerve broke twice in one practice day. Have a backup drivetrain before you need it.", "Самодельный swerve сломался дважды за один день тренировки. Запасное шасси нужно готовить заранее.", "Өздері жасаған swerve бір жаттығу күнінде екі рет сынды. Қосалқы шассиді алдын ала дайындаңыз."),
    url: "https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/16",
  },
  {
    topic: "drivetrain", team: "Cameron Robotics", number: 37081, country: "ca", season: "biobuzz", about: ["swerve"],
    text: l("In their swerve, 0.4 mm of play between gears became about 3° of drift.", "В их swerve зазор 0,4 мм между шестернями превратился примерно в 3° увода.", "Олардың swerve-інде тегершіктер арасындағы 0,4 мм саңылау шамамен 3° ауытқуға айналды."),
    url: "https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5",
  },
  {
    topic: "drivetrain", team: "Ghosttt!", number: 17134, country: "nl", season: "biobuzz", about: ["swerve"],
    text: l("Vibration kept loosening the bolts in their swerve until they glued them with Loctite 243.", "Болты в их swerve откручивались от вибрации, пока их не посадили на Loctite 243.", "Олардың swerve-індегі болттар Loctite 243 жағылғанша дірілден босай берді."),
    url: "https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/8",
  },
  {
    topic: "drivetrain", team: "Perpetuum Mobile", number: 17870, country: "ro", season: "decode", about: ["swerve"],
    text: l("When a swerve wheel would have to steer more than 90°, their code runs it backwards instead. That saves time.", "Если колесу swerve пришлось бы повернуться больше чем на 90°, их код крутит его назад. Так быстрее.", "Swerve дөңгелегіне 90°-тан артық бұрылу керек болса, олардың коды оны кері айналдырады. Бұл уақыт үнемдейді."),
    url: "https://github.com/Perpetuum-Mobile-FTC/Decode/blob/main/TeamCode/README.md",
  },
  {
    topic: "parts", team: "Robonauts Everybot", number: null, country: "us", season: "biobuzz", about: [],
    text: l("Ordinary PLA and PETG take impacts badly, so the build guide asks for PLA+.", "Обычные PLA и PETG плохо держат удары, поэтому инструкция просит PLA+.", "Кәдімгі PLA мен PETG соққыға нашар төзеді, сондықтан нұсқаулық PLA+ сұрайды."),
    url: "https://docs.google.com/document/d/1PKQALR0TrZ2ekg5y8P_hhYa0WFBcnJzk6AaXHi_3EC0/edit",
  },
  {
    topic: "parts", team: "ARC", number: 18858, country: "us", season: "biobuzz", about: [],
    text: l("The catapult arm, printed in plain PETG, snapped the day before the event. The new one is machined aluminium.", "Рычаг катапульты из обычного PETG сломался за день до соревнований. Новый вырезали из алюминия.", "Кәдімгі PETG-ден басылған катапульта иінтірегі жарыстан бір күн бұрын сынды. Жаңасы алюминийден кесілді."),
    url: "https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058/69",
  },
  {
    topic: "parts", team: "Beargineers", number: 27628, country: "nl", season: "decode", about: ["fixed-shooter"],
    text: l("Side panels cut by hand were not exact enough: the shooter threw to one side.", "Боковые панели, вырезанные вручную, оказались неточными: шутер бросал в сторону.", "Қолмен кесілген бүйір панельдер дәл болмады: атқыш бір жаққа лақтырды."),
    url: "https://beargineers.nl/assets/27628_Decode_Portfolio.pdf",
  },
  {
    topic: "parts", team: "Hot Wheels", number: 28659, country: "kz", season: "decode", about: [],
    text: l("Their first platform flexed too much. A sturdier one replaced it.", "Первая платформа слишком гнулась. Её заменили более жёсткой.", "Алғашқы платформа тым иілгіш болды. Оны берігірегімен ауыстырды."),
    url: "https://luojopwsakebynwwvaav.supabase.co/storage/v1/object/public/materials/Hot_Wheels_FTC/robot/portfolio/1769958466828-portfolio--.pdf",
  },
  {
    topic: "parts", team: "Antares", number: 24935, country: "kz", season: "decode", about: [],
    text: l("Parts cut from boxes gave way to parts drawn in CAD and 3D printed.", "Детали, вырезанные из коробок, уступили место деталям из CAD, напечатанным на 3D-принтере.", "Қораптан кесілген бөлшектердің орнын CAD-та сызылып, 3D принтерде басылған бөлшектер басты."),
    url: "https://luojopwsakebynwwvaav.supabase.co/storage/v1/object/public/materials/Antares_FTC/robot/portfolio/1770029312719-anta.pdf",
  },
  {
    topic: "parts", team: "Royal Turtles", number: 23070, country: "cn", season: "decode", about: [],
    text: l("A builder found a wheel missing from the parts list. Check the list against the CAD before you order.", "Один из строителей заметил, что в списке деталей нет колеса. Сверяйте список с CAD до заказа.", "Құрастырушылардың бірі бөлшектер тізімінде дөңгелек жоғын байқады. Тапсырыс берместен бұрын тізімді CAD-пен салыстырыңыз."),
    url: "https://www.chiefdelphi.com/t/basebot-2026-a-700-ftc-decode-robot-with-a-competitive-upgrade-path/506067",
  },
  {
    topic: "plan", team: "StuyTown Robotics", number: 37244, country: "us", season: "biobuzz", about: [],
    text: l("They planned both ball sizes, a spindexer and two shooters, fell behind, and dropped NECTAR about five weeks after kickoff.", "Планировали оба размера мячей, карусель и два шутера, отстали и примерно через пять недель после старта отказались от NECTAR.", "Екі өлшем, карусель және екі атқыш жоспарлап, кешігіп қалды да, маусым басталғаннан шамамен бес аптадан кейін NECTAR-дан бас тартты."),
    url: "https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/12",
  },
  {
    topic: "plan", team: "Team Orange", number: 16409, country: "nl", season: "biobuzz", about: [],
    text: l("They built a whole robot in the first week, so ideas could be tested on it early.", "Целого робота собрали за первую неделю, чтобы рано проверять на нём идеи.", "Идеяларды ерте сынап көру үшін бірінші аптада тұтас робот жинады."),
    url: "https://www.ftcteamorange.com/ri1w-biobuzz-2026-2027-robot",
  },
  {
    topic: "plan", team: "Sublight", number: 39635, country: "us", season: "biobuzz", about: [],
    text: l("They talked the design through with an engineer from outside, then changed several parts of it.", "Они разобрали проект со сторонним инженером и после этого изменили несколько решений.", "Жобаны сырттан шақырылған инженермен талқылап, содан кейін бірнеше шешімді өзгертті."),
    url: "https://www.chiefdelphi.com/t/12736-electric-mayhem-green-2026-27-build-thread/524051/3",
  },
  {
    topic: "plan", team: "Prototype", number: 12527, country: "cn", season: "biobuzz", about: [],
    text: l("Their first robot was not competitive, so they built another. It played six days after they announced it.", "Первый робот оказался неконкурентоспособным, и построили нового. Он вышел на поле через шесть дней после анонса.", "Бірінші робот бәсекеге қабілетсіз болып, жаңасын жасады. Ол жарияланғаннан кейін алты күннен соң алаңға шықты."),
    url: "https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/6",
  },
  {
    topic: "plan", team: "Team Universal Genesis", number: 37152, country: "us", season: "biobuzz", about: [],
    text: l("Squeeze is a named value in their CAD: 3 mm on the path, 5 mm in the intake. Change it once and every part follows.", "Сжатие в их CAD — именованный параметр: 3 мм в канале, 5 мм в захвате. Меняешь один раз — подстраиваются все детали.", "Қысу — олардың CAD-ындағы атаулы параметр: жолда 3 мм, жинағышта 5 мм. Бір рет өзгертсе, барлық бөлшек ілеседі."),
    url: "https://github.com/FTC-37152-Universal-Genesis/Biobuzz",
  },
  {
    topic: "plan", team: "Helios-5214", number: 5214, country: "us", season: "decode", about: [],
    text: l("Every autonomous path has a time limit, so a stuck robot does not lose the whole period.", "У каждого пути в автономном режиме есть лимит времени, и застрявший робот не теряет весь период.", "Автономды режимдегі әр жолдың уақыт шегі бар, сондықтан тұрып қалған робот бүкіл кезеңді жоғалтпайды."),
    url: "https://github.com/FTC-5214/Decode2026",
  },
  {
    topic: "plan", team: "Frozen Code", number: 18535, country: "us", season: "decode", about: [],
    text: l("First the launcher, then the intake, then the spindexer. After every step the robot still worked.", "Сначала шутер, потом захват, потом карусель. После каждого шага робот оставался рабочим.", "Алдымен атқыш, кейін жинағыш, соңында карусель. Әр қадамнан кейін робот жұмыс істеп тұрды."),
    url: "https://docs.google.com/presentation/d/1GxxhBzBl_LQl841tJ58Lo9VuUVoH_T0-1kFDdEUiMyM/edit?usp=sharing",
  },
  {
    topic: "plan", team: "Hot Wheels", number: 28659, country: "kz", season: "decode", about: [],
    text: l("One driver could not control everything, so they split the robot between two gamepads.", "Один водитель не успевал управлять всем, и управление разделили на два геймпада.", "Бір жүргізуші бәрін басқарып үлгермеді, сондықтан басқару екі геймпадқа бөлінді."),
    url: "https://luojopwsakebynwwvaav.supabase.co/storage/v1/object/public/materials/Hot_Wheels_FTC/robot/portfolio/1769958466828-portfolio--.pdf",
  },
];

export const COUNTRY: Record<Country, L> = {
  ca: l("Canada", "Канада", "Канада"),
  cn: l("China", "Китай", "Қытай"),
  gr: l("Greece", "Греция", "Грекия"),
  kz: l("Kazakhstan", "Казахстан", "Қазақстан"),
  mx: l("Mexico", "Мексика", "Мексика"),
  nl: l("Netherlands", "Нидерланды", "Нидерланд"),
  ro: l("Romania", "Румыния", "Румыния"),
  tr: l("Türkiye", "Турция", "Түркия"),
  us: l("USA", "США", "АҚШ"),
};

export const TOPIC: Record<Topic, L> = {
  shooter: l("Shooter", "Шутер", "Атқыш"),
  turret: l("Turret", "Турель", "Турель"),
  feeding: l("Feed", "Подача", "Беру"),
  intake: l("Intake", "Захват", "Жинағыш"),
  sorting: l("Sorting", "Сортировка", "Сұрыптау"),
  drivetrain: l("Drivetrain", "Шасси", "Жүріс бөлігі"),
  parts: l("Parts and materials", "Детали и материалы", "Бөлшек пен материал"),
  plan: l("Planning", "Планирование", "Жоспарлау"),
};

export const NOTE_TEAMS = new Set(NOTES.map((n) => n.team)).size;
export const notesOn = (id: ArchitectureId) => NOTES.filter((n) => n.about.includes(id));
