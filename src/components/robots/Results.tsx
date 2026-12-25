import arch from "@/components/arch/arch.module.css";
import { resultsOf, type EventResult, type Robot } from "@/content/robots";
import { UI } from "@/content/ui";
import { formatDate, formatNumber, resolve, type Locale } from "@/lib/i18n";
import s from "./robots.module.css";

/** Dated results from FTCScout, one table per team that shares the robot. */
export function Results({ robot, locale }: { robot: Robot; locale: Locale }) {
  const teams = resultsOf(robot).filter((t) => t.events.length);
  if (!teams.length) return null;
  const ui = resolve(UI, locale).robot;
  const award = (a: EventResult["awards"][number]) => {
    if (a.type === "Winner") return ui.winner;
    if (a.type === "Finalist") return ui.finalist;
    // Award names stay in English, the way they are announced.
    return `${a.type.replace(/([a-z])([A-Z])/g, "$1 $2")} Award, ${a.place} ${ui.place}`;
  };
  return (
    <div className={arch.row} id="results">
      <div style={{ display: "grid", gap: 16, alignContent: "start", maxWidth: "42ch" }}>
        <h2 className="t-md">{ui.results}</h2>
        <p className="t-note fg-3">{ui.npoprNote}</p>
        {robot.resultsNote && <p className="t-note fg-3">{robot.resultsNote[locale]}</p>}
      </div>
      <div style={{ display: "grid", gap: 40 }}>
        {teams.map((t) => (
          <div key={t.team} style={{ display: "grid", gap: 14, minWidth: 0 }}>
            {teams.length > 1 && <h3 style={{ fontWeight: 500 }}>{`${t.team} ${t.name}`}</h3>}
            <div className={s.scroll} tabIndex={0} role="region" aria-label={`${ui.results}, ${t.team}`}>
              <table className={s.table}>
                <thead>
                  <tr>
                    {[ui.event, ui.date, ui.rank, ui.record, ui.npopr, ui.awards].map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.events.map((e) => (
                    <tr key={e.code}>
                      <th scope="row">{e.name}</th>
                      <td style={{ whiteSpace: "nowrap" }}>{formatDate(e.date, locale)}</td>
                      <td>{e.rank}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{e.record.join("–")}</td>
                      <td>{e.npOPR === null ? "" : formatNumber(e.npOPR, locale, 1)}</td>
                      <td>{e.awards.map(award).join("; ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="t-note fg-3">
              <a className="lk" href={t.source} target="_blank" rel="noreferrer">
                {`FTCScout, ${t.team}`}
              </a>
              {`. ${ui.retrieved} ${formatDate(t.retrieved, locale)}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
