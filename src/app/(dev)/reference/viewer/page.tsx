"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { byId } from "@/content/architectures";
import { showing } from "@/content/robots";
import type { ArchitectureId } from "@/content/types";
import { MechanismModel } from "@/three/MechanismView";
import { loadMechanism } from "@/three/mechanisms";
import type { Mechanism } from "@/three/parts";
import { Studio } from "@/three/Studio";

const RobotScene = dynamic(() => import("@/three/robot/RobotScene"), { ssr: false });

/** Same direction as the page's own camera, far enough back for the whole model; lines on the floor do not count. */
function framed(m: Mechanism, p: number) {
  m.update(p, 0, 0);
  const box = new THREE.Box3();
  m.root.updateWorldMatrix(true, true);
  m.root.traverse((o) => {
    if (o instanceof THREE.Mesh) box.union(new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld));
  });
  const ball = box.getBoundingSphere(new THREE.Sphere());
  const from = new THREE.Vector3(...m.view.camera).sub(new THREE.Vector3(...m.view.target)).normalize();
  const at = ball.center;
  return { camera: from.multiplyScalar(ball.radius / Math.sin((12 * Math.PI) / 180)).add(at).toArray() as [number, number, number], target: at.toArray() as [number, number, number] };
}

/** One concept model on a bare page: ?m=<id>&p=&e=&c=&tone=&bg=none&whole=1. scripts/posters.mjs photographs it. */
function Concept({ q }: { q: URLSearchParams }) {
  const [m, setM] = useState<Mechanism | null>(null);
  const head = useRef({ p: Number(q.get("p") ?? 0), explode: Number(q.get("e") ?? 0), cutaway: Number(q.get("c") ?? 0) });
  useEffect(() => {
    loadMechanism[(q.get("m") ?? "single-turret") as ArchitectureId]().then(setM);
  }, [q]);
  const view = useMemo(() => (m && q.get("whole") ? framed(m, Number(q.get("p") ?? 0)) : m?.view), [m, q]);
  if (!m || !view) return null;
  return (
    <div data-state="ready" style={{ height: "100%" }}>
    <Studio className="c" label="Concept model" tone={q.get("tone") === "dark" ? "dark" : "light"} orbit camera={view.camera} target={view.target}>
      <MechanismModel mech={m} head={head} />
    </Studio>
    </div>
  );
}

/** The same mechanism on the real robot that leads its page: ?real=1&m=<id>&p=&c= */
function Real({ q }: { q: URLSearchParams }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const head = useRef({ p: Number(q.get("p") ?? 0), explode: 0, cutaway: Number(q.get("c") ?? 1) });
  const id = (q.get("m") ?? "single-turret") as ArchitectureId;
  const lead = showing(id)[0];
  const family = byId(id)?.family;
  return (
    <div ref={box} data-state={ready ? "ready" : "loading"} style={{ height: "100%" }}>
      <RobotScene className="c" slug={lead.robot.slug} focus={lead.groups} family={family === "drivetrain" ? undefined : family} id={id} head={head} container={box} tone="light" label={id} onReady={() => setReady(true)} onError={() => setReady(false)} />
    </div>
  );
}

export default function Page() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  useEffect(() => queueMicrotask(() => setQ(new URLSearchParams(location.search))), []);
  if (!q) return null;
  return (
    <div style={{ height: "100vh", background: q.get("bg") === "none" ? "transparent" : q.get("tone") === "dark" ? "#0e0e0d" : "#dcdad4" }}>
      <style>{`.c{height:100%}`}</style>
      {q.get("real") && showing(q.get("m") as ArchitectureId).length ? <Real q={q} /> : <Concept q={q} />}
    </div>
  );
}
