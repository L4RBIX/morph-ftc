"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { ArchitectureId } from "@/content/types";
import type { StudioTone } from "@/three/Studio";
import { useLocale } from "./Locale";
import s from "./Stage.module.css";
import type { Player } from "./usePlayer";

const MechanismScene = dynamic(() => import("@/three/MechanismScene"), { ssr: false });

let webgl: boolean | undefined;
/** Checked once per page load. The test context is released straight away. */
function hasWebgl() {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}
const never = () => () => {};
export const useWebgl = () => useSyncExternalStore(never, hasWebgl, () => true);

/** Keeps a WebGL failure inside its frame. */
export class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export type StagePart = { id: string; name: string; note: string };

export function Stage({
  id,
  name,
  parts,
  player,
  tone = "light",
  labels = true,
  orbit = true,
  compact = false,
  priority = false,
  resetKey,
  children,
}: {
  id: ArchitectureId;
  name: string;
  parts: StagePart[];
  player: Player;
  tone?: StudioTone;
  labels?: boolean;
  orbit?: boolean;
  /** Smaller label area, for two stages side by side. */
  compact?: boolean;
  priority?: boolean;
  resetKey?: number;
  children?: ReactNode;
}) {
  const { ui } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const supported = useWebgl();
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [tries, setTries] = useState(0);
  const ready = useCallback(() => setState("ready"), []);
  const fail = useCallback(() => setState("failed"), []);
  return (
    <div className={s.stage} ref={box} data-state={supported ? state : "off"} data-labels={labels} data-compact={compact}>
      <Image className={s.poster} src={`/posters/${id}.webp`} alt="" width={1200} height={900} priority={priority} sizes={compact ? "50vw" : "80vw"} />
      {supported && state !== "failed" && (
        <SceneBoundary key={tries} onError={fail}>
          <MechanismScene className={s.canvas} id={id} head={player.head} container={box} tone={tone} orbit={orbit} resetKey={resetKey} fit={compact ? 1.25 : 1.3} scale={compact ? 0.82 : 0.8} label={`${name}. ${ui.viewer.concept}`} onReady={ready} onError={fail} />
        </SceneBoundary>
      )}
      <svg className={s.leaders} aria-hidden="true">
        {parts.map((p, i) => (
          <g key={p.id}>
            <path data-line={p.id} />
            <g data-dot={p.id}>
              <circle r="3" />
              <text y="4">{i + 1}</text>
            </g>
          </g>
        ))}
      </svg>
      <div className={s.area} data-leader-area>
        {parts.map((p) => (
          <div key={p.id} className={s.label} data-leader={p.id}>
            <b>{p.name}</b>
            <span>{p.note}</span>
          </div>
        ))}
      </div>
      {supported && state === "loading" && (
        <p className={s.status} role="status">
          {ui.viewer.loading}
        </p>
      )}
      {(!supported || state === "failed") && (
        <div className={s.status} role="alert">
          <p>{supported ? ui.viewer.failed : ui.viewer.noWebgl}</p>
          {supported && (
            <button
              type="button"
              className="btn"
              data-quiet
              onClick={() => {
                setTries((n) => n + 1);
                setState("loading");
              }}
            >
              {ui.viewer.retry}
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
