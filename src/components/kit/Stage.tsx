"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useRef, useState, type ReactNode, type RefObject } from "react";
import type { ArchitectureId, Family } from "@/content/types";
import { allowSlow, useWebgl } from "@/lib/gl";
import type { CameraLink, View } from "@/three/Director";
import type { StudioTone } from "@/three/Studio";
import { alone, STILL, type Fit } from "@/three/robot/still";
import { useLocale } from "./Locale";
import s from "./Stage.module.css";
import type { Player } from "./usePlayer";

const MechanismScene = dynamic(() => import("@/three/MechanismScene"), { ssr: false });
const RobotScene = dynamic(() => import("@/three/robot/RobotScene"), { ssr: false });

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

/** `n` is the number at its pin, when it has to match another stage. */
export type StagePart = { id: string; name: string; note: string; n?: number };

/** What stands on the stage: a team's own CAD, or a model drawn to explain a principle. */
export type Subject = { robot: string; focus?: readonly string[] | null; family?: Family } | { concept: ArchitectureId };

type Props = {
  subject: Subject;
  /** Unique on the page. */
  id: string;
  name: string;
  /** Says what the viewer is looking at: whose CAD, or that it is a concept. */
  kind: string;
  parts: StagePart[];
  player: Player;
  tone?: StudioTone;
  labels?: boolean;
  drag?: boolean;
  zoom?: boolean;
  /** Numbers instead of written labels, for two stages side by side. */
  compact?: boolean;
  priority?: boolean;
  view?: View;
  viewKey?: number;
  link?: RefObject<CameraLink>;
  /** How large the photograph and the live robot stand, to keep one scale with a neighbour. Alone, a robot fills the stage. */
  fit?: Fit;
  fine?: boolean;
  children?: ReactNode;
};

/**
 * One robot or mechanism. The photograph is there first; the live model takes its place, from the same camera,
 * once it has loaded. Loading shows as the datum line filling along the bottom edge, clear of every caption.
 */
export function Stage({ subject, id, name, kind, parts, player, tone = "light", labels = true, drag = true, zoom = true, compact = false, priority = false, view, viewKey, link, fit, fine, children }: Props) {
  const { ui } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const gl = useWebgl();
  const supported = gl === "on";
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [tries, setTries] = useState(0);
  const ready = useCallback(() => setState("ready"), []);
  const fail = useCallback(() => setState("failed"), []);
  const progress = useCallback((v: number) => box.current?.style.setProperty("--load", v.toFixed(3)), []);
  const robot = "robot" in subject ? subject : null;
  const [across, up] = robot ? (fit ?? alone(robot.robot)) : [0, 0];
  const shared = { className: s.canvas, id, head: player.head, container: box, tone, drag, zoom, exploded: player.explode, view, viewKey, link, label: `${name}. ${kind}`, onReady: ready, onError: fail };
  return (
    <div className={s.stage} ref={box} data-state={supported ? state : "off"} data-labels={labels} data-compact={compact} data-robot={!!robot} style={robot ? ({ "--across": across, "--up": up, "--shape": STILL[robot.robot].size.join(" / ") } as React.CSSProperties) : undefined}>
      {robot ? (
        <Image className={s.photo} data-part={!!robot.focus} src={`/robots/${robot.robot}/front.webp`} alt="" width={2000} height={1375} priority={priority} sizes={compact ? "50vw" : "90vw"} />
      ) : (
        <Image className={s.poster} src={`/posters/${(subject as { concept: string }).concept}.webp`} alt="" width={1200} height={900} priority={priority} sizes={compact ? "50vw" : "80vw"} />
      )}
      {supported && state !== "failed" && (
        <SceneBoundary key={tries} onError={fail}>
          {robot ? (
            <RobotScene {...shared} slug={robot.robot} focus={robot.focus} family={robot.family} fit={fit} fine={fine} onProgress={progress} />
          ) : (
            <MechanismScene {...shared} mechanism={(subject as { concept: ArchitectureId }).concept} />
          )}
        </SceneBoundary>
      )}
      <svg className={s.leaders} aria-hidden="true">
        {parts.map((p, i) => (
          <g key={p.id}>
            <path data-line={p.id} />
            <g data-dot={p.id}>
              <circle r="3" />
              <text y="4">{p.n ?? i + 1}</text>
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
      <span className={s.load} aria-hidden="true" />
      <p className="vh" role="status">
        {supported && state === "loading" ? ui.viewer.loading : ""}
      </p>
      {(!supported || state === "failed") && (
        <div className={s.trouble} role="alert">
          <p>{supported ? ui.viewer.failed : gl === "slow" ? ui.viewer.slow : ui.viewer.noWebgl}</p>
          {gl === "slow" && (
            <button type="button" className="btn" data-quiet onClick={allowSlow}>
              {ui.viewer.anyway}
            </button>
          )}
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
