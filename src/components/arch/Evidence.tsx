import type { Evidence } from "@/content/types";
import { SOURCES, type SourceId } from "@/content/sources";
import { UI } from "@/content/ui";
import type { Locale } from "@/lib/i18n";
import s from "./arch.module.css";

/** Shape and word together, so the meaning never depends on colour. */
export function EvidenceMark({ kind, locale }: { kind: Evidence; locale: Locale }) {
  return (
    <span className={s.mark}>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        {kind === "verified" && <rect x="1.5" y="1.5" width="9" height="9" fill="currentColor" />}
        {kind === "calculated" && <path d="M1 4h10M1 8h10" stroke="currentColor" strokeWidth="1.5" />}
        {kind === "judgement" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />}
        {kind === "untested" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.4" />}
      </svg>
      {UI.evidence[kind][locale]}
    </span>
  );
}

export function SourceLink({ id, children }: { id: string; children?: React.ReactNode }) {
  const src = SOURCES[id as SourceId];
  const text = children ?? `${src.by}: ${src.title}`;
  if (!src.url) return <span>{text}</span>;
  return (
    <a className="lk" href={src.url} target="_blank" rel="noreferrer">
      {text}
    </a>
  );
}
