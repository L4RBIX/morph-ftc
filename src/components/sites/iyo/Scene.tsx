"use client";

import { invalidate } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { ArchitectureId } from "@/content/types";
import { MechanismModel } from "@/three/MechanismView";
import { loadMechanism } from "@/three/mechanisms";
import type { Mechanism, XYZ } from "@/three/parts";
import type { Playhead } from "@/three/playhead";
import { Studio, type StudioTone } from "@/three/Studio";

/** A single object on a flat ground. `explode` may be a live getter for scroll-driven scenes. */
export default function Scene({ id, tone, camera, target, explode = 0, scale = 1, className }: { id: ArchitectureId; tone: StudioTone; camera: XYZ; target: XYZ; explode?: number; scale?: number; className?: string }) {
  const [mech, setMech] = useState<Mechanism | null>(null);
  const head = useRef<Playhead>({ p: 0.5, explode, cutaway: 1 });
  useEffect(() => {
    head.current.explode = explode;
    invalidate();
  }, [explode]);
  useEffect(() => {
    let live = true;
    let made: Mechanism | null = null;
    loadMechanism[id]().then((m) => {
      if (!live) return m.dispose();
      made = m;
      setMech(m);
    });
    return () => {
      live = false;
      made?.dispose();
    };
  }, [id]);
  if (!mech) return null;
  return (
    <Studio className={className} label="Reference study object" tone={tone} camera={camera} target={target} scale={scale}>
      <MechanismModel mech={mech} head={head} />
    </Studio>
  );
}
