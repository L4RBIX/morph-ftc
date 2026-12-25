"use client";

import { useState, type ReactNode } from "react";
import s from "./notes.module.css";

/** One topic at a time. Every topic is in the page, so search and a browser without scripts still find it. */
export function FieldNotes({ label, topics }: { label: string; topics: { id: string; name: string; count: number; body: ReactNode }[] }) {
  const [on, setOn] = useState(topics[0].id);
  return (
    <div>
      <div className={s.topics} role="group" aria-label={label}>
        {topics.map((t) => (
          <button key={t.id} type="button" aria-pressed={on === t.id} onClick={() => setOn(t.id)}>
            <b>{t.name}</b>
            <span className="t-num">{t.count}</span>
          </button>
        ))}
      </div>
      {topics.map((t) => (
        <section key={t.id} hidden={on !== t.id} aria-label={t.name}>
          {t.body}
        </section>
      ))}
    </div>
  );
}
