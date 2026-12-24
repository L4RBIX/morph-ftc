import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { mono, sans } from "../fonts";
import "../globals.css";
import { Footer } from "@/components/kit/Footer";
import { LocaleProvider } from "@/components/kit/Locale";
import { Nav } from "@/components/kit/Nav";
import { SmoothScroll } from "@/components/kit/SmoothScroll";
import { UsageCounter } from "@/components/kit/Usage";
import { UI } from "@/content/ui";
import { isLocale, LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#0e0e0d" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: UI.meta.title[lang], template: "%s, MORPH" },
    description: UI.meta.description[lang],
    openGraph: { siteName: "MORPH", type: "website", title: UI.meta.title[lang], description: UI.meta.description[lang], images: ["/og.jpg"] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${sans.variable} ${mono.variable}`}>
      <body data-theme="light">
        <LocaleProvider locale={lang}>
          <SmoothScroll />
          <Nav />
          <main id="main" tabIndex={-1} style={{ outline: "none" }}>
            {children}
          </main>
          <Footer locale={lang} />
          <UsageCounter />
        </LocaleProvider>
      </body>
    </html>
  );
}
