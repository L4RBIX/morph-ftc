import type { MetadataRoute } from "next";
import { ARCHITECTURES } from "@/content/architectures";
import { ROBOTS } from "@/content/robots";
import { LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/robots", "/robots/evolution", "/submit", "/explore", "/compare", "/build", "/lab", "/sources", ...ROBOTS.map((r) => `/robots/${r.slug}`), ...ARCHITECTURES.map((a) => `/explore/${a.id}`)];
  return paths.flatMap((p) =>
    LOCALES.map((c) => ({ url: `${SITE_URL}/${c}${p}`, alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${p}`])) } })),
  );
}
