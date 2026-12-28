import type { Family } from "@/content/types";

// Used in the browser: nothing here may import the robot library, or every visitor downloads all of it.

/** What is being compared: whole robots, or the mechanisms that answer one question. */
export type Question = "robots" | Family;

export const VIEW_IDS = ["hero", "front", "side", "rear", "top"] as const;
/** How two sides are being looked at. */
export type Look = { t: number; view: (typeof VIEW_IDS)[number]; apart: boolean; open: boolean; show: string; tune?: Readonly<Record<string, number>> };

/** Address of a comparison, with the moment and the view if they are given. */
export function pairHref(locale: string, question: Question, a: string, b: string, look?: Look) {
  const q = new URLSearchParams({ q: question, a, b });
  if (look) {
    if (look.t > 0) q.set("t", String(Math.round(look.t * 100)));
    if (look.view !== "hero") q.set("view", look.view);
    if (look.apart) q.set("apart", "1");
    if (look.open) q.set("open", "1");
    if (look.show) q.set("show", look.show);
    for (const [k, v] of Object.entries(look.tune ?? {})) q.set(`set.${k}`, String(v));
  }
  return `/${locale}/compare?${q}`;
}
