import type { Claim, Evidence } from "@/content/types";
import { SOURCES, type SourceId } from "@/content/sources";
import type { RobotSource } from "@/content/robots";
import type { Locale } from "@/lib/i18n";
import { EvidenceMark } from "./Evidence";
import s from "./arch.module.css";

/** A claim in one language, with its source looked up. Small enough to hand to client components. */
export type PlainClaim = { text: string; evidence: Evidence; source?: { label: string; url: string } };

/** Robot claims name a source of that robot; everything else names one from the site-wide list. */
export function plain(items: readonly Claim[], locale: Locale, own?: Record<string, RobotSource>): PlainClaim[] {
  return items.map((c) => {
    const src = c.source ? (own?.[c.source] ?? SOURCES[c.source as SourceId]) : undefined;
    return { text: c.text[locale], evidence: c.evidence, source: src && { label: `${src.by}: ${src.title}`, url: src.url } };
  });
}

/** `bare` leaves out the "untested" mark where the heading above already says so. */
export function Claims({ items, locale, bare = false }: { items: readonly PlainClaim[]; locale: Locale; bare?: boolean }) {
  return (
    <ul className={s.claims}>
      {items.map((c) => (
        <li key={c.text}>
          <p>{c.text}</p>
          {!(bare && c.evidence === "untested") && (
            <p className={s.meta}>
              <EvidenceMark kind={c.evidence} locale={locale} />
              {c.source &&
                (c.source.url ? (
                  <a className="lk" href={c.source.url} target="_blank" rel="noreferrer">
                    {c.source.label}
                  </a>
                ) : (
                  <span>{c.source.label}</span>
                ))}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
