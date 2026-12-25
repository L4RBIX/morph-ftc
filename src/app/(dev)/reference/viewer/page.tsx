"use client";
import { useEffect, useRef, useState } from "react";
import type { ArchitectureId } from "@/content/types";
import { MechanismModel } from "@/three/MechanismView";
import { loadMechanism } from "@/three/mechanisms";
import type { Mechanism } from "@/three/parts";
import { Studio } from "@/three/Studio";

/** One concept model on a bare page: ?m=<id>&p=&e=&c=&tone=&bg=none. scripts/posters.mjs photographs it. */
export default function Page() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  const [m, setM] = useState<Mechanism | null>(null);
  const head = useRef({ p: 0, explode: 0, cutaway: 0 });
  useEffect(() => {
    const s = new URLSearchParams(location.search);
    head.current = { p: Number(s.get("p") ?? 0), explode: Number(s.get("e") ?? 0), cutaway: Number(s.get("c") ?? 0) };
    loadMechanism[(s.get("m") ?? "single-turret") as ArchitectureId]().then(setM);
    queueMicrotask(() => setQ(s));
  }, []);
  if (!q || !m) return null;
  const tone = q.get("tone") === "dark" ? "dark" : "light";
  return (
    <div style={{ height: "100vh", background: q.get("bg") === "none" ? "transparent" : tone === "dark" ? "#0e0e0d" : "#dcdad4" }}>
      <style>{`.c{height:100%}`}</style>
      <Studio className="c" label={m.view ? "Concept model" : ""} tone={tone} orbit camera={m.view.camera} target={m.view.target}>
        <MechanismModel mech={m} head={head} />
      </Studio>
    </div>
  );
}
