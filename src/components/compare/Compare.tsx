"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { Scrub, Transport } from "@/components/kit/Scrub";
import { Stage, type StagePart } from "@/components/kit/Stage";
import { usePlayer } from "@/components/kit/usePlayer";
import type { ArchitectureId, Family } from "@/content/types";
import { count } from "@/lib/usage";
import s from "./compare.module.css";

export type Side = { id: ArchitectureId; name: string; thesis: string; parts: StagePart[]; stages: string[] };
export type FamilyChoice = { id: Family; question: string; stages: string[]; options: { id: ArchitectureId; name: string }[] };

/** Two mechanisms, one playhead. */
export function Compare({ a, b, family, families }: { a: Side; b: Side; family: FamilyChoice; families: FamilyChoice[] }) {
  const { locale, ui } = useLocale();
  const router = useRouter();
  const player = usePlayer(() => count("comparison_complete", `${a.id}:${b.id}`));
  const [labels, setLabels] = useState(true);
  const [copied, setCopied] = useState(false);
  const go = useCallback((x: string, y: string) => router.replace(`/${locale}/compare?a=${x}&b=${y}`, { scroll: false }), [router, locale]);

  const pick = (side: "a" | "b", id: string) => {
    // Picking the mechanism that is already on the other side swaps them.
    if (side === "a") go(id, id === b.id ? a.id : b.id);
    else go(id === a.id ? b.id : a.id, id);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={s.compare} data-theme="light">
      <h1 className="vh">{`${ui.compare.title}: ${a.name}, ${b.name}`}</h1>
      <div className={s.question}>
        <label>
          <span className="vh">{ui.compare.family}</span>
          <select
            value={family.id}
            onChange={(e) => {
              const f = families.find((x) => x.id === e.target.value);
              if (f) go(f.options[0].id, f.options[1].id);
            }}
          >
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.question}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.sides}>
        {([["a", a, ui.compare.left], ["b", b, ui.compare.right]] as const).map(([side, x, label]) => (
          <div key={side} className={s.side} data-theme={side === "a" ? "light" : "dark"}>
            <div className={s.name}>
              <label>
                <span className="vh">{label}</span>
                <select value={x.id} onChange={(e) => pick(side, e.target.value)}>
                  {family.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="fg-3">{x.thesis}</p>
            </div>
            <div className={s.view}>
              <Stage key={x.id} id={x.id} name={x.name} parts={x.parts} player={player} labels={labels} tone={side === "a" ? "light" : "dark"} compact priority />
            </div>
            <div className={s.now}>
              <p aria-live="polite">{x.stages[player.stage]}</p>
              <ol className={s.legend} data-on={labels}>
                {x.parts.map((p, i) => (
                  <li key={p.id} title={p.note}>
                    <b>{i + 1}</b> {p.name}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
      <div className={s.controls}>
        <Scrub player={player} stages={family.stages} />
        <div className={s.tools}>
          <Transport player={player}>
            <button type="button" className={s.tool} aria-pressed={labels} onClick={() => setLabels(!labels)}>
              {ui.viewer.labels}
            </button>
          </Transport>
          <div className={s.right}>
            <button type="button" className={s.tool} onClick={() => go(b.id, a.id)}>
              {ui.compare.swap}
            </button>
            <button type="button" className={s.tool} onClick={share} aria-live="polite">
              {copied ? ui.compare.copied : ui.compare.share}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
