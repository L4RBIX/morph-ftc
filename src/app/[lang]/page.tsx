import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Story } from "@/components/home/Story";
import { BuildTeaser, CompareTeaser, LabTeaser } from "@/components/home/Teasers";
import s from "@/components/home/home.module.css";
import { Fill } from "@/components/kit/Fill";
import { SLOT_NAMES } from "@/content/build";
import { groupsFor } from "@/content/groups";
import { CYCLE, framed, ROBOTS, teamsOf } from "@/content/robots";
import { UI } from "@/content/ui";
import type { Config } from "@/lib/builder";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { choiceName } from "@/lib/summary";
import { sideBySide } from "@/three/robot/still";

const SETS: Config[] = [
  { drivetrain: "mecanum", intake: "roller-intake", sorting: "no-sorting", feeding: "serial-feed", aiming: "fixed-shooter", shooter: "fixed-hood" },
  { drivetrain: "mecanum", intake: "deployable-intake", sorting: "no-sorting", feeding: "serial-feed", aiming: "single-turret", shooter: "adjustable-hood" },
  { drivetrain: "tank", intake: "flower-intake", sorting: "passive-sorting", feeding: "direct-feed", aiming: "fixed-shooter", shooter: "catapult" },
];

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "") : {};
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const pair = [ROBOTS[0], ROBOTS[1]];
  const fits = sideBySide(pair.map((r) => framed(r.slug)), [0.84, 0.84]);
  const [a, b] = pair.map((r, i) => ({
    id: r.slug,
    name: r.name,
    kind: UI.compare.cadBy[lang].replace("{team}", teamsOf(r)),
    fit: fits[i],
    stages: r.cycle.map((t) => t[lang]),
  }));
  return (
    <>
      <Story slug={ROBOTS[0].slug} />
      <section className={`${s.statement} wrap`} data-theme="light">
        <Fill as="p" className="" text={UI.home.statement[lang]} />
      </section>
      <CompareTeaser a={a} b={b} stages={CYCLE.map((t) => t[lang])} />
      <section className="wrap sec" data-theme="light">
        <Fill text={UI.home.indexTitle[lang]} tail={UI.home.indexTail[lang]} className="t-xl" />
        <ul className={s.questions}>
          {groupsFor(lang).map((g) => (
            <li key={g.id}>
              <Link href={`/${lang}/explore#${g.id}`} className="t-md">
                {g.question}
              </Link>
              <div>
                {g.items.map((x) => (
                  <Link key={x.id} className="lk t-sm fg-2" href={`/${lang}/explore/${x.id}`}>
                    {x.name}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <BuildTeaser
        sets={SETS.map((config) => ({
          config,
          label: Object.values(config).map((x) => choiceName(x, lang)).join(", "),
          button: `${SLOT_NAMES.shooter[lang]}: ${choiceName(config.shooter, lang).toLocaleLowerCase(lang)}`,
        }))}
      />
      <LabTeaser />
    </>
  );
}
