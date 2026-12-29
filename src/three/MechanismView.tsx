"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import type { Mechanism } from "./parts";
import type { Playhead } from "./playhead";

export type { Playhead };

/** Draws a mechanism at the current playhead and redraws only when it moves. */
export function MechanismModel({ mech, head }: { mech: Mechanism; head: RefObject<Playhead> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [mech, invalidate]);
  useFrame(() => {
    const h = head.current;
    mech.update(h.p, h.explode, h.cutaway, h.tune);
    mech.inspect(h.highlight, h.panelOff);
  });
  return <primitive object={mech.root} />;
}
