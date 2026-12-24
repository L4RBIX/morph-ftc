"use client";

import Link from "next/link";
import { useLocale } from "@/components/kit/Locale";

export default function NotFound() {
  const { locale, ui } = useLocale();
  return (
    <section data-theme="dark" className="wrap" style={{ minHeight: "100svh", display: "grid", alignContent: "end", paddingBottom: "12vh", gap: 24, justifyItems: "start" }}>
      <h1 className="t-xl">{ui.notFound.title}</h1>
      <p className="fg-2">{ui.notFound.body}</p>
      <Link className="btn" href={`/${locale}`}>
        {ui.notFound.back}
      </Link>
    </section>
  );
}
