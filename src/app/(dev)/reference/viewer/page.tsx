"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { Enel, restPose, ENEL_FINE } from "@/three/Enel";
import { Studio } from "@/three/Studio";
import { MechanismModel } from "@/three/MechanismView";
import { loadMechanism } from "@/three/mechanisms";
import type { Mechanism } from "@/three/parts";
import type { ArchitectureId } from "@/content/types";

export default function Page() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  const [m, setM] = useState<Mechanism | null>(null);
  const pose = useRef(restPose());
  const head = useRef({ p: 0, explode: 0, cutaway: 0 });
  useEffect(() => {
    const s = new URLSearchParams(location.search);
    pose.current.explode = Number(s.get("e") ?? 0);
    head.current = { p: Number(s.get("p") ?? 0), explode: Number(s.get("e") ?? 0), cutaway: Number(s.get("c") ?? 0) };
    const id = s.get("m") as ArchitectureId | null;
    if (id) loadMechanism[id]().then(setM);
    queueMicrotask(() => setQ(s));
  }, []);
  if (!q || (q.get("m") && !m)) return null;
  const n = (k: string, d: number) => Number(q.get(k) ?? d);
  const tone = q.get("tone") === "dark" ? "dark" : "light";
  return (
    <div style={{ height: "100vh", background: q.get("bg") === "none" ? "transparent" : tone === "dark" ? "#0e0e0d" : "#dcdad4" }}>
      <style>{`.c{height:100%}`}</style>
      <Studio className="c" label="test" tone={tone} orbit camera={m?.view.camera ?? [n("x", 9), n("y", 4), n("z", 9)]} target={m?.view.target ?? [0, n("ty", 1.3), 0]} fit={m ? 1.3 : 0} fov={n("fov", 24)}>
        <Suspense fallback={null}>{m ? <MechanismModel mech={m} head={head} /> : <Enel pose={pose} url={ENEL_FINE} />}</Suspense>
      </Studio>
    </div>
  );
}
