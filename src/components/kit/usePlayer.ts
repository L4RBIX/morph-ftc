"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { requestDraw, type Playhead, type Tune } from "@/three/playhead";

export const STAGES = 5;
export const SPEEDS = [0.25, 0.5, 1, 2] as const;
/** Seconds for one full cycle at 1x. Illustrative, not a measured cycle time. */
const CYCLE = 12;

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const stageOf = (p: number) => Math.min(STAGES - 1, Math.floor(p * STAGES + 1e-6));

/**
 * One playhead for any number of scenes. Plays through once and stops,
 * so nothing keeps rendering while someone reads.
 */
export function usePlayer(onComplete?: () => void, start: Partial<Playhead> = {}) {
  const head = useRef<Playhead>({ p: 0, explode: 0, cutaway: 1, ...start });
  const listeners = useRef(new Set<(p: number) => void>());
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [stage, setStage] = useState(stageOf(start.p ?? 0));
  const [explode, setExplodeState] = useState(!!start.explode);
  const [cutaway, setCutawayState] = useState(start.cutaway !== 0);
  const done = useRef(onComplete);
  useEffect(() => {
    done.current = onComplete;
  });

  const write = useCallback((p: number) => {
    head.current.p = p;
    listeners.current.forEach((f) => f(p));
    setStage(stageOf(p));
    requestDraw();
  }, []);

  const listen = useCallback((fn: (p: number) => void) => {
    listeners.current.add(fn);
    fn(head.current.p);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      // The first frame can carry a time stamp from just before Play was pressed.
      const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      const p = head.current.p + (dt * speed) / CYCLE;
      if (p >= 1) {
        write(1);
        setPlaying(false);
        done.current?.();
        return;
      }
      write(p);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, write]);

  const seek = useCallback(
    (p: number) => {
      setPlaying(false);
      write(Math.min(1, Math.max(0, p)));
    },
    [write],
  );
  const toggle = useCallback(() => {
    if (!playing && head.current.p >= 0.999) write(0);
    setPlaying(!playing);
  }, [playing, write]);
  const replay = useCallback(() => {
    write(0);
    setPlaying(true);
  }, [write]);

  const ease = (key: "explode" | "cutaway", on: boolean) =>
    gsap.to(head.current, { [key]: on ? 1 : 0, duration: reducedMotion() ? 0 : 0.9, ease: "power3.inOut", overwrite: "auto", onUpdate: () => requestDraw(), onComplete: () => requestDraw() });
  const setExplode = (on: boolean) => {
    setExplodeState(on);
    ease("explode", on);
  };
  const setCutaway = (on: boolean) => {
    setCutawayState(on);
    ease("cutaway", on);
  };

  const [tune, setTuneState] = useState<Tune>(start.tune ?? {});
  /** Changes one setting on every mechanism that listens to this player. */
  const setTune = useCallback((id: string, value: number) => {
    head.current.tune = { ...head.current.tune, [id]: value };
    setTuneState(head.current.tune);
    requestDraw();
  }, []);

  const [highlight, setHighlightState] = useState("");
  const [panelOff, setPanelState] = useState(false);
  /** Marks one named part of a teaching model. */
  const setHighlight = useCallback((id: string) => {
    head.current.highlight = id;
    setHighlightState(id);
    requestDraw();
  }, []);
  /** Takes the near side panel off a teaching model, or puts it back. */
  const setPanelOff = useCallback((off: boolean) => {
    head.current.panelOff = off;
    setPanelState(off);
    requestDraw();
  }, []);

  return { head, highlight, setHighlight, panelOff, setPanelOff, tune, setTune, playing, speed, setSpeed, stage, seek, toggle, replay, listen, explode, setExplode, cutaway, setCutaway };
}
export type Player = ReturnType<typeof usePlayer>;
