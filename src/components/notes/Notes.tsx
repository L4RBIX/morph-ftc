import { COUNTRY, type FieldNote } from "@/content/fieldnotes";
import { SEASON } from "@/content/robots";
import type { Locale } from "@/lib/i18n";
import s from "./notes.module.css";

/** What a team wrote down, in our words, with the team and the page it comes from. */
export function Notes({ items, locale, wide = false }: { items: readonly FieldNote[]; locale: Locale; wide?: boolean }) {
  return (
    <ul className={s.notes} data-wide={wide}>
      {items.map((n) => (
        <li key={n.text.en}>
          <p>{n.text[locale]}</p>
          <p className={s.who}>
            <a className="lk" href={n.url} target="_blank" rel="noreferrer">
              {n.team}
              {n.number ? ` ${n.number}` : ""}
            </a>
            <span>{`${COUNTRY[n.country][locale]}, ${SEASON[n.season].name}`}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
