"use client";

import { useProgress } from "@react-three/drei";
import { invalidate, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Enel, ENEL_FINE, ENEL_LOW, restPose, type EnelGroup, type EnelPose } from "./Enel";
import { Leaders, type AnchorGetter } from "./Leaders";
import type { XYZ } from "./parts";
import { Studio } from "./Studio";

type Key = { cam: XYZ; at: XYZ; zoom: number; explode: number; lift: number; turret: number; focus: EnelGroup | null; shift: number };

/** One pose per chapter. Key 0 is the hero, key 1 the whole robot apart, then one per group. */
export const KEYS: Key[] = [
  { cam: [8.4, 2.3, 7.6], at: [0, 1.62, 0], zoom: 0.8, explode: 0, lift: 0, turret: 0, focus: null, shift: 0.1 },
  { cam: [8.0, 4.6, 9.4], at: [0.3, 2.75, 0], zoom: 0.64, explode: 1, lift: 0, turret: 0, focus: null, shift: 0.75 },
  { cam: [6.4, 2.6, 9.8], at: [0, 0.9, 0], zoom: 0.76, explode: 1, lift: 0, turret: 0, focus: "drivetrain", shift: 0.95 },
  { cam: [10.6, 2.8, 5.4], at: [2.2, 1.6, 0], zoom: 0.68, explode: 1, lift: 0.55, turret: 0, focus: "intake", shift: 0.15 },
  { cam: [6.8, 5.2, 8.2], at: [1.2, 2.5, 0], zoom: 0.86, explode: 1, lift: 0.55, turret: 0, focus: "feed", shift: 1.2 },
  { cam: [5.6, 6.0, 9.0], at: [-0.6, 4.7, 0], zoom: 1.15, explode: 1, lift: 0.2, turret: 0.9, focus: "turret", shift: 1 },
  { cam: [6.6, 6.2, 7.2], at: [-0.5, 5.5, 0], zoom: 1.35, explode: 1, lift: 0, turret: 0.35, focus: "shooter", shift: 1.2 },
];
export const CHAPTERS = KEYS.length - 1;

const ease = (t: number) => t * t * (3 - 2 * t);
/** Hold each pose for a while, then travel. Reading time sits between moves. */
const plateau = (t: number) => {
  const i = Math.min(CHAPTERS - 1, Math.floor(t));
  return i + ease(Math.min(1, Math.max(0, (t - i - 0.22) / 0.56)));
};

function Rig({ goal, pose, reduced, onChapter, onSettle }: { goal: RefObject<number>; pose: RefObject<EnelPose>; reduced: boolean; onChapter: (i: number) => void; onSettle: (on: boolean) => void }) {
  const settled = useRef(true);
  const now = useRef(0);
  const last = useRef(-1);
  const v = useRef({ cam: new THREE.Vector3(), at: new THREE.Vector3(), b: new THREE.Vector3() });
  const size = useThree((s) => s.size);
  useFrame(({ camera }, delta) => {
    const want = reduced ? Math.round(goal.current) : plateau(goal.current);
    const gap = want - now.current;
    // Critically damped follow, independent of frame rate.
    now.current = reduced || Math.abs(gap) < 0.0005 ? want : now.current + gap * (1 - Math.exp(-Math.min(delta, 0.25) * 7));
    const t = now.current;
    const i = Math.min(CHAPTERS - 1, Math.floor(t));
    const f = t - i;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const mix = (x: number, y: number) => x + (y - x) * f;
    const { cam, at, b: tmp } = v.current;
    cam.set(...a.cam).lerp(tmp.set(...b.cam), f);
    at.set(...a.at).lerp(tmp.set(...b.at), f);
    camera.position.copy(cam);
    camera.lookAt(at);
    const c = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const narrow = aspect < 1;
    const shift = mix(a.shift, b.shift);
    // Text sits left on wide screens and below on narrow ones, so the robot moves the other way.
    c.zoom = mix(a.zoom, b.zoom) * (narrow ? Math.max(0.36, aspect / 1.2) : Math.min(1, aspect / 1.5));
    c.setViewOffset(size.width, size.height, narrow ? 0 : -shift * 0.17 * size.width, narrow ? (0.03 + shift * 0.13) * size.height : -0.112 * size.height * (1 - Math.min(1, t)), size.width, size.height);
    const near = b.focus && f > 0.5 ? b.focus : a.focus;
    Object.assign(pose.current, { explode: mix(a.explode, b.explode), lift: mix(a.lift, b.lift), turret: mix(a.turret, b.turret), spin: t * 5, focus: f > 0.5 ? b.focus : near });
    const chapter = Math.round(t);
    if (chapter !== last.current) {
      last.current = chapter;
      onChapter(chapter);
    }
    const still = Math.abs(now.current - want) < 0.01;
    if (still !== settled.current) {
      settled.current = still;
      onSettle(still);
    }
    if (now.current !== want) invalidate();
  }, -1);
  return null;
}

export default function StoryScene({ goal, container, className, label, onChapter, onSettle, onReady, onLoad }: { goal: RefObject<number>; container: RefObject<HTMLElement | null>; className?: string; label: string; onChapter: (i: number) => void; onSettle: (on: boolean) => void; onReady: () => void; onLoad: (p: number) => void }) {
  const pose = useRef<EnelPose>(restPose());
  const [anchor, setAnchor] = useState<{ get: AnchorGetter } | null>(null);
  const progress = useProgress((s) => s.progress);
  useEffect(() => onLoad(progress / 100), [progress, onLoad]);
  const onRig = useCallback(
    (get: AnchorGetter) => {
      setAnchor({ get });
      requestAnimationFrame(() => requestAnimationFrame(onReady));
    },
    [onReady],
  );
  const phone = matchMedia("(pointer: coarse), (max-width: 860px)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Studio className={className} label={label} tone="dark" camera={KEYS[0].cam} target={KEYS[0].at} fov={25} fit={0} shadowScale={14}>
      <Rig goal={goal} pose={pose} reduced={reduced} onChapter={onChapter} onSettle={onSettle} />
      <Suspense fallback={null}>
        <Enel pose={pose} url={phone ? ENEL_LOW : ENEL_FINE} onRig={onRig} />
      </Suspense>
      {anchor && <Leaders container={container} anchor={anchor.get} />}
    </Studio>
  );
}
