"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { ArchitectureId } from "@/content/types";
import { Leaders } from "./Leaders";
import { MechanismModel } from "./MechanismView";
import { loadMechanism } from "./mechanisms";
import type { Mechanism } from "./parts";
import type { Playhead } from "./playhead";
import { Studio, type StudioTone } from "./Studio";

export type SceneProps = {
  id: ArchitectureId;
  head: RefObject<Playhead>;
  container: RefObject<HTMLElement | null>;
  tone: StudioTone;
  label: string;
  className?: string;
  orbit?: boolean;
  /** Bump to put the camera back where it started. */
  resetKey?: number;
  fit?: number;
  scale?: number;
  onReady: () => void;
  onError: () => void;
};

/** One mechanism in the studio. Split from the page bundle, so three.js loads only here. */
export default function MechanismScene({ id, head, container, tone, label, className, orbit = true, resetKey = 0, fit, scale, onReady, onError }: SceneProps) {
  const [mech, setMech] = useState<Mechanism | null>(null);
  const report = useRef({ onReady, onError });
  useEffect(() => {
    report.current = { onReady, onError };
  });
  useEffect(() => {
    let live = true;
    let made: Mechanism | null = null;
    loadMechanism[id]()
      .then((m) => {
        if (!live) return m.dispose();
        made = m;
        setMech(m);
      })
      .catch(() => live && report.current.onError());
    return () => {
      live = false;
      made?.dispose();
    };
  }, [id]);
  if (!mech) return null;
  return (
    <Studio
      key={`${id}-${resetKey}`}
      className={className}
      label={label}
      tone={tone}
      orbit={orbit}
      zoom={orbit}
      fit={fit}
      scale={scale}
      camera={mech.view.camera}
      target={mech.view.target}
      onReady={() => requestAnimationFrame(() => report.current.onReady())}
    >
      <MechanismModel mech={mech} head={head} />
      <Leaders container={container} anchor={mech.anchor} />
    </Studio>
  );
}
