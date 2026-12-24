import type { Metadata } from "next";
import { LOCALES, type Locale } from "./i18n";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Title plus canonical and hreflang links for one page. */
export function pageMeta(locale: Locale, path: string, title?: string, description?: string): Metadata {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: `/${locale}${path}`, languages: Object.fromEntries(LOCALES.map((c) => [c, `/${c}${path}`])) },
  };
}
