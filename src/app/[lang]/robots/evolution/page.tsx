import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import arch from "@/components/arch/arch.module.css";
import { Claims, plain } from "@/components/arch/Claims";
import { Pair } from "@/components/home/Teasers";
import { Title } from "@/components/kit/Title";
import s from "@/components/robots/atlas.module.css";
import tables from "@/components/robots/robots.module.css";
import { EVOLUTION as E } from "@/content/evolution";
import { CYCLE, factsOf, framed, robotBySlug, SEASON } from "@/content/robots";
import { UI } from "@/content/ui";
import { pairHref } from "@/lib/address";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { sideBySide } from "@/three/robot/still";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/robots/evolution", E.title[lang], E.intro[lang]) : {};
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const both = [E.from, E.to].map((slug) => robotBySlug(slug)!);
  const fits = sideBySide(both.map((r) => framed(r.slug)), [0.84, 0.84]);
  const [a, b] = both.map((r, i) => ({ id: r.slug, name: r.name, kind: `${SEASON[r.season].name} ${SEASON[r.season].year}`, fit: fits[i], stages: r.cycle.map((t) => t[lang]) }));
  return (
    <>
      <section data-theme="dark" style={{ paddingBottom: 48 }}>
        <header className={`wrap ${s.head}`}>
          <Title text={E.title[lang]} tail={E.tail[lang]} />
          <p className="fg-2">{E.intro[lang]}</p>
        </header>
        <Pair a={a} b={b} stages={CYCLE.map((t) => t[lang])} first />
        <p className="wrap" style={{ paddingTop: 24 }}>
          <Link className="btn" href={pairHref(lang, "robots", E.from, E.to)}>
            {E.open[lang]}
          </Link>
        </p>
      </section>
      <section data-theme="light" className="wrap sec">
        <div className={tables.scroll} tabIndex={0} role="region" aria-label={E.title[lang]}>
          <table className={`${tables.table} ${s.change}`}>
            <thead>
              <tr>
                <th scope="col">{E.part[lang]}</th>
                {both.map((r) => (
                  <th key={r.slug} scope="col">
                    <Link className="lk" href={`/${lang}/robots/${r.slug}`}>
                      {r.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...E.rows.map((row) => row.map((x) => x[lang])), [E.size[lang], ...both.map((r) => factsOf(r.slug).mm.join(" × "))]].map(([name, was, is]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{was}</td>
                  <td>{is}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="t-note fg-3" style={{ marginTop: 20, maxWidth: "62ch" }}>
          {`${E.note[lang]} ${UI.robot.motion[lang]}`}
        </p>
        <div style={{ marginTop: "clamp(56px, 7vw, 112px)" }}>
          {E.read.map((x) => (
            <div key={x.title.en} className={arch.row}>
              <h2 className="t-md">{x.title[lang]}</h2>
              <Claims items={plain(x.claims, lang, E.sources)} locale={lang} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
