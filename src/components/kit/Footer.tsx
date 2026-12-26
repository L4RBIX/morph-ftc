import Link from "next/link";
import { UI } from "@/content/ui";
import { resolve, type Locale } from "@/lib/i18n";
import s from "./Footer.module.css";

export function Footer({ locale }: { locale: Locale }) {
  const ui = resolve(UI, locale);
  const links = [
    ["robots", ui.nav.robots],
    ["explore", ui.nav.explore],
    ["compare", ui.nav.compare],
    ["build", ui.nav.build],
    ["lab", ui.nav.lab],
    ["sources", ui.nav.sources],
    ["submit", ui.nav.submit],
  ];
  return (
    <footer className={`${s.foot} noprint`} data-theme="dark">
      <div className={s.top}>
        <p className="t-md">
          {ui.footer.by}
          <br />
          <span className="fg-3">{ui.footer.place}</span>
        </p>
        <nav className={s.links}>
          {links.map(([slug, label]) => (
            <Link key={slug} href={`/${locale}/${slug}`}>
              {label}
            </Link>
          ))}
          <a href="https://www.instagram.com/thunderbolts.ftc/" rel="noreferrer" target="_blank">
            Instagram
          </a>
        </nav>
      </div>
      <p className={s.word} aria-hidden="true">
        MORPH
      </p>
      <div className={`${s.legal} t-note fg-3`}>
        <p>{ui.footer.legal}</p>
        <p>{ui.footer.checked}</p>
      </div>
    </footer>
  );
}
