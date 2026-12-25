"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";
import { useLocale } from "./Locale";
import s from "./Nav.module.css";

const SHORT: Record<Locale, string> = { en: "En", ru: "Ру", kk: "Қаз" };

export function Nav() {
  const { locale, ui } = useLocale();
  const path = usePathname();
  const router = useRouter();
  const ref = useRef<HTMLElement>(null);
  // The menu belongs to one path, so moving to another closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  // Take the theme of whatever section is under the bar, and draw page progress on the datum line.
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      let under: HTMLElement | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("main [data-theme], footer[data-theme]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 28 && r.bottom > 28) under = el;
      }
      nav.dataset.theme = under?.dataset.theme ?? "light";
      nav.dataset.clear = String(!!under?.closest("[data-nav-clear]"));
      const max = document.documentElement.scrollHeight - innerHeight;
      nav.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : "0");
    };
    const queue = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("morph:theme", queue);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      removeEventListener("morph:theme", queue);
    };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", esc);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", esc);
    };
  }, [open]);

  const items = [
    ["robots", ui.nav.robots],
    ["explore", ui.nav.explore],
    ["compare", ui.nav.compare],
    ["build", ui.nav.build],
    ["lab", ui.nav.lab],
    ["sources", ui.nav.sources],
  ] as const;

  return (
    <header ref={ref} className={`${s.nav} noprint`} data-theme="light" data-open={open}>
      <a href="#main" className={`${s.skip} btn`}>
        {ui.nav.skip}
      </a>
      <Link href={`/${locale}`} className={s.word} aria-label={ui.nav.home}>
        {[..."MORPH"].map((c, i) => (
          <span key={c} style={{ "--i": i } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </Link>
      <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="menu" onClick={() => setOpenOn(open ? null : path)}>
        {open ? ui.nav.close : ui.nav.menu}
      </button>
      <div id="menu" className={s.sheet}>
        <nav className={s.links}>
          {items.map(([slug, label]) => (
            <Link key={slug} href={`/${locale}/${slug}`} aria-current={path.startsWith(`/${locale}/${slug}`) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className={s.lang} role="group" aria-label={ui.nav.language}>
          {LOCALES.map((c) => {
            const to = path.replace(/^\/[a-z]{2}(?=\/|$)/, `/${c}`);
            return (
              <Link
                key={c}
                href={to}
                hrefLang={c}
                lang={c}
                aria-label={LOCALE_NAMES[c]}
                aria-current={c === locale ? "true" : undefined}
                onClick={(e) => {
                  // Keep the compared pair or the builder state when switching language.
                  if (!location.search || e.metaKey || e.ctrlKey) return;
                  e.preventDefault();
                  router.push(to + location.search);
                }}
              >
                {SHORT[c]}
              </Link>
            );
          })}
        </div>
      </div>
      <span className={s.datum} aria-hidden="true" />
    </header>
  );
}
