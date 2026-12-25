"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const never = () => () => {};

/** Puts one element on the whole screen. `can` is false where the browser has no such thing, for example on iPhones. */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const can = useSyncExternalStore(never, () => document.fullscreenEnabled, () => false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(!!ref.current && document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, [ref]);
  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void ref.current?.requestFullscreen().catch(() => {});
  }, [ref]);
  return { can, on, toggle };
}
