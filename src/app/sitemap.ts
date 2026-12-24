import type { MetadataRoute } from "next";
import { ARCHITECTURES } from "@/content/architectures";
import { LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/explore", "/compare", "/build", "/lab", "/sources", ...ARCHITECTURES.map((a) => `/explore/${a.id}`)];
  return paths.flatMap((p) =>
    LOCALES.map((c) => ({ url: `${SITE_URL}/${c}${p}`, alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${p}`])) } })),
  );
}
