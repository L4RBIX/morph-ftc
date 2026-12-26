"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { Scrub } from "@/components/kit/Scrub";
import scrub from "@/components/kit/Scrub.module.css";
import { reducedMotion } from "@/components/kit/usePlayer";
import s from "./robots.module.css";

const NONE: string[] = [];
type Props = { file: string; width: number; height: number; seconds: number; /** What the robot looks like at either end. */ ends: [string, string] };

/**
 * A studio film on the datum line. It loads when it is close, plays once when it is in view and then waits,
 * so the line can take the robot apart and put it together again.
 */
export function Film({ file, width, height, seconds, ends }: Props) {
  const { ui } = useLocale();
  const video = useRef<HTMLVideoElement>(null);
  const listeners = useRef(new Set<(p: number) => void>());
  const at = useRef(0);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  /** Share of the film to seconds. The last picture ends a moment before the film does. */
  const length = seconds - 0.05;
  const tell = useCallback((p: number) => {
    at.current = p;
    listeners.current.forEach((f) => f(p));
  }, []);
  const follow = useCallback(() => tell(Math.min(1, video.current!.currentTime / length)), [tell, length]);
  const line = useMemo(
    () => ({
      stage: 0,
      listen: (fn: (p: number) => void) => {
        listeners.current.add(fn);
        fn(at.current);
        return () => void listeners.current.delete(fn);
      },
      seek: (p: number) => {
        const v = video.current!;
        v.pause();
        v.currentTime = p * length;
        tell(p);
      },
    }),
    [tell, length],
  );
  const play = useCallback(() => {
    const v = video.current!;
    if (v.ended || at.current >= 0.99) v.currentTime = 0;
    v.play().catch(() => {});
  }, []);

  useEffect(() => {
    const v = video.current!;
    let seen = false;
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const view = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!seen && e.intersectionRatio >= 0.6) {
          seen = true;
          if (!reducedMotion()) play();
        }
      },
      { threshold: [0, 0.6] },
    );
    load.observe(v);
    view.observe(v);
    return () => {
      load.disconnect();
      view.disconnect();
    };
  }, [play]);

  useEffect(() => {
    if (!playing) return;
    let raf = requestAnimationFrame(function step() {
      follow();
      raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, follow]);

  return (
    <div className={s.film}>
      <video
        ref={video}
        src={`${file}.mp4`}
        poster={`${file}.webp`}
        width={width}
        height={height}
        muted
        playsInline
        preload={near ? "auto" : "none"}
        aria-label={`${ends[0]} → ${ends[1]}`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => tell(1)}
      />
      <div className={s.reel}>
        <button type="button" className={scrub.play} onClick={() => (playing ? video.current!.pause() : play())} aria-label={playing ? ui.viewer.pause : ui.viewer.play}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            {playing ? <path d="M4 2.5h2.5v11H4zM9.5 2.5H12v11H9.5z" /> : <path d="M4 2.2 13.2 8 4 13.8z" />}
          </svg>
        </button>
        <Scrub player={line} stages={NONE} ends={ends} label={ui.robot.film} />
      </div>
    </div>
  );
}
