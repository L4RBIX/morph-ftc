"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { Scrub, Transport } from "@/components/kit/Scrub";
import { Stage, type StagePart } from "@/components/kit/Stage";
import { usePlayer } from "@/components/kit/usePlayer";
import { Tuner, TuneReadout } from "@/components/kit/Tuner";
import { Views } from "@/components/kit/Views";
import { INSPECT, inspectionBench } from "@/content/inspection";
import { requestDraw } from "@/three/playhead";
import { hang } from "@/lib/optical";
import type { ArchitectureId, Family } from "@/content/types";
import type { View } from "@/three/Director";
import s from "./arch.module.css";

/** A real robot that uses this mechanism, and which of its parts to look at. */
export type Example = { slug: string; name: string; kind: string; focus: string[]; parts: StagePart[] };
type Props = { id: ArchitectureId; family: Family; name: string; thesis: string; parts: StagePart[]; stageNames: string[]; stageTexts: string[]; examples: Example[] };

/** The mechanism on a team's own robot where one exists, and the principle drawn on its own beside it. */
export function ArchitectureStage({ id, family, name, thesis, parts, stageNames, stageTexts, examples }: Props) {
  const { locale, ui } = useLocale();
  const player = usePlayer();
  const [shown, setShown] = useState(inspectionBench(id) ? "" : examples[0]?.slug ?? "");
  const [highlight, setHighlight] = useState("");
  const [removed, setRemoved] = useState(false);
  const [wanted, setLabels] = useState<boolean | null>(null);
  const [view, setView] = useState<{ name: View; key: number }>({ name: "hero", key: 0 });
  const real = examples.find((e) => e.slug === shown);
  const list = real?.parts ?? parts;
  // A real robot drives all over the floor, and would pass under its only label.
  const labels = wanted ?? !(real && family === "drivetrain");
  return (
    <section className={s.hero} data-theme="light">
      <header className={s.title}>
        <h1 className="t-lg" style={hang(name)}>{name}</h1>
        <p className="t-md fg-3">{thesis}</p>
      </header>
      <div className={s.view}>
        <Stage
          key={shown || id}
          subject={real ? { robot: real.slug, focus: real.focus, family } : { concept: id }}
          id={shown || id}
          name={real ? `${name}, ${real.name}` : name}
          kind={real?.kind ?? ui.viewer.concept}
          parts={list}
          player={player}
          labels={labels}
          view={view.name}
          viewKey={view.key}
          priority
          fine
        />
      </div>
      <div className={s.kind}>
        {examples.length > 1 && (
          <select className={s.pick} aria-label={ui.arch.shownOn} value={shown} onChange={(e) => setShown(e.target.value)}>
            {examples.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.name}
              </option>
            ))}
            <option value="">{ui.arch.principle}</option>
          </select>
        )}
        {examples.length === 1 && (
          <div className={s.swap} role="group" aria-label={ui.arch.shownOn}>
            {examples.map((e) => (
              <button key={e.slug} type="button" aria-pressed={shown === e.slug} onClick={() => setShown(e.slug)}>
                {e.name}
              </button>
            ))}
            <button type="button" aria-pressed={!real} onClick={() => setShown("")}>
              {ui.arch.principle}
            </button>
          </div>
        )}
        <p className="t-note fg-2">
          {real ? real.kind : ui.viewer.concept}
          {real && (
            <>
              {". "}
              <Link className="lk" href={`/${locale}/robots/${real.slug}`}>
                {ui.arch.wholeRobot}
              </Link>
            </>
          )}
        </p>
      </div>
      <div className={s.controls}>
        <div className={s.toolbox}>
          <Transport player={player} open={real ? ui.viewer.open : undefined}>
            <button type="button" className={s.tool} aria-pressed={labels} onClick={() => setLabels(!labels)}>
              {ui.viewer.labels}
            </button>
          </Transport>
          <div className={s.inspection}>
            <Views view={view.name} onView={(v) => setView((o) => ({ name: v, key: o.key + 1 }))} />
            {!real && inspectionBench(id) && (
              <>
                <select aria-label={INSPECT.highlight[locale]} value={highlight} onChange={e => {
                  player.head.current.highlight = e.target.value;
                  setHighlight(e.target.value);
                  requestDraw();
                }}>
                  <option value="">{INSPECT.highlight[locale]}</option>
                  {parts.map(part => <option key={part.id} value={part.id}>{part.name}</option>)}
                </select>
                <button type="button" className={s.tool} aria-pressed={removed} onClick={() => {
                  player.head.current.panelOff = !removed;
                  setRemoved(!removed);
                  requestDraw();
                }}>{(removed ? INSPECT.restore : INSPECT.panel)[locale]}</button>
              </>
            )}
          </div>
        </div>
        <div>
          <p className={s.now} aria-live="polite">
            {stageTexts[player.stage]}
          </p>
          <Scrub player={player} stages={stageNames} />
        </div>
      </div>
      {!real && (
        <Tuner ids={[id]} player={player}>
          <TuneReadout id={id} tune={player.tune} />
        </Tuner>
      )}
      <ol className={s.partList}>
        {list.map((p, i) => (
          <li key={p.id}>
            <span className="t-num">{i + 1}</span>
            <div>
              <b>{p.name}</b>
              <span>{p.note}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
