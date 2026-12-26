import type { Locale } from "./i18n";

// Shared by the form and by /api/submit, so the browser and the server refuse the same things.

export const USES = ["model", "link"] as const;
export const LICENCES = ["cc-by", "cc-by-sa", "cc-by-nc", "cc-by-nc-sa", "morph", "other"] as const;
export const STAGES = ["competed", "prototype", "starter", "concept"] as const;
export const SEASONS = ["biobuzz", "decode", "older"] as const;

export type Submission = {
  team: string;
  number: string;
  country: string;
  contact: string;
  robot: string;
  season: (typeof SEASONS)[number];
  stage: (typeof STAGES)[number];
  cad: string;
  docs: string;
  works: string;
  learned: string;
  use: "" | (typeof USES)[number];
  licence: "" | (typeof LICENCES)[number];
  terms: string;
  credit: string;
  may: boolean;
  adult: boolean;
};
export type Field = keyof Submission;

export const EMPTY: Submission = {
  team: "", number: "", country: "", contact: "", robot: "", season: "biobuzz", stage: "competed", cad: "", docs: "",
  works: "", learned: "", use: "", licence: "", terms: "", credit: "", may: false, adult: false,
};
export const MOST: Partial<Record<Field, number>> = { team: 80, number: 5, country: 60, contact: 160, robot: 80, cad: 500, docs: 1000, works: 2000, learned: 2000, terms: 500, credit: 160 };

export type Fault = "empty" | "url" | "number" | "choose" | "confirm" | "long";

const isUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && u.hostname.includes(".") && !u.username;
  } catch {
    return false;
  }
};
export const linksIn = (v: string) => v.split(/\s+/).filter(Boolean);

/** What stops this from being sent, field by field, in the order of the form. */
export function faults(d: Submission): Partial<Record<Field, Fault>> {
  const out: Partial<Record<Field, Fault>> = {};
  for (const k of ["team", "country", "contact", "robot"] as const) if (!d[k].trim()) out[k] = "empty";
  if (!/^[1-9]\d{0,4}$/.test(d.number)) out.number = "number";
  if (!d.cad.trim()) out.cad = "empty";
  else if (!isUrl(d.cad.trim())) out.cad = "url";
  if (!linksIn(d.docs).every(isUrl)) out.docs = "url";
  if (d.works.trim().length < 20) out.works = "empty";
  if (!d.use) out.use = "choose";
  if (d.use === "model") {
    if (!d.licence) out.licence = "choose";
    if (d.licence === "other" && !d.terms.trim()) out.terms = "empty";
    if (!d.credit.trim()) out.credit = "empty";
  }
  if (!d.may) out.may = "confirm";
  if (!d.adult) out.adult = "confirm";
  for (const [k, n] of Object.entries(MOST)) if (String(d[k as Field]).length > n) out[k as Field] = "long";
  return out;
}

/** Turns anything into a submission, dropping what does not belong. Used for saved drafts and for requests. */
export function read(v: Record<string, unknown> | null): Submission {
  const s = (k: Field) => (typeof v?.[k] === "string" ? (v[k] as string) : "");
  const one = <T extends string>(list: readonly T[], k: Field) => list.find((x) => x === v?.[k]);
  return {
    team: s("team"), number: s("number"), country: s("country"), contact: s("contact"), robot: s("robot"),
    season: one(SEASONS, "season") ?? EMPTY.season, stage: one(STAGES, "stage") ?? EMPTY.stage,
    cad: s("cad"), docs: s("docs"), works: s("works"), learned: s("learned"),
    use: one(USES, "use") ?? "", licence: one(LICENCES, "licence") ?? "", terms: s("terms"), credit: s("credit"),
    may: v?.may === true, adult: v?.adult === true,
  };
}

/** The whole form as text, for teams that would rather send it themselves. */
export function asText(d: Submission, label: (k: Field) => string, value: (k: Field) => string): string {
  const keys = (Object.keys(EMPTY) as Field[]).filter((k) => d.use === "model" || !["licence", "terms", "credit"].includes(k));
  return keys.filter((k) => value(k).trim()).map((k) => `${label(k)}: ${value(k).trim()}`).join("\n");
}

export type SubmitBody = Submission & { locale: Locale };
