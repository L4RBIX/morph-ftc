import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Builder } from "@/components/build/Builder";
import { UI } from "@/content/ui";
import { isLocale } from "@/lib/i18n";
import { proof } from "@/lib/proof";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/build", UI.nav.build[lang], UI.home.buildBody[lang]) : {};
}

export default async function Page({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { a, c } = await searchParams;
  return (
    <div data-theme="light">
      <Builder proof={proof(lang)} initialAnswers={typeof a === "string" ? a : undefined} initialConfig={typeof c === "string" ? c : undefined} />
    </div>
  );
}
