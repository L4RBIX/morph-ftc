import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Story } from "@/components/home/Story";
import { BuildTeaser, CompareTeaser, LabTeaser } from "@/components/home/Teasers";
import s from "@/components/home/home.module.css";
import { Fill } from "@/components/kit/Fill";
import { byId } from "@/content/architectures";
import { FAMILY } from "@/content/families";
import { groupsFor } from "@/content/groups";
import type { ArchitectureId } from "@/content/types";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "") : {};
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const side = (id: ArchitectureId) => {
    const a = byId(id)!;
    return { id, name: a.name[lang], parts: [], stages: a.stages.map((t) => t[lang]) };
  };
  return (
    <>
      <Story />
      <section className={`${s.statement} wrap`} data-theme="light">
        <Fill as="p" className="" text={UI.home.statement[lang]} />
      </section>
      <CompareTeaser a={side("fixed-shooter")} b={side("single-turret")} stages={FAMILY.shooter.stages.map((t) => t[lang])} />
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
