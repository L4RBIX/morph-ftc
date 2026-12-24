"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { UI } from "@/content/ui";
import { resolve, type Locale, type Resolved } from "@/lib/i18n";

type Ctx = { locale: Locale; ui: Resolved<typeof UI> };
const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => ({ locale, ui: resolve(UI, locale) }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale needs LocaleProvider");
  return ctx;
}
