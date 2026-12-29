"use client";

import { BALL_MM } from "@/lib/gamePieces";
import { PieceSymbol } from "@/components/kit/PieceSymbol";
import { useMemo } from "react";
import { Dial } from "@/components/lab/Module";
import { TUNE, TUNE_WORDS, TUNES, type TuneId } from "@/content/tune";
import type { ArchitectureId } from "@/content/types";
import { shot } from "@/lib/bench";
import { formatNumber, resolve } from "@/lib/i18n";
import { follow } from "@/lib/turret";
import type { Tune } from "@/three/playhead";
import { useLocale } from "./Locale";
import type { Player } from "./usePlayer";
import s from "./Tuner.module.css";

const at = (t: Tune, id: Exclude<TuneId, "ball">) => t[id] ?? TUNE[id].start;

/** What the settings mean for one mechanism, from the same functions that move the model. */
export function TuneReadout({ id, tune }: { id: ArchitectureId; tune: Tune }) {
  const { locale } = useLocale();
  const w = useMemo(() => resolve(TUNE_WORDS, locale), [locale]);
  const n = (v: number, d = 0) => formatNumber(v, locale, d);
  const rows: [string, string][] = [];
  let word: string | null = null;
  if (id === "fixed-shooter" || id === "single-turret" || id === "endless-turret") {
    if (id === "fixed-shooter") return null;
    const run = follow(at(tune, "turns"), id === "endless-turret" ? null : at(tune, "travel"), at(tune, "heading"));
    rows.push([w.unwinds, run.unwinds ? w.times.replace("{n}", n(run.unwinds)) : w.never], [w.lost, run.lost ? w.ofRun.replace("{n}", n(Math.max(1, run.lost * 100))) : w.never]);
  } else if (TUNES[id] && id !== "catapult" && id !== "adjustable-hood") {
    const ball = tune.ball ? "nectar" : "pollen", size = BALL_MM[ball];
    const press = at(tune, "squeeze"), own = id === "adjustable-gap" || id === "floating-wheel";
    const gap = id === "fixed-hood" && tune.paths === 2 ? size - 5.12 : own ? size - press : at(tune, "gap");
    const rpm = id === "twin-wheels" ? at(tune, "low") : at(tune, "rpm");
    // Both swing-arm shooters drive the upper rim as fast as the lower one.
    const r = shot(id === "soft-wheels" ? "soft" : "firm", ball, gap, rpm, id === "twin-wheels" ? at(tune, "top") : own ? rpm : 0);
    word = w[r.fate];
    rows.push([w.squeezed, `${n(r.squeezeMm)} ${w.units.mm}`]);
    if (r.fate === "passes") rows.push([w.speed, `${n(r.speed, 1)} ${w.units.ms}`], [r.spinRpm < 0 ? w.topspin : w.spin, Math.abs(r.spinRpm) < 1 ? w.none : `${n(Math.abs(Math.round(r.spinRpm / 10) * 10))} ${w.units.rpm}`]);
  }
  if (!rows.length) return null;
  return (
    <dl className={s.reads}>
      {word && (
        <div className={s.word}>
          <dt className="vh">{w.ball}</dt>
          <dd>{word}</dd>
        </div>
      )}
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Settings shared by the mechanisms shown. One set of controls moves every model that listens to the player. */
export function Tuner({ ids, player, children }: { ids: ArchitectureId[]; player: Player; children?: React.ReactNode }) {
  const { locale } = useLocale();
  const w = useMemo(() => resolve(TUNE_WORDS, locale), [locale]);
  const wanted = [...new Set(ids.flatMap((id) => TUNES[id] ?? []))];
  if (!wanted.length) return null;
  const { tune, setTune } = player;
  return (
    <section data-tuner className={s.tuner} aria-label={w.title}>
      {wanted.includes("ball") && (
        <div className={s.balls} role="group" aria-label={w.ball}>
          {(["POLLEN", "NECTAR"] as const).map((name, i) => (
            <button key={name} type="button" aria-pressed={(tune.ball ?? 0) === i} onClick={() => setTune("ball", i)}>
              <svg width={i ? 18 : 14} height={i ? 18 : 14} viewBox="-1 -1 2 2" aria-hidden="true"><PieceSymbol r={1} kind={i ? "nectarRed" : "pollen"} /></svg>
              {name}
            </button>
          ))}
        </div>
      )}
      {wanted.map((id) => {
        if (id === "ball" || (id === "gap" && tune.paths === 2 && ids.every((key) => key === "fixed-hood" || !TUNES[key]?.includes("gap")))) return null;
        const c = TUNE[id], unit = c.unit === "turns" || c.unit === "deg" ? undefined : w.units[c.unit];
        const say = (v: number) => (id === "paths" ? String(v) : c.unit === "deg" ? `${v}°` : c.unit === "turns" ? `${formatNumber(v, locale, v % 1 ? 2 : 0)} ${w.units.turns}` : formatNumber(v, locale));
        return <Dial key={id} label={c.name[locale]} value={at(tune, id)} min={c.min} max={c.max} step={c.step} unit={unit} format={say} onChange={(v) => setTune(id, v)} />;
      })}
      {children}
      {wanted.includes("paths") && tune.paths === 2 && <p className={s.note}>{w.split}</p>}
      <p className={s.note}>{wanted.includes("turns") ? w.turretNote : wanted.includes("gap") || wanted.includes("squeeze") ? w.note : w.normal}</p>
    </section>
  );
}
