import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EvidenceMark, SourceLink } from "@/components/arch/Evidence";
import arch from "@/components/arch/arch.module.css";
import { Compare, type FamilyChoice, type Side } from "@/components/compare/Compare";
import s from "@/components/compare/compare.module.css";
import { byId, inFamily } from "@/content/architectures";
import { FAMILY } from "@/content/families";
import { FAMILIES, type Architecture, type Claim } from "@/content/types";
import { UI } from "@/content/ui";
import { isLocale, resolve, type Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Falls back to a valid pair from one family for any input. */
async function pair(searchParams: Props["searchParams"]): Promise<[Architecture, Architecture]> {
  const q = await searchParams;
  const a = byId(String(q.a)) ?? byId("fixed-shooter")!;
  const wanted = byId(String(q.b));
  const b = wanted && wanted.family === a.family && wanted.id !== a.id ? wanted : inFamily(a.family).find((x) => x.id !== a.id)!;
  if (!byId(String(q.a)) && !wanted) return [a, byId("single-turret")!];
  return [a, b];
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const [a, b] = await pair(searchParams);
  return pageMeta(lang, "/compare", `${a.name[lang]} / ${b.name[lang]}`, UI.home.compareBody[lang]);
}

function List({ items, locale }: { items: Claim[]; locale: Locale }) {
  return (
    <ul className={arch.claims}>
      {items.map((c) => (
        <li key={c.text.en}>
          <p>{c.text[locale]}</p>
          <p className={arch.meta}>
            <EvidenceMark kind={c.evidence} locale={locale} />
            {c.source && <SourceLink id={c.source} />}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default async function Page({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [a, b] = await pair(searchParams);
  const ui = resolve(UI, lang);
  const side = (x: Architecture): Side => ({ id: x.id, name: x.name[lang], thesis: x.thesis[lang], parts: resolve(x.parts, lang), stages: x.stages.map((t) => t[lang]) });
  const families: FamilyChoice[] = FAMILIES.map((f) => ({
    id: f,
    question: FAMILY[f].question[lang],
    stages: FAMILY[f].stages.map((t) => t[lang]),
    options: inFamily(f).map((x) => ({ id: x.id, name: x.name[lang] })),
  }));
  const level = (n: number) => ui.arch.levels[n - 1];
  const rows: [string, (x: Architecture) => React.ReactNode][] = [
    [ui.arch.pros, (x) => <List items={x.pros} locale={lang} />],
    [ui.arch.cons, (x) => <List items={x.cons} locale={lang} />],
    [ui.arch.mechanical, (x) => <p>{`${level(x.mechanical.level)}. ${x.mechanical.why[lang]}`}</p>],
    [ui.arch.software, (x) => <p>{`${level(x.software.level)}. ${x.software.why[lang]}`}</p>],
    [ui.arch.packaging, (x) => <p>{x.packaging[lang]}</p>],
    [ui.arch.maintenance, (x) => <p>{x.maintenance[lang]}</p>],
    [ui.arch.failures, (x) => <ul className={arch.fails}>{x.failures.map((f) => <li key={f.en}>{f[lang]}</li>)}</ul>],
    [ui.arch.season, (x) => <List items={x.season} locale={lang} />],
    [ui.arch.suits, (x) => <p>{x.suits[lang]}</p>],
  ];
  return (
    <>
      <Compare a={side(a)} b={side(b)} family={families.find((f) => f.id === a.family)!} families={families} />
      <section data-theme="light" className="wrap sec" style={{ paddingTop: 40 }}>
        <div className="t-note fg-3" style={{ display: "grid", gap: 4, maxWidth: "80ch", paddingBottom: 40 }}>
          <p>{ui.compare.sync}</p>
          <p>{ui.compare.why}</p>
          <p>{ui.arch.qualitative}: {ui.arch.mechanical.toLocaleLowerCase(lang)}, {ui.arch.software.toLocaleLowerCase(lang)}</p>
        </div>
        <div className={s.heads}>
          {[a, b].map((x) => (
            <p key={x.id} className="t-md">
              <Link className="lk" href={`/${lang}/explore/${x.id}`}>
                {x.name[lang]}
              </Link>
            </p>
          ))}
        </div>
        <div className={s.table}>
          {rows.map(([title, cell]) => (
            <div key={title} className={s.line}>
              <h2 className="t-sm fg-3" style={{ fontWeight: 400 }}>
                {title}
              </h2>
              <div>{cell(a)}</div>
              <div>{cell(b)}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
