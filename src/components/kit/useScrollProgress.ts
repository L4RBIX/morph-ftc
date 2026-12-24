"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Reports 0..1 while a tall section with a sticky child scrolls past. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  const fn = useRef(onProgress);
  useEffect(() => {
    fn.current = onProgress;
  });
  useEffect(() => {
    if (!ref.current) return;
    const t = ScrollTrigger.create({ trigger: ref.current, start: "top top", end: "bottom bottom", onUpdate: (s) => fn.current(s.progress), onRefresh: (s) => fn.current(s.progress) });
    return () => t.kill();
  }, [ref]);
}
