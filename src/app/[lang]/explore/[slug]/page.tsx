import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureStage } from "@/components/arch/ArchitectureStage";
import { Claims, plain } from "@/components/arch/Claims";
import { SourceLink } from "@/components/arch/Evidence";
import { Gauge } from "@/components/arch/Gauge";
import s from "@/components/arch/arch.module.css";
import { Fill } from "@/components/kit/Fill";
import { Notes } from "@/components/notes/Notes";
import { ARCHITECTURES, byId, inFamily } from "@/content/architectures";
import { FAMILY } from "@/content/families";
import { notesOn } from "@/content/fieldnotes";
import { GROUP, SEASON, showing } from "@/content/robots";
import type { Claim } from "@/content/types";
import { UI } from "@/content/ui";
import { isLocale, resolve } from "@/lib/i18n";
import { pairHref } from "@/lib/pair";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateStaticParams = () => ARCHITECTURES.map((a) => ({ slug: a.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = byId(slug);
  if (!a || !isLocale(lang)) return {};
  return pageMeta(lang, `/explore/${slug}`, a.name[lang], a.how[lang]);
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const raw = byId(slug);
  if (!raw || !isLocale(lang)) notFound();
  const a = resolve(raw, lang);
  const ui = resolve(UI, lang);
  const family = resolve(FAMILY[raw.family], lang);
  const siblings = inFamily(raw.family).filter((x) => x.id !== raw.id);
  const claims = (items: Claim[]) => plain(items, lang);
  const notes = notesOn(raw.id);
  const examples = showing(raw.id).map(({ robot, groups }) => ({
    slug: robot.slug,
    name: robot.name,
    kind: `${ui.compare.cadBy.replace("{team}", robot.teams.map((t) => `${t.name}${t.number ? ` ${t.number}` : ""}`).join(", "))}, ${SEASON[robot.season].name}`,
    focus: groups,
    parts: robot.groups.filter((g) => groups.includes(g.id)).map((g) => ({ id: g.id, name: GROUP[g.id][lang], note: g.note[lang] })),
  }));
  return (
    <>
      <ArchitectureStage id={raw.id} family={raw.family} name={a.name} thesis={a.thesis} parts={a.parts} stageNames={family.stages} stageTexts={a.stages} examples={examples} />

      <section data-theme="light" className="wrap sec">
        <div className={s.row} style={{ borderTop: 0, paddingTop: 0 }}>
          <h2 className="t-lg">{ui.arch.how}</h2>
          <div style={{ display: "grid", gap: 24, maxWidth: "46ch" }}>
            <p className="t-md" style={{ fontWeight: 400 }}>
              {a.how}
            </p>
            <p className="fg-2">
              {ui.arch.suits}: {a.suits.charAt(0).toLocaleLowerCase(lang) + a.suits.slice(1)}
            </p>
          </div>
        </div>
        <div className={`${s.row} ${s.pair}`}>
          <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
            <h2 className="t-md">{ui.arch.pros}</h2>
            <Claims items={claims(raw.pros)} locale={lang} />
          </div>
          <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
            <h2 className="t-md">{ui.arch.cons}</h2>
            <Claims items={claims(raw.cons)} locale={lang} />
          </div>
        </div>
        <div className={`${s.row} ${s.pair}`}>
          <Gauge title={ui.arch.mechanical} level={raw.mechanical.level} why={a.mechanical.why} names={ui.arch.levels} />
          <Gauge title={ui.arch.software} level={raw.software.level} why={a.software.why} names={ui.arch.levels} />
          <p className="t-note fg-3">{ui.arch.qualitative}</p>
        </div>
        <div className={s.row}>
          <h2 className="t-md">{ui.arch.failures}</h2>
          <ul className={s.fails}>
            {a.failures.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className={s.row}>
          <h2 className="t-md">{ui.arch.packaging}</h2>
          <p style={{ maxWidth: "56ch" }}>{a.packaging}</p>
        </div>
        <div className={s.row}>
          <h2 className="t-md">{ui.arch.maintenance}</h2>
          <p style={{ maxWidth: "56ch" }}>{a.maintenance}</p>
        </div>
      </section>

      <section data-theme="dark" className="wrap sec">
        <div className={s.row} style={{ borderTop: 0, padding: 0 }}>
          <Fill text={ui.arch.season} />
          <Claims items={claims(raw.season)} locale={lang} />
        </div>
      </section>

      <section data-theme="light" className="wrap sec">
        <div className={s.row} style={{ borderTop: 0, paddingTop: 0 }}>
          <h2 className="t-lg">{ui.arch.examples}</h2>
          <table className={s.robots}>
            <tbody>
              {a.examples.map((e) => (
                <tr key={e.team + e.source}>
                  <td>{e.team}</td>
                  <td>
                    {e.what}
                    <br />
                    <span className="t-note fg-3">
                      <SourceLink id={e.source} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {notes.length > 0 && (
          <div className={s.row}>
            <h2 className="t-md">{ui.notes.here}</h2>
            <Notes items={notes} locale={lang} />
          </div>
        )}
        <div className={s.row}>
          <h2 className="t-md">{ui.arch.sources}</h2>
          <ul className="t-sm" style={{ display: "grid", gap: 8 }}>
            {raw.sources.map((id) => (
              <li key={id}>
                <SourceLink id={id} />
              </li>
            ))}
          </ul>
        </div>
        <div className={s.row}>
          <h2 className="t-md">{ui.arch.compareWith}</h2>
          <div className={s.next}>
            {siblings.map((x) => (
              <Link key={x.id} href={pairHref(lang, raw.family, raw.id, x.id)}>
                <span className="t-md">{x.name[lang]}</span>
                <span className="t-sm fg-3">{x.thesis[lang]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
