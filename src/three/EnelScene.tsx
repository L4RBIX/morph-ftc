"use client";

import { useFrame } from "@react-three/fiber";
import { Suspense, useCallback, useRef, useState, type RefObject } from "react";
import type * as THREE from "three";
import { Enel, ENEL_FINE, ENEL_LOW, restPose, type EnelGroup, type EnelPose } from "./Enel";
import { Leaders, type AnchorGetter } from "./Leaders";
import type { Playhead } from "./playhead";
import { Studio } from "./Studio";

function Drive({ head, pose, group }: { head: RefObject<Playhead>; pose: RefObject<EnelPose>; group: EnelGroup }) {
  useFrame(() => {
    const p = head.current.p;
    Object.assign(pose.current, { explode: p * p * (3 - 2 * p), focus: p > 0.02 ? group : null });
  }, -1);
  return null;
}

/** The team's own robot, coming apart around one group. */
export default function EnelScene({ head, group, container, className, label, onReady }: { head: RefObject<Playhead>; group: EnelGroup; container: RefObject<HTMLElement | null>; className?: string; label: string; onReady: () => void }) {
  const pose = useRef<EnelPose>(restPose());
  const [anchor, setAnchor] = useState<{ get: AnchorGetter } | null>(null);
  const onRig = useCallback(
    (get: (id: string, out: THREE.Vector3) => boolean) => {
      setAnchor({ get });
      requestAnimationFrame(onReady);
    },
    [onReady],
  );
  const phone = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse), (max-width: 860px)").matches;
  return (
    <Studio className={className} label={label} tone="light" orbit zoom camera={[8.2, 4.6, 8.8]} target={[0, 1.6, 0]} fov={25} scale={0.86} shadowScale={14}>
      <Drive head={head} pose={pose} group={group} />
      <Suspense fallback={null}>
        <Enel pose={pose} url={phone ? ENEL_LOW : ENEL_FINE} onRig={onRig} />
      </Suspense>
      {anchor && <Leaders container={container} anchor={anchor.get} />}
    </Studio>
  );
}
