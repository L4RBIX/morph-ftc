"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Family } from "@/content/types";
import { Director, type CameraLink, type View } from "../Director";
import { Leaders } from "../Leaders";
import type { Playhead } from "../playhead";
import { Studio, type StudioTone } from "../Studio";
import { Balls } from "./Balls";
import { modelUrl, stillHome } from "./config";
import { alone, type Fit } from "./still";
import { DriveDemo } from "./drive";
import { SwerveDemo } from "./swerve";
import { loadRobot, releaseGpu } from "./load";
import { FAMILY_SPAN, MOTIONS, SETUP, spanned } from "./moves";
import { RobotRig, SCALE } from "./Rig";

type Cast = { rig: RobotRig; balls: Balls | null; drive: DriveDemo | SwerveDemo | null };
const at = new THREE.Vector3();
const nothing = () => {};
/** Share of the surrounding robot that stays in the frame when one mechanism is looked at. */
const KEEP_WHOLE = 0.72;
const ROOM = new THREE.Vector3(1.3, 0, 1.15);

function Actor({ slug, cast, head, focus, family }: { slug: string; cast: Cast; head: RefObject<Playhead>; focus: readonly string[] | null; family?: Family }) {
  const { rig, balls, drive } = cast;
  const invalidate = useThree((s) => s.invalidate);
  const motion = MOTIONS[slug];
  const covers = family === "drivetrain" || focus?.join() === "drivetrain" ? SETUP[slug].covers : null;
  const cut = covers?.cut ?? SETUP[slug].cut;
  const dpr = useThree((s) => s.viewport.dpr);
  const span = family && family !== "drivetrain" ? (SETUP[slug].span?.[family] ?? FAMILY_SPAN[family]) : null;
  useEffect(() => invalidate(), [cast, focus, family, invalidate]);
  useFrame(() => {
    const h = head.current;
    const p = spanned(h.p, span);
    balls?.hide();
    rig.hatch(dpr);
    rig.apply(h.explode, focus, cut, h.cutaway, (hands) => {
      if (drive) drive.pose(h.p, rig, h.explode < 0.02);
      else motion?.pose(p, hands, nothing);
    }, false, covers?.nodes);
    // Game pieces go in after the robot is posed, so they ride along with whatever holds them.
    if (balls && !drive && motion && h.explode < 0.02) motion.pose(p, rig.still, (i, f, l, u, inside, size = 1) => balls.show(i, rig.carry(inside, f, l, u, at), size));
    if (rig.settling) invalidate();
  }, -2);
  return (
    <>
      <primitive object={rig.root} />
      <group scale={SCALE}>
        {balls && <primitive object={balls.root} />}
        {drive && <primitive object={drive.root} />}
      </group>
    </>
  );
}

export type RobotSceneProps = {
  slug: string;
  /** Unique per canvas, for linked cameras. */
  id: string;
  head: RefObject<Playhead>;
  container: RefObject<HTMLElement | null>;
  tone: StudioTone;
  label: string;
  className?: string;
  /** Groups in full finish; the rest turn to clay. Null shows everything as built. */
  focus?: readonly string[] | null;
  /** Plays the stages of one mechanism family instead of the robot's own cycle. */
  family?: Family;
  exploded?: boolean;
  view?: View;
  viewKey?: number;
  fit?: Fit;
  link?: RefObject<CameraLink>;
  zoom?: boolean;
  drag?: boolean;
  /** Swap in the detailed model once the light one is on screen. */
  fine?: boolean;
  onReady: () => void;
  onProgress?: (share: number) => void;
  onError: () => void;
};

const strong = () => !matchMedia("(pointer: coarse), (max-width: 860px)").matches && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 8;

export default function RobotScene({ slug, id, head, container, tone, label, className, focus = null, family, exploded = false, view = "hero", viewKey = 0, fit, link, zoom = true, drag = true, fine = false, onReady, onProgress, onError }: RobotSceneProps) {
  const [cast, setCast] = useState<Cast | null>(null);
  const report = useRef({ onReady, onProgress, onError });
  useEffect(() => {
    report.current = { onReady, onProgress, onError };
  });
  const driving = family === "drivetrain";
  useEffect(() => {
    let live = true;
    let mine: Cast | null = null;
    const drop = (c: Cast | null) => {
      if (!c) return;
      releaseGpu(c.rig.root);
      c.rig.dispose();
      c.balls?.dispose();
      c.drive?.dispose();
    };
    const show = (scene: THREE.Group) => {
      const old = mine;
      const rig = new RobotRig(scene, tone, SETUP[slug].whole);
      const kinds = MOTIONS[slug]?.balls ?? [];
      const { wheels, gears, swerve } = SETUP[slug];
      mine = { rig, balls: kinds.length ? new Balls(kinds) : null, drive: !driving ? null : swerve ? new SwerveDemo(rig, swerve) : wheels ? new DriveDemo(rig, wheels, gears, SETUP[slug].tank) : null };
      setCast(mine);
      // The old one is still on screen until React has swapped them.
      if (old) requestAnimationFrame(() => requestAnimationFrame(() => drop(old)));
    };
    loadRobot(modelUrl(slug, "std")!, (s) => live && report.current.onProgress?.(s))
      .then((scene) => {
        if (!live) return;
        show(scene);
        const better = fine && strong() && modelUrl(slug, "fine");
        if (!better) return;
        const later = () => live && loadRobot(better).then((s) => live && show(s)).catch(nothing);
        if ("requestIdleCallback" in window) requestIdleCallback(later, { timeout: 1500 });
        else setTimeout(later, 600);
      })
      .catch(() => live && report.current.onError());
    return () => {
      live = false;
      drop(mine);
    };
  }, [slug, tone, fine, driving]);
  const now = useRef(cast);
  useEffect(() => {
    now.current = cast;
  }, [cast]);
  const anchor = useCallback((group: string, out: THREE.Vector3) => now.current?.rig.anchor(SETUP[slug].pins[group] ?? "", out) ?? false, [slug]);
  const [across, up] = fit ?? alone(slug);
  const home = useMemo(() => stillHome(slug, [across, up]), [slug, across, up]);
  const focusKey = focus?.join() ?? "";
  const measure = useCallback((apart: boolean) => {
    const rig = now.current?.rig;
    if (!rig) return new THREE.Box3();
    const box = rig.target(focus, apart);
    if (!focus) return box;
    // A mechanism is shown in its robot: closer than the whole, never cropped to itself.
    const all = rig.target(null, apart);
    box.min.lerp(all.min, KEEP_WHOLE);
    box.max.lerp(all.max, KEEP_WHOLE);
    // On a phone a robot that drives about needs room on both sides.
    const el = container.current;
    if (driving && el && el.clientWidth < el.clientHeight) box.expandByVector(ROOM);
    return box;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus is compared by content
  }, [focusKey, driving]);
  if (!cast) return null;
  return (
    <Studio key={slug} className={className} label={label} tone={tone} fit={0} camera={home.eye.toArray()} target={home.at.toArray()} shadowScale={13} onReady={() => requestAnimationFrame(() => requestAnimationFrame(() => report.current.onReady()))}>
      <Actor slug={slug} cast={cast} head={head} focus={focus} family={family} />
      <Director home={home} measure={measure} view={view} viewKey={viewKey} subject={focusKey} whole={!focus} exploded={exploded} link={link} id={id} zoom={zoom} drag={drag} />
      <Leaders container={container} anchor={anchor} />
    </Studio>
  );
}
