import { useSyncExternalStore } from "react";

/** on: drawn by the graphics chip. slow: the processor would have to draw every pixel. off: no WebGL at all. */
export type Gl = "on" | "slow" | "off";

const KEY = "morph-3d";
const watchers = new Set<() => void>();
let gl: Gl | undefined;
let chip = true;

/** The test context is released straight away: browsers allow only a few at a time. */
function probe(failIfMajorPerformanceCaveat: boolean) {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!context;
}
function asked() {
  try {
    return sessionStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}
/** Checked once per page load. */
function check(): Gl {
  if (!gl) {
    chip = probe(true);
    gl = chip ? "on" : probe(false) ? (asked() ? "on" : "slow") : "off";
  }
  return gl;
}

/** The visitor wants 3D although it will be slow. Holds for this tab. */
export function allowSlow() {
  try {
    sessionStorage.setItem(KEY, "on");
  } catch {}
  gl = "on";
  watchers.forEach((f) => f());
}
/** Without a graphics chip fewer pixels are the only thing that helps. */
export const maxPixelRatio = () => (chip ? Math.min(window.devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75) : 0.6);

const watch = (f: () => void) => {
  watchers.add(f);
  return () => void watchers.delete(f);
};
export const useWebgl = () => useSyncExternalStore(watch, check, (): Gl => "on");
