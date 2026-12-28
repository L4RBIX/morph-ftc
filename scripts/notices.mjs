// Writes THIRD_PARTY_NOTICES.md. Robots come from src/content/robots, packages from node_modules.
//   node scripts/notices.mjs
import "./content.mjs";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const { ROBOTS, teamsOf, SEASON } = await import("@/content/robots");
const row = (...c) => `| ${c.map((x) => String(x ?? "").replace(/\|/g, "/").replace(/\s+/g, " ")).join(" | ")} |`;
const table = (head, rows) => [row(...head), `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => row(...r))].join("\n");

const shipped = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).dependencies));
const dirs = execFileSync("npm", ["ls", "--omit=dev", "--all", "--parseable"], { cwd: ROOT, encoding: "utf8" }).trim().split("\n").slice(1);
const known = { "webgl-constants": "MIT" };
const packages = [...new Set(dirs)].map((dir) => {
  const p = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f) && existsSync(join(dir, f)));
  let holder = "";
  try {
    holder = readFileSync(join(dir, file), "utf8").match(/^.*copyright.*(\d{4}|\(c\)|©).*$/im)?.[0].replace(/[*#>]/g, "").trim() ?? "";
  } catch {}
  const licence = typeof p.license === "string" ? p.license : (p.license?.type ?? p.licenses?.map((l) => l.type).join(" or ") ?? known[p.name] ?? "see package");
  return { name: p.name, version: p.version, licence: licence.replace(/^Standard 'no charge'.*/, "GSAP standard licence, no charge"), holder: holder.slice(0, 110) || (typeof p.author === "string" ? p.author : p.author?.name) || "" };
}).filter((p) => !/^(playwright|@playwright)/.test(p.name)).sort((a, b) => Number(shipped.has(b.name)) - Number(shipped.has(a.name)) || a.name.localeCompare(b.name));

const others = ROBOTS.filter((r) => r.rights.kind !== "own");
const out = `# Third-party notices

The MIT licence in [LICENSE](LICENSE) covers the program code: it began as [ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template) by JCodesMore, and MORPH's own code has the same terms.
**It does not cover the robots.** Models, photographs and films in \`public/robots\` and \`public/posters\` belong to the teams that designed the robots and follow the terms below.

## Robots

${table(
  ["Robot", "Designed by", "Terms", "Link"],
  ROBOTS.map((r) => [`${r.name}, ${SEASON[r.season].name}`, teamsOf(r), r.rights.kind === "own" ? "Own work. Ask ThunderBolts 32717 before reusing it" : r.rights.name.en, r.sources.cad.url ? `[CAD](${r.sources.cad.url})${r.rights.url ? `, [terms](${r.rights.url})` : ""}` : ""]),
)}

**What we changed in every model:** shapes simplified for the web with a limit of 0.6 mm, parts under 5.5 mm left out, parts sorted into mechanisms, movement and camera views added, finishes chosen where the CAD names none.

${others.map((r) => `**${r.name}.** ${r.rights.text.en}${r.rights.credit ? `\n\n> ${r.rights.credit}` : ""}`).join("\n\n")}

"Opened by the team" means the team wrote that it shares the files. It is a statement, not a licence, and none of these teams has endorsed MORPH. The permissions still open are listed in [RESEARCH_REPORT.md](RESEARCH_REPORT.md).

The robots contain bought parts, drawn by their makers or by the teams: controllers, motors, servos, wheels and channels by REV Robotics, goBILDA, AndyMark, Axon and others. Names and shapes belong to those companies.

## Text and data

- Facts about teams come from their own pages and carry a link where they are used. Quotes are short and marked.
- Event results: [FIRST event pages](https://ftc-events.firstinspires.org/) and [FTCScout](https://ftcscout.org/), with the date of retrieval.
- Rules: the FIRST Tech Challenge competition manual, summarised and linked, not copied.

## Fonts

Both under the [SIL Open Font License 1.1](https://openfontlicense.org/). Next.js downloads them when the site is built and serves them from the site itself.

- Geologica. Copyright 2020 The Geologisk Project Authors (https://github.com/monokromskriftforlag/geologisk)
- Martian Mono. Copyright 2021 The Martian Mono Project Authors (https://github.com/evilmartians/mono)

## Design references

- [iyo.ai](https://www.iyo.ai/) and [lightweight.info](https://lightweight.info/): studied for layout and motion. No code, text or pictures from either are in MORPH.
- Visual audit with [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, CC BY 4.0.

## Tools that made the models

Blender (GPL, which does not extend to the pictures it renders), Open CASCADE Technology (LGPL 2.1 with exception) through the Python package cadquery-ocp, glTF Transform, meshoptimizer and three-mesh-bvh (MIT), FFmpeg. None of them is part of the website.

## Packages

GSAP is free under its [standard licence](https://gsap.com/standard-license), but it is not open source: it may not go into a no-code animation builder that competes with Webflow. MORPH is free and is no such tool.

<details>
<summary>${packages.length} packages needed to run or build the site. The first ${shipped.size} are the ones we chose</summary>

${table(["Package", "Version", "Licence", "Copyright"], packages.map((p) => [p.name, p.version, p.licence, p.holder]))}

</details>

Test tools stay on the developer's computer: Playwright (Apache 2.0), axe-core (MPL 2.0), Vitest and ESLint (MIT), TypeScript (Apache 2.0).

## Phase III research references

The [engineering notes](ADVANCED_ARCHITECTURES_RESEARCH.md) credit Crossbotics, Cartesian Robotics, Ghosttt!, Technototes and BSRKR and link to the original sources. These references supply no new distributed geometry or media. Crossbotics reserves rights in its [design files](https://github.com/crossbotics/ftc-part-designs#license). The interactive teaching mechanisms are independent illustrations. See the external references in [the manifest](CAD_SOURCE_MANIFEST.json).

## Trademarks

FIRST, FIRST Tech Challenge, BIOBUZZ, DECODE and POWERPLAY are trademarks of FIRST (For Inspiration and Recognition of Science and Technology). MORPH is an independent student project. FIRST does not sponsor or endorse it.
`;
writeFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), out);
console.log(`THIRD_PARTY_NOTICES.md: ${ROBOTS.length} robots, ${packages.length} packages`);
console.log(packages.filter((p) => !p.holder || p.licence === "see package").map((p) => `${p.name}: ${p.licence}`).join("\n"));
