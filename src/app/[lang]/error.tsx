"use client";

import { useLocale } from "@/components/kit/Locale";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { ui } = useLocale();
  return (
    <section data-theme="dark" className="wrap" style={{ minHeight: "100svh", display: "grid", alignContent: "end", paddingBottom: "12vh", gap: 24, justifyItems: "start" }}>
      <h1 className="t-xl">{ui.error.title}</h1>
      <p className="fg-2">{ui.error.body}</p>
      <button type="button" className="btn" onClick={reset}>
        {ui.viewer.retry}
      </button>
    </section>
  );
}
