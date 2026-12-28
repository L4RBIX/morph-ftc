"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/kit/Locale";
import { Scrub, Transport } from "@/components/kit/Scrub";
import { Stage, type StagePart, type Subject } from "@/components/kit/Stage";
import { Tuner, TuneReadout } from "@/components/kit/Tuner";
import { useFullscreen } from "@/components/kit/useFullscreen";
import { usePlayer } from "@/components/kit/usePlayer";
import { Views } from "@/components/kit/Views";
import { pairHref, type Look, type Question } from "@/lib/address";
import { count } from "@/lib/usage";
import { cameraLink } from "@/three/Director";
import type { Fit } from "@/three/robot/still";
import s from "./compare.module.css";

export type Side = {
  id: string;
  name: string;
  thesis: string;
  /** Whose CAD this is, or that it is a drawing of a principle. */
  kind: string;
  subject: Subject;
  parts: StagePart[];
  stages: string[];
  fit?: Fit;
};
export type QuestionChoice = { id: Question; name: string; stages: string[]; options: { id: string; name: string; real: boolean }[] };
type Props = { a: Side; b: Side; question: QuestionChoice; questions: QuestionChoice[]; look: Look };

const PHONE = "(max-width: 760px), (max-height: 480px) and (min-aspect-ratio: 1/1)";
const onPhone = (changed: () => void) => {
  const m = matchMedia(PHONE);
  m.addEventListener("change", changed);
  return () => m.removeEventListener("change", changed);
};

/** Two robots or mechanisms, one playhead, one pair of cameras. */
export function Compare({ a, b, question, questions, look }: Props) {
  const { locale, ui } = useLocale();
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const player = usePlayer(() => count("comparison_complete", `${a.id}:${b.id}`), { p: look.t, explode: look.apart ? 1 : 0, cutaway: look.open || question.id !== "robots" ? 1 : 0, tune: look.tune });
  const full = useFullscreen(root);
  // Seven numbers cover a robot the size of a phone's half screen. There they wait for the Labels button.
  const phone = useSyncExternalStore(onPhone, () => matchMedia(PHONE).matches, () => false);
  const [asked, setAsked] = useState<boolean | null>(null);
  const labels = asked ?? !phone;
  const [view, setView] = useState({ name: look.view, key: 0 });
  const [linked, setLinked] = useState(true);
  const link = useRef(cameraLink());
  const [show, setShow] = useState(look.show);
  const [copied, setCopied] = useState(false);
  const go = useCallback((q: Question, x: string, y: string) => router.replace(pairHref(locale, q, x, y), { scroll: false }), [router, locale]);
  const whole = question.id === "robots";
  // Only mechanisms both robots have can be picked out, or there would be nothing to compare.
  const shared = whole ? a.parts.filter((p) => b.parts.some((o) => o.id === p.id)) : [];
  const only = shared.some((p) => p.id === show) ? show : "";

  const pick = (side: "a" | "b", id: string) => {
    // Picking what already stands on the other side swaps them.
    if (side === "a") go(question.id, id, id === b.id ? a.id : b.id);
    else go(question.id, id === a.id ? b.id : a.id, id);
  };
  const ask = (id: string) => {
    const next = questions.find((q) => q.id === id)!;
    // Real examples are kept when they can answer the new question too.
    const keep = [a.id, b.id].filter((x) => next.options.some((o) => o.id === x));
    const rest = next.options.map((o) => o.id).filter((x) => !keep.includes(x));
    const [x, y] = [...keep, ...rest];
    go(next.id, x, y);
  };
  const share = async () => {
    const at: Look = { t: player.head.current.p, view: view.name, apart: player.explode, open: player.cutaway && whole, show: only, tune: player.tune };
    try {
      await navigator.clipboard.writeText(location.origin + pairHref(locale, question.id, a.id, b.id, at));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const list = (o: QuestionChoice["options"]) =>
    o.map((x) => (
      <option key={x.id} value={x.id}>
        {x.name}
      </option>
    ));

  return (
    <section ref={root} className={s.compare} data-theme="light">
      <h1 className="vh">{`${ui.compare.title}: ${a.name}, ${b.name}`}</h1>
      <div className={s.question}>
        <label>
          <span className="vh">{ui.compare.family}</span>
          <select value={question.id} onChange={(e) => ask(e.target.value)}>
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </select>
        </label>
        {shared.length > 0 && (
          <label className={s.show}>
            <span>{ui.compare.show}</span>
            <select value={only} onChange={(e) => setShow(e.target.value)}>
              <option value="">{ui.compare.all}</option>
              {shared.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className={s.cameras}>
          <Views view={view.name} onView={(v) => setView((o) => ({ name: v, key: o.key + 1 }))} />
          <button
            type="button"
            className={s.tool}
            aria-pressed={linked}
            onClick={() => {
              link.current.on = !linked;
              setLinked(!linked);
            }}
          >
            {ui.compare.link}
          </button>
        </div>
      </div>
      <div className={s.sides}>
        {([["a", a, ui.compare.left], ["b", b, ui.compare.right]] as const).map(([side, x, label]) => (
          <div key={side} className={s.side} data-theme={side === "a" ? "light" : "dark"}>
            <div className={s.name}>
              <label>
                <span className="vh">{label}</span>
                <select value={x.id} data-long={x.name.length > 22} onChange={(e) => pick(side, e.target.value)}>
                  {whole ? (
                    list(question.options)
                  ) : (
                    <>
                      <optgroup label={ui.compare.principles}>{list(question.options.filter((o) => !o.real))}</optgroup>
                      {question.options.some((o) => o.real) && <optgroup label={ui.compare.real}>{list(question.options.filter((o) => o.real))}</optgroup>}
                    </>
                  )}
                </select>
              </label>
              <p className="fg-2">{x.thesis}</p>
              <p className={`${s.kind} t-note fg-3`}>{x.kind}</p>
            </div>
            <div className={s.view}>
              <Stage
                key={x.id}
                subject={"robot" in x.subject && whole ? { robot: x.subject.robot, focus: only ? [only] : null } : x.subject}
                id={`${side}-${x.id}`}
                name={x.name}
                kind={x.kind}
                parts={only ? x.parts.filter((p) => p.id === only) : x.parts}
                player={player}
                labels={labels}
                tone={side === "a" ? "light" : "dark"}
                view={view.name}
                viewKey={view.key}
                link={link}
                fit={x.fit}
                compact
                priority
              />
            </div>
            <div className={s.now}>
              <p aria-live="polite">{x.stages[player.stage]}</p>
              {"concept" in x.subject && <TuneReadout id={x.subject.concept} tune={player.tune} />}
              <ol className={s.legend} data-on={labels}>
                {[...x.parts].sort((p, q) => (p.n ?? 0) - (q.n ?? 0)).map((p, i) => (
                  <li key={p.id} title={p.note} data-off={!!only && p.id !== only}>
                    <b>{p.n ?? i + 1}</b> {p.name}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
      <div className={s.controls}>
        <Scrub player={player} stages={question.stages} />
        <div className={s.tools}>
          <Transport player={player} open={whole ? ui.viewer.open : undefined}>
            <button type="button" className={s.tool} aria-pressed={labels} onClick={() => setAsked(!labels)}>
              {ui.viewer.labels}
            </button>
          </Transport>
          <div className={s.right}>
            <button type="button" className={s.tool} onClick={() => go(question.id, b.id, a.id)}>
              {ui.compare.swap}
            </button>
            <button type="button" className={s.tool} onClick={share} aria-live="polite">
              {copied ? ui.compare.copied : ui.compare.share}
            </button>
            {full.can && (
              <button type="button" className={s.tool} aria-pressed={full.on} onClick={full.toggle}>
                {ui.viewer.fullscreen}
              </button>
            )}
          </div>
        </div>
      </div>
      <Tuner ids={[a, b].flatMap((x) => ("concept" in x.subject ? [x.subject.concept] : []))} player={player} />
    </section>
  );
}
