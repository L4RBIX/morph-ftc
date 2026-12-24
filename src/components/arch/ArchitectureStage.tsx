"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { Scrub, Transport } from "@/components/kit/Scrub";
import { SceneBoundary, Stage, useWebgl, type StagePart } from "@/components/kit/Stage";
import stage from "@/components/kit/Stage.module.css";
import { usePlayer } from "@/components/kit/usePlayer";
import type { Architecture, ArchitectureId } from "@/content/types";
import s from "./arch.module.css";

const EnelScene = dynamic(() => import("@/three/EnelScene"), { ssr: false });

type Props = { id: ArchitectureId; name: string; thesis: string; parts: StagePart[]; stageNames: string[]; stageTexts: string[]; enel?: Architecture["enel"] };

export function ArchitectureStage(props: Props) {
  const { ui } = useLocale();
  const [cad, setCad] = useState(false);
  const webgl = useWebgl();
  return (
    <section className={s.hero} data-theme="light">
      <header className={s.title}>
        <h1 className="t-lg">{props.name}</h1>
        <p className="t-md fg-3">{props.thesis}</p>
      </header>
      {cad && props.enel ? <Cad group={props.enel} /> : <Concept {...props} />}
      <div className={s.kind}>
        <p className="t-note fg-2">{cad ? ui.viewer.cad : ui.viewer.concept}</p>
        {props.enel && webgl && (
          <div className={s.swap} role="group">
            <button type="button" aria-pressed={!cad} onClick={() => setCad(false)}>
              {ui.viewer.showConcept}
            </button>
            <button type="button" aria-pressed={cad} onClick={() => setCad(true)}>
              {ui.viewer.showCad}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function Concept({ id, name, parts, stageNames, stageTexts }: Props) {
  const { ui } = useLocale();
  const player = usePlayer();
  const [labels, setLabels] = useState(true);
  const [view, setView] = useState(0);
  return (
    <>
      <div className={s.view}>
        <Stage id={id} name={name} parts={parts} player={player} labels={labels} resetKey={view} priority />
      </div>
      <div className={s.controls}>
        <Transport player={player}>
          <button type="button" className={s.tool} aria-pressed={labels} onClick={() => setLabels(!labels)}>
            {ui.viewer.labels}
          </button>
          <button type="button" className={s.tool} onClick={() => setView((n) => n + 1)}>
            {ui.viewer.reset}
          </button>
        </Transport>
        <div>
          <p className={s.now} aria-live="polite">
            {stageTexts[player.stage]}
          </p>
          <Scrub player={player} stages={stageNames} />
        </div>
      </div>
      <ol className={s.partList}>
        {parts.map((p, i) => (
          <li key={p.id}>
            <span className="t-num">{i + 1}</span>
            <div>
              <b>{p.name}</b>
              <span>{p.note}</span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function Cad({ group }: { group: NonNullable<Architecture["enel"]> }) {
  const { ui } = useLocale();
  const player = usePlayer();
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const ready = useCallback(() => setState("ready"), []);
  const fail = useCallback(() => setState("failed"), []);
  return (
    <>
      <div className={s.view}>
        <div className={stage.stage} ref={box} data-state={state} data-labels="false">
          <SceneBoundary onError={fail}>
            <EnelScene className={stage.canvas} head={player.head} group={group} container={box} label={ui.viewer.cad} onReady={ready} />
          </SceneBoundary>
          {state !== "ready" && (
            <p className={stage.status} role="status">
              {state === "loading" ? ui.viewer.loading : ui.viewer.failed}
            </p>
          )}
        </div>
      </div>
      <div className={s.controls}>
        <Transport player={player} simple />
        <Scrub player={player} stages={[]} ends={ui.viewer.ends as [string, string]} />
      </div>
    </>
  );
}
