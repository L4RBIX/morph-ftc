"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Leaders } from "./Leaders";
import { requestDraw } from "./playhead";
import { Balls } from "./robot/Balls";
import { modelUrl } from "./robot/config";
import { loadRobot, releaseGpu } from "./robot/load";
import { MOTIONS, SETUP } from "./robot/moves";
import { seg } from "./robot/moves/common";
import { RobotRig, SCALE } from "./robot/Rig";
import { STILL, stillWidth } from "./robot/still";
import { Studio } from "./Studio";

type P3 = [front: number, left: number, up: number];
/** One chapter: where the camera stands (degrees; metres in the robot frame), what it frames, how the robot is shown. */
type Key = { az: number; el: number; look: P3; size: [wide: number, high: number]; apart: number; open: number; focus: readonly string[] | null };

const { eye, at } = STILL["enel-32717"];
const from: P3 = [eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]];
const reach = Math.hypot(...from);

/**
 * The robot comes apart once, goes back together, and then runs one cycle while the page scrolls.
 * Key 0 is the camera of the photograph, so the photograph can hand over to the live model.
 */
export const KEYS: Key[] = [
  { az: THREE.MathUtils.radToDeg(Math.atan2(from[1], from[0])), el: THREE.MathUtils.radToDeg(Math.asin(from[2] / reach)), look: at, size: [1, 1], apart: 0, open: 0, focus: null },
  { az: 40, el: 15, look: [0.03, 0, 0.45], size: [1.16, 0.98], apart: 1, open: 0, focus: null },
  { az: 47, el: 27, look: [0, 0, 0.15], size: [1.16, 0.64], apart: 1, open: 0, focus: ["drivetrain"] },
  { az: 16, el: 9, look: [0.06, 0, 0.15], size: [0.54, 0.42], apart: 0, open: 0, focus: ["intake"] },
  { az: 78, el: 5, look: [0.005, 0, 0.16], size: [0.56, 0.38], apart: 0, open: 1, focus: ["feed", "intake"] },
  { az: -40, el: 27, look: [-0.02, 0, 0.2], size: [0.56, 0.44], apart: 0, open: 0, focus: ["turret"] },
  { az: 7, el: 17, look: [-0.05, -0.03, 0.262], size: [0.49, 0.42], apart: 0, open: 0, focus: ["shooter", "turret"] },
];
export const CHAPTERS = KEYS.length - 1;
/** Scroll position (in chapters) to progress through the robot's cycle. */
const CYCLE: [t: number, p: number][] = [[2.62, 0], [3.4, 0.13], [4.45, 0.4], [5.4, 0.63], [6, 0.86]];
const cycleAt = (t: number) => {
  for (let i = 1; i < CYCLE.length; i++) {
    const [[t0, p0], [t1, p1]] = [CYCLE[i - 1], CYCLE[i]];
    if (t <= t1) return p0 + (p1 - p0) * Math.max(0, (t - t0) / (t1 - t0));
  }
  return CYCLE[CYCLE.length - 1][1];
};

const ease = (t: number) => t * t * (3 - 2 * t);
/** Hold each pose for a while, then travel. Reading time sits between moves. */
const plateau = (t: number) => {
  const i = Math.min(CHAPTERS - 1, Math.floor(t));
  return i + ease(Math.min(1, Math.max(0, (t - i - 0.22) / 0.56)));
};

type Cast = { rig: RobotRig; balls: Balls };
/** Light from all around in the pale studio, over the dark one. */
const PALE = 0.45;
const spot = new THREE.Vector3();
const nothing = () => {};

type RigProps = {
  slug: string;
  cast: Cast;
  goal: RefObject<number>;
  photo: RefObject<HTMLElement | null>;
  container: RefObject<HTMLElement | null>;
  reduced: boolean;
  onChapter: (i: number) => void;
  onSettle: (on: boolean) => void;
  onLive: (on: boolean) => void;
};

function Actor({ slug, cast, goal, photo, container, reduced, onChapter, onSettle, onLive }: RigProps) {
  const { rig, balls } = cast;
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const invalidate = useThree((s) => s.invalidate);
  const lamp = useRef<THREE.AmbientLight>(null);
  const state = useRef({ t: 0, cycle: 0, chapter: -1, settled: true, live: false });
  /** A hand on the robot adds to the camera's own angle. It fades as the page moves on. */
  const hand = useRef({ az: 0, el: 0, held: false });
  /** Where the photograph lies on this canvas: middle and width in pixels. */
  const frame = useRef({ x: 0, y: 0, w: 1 });

  useEffect(() => {
    const place = () => {
      const r = photo.current?.getBoundingClientRect();
      const c = container.current?.getBoundingClientRect();
      if (r && c) frame.current = { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2, w: r.width };
      invalidate();
    };
    place();
    document.fonts?.ready.then(place);
  }, [size, photo, container, invalidate]);

  useEffect(() => {
    const box = container.current;
    if (!box) return;
    let last = [0, 0];
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("a, button")) return;
      last = [e.clientX, e.clientY];
      hand.current.held = true;
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    };
    const move = (e: PointerEvent) => {
      const h = hand.current;
      h.az -= (e.clientX - last[0]) * 0.32;
      // A finger moving up or down scrolls the page.
      if (e.pointerType === "mouse") h.el = THREE.MathUtils.clamp(h.el + (e.clientY - last[1]) * 0.18, -10, 45);
      last = [e.clientX, e.clientY];
      invalidate();
    };
    const up = () => {
      hand.current.held = false;
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
    box.addEventListener("pointerdown", down);
    return () => {
      box.removeEventListener("pointerdown", down);
      up();
    };
  }, [container, invalidate]);

  useFrame(({ camera }, delta) => {
    const s = state.current;
    const h = hand.current;
    const want = reduced ? Math.round(goal.current) : plateau(goal.current);
    const step = 1 - Math.exp(-Math.min(delta, 0.25) * 7);
    const gap = want - s.t;
    // Critically damped follow, independent of frame rate.
    s.t = reduced || Math.abs(gap) < 0.0005 ? want : s.t + gap * step;
    const cycle = cycleAt(reduced ? want : goal.current);
    s.cycle = reduced || Math.abs(cycle - s.cycle) < 0.0003 ? cycle : s.cycle + (cycle - s.cycle) * step;
    if (!h.held && Math.abs(gap) > 0.01) {
      h.az *= 1 - step;
      h.el *= 1 - step;
    }
    const t = s.t;
    const i = Math.min(CHAPTERS - 1, Math.floor(t));
    const f = t - i;
    const [a, b] = [KEYS[i], KEYS[i + 1]];
    const mix = (x: number, y: number) => x + (y - x) * f;

    // Text sits left on wide screens and below on narrow ones; the robot takes the rest.
    const { width: w, height: g } = size;
    const narrow = w / g < 1;
    const still = frame.current;
    // On a low window the bar at the top (56 px) takes a larger share.
    const [top, foot] = [Math.max(g * 0.12, 64), g * 0.94];
    const room = narrow ? { x: w * 0.5, y: g * 0.36, w: w * 0.96, h: g * 0.46 } : { x: w * (w / g > 2 ? 0.64 : 0.605), y: (top + foot) / 2, w: w * 0.54, h: foot - top };
    const pixels = (k: Key, n: number) => (n === 0 ? still.w / stillWidth(slug) : Math.min(room.w / k.size[0], room.h / k.size[1]));
    const perMetre = Math.exp(mix(Math.log(pixels(a, i)), Math.log(pixels(b, i + 1))));
    const tan = g / (2 * reach * (still.w / stillWidth(slug)));
    const d = g / (2 * tan * perMetre);
    const az = THREE.MathUtils.degToRad(mix(a.az, b.az) + h.az);
    const el = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(mix(a.el, b.el) + h.el, 1, 88));
    const look = [0, 1, 2].map((k) => mix(a.look[k], b.look[k]));
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(look[0] + d * Math.cos(el) * Math.cos(az), look[2] + d * Math.sin(el), -look[1] - d * Math.cos(el) * Math.sin(az)).multiplyScalar(SCALE);
    cam.lookAt(look[0] * SCALE, look[2] * SCALE, -look[1] * SCALE);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tan));
    const x = i === 0 ? mix(still.x, room.x) : room.x;
    const y = i === 0 ? mix(still.y, room.y) : room.y;
    cam.setViewOffset(w, g, w / 2 - x, g / 2 - y, w, g);

    const apart = mix(a.apart, b.apart);
    const focus = f > 0.5 ? b.focus : a.focus;
    const motion = MOTIONS[slug];
    balls.hide();
    rig.hatch(dpr);
    rig.tone(t > 0.5 ? "light" : "dark");
    rig.apply(apart, focus, SETUP[slug].cut, mix(a.open, b.open), (hands) => motion.pose(s.cycle, hands, nothing), reduced);
    if (apart < 0.02) motion.pose(s.cycle, rig.still, (n, front, left, up, inside, scale = 1) => balls.show(n, rig.carry(inside, front, left, up, spot), scale));
    // The studio turns pale with the page: matte surfaces take it from the lamp, polished ones as a reflection.
    const pale = PALE * seg(t, 0.3, 0.9);
    rig.fill(pale);
    if (lamp.current) lamp.current.intensity = pale * Math.PI;

    const chapter = Math.round(t);
    if (chapter !== s.chapter) {
      s.chapter = chapter;
      onChapter(chapter);
    }
    const settled = Math.abs(gap) < 0.01;
    if (settled !== s.settled) {
      s.settled = settled;
      onSettle(settled);
    }
    const live = t > 0.004 || Math.abs(h.az) > 0.2 || Math.abs(h.el) > 0.2;
    if (live !== s.live) {
      s.live = live;
      onLive(live);
    }
    if (s.t !== want || s.cycle !== cycle || rig.settling) invalidate();
  }, -1);
  return (
    <>
      <ambientLight ref={lamp} intensity={0} />
      <primitive object={rig.root} />
      <group scale={SCALE}>
        <primitive object={balls.root} />
      </group>
    </>
  );
}

export type StorySceneProps = Omit<RigProps, "cast" | "reduced"> & { className?: string; label: string; onReady: () => void; onProgress: (share: number) => void; onError: () => void };

export default function StoryScene({ className, label, onReady, onProgress, onError, ...rest }: StorySceneProps) {
  const { slug, container } = rest;
  const [cast, setCast] = useState<Cast | null>(null);
  const report = useRef({ onReady, onProgress, onError });
  useEffect(() => {
    report.current = { onReady, onProgress, onError };
  });
  useEffect(() => {
    let mine: Cast | null = null;
    let live = true;
    loadRobot(modelUrl(slug, "std")!, (v) => live && report.current.onProgress(v))
      .then((scene) => {
        if (!live) return;
        mine = { rig: new RobotRig(scene, "dark", SETUP[slug].whole), balls: new Balls(MOTIONS[slug].balls) };
        setCast(mine);
      })
      .catch(() => live && report.current.onError());
    return () => {
      live = false;
      if (!mine) return;
      releaseGpu(mine.rig.root);
      mine.rig.dispose();
      mine.balls.dispose();
    };
  }, [slug]);
  const anchor = useCallback((id: string, out: THREE.Vector3) => cast?.rig.anchor(SETUP[slug].pins[id] ?? "", out) ?? false, [cast, slug]);
  const reduced = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => requestDraw(), [cast]);
  if (!cast) return null;
  return (
    <Studio className={className} label={label} tone="dark" fit={0} shadowScale={14} onReady={() => requestAnimationFrame(() => requestAnimationFrame(() => report.current.onReady()))}>
      <Actor {...rest} cast={cast} reduced={reduced} />
      <Leaders container={container} anchor={anchor} />
    </Studio>
  );
}
