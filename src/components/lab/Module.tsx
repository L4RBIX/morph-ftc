"use client";

import { useId, type ReactNode } from "react";
import { useLocale } from "@/components/kit/Locale";
import { formatNumber } from "@/lib/i18n";
import { count } from "@/lib/usage";
import s from "./lab.module.css";

/** Slider in the same language as the scrub line: hairline, brass carriage, live value. */
export function Dial({ label, value, min, max, step, unit, onChange, format }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  const { locale } = useLocale();
  const text = format ? format(value) : formatNumber(value, locale);
  return (
    <div className={s.dial} style={{ "--p": (value - min) / (max - min) } as React.CSSProperties}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id} className="t-num">
        {text}
        {unit && ` ${unit}`}
      </output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${text} ${unit ?? ""}`} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function Readout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.read}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Module({ id, title, formula, assumes, controls, readouts, verdict, figure, onReset }: { id: string; title: string; formula: string; assumes: string; controls: ReactNode; readouts: ReactNode; verdict: ReactNode; figure: ReactNode; onReset: () => void }) {
  const { ui } = useLocale();
  return (
    <section id={id} className={s.module} data-theme="light">
      <div className={s.figure}>{figure}</div>
      <div className={s.panel}>
        <h2 className="t-lg">{title}</h2>
        <p className={s.verdict} role="status">
          {verdict}
        </p>
        <dl className={s.reads}>{readouts}</dl>
        <div className={s.controls} onPointerUp={() => count("lab_use", id)}>
          {controls}
        </div>
        <button type="button" className={`${s.reset} lk`} onClick={onReset}>
          {ui.lab.reset}
        </button>
        <details className={s.notes}>
          <summary>{ui.lab.ideal}</summary>
          <p className="t-num">{formula.split("     ").map((f) => <span key={f}>{f}</span>)}</p>
          <p>{assumes}</p>
        </details>
      </div>
    </section>
  );
}
