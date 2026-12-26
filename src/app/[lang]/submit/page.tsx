import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/kit/Title";
import s from "@/components/robots/atlas.module.css";
import { SubmitForm } from "@/components/submit/SubmitForm";
import f from "@/components/submit/submit.module.css";
import { SUBMIT } from "@/content/submit";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/submit", SUBMIT.title[lang], SUBMIT.intro[lang]) : {};
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <section data-theme="light" className="wrap" style={{ paddingBottom: "clamp(64px, 8vw, 128px)" }}>
      <header className={s.head}>
        <Title text={SUBMIT.title[lang]} tail={SUBMIT.tail[lang]} />
        <p className="fg-2">{SUBMIT.intro[lang]}</p>
      </header>
      <h2 className="sr-only">{SUBMIT.next.title[lang]}</h2>
      <ol className={f.next}>
        {SUBMIT.next.steps.map((x, i) => (
          <li key={x.en}>
            <span className="t-num fg-3">{i + 1}</span>
            {x[lang]}
          </li>
        ))}
      </ol>
      <SubmitForm />
    </section>
  );
}
