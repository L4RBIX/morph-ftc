"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

/**
 * Drafting-style leader lines from HTML labels to points on a model.
 *
 * Inside `container`: labels are `[data-leader="id"]` placed in a `[data-leader-area]`
 * box, lines are `[data-line="id"]` and dots are `[data-dot="id"]` groups in an SVG.
 * On load each label gets a side and a height next to its part, so lines do not cross.
 * When labels are hidden by CSS (small screens) only the numbered dots remain.
 */
export type AnchorGetter = (id: string, out: THREE.Vector3) => boolean;

type Entry = { id: string; el: HTMLElement; line: SVGPathElement | null; dot: SVGGElement | null; x: number; y: number; shown: boolean };

const GAP = 20;

export function Leaders({ container, anchor }: { container: RefObject<HTMLElement | null>; anchor: AnchorGetter }) {
  const entries = useRef<Entry[]>([]);
  const v = useRef(new THREE.Vector3());
  const again = useRef<{ from: THREE.Vector3; timer: number; run: () => void }>({ from: new THREE.Vector3(), timer: 0, run: () => {} });
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const arrange = () => {
      const area = root.querySelector<HTMLElement>("[data-leader-area]");
      if (!area) return;
      const box = root.getBoundingClientRect();
      const inner = area.getBoundingClientRect();
      const list = [...root.querySelectorAll<HTMLElement>("[data-leader]")].map((el) => {
        const id = el.dataset.leader!;
        const shown = el.offsetParent !== null;
        const seen = anchor(id, v.current);
        if (seen) v.current.project(camera);
        return {
          entry: { id, el, line: root.querySelector<SVGPathElement>(`[data-line="${id}"]`), dot: root.querySelector<SVGGElement>(`[data-dot="${id}"]`), x: 0, y: 0, shown } as Entry,
          px: seen ? v.current.x : 0,
          py: seen ? (-v.current.y * 0.5 + 0.5) * size.height + box.top - inner.top : 0,
        };
      });
      list.sort((a, b) => a.px - b.px);
      // Follow the model's own left and right, but keep the columns within one label of even.
      const mid = list.length / 2;
      const half = list.length > 5 ? Math.round(mid) : Math.min(Math.ceil(mid) + 1, Math.max(Math.floor(mid) - 1, list.filter((r) => r.px < -0.02).length));
      const place = (side: "left" | "right", rows: typeof list) => {
        rows.sort((a, b) => a.py - b.py);
        const h = rows.map((r) => r.entry.el.offsetHeight);
        // Headings stand over the stage and grow with the language. The column starts below them.
        const words = root.closest("section")?.querySelector(`[data-keep-clear="${side}"]`)?.getBoundingClientRect();
        const first = Math.min(inner.height / 2, Math.max(0, words ? words.bottom + 16 - inner.top : 0));
        const free = inner.height - first - h.reduce((a, b) => a + b, 0);
        const gap = Math.max(2, Math.min(GAP, free / Math.max(1, h.length - 1)));
        const tops: number[] = [];
        rows.forEach((r, i) => tops.push(Math.max(i ? tops[i - 1] + h[i - 1] + gap : first, r.py - h[i] / 2)));
        // Push back up from the bottom edge when the column runs out of room.
        for (let i = rows.length - 1, limit = inner.height; i >= 0; i--) {
          tops[i] = Math.max(first, Math.min(tops[i], limit - h[i]));
          limit = tops[i] - gap;
        }
        rows.forEach((r, i) => {
          const { el } = r.entry;
          el.dataset.side = side;
          el.style.top = `${tops[i].toFixed(0)}px`;
        });
        for (const r of rows) {
          const b = r.entry.el.getBoundingClientRect();
          r.entry.x = (side === "left" ? b.right + 10 : b.left - 10) - box.left;
          r.entry.y = b.top - box.top + 11;
        }
      };
      place("left", list.slice(0, half));
      place("right", list.slice(half));
      entries.current = list.map((r) => r.entry);
      again.current.from.copy(camera.position);
      invalidate();
    };
    const later = again.current;
    later.run = arrange;
    // One frame later the mechanism has been posed and world matrices exist.
    const raf = requestAnimationFrame(() => requestAnimationFrame(arrange));
    document.fonts?.ready.then(arrange);
    const mo = new MutationObserver(arrange);
    mo.observe(root, { attributes: true, attributeFilter: ["data-labels"] });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(later.timer);
      mo.disconnect();
    };
  }, [container, anchor, camera, size, invalidate]);

  useFrame(() => {
    // Seen from a new side, labels change sides too. Once the camera rests, not while it moves.
    const l = again.current;
    if (entries.current.length && l.from.distanceToSquared(camera.position) > 4) {
      clearTimeout(l.timer);
      l.timer = window.setTimeout(l.run, 220);
    }
    for (const e of entries.current) {
      const ok = anchor(e.id, v.current);
      e.line?.setAttribute("opacity", ok && e.shown ? "1" : "0");
      e.dot?.setAttribute("opacity", ok ? "1" : "0");
      e.el.style.setProperty("visibility", ok ? "" : "hidden");
      if (!ok) continue;
      v.current.project(camera);
      const px = (v.current.x * 0.5 + 0.5) * size.width;
      const py = (-v.current.y * 0.5 + 0.5) * size.height;
      // Horizontal run first, then a diagonal to the part.
      const elbow = e.x + (px - e.x) * 0.4;
      if (e.shown) e.line?.setAttribute("d", `M${e.x.toFixed(1)} ${e.y.toFixed(1)}H${elbow.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`);
      e.dot?.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
    }
  });
  return null;
}
