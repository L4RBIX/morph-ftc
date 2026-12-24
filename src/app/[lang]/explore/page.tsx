import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Index } from "@/components/explore/Index";
import s from "@/components/explore/index.module.css";
import { groupsFor } from "@/content/groups";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/explore", UI.nav.explore[lang], UI.explore.intro[lang]) : {};
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <section data-theme="light" className="wrap" style={{ paddingBottom: 40 }}>
      <Index groups={groupsFor(lang)}>
        <header className={s.head}>
          <h1 className="t-xl">
            {UI.explore.title[lang]}
            <br />
            <span className="fg-3">{UI.explore.tail[lang]}</span>
          </h1>
          <p className="t-md fg-2" style={{ fontWeight: 400, margin: "24px 0 clamp(56px, 7vw, 112px)", maxWidth: "32ch" }}>
            {UI.explore.intro[lang]}
          </p>
        </header>
      </Index>
    </section>
  );
}
