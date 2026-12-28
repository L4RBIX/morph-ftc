"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale } from "@/components/kit/Locale";
import s from "./atlas.module.css";

export type FilterId = "season" | "drive" | "launcher" | "intake" | "strategy" | "effort" | "aim" | "launch";
export type AtlasRobot = { slug: string; name: string; team: string; season: string; thesis: string; tall: boolean; shelf: string; tags: Record<FilterId, string> };
export type ShelfTab = { id: string; name: string; about: string; below?: ReactNode };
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

/** One shelf at a time on one floor line, at one scale. Shelf and filters live in the address, so a selection can be shared. */
export function Atlas({ robots, filters: every, shelves }: { robots: AtlasRobot[]; filters: Filter[]; shelves: ShelfTab[] }) {
  const { locale, ui } = useLocale();
  const query = useSyncExternalStore(listen, read, () => "");
  const [expanded, setExpanded] = useState(false);
  const [touched, setTouched] = useState(false);
  const q = useMemo(() => new URLSearchParams(query), [query]);
  // The first shelf is the current season. A link that asks for a season looks through all of them.
  const shelf = shelves.find((x) => x.id === q.get("shelf")) ?? (q.get("season") ? shelves[shelves.length - 1] : shelves[0]);
  const here = useMemo(() => robots.filter((r) => shelf.id === "all" || r.shelf === shelf.id), [robots, shelf]);
  const wanted = useMemo(
    () => Object.fromEntries(every.map((f) => [f.id, f.options.find((o) => o.value === q.get(f.id))?.value ?? ""])) as Record<FilterId, string>,
    [q, every],
  );
  // Only what differs on this shelf can be chosen, and whatever the address already asks for.
  const filters = useMemo(
    () => every.map((f) => ({ ...f, options: f.options.filter((o) => o.value === wanted[f.id] || here.some((r) => r.tags[f.id] === o.value)) })).filter((f) => f.options.length > 1 || wanted[f.id]),
    [every, here, wanted],
  );
  const go = (to: string, next: Partial<Record<FilterId, string>>) => {
    const q = new URLSearchParams();
    if (to !== shelves[0].id || next.season) q.set("shelf", to);
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
    setTouched(true);
    listeners.forEach((f) => f());
  };
  const set = (next: Partial<Record<FilterId, string>>) => go(shelf.id, { ...wanted, ...next });
  const shown = here.filter((r) => every.every((f) => !wanted[f.id] || r.tags[f.id] === wanted[f.id]));
  const filtered = Object.values(wanted).some(Boolean);
  return (
    <>
      <div className={s.shelves}>
        <div role="group" aria-label={ui.robots.shelves}>
          {shelves.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === shelf.id} onClick={() => go(x.id, {})}>
              <b>{x.name}</b>
              <span>{x.id === "all" ? robots.length : robots.filter((r) => r.shelf === x.id).length}</span>
            </button>
          ))}
        </div>
        <p className="fg-2">{shelf.about}</p>
      </div>
      <div className={s.filters} data-expanded={expanded || filtered}>
        <button type="button" className={s.toggle} aria-expanded={expanded || filtered}
          onClick={() => setExpanded(!expanded)} hidden={filtered}>
          {ui.robots.filters} <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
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
          {`${ui.robots.shown} ${shown.length} / ${here.length}`}
          {filtered && (
            <button type="button" className="lk" onClick={() => go(shelf.id, {})}>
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
              <Link href={`/${locale}/submit`} className={s.robot}>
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
      {/* Words only, so all of it can stay in the page, where search engines and the link check find it. */}
      {shelves.map((x) => x.below && (
        <div key={x.id} hidden={x.id !== shelf.id}>
          {x.below}
        </div>
      ))}
    </>
  );
}
