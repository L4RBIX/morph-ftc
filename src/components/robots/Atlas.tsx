"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/kit/Locale";
import s from "./atlas.module.css";

export type FilterId = "season" | "drive" | "launcher" | "intake" | "strategy" | "effort";
export type AtlasRobot = { slug: string; name: string; team: string; season: string; thesis: string; tall: boolean; tags: Record<FilterId, string> };
export type Filter = { id: FilterId; label: string; options: { value: string; label: string }[] };

const read = () => location.search;
const listeners = new Set<() => void>();
const listen = (f: () => void) => {
  listeners.add(f);
  addEventListener("popstate", f);
  return () => {
    listeners.delete(f);
    removeEventListener("popstate", f);
  };
};

/** Every robot on one floor line, at one scale. Filters live in the address, so a selection can be shared. */
export function Atlas({ robots, filters }: { robots: AtlasRobot[]; filters: Filter[] }) {
  const { locale, ui } = useLocale();
  const query = useSyncExternalStore(listen, read, () => "");
  const [touched, setTouched] = useState(false);
  const wanted = useMemo(() => {
    const q = new URLSearchParams(query);
    return Object.fromEntries(filters.map((f) => [f.id, f.options.find((o) => o.value === q.get(f.id))?.value ?? ""])) as Record<FilterId, string>;
  }, [query, filters]);
  const set = (next: Partial<Record<FilterId, string>>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...wanted, ...next })) if (v) q.set(k, v);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
    setTouched(true);
    listeners.forEach((f) => f());
  };
  const shown = robots.filter((r) => filters.every((f) => !wanted[f.id] || r.tags[f.id] === wanted[f.id]));
  const filtered = Object.values(wanted).some(Boolean);
  return (
    <>
      <div className={s.filters}>
        {filters.map((f) => (
          <label key={f.id} data-on={!!wanted[f.id]}>
            <span>{f.label}</span>
            <select value={wanted[f.id]} onChange={(e) => set({ [f.id]: e.target.value })}>
              <option value="">{ui.robots.all}</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <p className={s.count} role={touched ? "status" : undefined}>
          {`${ui.robots.shown} ${shown.length} / ${robots.length}`}
          {filtered && (
            <button type="button" className="lk" onClick={() => set(Object.fromEntries(filters.map((f) => [f.id, ""])))}>
              {ui.robots.clear}
            </button>
          )}
        </p>
      </div>
      {shown.length === 0 && <p className={`${s.none} t-md`}>{ui.robots.none}</p>}
      <div className={s.hall}>
        <ul className={s.shelf}>
          {shown.map((r, i) => (
            <li key={r.slug} data-tall={r.tall || undefined}>
              <Link href={`/${locale}/robots/${r.slug}`} className={s.robot}>
                <span className={s.stand}>
                  <i className={s.floor} />
                  <i className={s.cube}>
                    <span>{ui.robots.cube}</span>
                  </i>
                  <Image src={`/robots/${r.slug}/lineup.webp`} alt="" width={1600} height={1418} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 34vw" loading={i < 3 ? "eager" : "lazy"} />
                </span>
                <span className={s.name}>{r.name}</span>
                <span className={s.team}>{r.team}</span>
                <span className={s.season}>{r.season}</span>
                <span className={s.thesis}>{r.thesis}</span>
              </Link>
            </li>
          ))}
          {!filtered && (
            <li>
              <Link href={`/${locale}/sources#feedback`} className={s.robot}>
                <span className={s.stand} data-free="true">
                  <i className={s.floor} />
                  <i className={s.cube} />
                  <i className={s.slot} />
                </span>
                <span className={s.name}>{ui.robots.yours}</span>
                <span className={s.thesis}>{ui.robots.yoursHow}</span>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </>
  );
}
