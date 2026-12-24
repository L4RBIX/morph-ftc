export const LOCALES = ["en", "ru", "kk"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** One string in all three languages. */
export type L = Record<Locale, string>;
export const l = (en: string, ru: string, kk: string): L => ({ en, ru, kk });

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

export const LOCALE_NAMES: Record<Locale, string> = { en: "English", ru: "Русский", kk: "Қазақша" };

/** Resolve a nested structure of `L` values to plain strings for one locale. */
export type Resolved<T> = T extends L
  ? string
  : T extends readonly (infer U)[]
    ? Resolved<U>[]
    : T extends object
      ? { [K in keyof T]: Resolved<T[K]> }
      : T;

const isL = (v: unknown): v is L =>
  typeof v === "object" && v !== null && "en" in v && "ru" in v && "kk" in v;

export function resolve<T>(value: T, locale: Locale): Resolved<T> {
  if (isL(value)) return value[locale] as Resolved<T>;
  if (Array.isArray(value)) return value.map((v) => resolve(v, locale)) as Resolved<T>;
  if (typeof value === "object" && value !== null)
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolve(v, locale)]),
    ) as Resolved<T>;
  return value as Resolved<T>;
}

/** Pick the best supported locale from an Accept-Language header. */
export function matchLocale(header: string | null): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of wanted) if (isLocale(tag)) return tag;
  return DEFAULT_LOCALE;
}
