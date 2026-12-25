import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EvidenceMark, SourceLink } from "@/components/arch/Evidence";
import arch from "@/components/arch/arch.module.css";
import { Feedback, UsageSwitch } from "@/components/sources/Feedback";
import s from "@/components/sources/sources.module.css";
import { EVIDENCE_TEXT, KIND_NAMES, KITS, METHOD } from "@/content/method";
import { ROBOTS, teamsOf } from "@/content/robots";
import { SOURCES } from "@/content/sources";
import type { Evidence } from "@/content/types";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/sources", UI.nav.sources[lang], EVIDENCE_TEXT.verified[lang]) : {};
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <section data-theme="light" className="wrap" style={{ paddingBottom: "clamp(56px, 7vw, 112px)" }}>
        <h1 className={`t-xl ${s.head}`}>
          {UI.sources.title[lang]}
          <br />
          <span className="fg-3">{UI.sources.tail[lang]}</span>
        </h1>
        <ul className={s.kinds} style={{ marginBottom: "clamp(56px, 7vw, 112px)" }}>
          {(Object.keys(EVIDENCE_TEXT) as Evidence[]).map((k) => (
            <li key={k}>
              <EvidenceMark kind={k} locale={lang} />
              <p className="t-sm fg-2">{EVIDENCE_TEXT[k][lang]}</p>
            </li>
          ))}
        </ul>
        {METHOD.map((b) => (
          <div key={b.title.en} className={arch.row}>
            <h2 className="t-md">{b.title[lang]}</h2>
            <ul className={s.items}>
              {b.items.map((x) => (
                <li key={x.en}>{x[lang]}</li>
              ))}
            </ul>
          </div>
        ))}
        <div className={arch.row}>
          <h2 className="t-md">{UI.robots.rights[lang]}</h2>
          <ul className={s.list}>
            {ROBOTS.map((r) => (
              <li key={r.slug}>
                <span>{teamsOf(r)}</span>
                <span>
                  <Link className="lk" href={`/${lang}/robots/${r.slug}#source`}>
                    {r.name}
                  </Link>
                  . {r.rights.name[lang]}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {Object.entries(KIND_NAMES).map(([kind, name]) => (
          <div key={kind} className={arch.row}>
            <h2 className="t-md">{name[lang]}</h2>
            <ul className={s.list}>
              {(Object.keys(SOURCES) as (keyof typeof SOURCES)[])
                .filter((id) => SOURCES[id].kind === kind)
                .map((id) => (
                  <li key={id}>
                    <span>{SOURCES[id].by}</span>
                    <SourceLink id={id}>{SOURCES[id].title}</SourceLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <div className={arch.row}>
          <h2 className="t-md">{KITS.title[lang]}</h2>
          <ul className={s.items}>
            {KITS.items.map((x) => (
              <li key={x.en}>{x[lang]}</li>
            ))}
          </ul>
        </div>
      </section>
      <section data-theme="dark" className="wrap sec" id="feedback">
        <div className={arch.row} style={{ borderTop: 0, paddingTop: 0 }}>
          <div style={{ display: "grid", gap: 16, alignContent: "start", maxWidth: "36ch" }}>
            <h2 className="t-lg">{UI.feedback.title[lang]}</h2>
            <p className="fg-2">{UI.feedback.body[lang]}</p>
          </div>
          <Feedback />
        </div>
        <div className={arch.row}>
          <h2 className="t-md">{UI.stats.title[lang]}</h2>
          <div style={{ display: "grid", gap: 12, justifyItems: "start", maxWidth: "56ch" }}>
            <p className="fg-2">{UI.stats.body[lang]}</p>
            <UsageSwitch />
          </div>
        </div>
      </section>
    </>
  );
}
