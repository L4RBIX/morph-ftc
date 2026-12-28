"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { byId } from "@/content/architectures";
import { showing } from "@/content/robots";
import type { ArchitectureId } from "@/content/types";

const MechanismScene = dynamic(() => import("@/three/MechanismScene"), { ssr: false });
const RobotScene = dynamic(() => import("@/three/robot/RobotScene"), { ssr: false });

/** One concept model exactly as the site draws it: ?m=<id>&p=&e=&c=&tone=&bg=none&scale=&t.ball=1&t.gap=. scripts/posters.mjs photographs it. */
function Concept({ q }: { q: URLSearchParams }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const head = useRef({ p: Number(q.get("p") ?? 0), explode: Number(q.get("e") ?? 0), cutaway: Number(q.get("c") ?? 0), tune: Object.fromEntries([...q].filter(([k]) => k.startsWith("t.")).map(([k, v]) => [k.slice(2), Number(v)])) });
  const id = (q.get("m") ?? "single-turret") as ArchitectureId;
  return (
    <div ref={box} data-state={ready ? "ready" : "loading"} style={{ height: "100%" }}>
      <MechanismScene className="c" mechanism={id} id={id} head={head} container={box} tone={q.get("tone") === "dark" ? "dark" : "light"} label="Concept model" scale={Number(q.get("scale") ?? 0.8)} onReady={() => setReady(true)} onError={() => {}} />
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
