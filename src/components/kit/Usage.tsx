"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { count, optedIn, subscribe } from "@/lib/usage";

/** Counts page types, only after the visitor turned counting on. */
export function UsageCounter() {
  const path = usePathname();
  const on = useSyncExternalStore(subscribe, optedIn, () => false);
  useEffect(() => {
    if (!on) return;
    const [, , page = "home", slug] = path.split("/");
    if (page === "explore" && slug) count("architecture_view", slug);
    else if (page === "lab") count("lab_open");
    else count("page_view", page);
  }, [path, on]);
  return null;
}
