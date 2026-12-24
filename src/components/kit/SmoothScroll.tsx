"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Damped wheel scrolling on desktop. Touch and reduced motion keep native scrolling. */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const l = new Lenis({ lerp: 0.125, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, []);
  useEffect(() => {
    lenis.current?.resize();
    // Drop leftover momentum but keep the position: Next.js and the browser decide it,
    // so an early scroll, a reload and the Back button are all respected.
    lenis.current?.scrollTo(scrollY, { immediate: true, force: true });
    ScrollTrigger.refresh();
  }, [path]);
  return null;
}
