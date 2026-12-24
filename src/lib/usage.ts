/**
 * Optional, anonymous usage counts. Nothing is sent until the visitor opts in.
 * No cookies and no identifiers: a "returning" flag is a yes/no read from localStorage.
 */
export const EVENTS = ["page_view", "architecture_view", "comparison_complete", "lab_open", "lab_use", "summary_download"] as const;
export type EventName = (typeof EVENTS)[number];

const KEY = "morph.usage";
const SEEN = "morph.seen";
const listeners = new Set<() => void>();

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const doNotTrack = () => navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export function optedIn() {
  try {
    return localStorage.getItem(KEY) === "on" && !doNotTrack();
  } catch {
    return false;
  }
}

export function setOptIn(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "on");
    else {
      localStorage.removeItem(KEY);
      localStorage.removeItem(SEEN);
    }
  } catch {
    return;
  }
  listeners.forEach((f) => f());
}

export function count(event: EventName, subject?: string) {
  if (!optedIn()) return;
  let returning = false;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const seen = localStorage.getItem(SEEN);
    returning = !!seen && seen !== today;
    if (!seen) localStorage.setItem(SEEN, today);
  } catch {
    // Storage can be blocked. The count still works without the flag.
  }
  navigator.sendBeacon?.("/api/events", new Blob([JSON.stringify({ event, subject, returning })], { type: "application/json" }));
}
