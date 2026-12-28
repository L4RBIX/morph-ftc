"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { ArchitectureId } from "@/content/types";
import { Director, type CameraLink, type Home, type View } from "./Director";
import { frame, SHAPE, type Frame } from "./frame";
import { Leaders } from "./Leaders";
import { MechanismModel } from "./MechanismView";
import { loadMechanism } from "./mechanisms";
import type { Mechanism } from "./parts";
import type { Playhead } from "./playhead";
import { Studio, type StudioTone } from "./Studio";

export type SceneProps = {
  mechanism: ArchitectureId;
  /** Unique per canvas, for linked cameras. */
  id: string;
  head: RefObject<Playhead>;
  container: RefObject<HTMLElement | null>;
  tone: StudioTone;
  label: string;
  className?: string;
  exploded?: boolean;
  view?: View;
  viewKey?: number;
  link?: RefObject<CameraLink>;
  drag?: boolean;
  zoom?: boolean;
  /** Share of the frame the model takes. Below 1 leaves room for labels. */
  scale?: number;
  onReady: () => void;
  onError: () => void;
};

/** One concept mechanism in the studio. Split from the page bundle, so three.js loads only here. */
export default function MechanismScene({ mechanism, id, head, container, tone, label, className, exploded = false, view = "hero", viewKey = 0, link, drag = true, zoom = true, scale = 0.8, onReady, onError }: SceneProps) {
  const [shown, setShown] = useState<{ mech: Mechanism; frame: Frame } | null>(null);
  const mech = shown?.mech;
  const report = useRef({ onReady, onError });
  useEffect(() => {
    report.current = { onReady, onError };
  });
  useEffect(() => {
    let live = true;
    let made: Mechanism | null = null;
    loadMechanism[mechanism]()
      .then((m) => {
        if (!live) return m.dispose();
        made = m;
        setShown({ mech: m, frame: frame(m, scale) });
      })
      .catch(() => live && report.current.onError());
    return () => {
      live = false;
      made?.dispose();
    };
  }, [mechanism, scale]);
  const home = useMemo<Home | null>(() => {
    if (!shown) return null;
    const { eye, at, lens } = shown.frame;
    const mirror = new THREE.Vector3(1, 1, -1);
    // A canvas narrower than the still zooms out by as much as the still shrinks.
    return { eye: eye.clone().multiply(mirror), at: at.clone().multiply(mirror), fov: (w, h) => THREE.MathUtils.radToDeg(2 * Math.atan(lens / Math.min(1, w / h / SHAPE))) };
  }, [shown]);
  const measure = useCallback(
    (apart: boolean) => {
      const box = new THREE.Box3();
      if (!mech) return box;
      const h = head.current;
      mech.update(h.p, apart ? 1 : 0, h.cutaway, h.tune);
      mech.root.updateWorldMatrix(true, true);
      box.setFromObject(mech.root);
      mech.update(h.p, h.explode, h.cutaway, h.tune);
      return box;
    },
    [mech, head],
  );
  if (!mech || !home) return null;
  return (
    <Studio key={mechanism} className={className} label={label} tone={tone} fit={0} camera={home.eye.toArray()} target={home.at.toArray()} onReady={() => requestAnimationFrame(() => report.current.onReady())}>
      {/* Mirrored left to right: drawings and robots all face the same way, and the open side is towards the viewer. */}
      <group scale={[1, 1, -1]}>
        <MechanismModel mech={mech} head={head} />
      </group>
      <Director home={home} measure={measure} view={view} viewKey={viewKey} subject={mechanism} whole exploded={exploded} link={link} id={id} zoom={zoom} drag={drag} />
      <Leaders container={container} anchor={mech.anchor} />
    </Studio>
  );
}
