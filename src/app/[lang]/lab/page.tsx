import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Balance, Drive, Gap, Motor, Shot, Spin, Turn, Budget } from "@/components/lab/Lab";
import s from "@/components/lab/lab.module.css";
import { Title } from "@/components/kit/Title";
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
    ["spin", LAB.spin.name],
    ["turn", LAB.turn.name],
    ["budget", LAB.budget.name],
  ] as const;
  return (
    <div data-theme="light">
      <header className={`${s.head} wrap`}>
        <Title text={UI.lab.title[lang]} tail={UI.lab.tail[lang]} />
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
      <Spin />
      <Turn />
      <Budget />
    </div>
  );
}
