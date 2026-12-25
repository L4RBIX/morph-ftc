"use client";

import type { View } from "@/three/Director";
import { useLocale } from "./Locale";
import s from "./Scrub.module.css";

const VIEWS: View[] = ["hero", "front", "side", "rear", "top"];

/** Camera presets. Choosing the current one again brings a model that was turned by hand back to it. */
export function Views({ view, onView }: { view: View; onView: (v: View) => void }) {
  const { ui } = useLocale();
  return (
    <div className={s.views} role="group" aria-label={ui.viewer.camera}>
      {VIEWS.map((v) => (
        <button key={v} type="button" className={s.tool} aria-pressed={view === v} onClick={() => onView(v)}>
          {ui.viewer.views[v]}
        </button>
      ))}
    </div>
  );
}
