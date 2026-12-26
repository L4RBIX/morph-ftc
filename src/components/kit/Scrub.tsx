"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "./Locale";
import s from "./Scrub.module.css";
import { SPEEDS, STAGES, stageOf, type Player } from "./usePlayer";

/**
 * The datum line. One control that runs through the whole product:
 * it scrubs a mechanism, and in Compare it moves both sides together.
 */
export function Scrub({ player, stages, ends, label }: { player: Pick<Player, "listen" | "seek" | "stage">; stages: string[]; /** Two end labels instead of stages. */ ends?: [string, string]; label?: string }) {
  const { ui } = useLocale();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { listen } = player;
  useEffect(
    () =>
      listen((p) => {
        root.current?.style.setProperty("--p", p.toFixed(4));
        if (!input.current) return;
        input.current.value = String(Math.round(p * 1000));
        if (ends) input.current.removeAttribute("aria-valuetext");
        else input.current.setAttribute("aria-valuetext", stages[stageOf(p)]);
      }),
    [listen, stages, ends],
  );
  return (
    <div className={s.scrub} ref={root}>
      <div className={s.track}>
        <span className={s.line} />
        <span className={s.done} />
        {Array.from({ length: (ends ? 1 : STAGES) + 1 }, (_, i) => (
          <i key={i} className={s.tick} style={{ left: `${(i / (ends ? 1 : STAGES)) * 100}%` }} />
        ))}
        <span className={s.car} />
        <input ref={input} className={s.input} type="range" min={0} max={1000} step={5} defaultValue={0} aria-label={label ?? ui.viewer.cycle} onChange={(e) => player.seek(Number(e.target.value) / 1000)} />
      </div>
      {ends ? (
        <p className={s.ends}>
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </p>
      ) : (
      <ol className={s.stages}>
        {stages.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={player.stage === i ? "step" : undefined} onClick={() => player.seek((i + 0.5) / STAGES)}>
              {name}
            </button>
          </li>
        ))}
      </ol>
      )}
    </div>
  );
}

export function Transport({ player, simple = false, open, children }: { player: Player; simple?: boolean; /** Label for the cutaway switch, when panels come off instead of being cut. */ open?: string; children?: React.ReactNode }) {
  const { ui } = useLocale();
  return (
    <div className={s.transport}>
      <button type="button" className={s.play} onClick={player.toggle} aria-label={player.playing ? ui.viewer.pause : ui.viewer.play}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          {player.playing ? <path d="M4 2.5h2.5v11H4zM9.5 2.5H12v11H9.5z" /> : <path d="M4 2.2 13.2 8 4 13.8z" />}
        </svg>
      </button>
      <button type="button" className={s.tool} onClick={player.replay}>
        {ui.viewer.replay}
      </button>
      <label className={s.tool}>
        <span className="vh">{ui.viewer.speed}</span>
        <select value={player.speed} onChange={(e) => player.setSpeed(Number(e.target.value))}>
          {SPEEDS.map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </label>
      {!simple && (
        <>
          <button type="button" className={s.tool} aria-pressed={player.explode} onClick={() => player.setExplode(!player.explode)}>
            {ui.viewer.explode}
          </button>
          <button type="button" className={s.tool} aria-pressed={player.cutaway} onClick={() => player.setCutaway(!player.cutaway)}>
            {open ?? ui.viewer.cutaway}
          </button>
        </>
      )}
      {children}
    </div>
  );
}
