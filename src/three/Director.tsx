"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import { requestDraw } from "./playhead";

/** Where a camera rests, and the lens it uses on a canvas of a given size. Scene units, x front, y up, z right. */
export type Home = { eye: THREE.Vector3; at: THREE.Vector3; fov: (width: number, height: number) => number };

export const VIEWS = ["hero", "front", "side", "rear", "top"] as const;
export type View = (typeof VIEWS)[number];
const DIRECTION: Record<Exclude<View, "hero">, THREE.Vector3> = {
  front: new THREE.Vector3(1, 0.1, 0.0001).normalize(),
  side: new THREE.Vector3(0.0001, 0.06, -1).normalize(),
  rear: new THREE.Vector3(-1, 0.34, -0.72).normalize(),
  top: new THREE.Vector3(0.0001, 1, 0.0001).normalize(),
};

/** Two stages that turn together. The one being dragged writes, the other one follows. */
export type CameraLink = { on: boolean; from: string; rev: number; dir: THREE.Vector3; zoom: number };
export const cameraLink = (on = true): CameraLink => ({ on, from: "", rev: 0, dir: new THREE.Vector3(), zoom: 1 });

type Props = {
  home: Home;
  /** Space the subject will take once it has come to rest. */
  measure: (apart: boolean) => THREE.Box3;
  view: View;
  /** Bump to ask for the same view again. */
  viewKey: number;
  /** Changes when the subject shows something else, so the camera reframes. */
  subject: string;
  /** True while the subject is the whole thing as photographed: the camera may sit exactly at home. */
  whole: boolean;
  exploded: boolean;
  link?: RefObject<CameraLink>;
  id: string;
  zoom: boolean;
  drag?: boolean;
};

/** Frames the subject, swings between views, and hands its angle to a linked stage. */
export function Director({ home, measure, view, viewKey, subject, whole, exploded, link, id, zoom, drag = true }: Props) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const controls = useRef<Controls>(null);
  const last = useRef<string | null>(null);
  const seen = useRef(0);
  const reach = useRef(1);
  const quiet = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- three.js cameras are mutable by design
    camera.fov = home.fov(size.width, size.height);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, home, invalidate]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const from = { eye: camera.position.clone(), at: c.target.clone() };
    const to = { eye: home.eye.clone(), at: home.at.clone() };
    const key = `${view}:${viewKey}`;
    const first = last.current === null;
    const turned = last.current !== key;
    last.current = key;
    if (!(view === "hero" && whole && !exploded)) {
      const dir = new THREE.Vector3();
      if (turned && view !== "hero") dir.copy(DIRECTION[view]);
      else if (turned) dir.copy(home.eye).sub(home.at).normalize();
      else dir.copy(from.eye).sub(from.at).normalize();
      const box = measure(exploded);
      const r = box.getSize(new THREE.Vector3()).length() / 2;
      box.getCenter(to.at);
      const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(home.fov(size.width, size.height) / 2)) * Math.min(1, size.width / size.height));
      to.eye.copy(to.at).addScaledVector(dir, (r / Math.sin(half)) * (whole ? 0.86 : 0.98));
    }
    reach.current = to.eye.distanceTo(to.at);
    const place = () => {
      quiet.current = true;
      c.update();
      quiet.current = false;
      invalidate();
    };
    if (first || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.copy(to.eye);
      c.target.copy(to.at);
      place();
      return;
    }
    // Swing around the subject instead of cutting through it.
    const a = new THREE.Spherical().setFromVector3(from.eye.sub(from.at));
    const z = new THREE.Spherical().setFromVector3(to.eye.sub(to.at));
    if (z.theta - a.theta > Math.PI) z.theta -= Math.PI * 2;
    if (a.theta - z.theta > Math.PI) z.theta += Math.PI * 2;
    const now = new THREE.Spherical();
    const t = { v: 0 };
    const { lerp } = THREE.MathUtils;
    const tween = gsap.to(t, {
      v: 1,
      duration: 1,
      ease: "power3.inOut",
      onUpdate: () => {
        now.set(lerp(a.radius, z.radius, t.v), lerp(a.phi, z.phi, t.v), lerp(a.theta, z.theta, t.v));
        c.target.lerpVectors(from.at, to.at, t.v);
        camera.position.setFromSpherical(now).add(c.target);
        place();
      },
    });
    // A hand on the model wins over the camera move.
    const stop = () => tween.kill();
    c.addEventListener("start", stop);
    return () => {
      tween.kill();
      c.removeEventListener("start", stop);
    };
    // The camera answers to what was asked for. Resizing only changes the lens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home, view, viewKey, subject, whole, exploded]);

  useEffect(() => {
    const c = controls.current;
    if (!c || !link) return;
    const tell = () => {
      const l = link.current;
      if (!l.on || quiet.current) return;
      l.from = id;
      l.rev++;
      l.dir.copy(camera.position).sub(c.target).normalize();
      l.zoom = camera.position.distanceTo(c.target) / reach.current;
      requestDraw();
    };
    c.addEventListener("change", tell);
    return () => c.removeEventListener("change", tell);
  }, [camera, link, id]);
  useFrame(() => {
    const l = link?.current;
    const c = controls.current;
    if (!l || !c || !l.on || l.rev === seen.current) return;
    seen.current = l.rev;
    if (l.from === id) return;
    quiet.current = true;
    camera.position.copy(c.target).addScaledVector(l.dir, l.zoom * reach.current);
    c.update();
    quiet.current = false;
  }, -1);

  return <OrbitControls ref={controls as never} enabled={drag} enablePan={false} enableZoom={zoom} minDistance={2} maxDistance={70} minPolarAngle={0} maxPolarAngle={1.56} />;
}
