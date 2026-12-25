import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Story } from "@/components/home/Story";
import { BuildTeaser, CompareTeaser, LabTeaser } from "@/components/home/Teasers";
import s from "@/components/home/home.module.css";
import { Fill } from "@/components/kit/Fill";
import { groupsFor } from "@/content/groups";
import { CYCLE, ROBOTS } from "@/content/robots";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { stillWidth } from "@/three/robot/still";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "") : {};
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const pair = [ROBOTS[0], ROBOTS[1]];
  const widest = Math.max(...pair.map((r) => stillWidth(r.slug)));
  const [a, b] = pair.map((r) => ({
    id: r.slug,
    name: r.name,
    kind: UI.compare.cadBy[lang].replace("{team}", r.teams.map((t) => `${t.name}${t.number ? ` ${t.number}` : ""}`).join(", ")),
    size: stillWidth(r.slug) / widest,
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
      <BuildTeaser />
      <LabTeaser />
    </>
  );
}
