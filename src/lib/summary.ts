import { byId } from "@/content/architectures";
import { NEXT_STEPS, QUESTIONS, SLOT_NAMES, SUMMARY } from "@/content/build";
import { MANUAL_VERSION, SOURCES, type SourceId } from "@/content/sources";
import { UI } from "@/content/ui";
import { actuatorTotal, check, DEFAULT_ANSWERS, LIMITS, recommend, SLOTS, type Answers, type Choice, type Config } from "./builder";
import type { Locale } from "./i18n";
import { readyMade, type Proof } from "./match";

export const choiceName = (c: Choice, lang: Locale) => (c === "no-sorting" ? UI.build.noSorting[lang] : byId(c)!.name[lang]);

/** The downloadable summary, as Markdown. Pure, so it can be tested. */
export function summaryMarkdown(config: Config, answers: Answers, lang: Locale, url: string, proof?: Proof): string {
  const { ranked } = recommend(answers);
  const out: string[] = [];
  const h = (t: string) => out.push("", `## ${t}`, "");
  out.push(`# MORPH. ${SUMMARY.title[lang]}`, "", UI.build.guidance[lang], "", `${UI.footer.checked[lang]}.`);

  h(SUMMARY.given[lang]);
  for (const q of QUESTIONS) {
    const v = answers[q.key];
    const text = (Array.isArray(v) ? v : [v]).map((x) => q.options[x][lang]).join(", ") || "-";
    out.push(`- ${q.q[lang]}: ${text}`);
  }

  h(SUMMARY.chosen[lang]);
  for (const s of SLOTS) out.push(`- **${SLOT_NAMES[s][lang]}:** ${choiceName(config[s], lang)}`);
  const total = actuatorTotal(config);
  out.push("", `${UI.build.motors[lang]}: ${total.motors} / ${answers.motors}. ${UI.build.servos[lang]}: ${total.servos} / ${LIMITS.servos}. ${UI.build.budgetNote[lang]}`);

  h(SUMMARY.why[lang]);
  for (const s of SLOTS) {
    const row = ranked[s].find((r) => r.id === config[s])!;
    out.push(`### ${choiceName(config[s], lang)}`, "");
    if (ranked[s][0].id !== config[s]) out.push(`${SUMMARY.own[lang]}: ${choiceName(ranked[s][0].id, lang)}.`, "");
    row.for.forEach((r) => out.push(`- ${r[lang]}`));
    row.against.forEach((r) => out.push(`- ${UI.build.against[lang]}: ${r[lang]}`));
    out.push("");
  }

  for (const [title, key] of [[SUMMARY.pros[lang], "pros"], [SUMMARY.cons[lang], "cons"]] as const) {
    h(title);
    for (const s of SLOTS) {
      const a = byId(config[s]);
      a?.[key].forEach((c) => out.push(`- ${a.name[lang]}: ${c.text[lang]} (${UI.evidence[c.evidence][lang].toLowerCase()})`));
    }
  }

  h(SUMMARY.conflicts[lang]);
  const issues = check(config, answers);
  if (!issues.length) out.push(UI.build.none[lang]);
  issues.forEach((i) => out.push(`- ${UI.build[i.level][lang]}: ${i.text[lang]}`));

  if (proof) {
    h(SUMMARY.real[lang]);
    for (const s of SLOTS)
      for (const x of proof.on[config[s]] ?? []) {
        const r = proof.robots.find((p) => p.slug === x.slug)!;
        out.push(`- ${choiceName(config[s], lang)}: ${r.name}, ${r.team}, ${r.season}. ${x.note}.${r.cad ? ` ${r.cad}` : ""}`);
      }
    const ready = readyMade(answers, proof);
    if (ready) {
      const r = proof.robots.find((p) => p.slug === ready.slug)!;
      out.push("", `**${UI.build.ready[lang]}: ${r.name}.** ${ready.text} ${r.cad}`);
    }
    h(SUMMARY.notes[lang]);
    const said = new Set<string>();
    for (const s of SLOTS)
      for (const n of (proof.notes[config[s]] ?? []).filter((x) => !said.has(x.text)).slice(0, 2)) {
        said.add(n.text);
        out.push(`- ${n.text} (${n.team}, ${n.url})`);
      }
  }

  h(SUMMARY.ask[lang]);
  SLOTS.forEach((s) => out.push(`- ${NEXT_STEPS[config[s]].ask[lang]}`));
  h(SUMMARY.test[lang]);
  SLOTS.forEach((s, i) => out.push(`${i + 1}. ${NEXT_STEPS[config[s]].test[lang]}`));

  h(SUMMARY.sources[lang]);
  const ids = new Set<SourceId>(["manual"]);
  SLOTS.forEach((s) => byId(config[s])?.sources.forEach((x) => ids.add(x as SourceId)));
  issues.forEach((i) => i.source && ids.add(i.source));
  ids.forEach((id) => {
    const x = SOURCES[id];
    out.push(`- ${x.by}. ${x.title}${id === "manual" ? ` (${MANUAL_VERSION})` : ""}${x.url ? `. ${x.url}` : ""}`);
  });
  out.push("", "---", "", `${SUMMARY.link[lang]}: ${url}`, "", `${UI.footer.by[lang]}. ${UI.footer.legal[lang]}`, "");
  return out.join("\n");
}

const ONE = ["experience", "tools", "code", "budget", "service", "priority"] as const;
/** Asked since December 2026, so they stand at the end and older links go without. */
const LATER = ["balls", "time", "motors"] as const;

/** Answers as one short URL value, so a configuration can be shared without an account. */
export const encodeAnswers = (a: Answers) => [...ONE.map((k) => a[k]), a.goals.join("-"), a.parts.join("-"), ...LATER.map((k) => a[k])].join(".");

export function decodeAnswers(v: string | null | undefined): Answers | null {
  const bits = v?.split(".") ?? [];
  if (bits.length !== 8 && bits.length !== 10 && bits.length !== 11) return null;
  const allowed = (key: keyof Answers, value: string) => Object.hasOwn(QUESTIONS.find((q) => q.key === key)!.options, value);
  if (!ONE.every((k, i) => allowed(k, bits[i]))) return null;
  const later = LATER.map((k, i) => bits[8 + i] ?? DEFAULT_ANSWERS[k]);
  if (!LATER.every((k, i) => allowed(k, later[i]))) return null;
  const many = (key: "goals" | "parts", s: string) => [...new Set(s.split("-"))].filter((x) => x && allowed(key, x));
  return { ...Object.fromEntries(ONE.map((k, i) => [k, bits[i]])), ...Object.fromEntries(LATER.map((k, i) => [k, later[i]])), goals: many("goals", bits[6]), parts: many("parts", bits[7]) } as Answers;
}
