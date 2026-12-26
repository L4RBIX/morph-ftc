import { EvidenceMark } from "@/components/arch/Evidence";
import { latestOf } from "@/content/robots";
import { REFERENCES, WHY, type Reference } from "@/content/robots/references";
import { UI } from "@/content/ui";
import { formatDate, resolve, type Locale } from "@/lib/i18n";
import s from "./atlas.module.css";

/** Robots whose geometry is not ours to show: what is known, why there is no model, and where to look. */
export function References({ shelf, locale }: { shelf: Reference["shelf"]; locale: Locale }) {
  const ui = resolve(UI, locale).robots;
  return (
    <section className={s.refs} aria-labelledby={`refs-${shelf}`}>
      <header>
        <h2 className="t-lg" id={`refs-${shelf}`}>
          {ui.refs}
          <br />
          <span className="fg-3">{ui.refsTail}</span>
        </h2>
        <p className="fg-2">{ui.refsIntro}</p>
      </header>
      <ul>
        {REFERENCES.filter((r) => r.shelf === shelf).map((r) => {
          const last = r.results ? latestOf(r.results) : null;
          const team = [r.team === r.name ? null : r.team, r.number].filter(Boolean).join(" ");
          return (
            <li key={r.id} id={r.id}>
              <div>
                <h3>{r.name}</h3>
                <p className="t-sm fg-2">{[team, r.place[locale]].filter(Boolean).join(", ")}</p>
              </div>
              <p>{r.text[locale]}</p>
              <p className={`${s.why} fg-2`}>{WHY[r.why][locale]}</p>
              {last && (
                <p className="t-note fg-3">
                  {`${ui.lastEvent}: `}
                  <a className="lk" href={last.source} target="_blank" rel="noreferrer">
                    {`${last.event.name}, ${formatDate(last.event.date, locale)}`}
                  </a>
                  {`. ${UI.robot.rank[locale]}: ${last.event.rank}, ${last.event.record.join("–")}`}
                </p>
              )}
              <p className={s.meta}>
                <EvidenceMark kind={r.evidence} locale={locale} />
                {r.links.map((x) => (
                  <a key={x.url} className="lk" href={x.url} target="_blank" rel="noreferrer" aria-label={`${ui.refLink[x.label]}, ${r.name}`}>
                    {ui.refLink[x.label]}
                  </a>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
