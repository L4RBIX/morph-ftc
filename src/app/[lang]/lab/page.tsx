import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Balance, Drive, Gap, Motor, Shot } from "@/components/lab/Lab";
import s from "@/components/lab/lab.module.css";
import { LAB } from "@/content/lab";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/lab", UI.nav.lab[lang], UI.home.labBody[lang]) : {};
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const jumps = [
    ["shot", LAB.shot.name],
    ["gearing", LAB.motor.name],
    ["mecanum", LAB.drive.name],
    ["balance", LAB.mass.name],
    ["gap", LAB.gap.name],
  ] as const;
  return (
    <div data-theme="light">
      <header className={`${s.head} wrap`}>
        <h1 className="t-xl">
          {UI.lab.title[lang]}
          <br />
          <span className="fg-3">{UI.lab.tail[lang]}</span>
        </h1>
      </header>
      <nav className={s.jump} aria-label={UI.nav.lab[lang]}>
        {jumps.map(([id, name]) => (
          <a key={id} href={`#${id}`}>
            {name[lang]}
          </a>
        ))}
      </nav>
      <Shot />
      <Motor />
      <Drive />
      <Balance />
      <Gap />
    </div>
  );
}
