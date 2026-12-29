import { inspectionBench } from "./inspection";
import type { Group } from "@/components/explore/Index";
import type { Locale } from "@/lib/i18n";
import { inFamily } from "./architectures";
import { FAMILY } from "./families";
import { creditOf, showing } from "./robots";
import { FAMILIES } from "./types";
import { UI } from "./ui";

export const groupsFor = (lang: Locale): Group[] =>
  FAMILIES.map((f) => ({
    id: f,
    name: FAMILY[f].name[lang],
    question: FAMILY[f].question[lang],
    items: inFamily(f).map((a) => {
      const real = inspectionBench(a.id) ? undefined : showing(a.id)[0]?.robot;
      return { id: a.id, name: a.name[lang], thesis: a.thesis[lang], still: `/posters/index/${a.id}.webp`, on: real?.name ?? "", credit: real ? creditOf(real, lang) : UI.viewer.concept[lang] };
    }),
  }));
