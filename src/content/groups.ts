import type { Group } from "@/components/explore/Index";
import type { Locale } from "@/lib/i18n";
import { inFamily } from "./architectures";
import { FAMILY } from "./families";
import { FAMILIES } from "./types";

export const groupsFor = (lang: Locale): Group[] =>
  FAMILIES.map((f) => ({
    id: f,
    name: FAMILY[f].name[lang],
    question: FAMILY[f].question[lang],
    items: inFamily(f).map((a) => ({ id: a.id, name: a.name[lang], thesis: a.thesis[lang] })),
  }));
