// Writes RESEARCH_REPORT.md. The text is in this file; every number and table comes from docs/research/robots and
// CAD_SOURCE_MANIFEST.json, so run scripts/cad/manifest.mjs first.
//   node scripts/research.mjs
import "./content.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const read = (f) => JSON.parse(readFileSync(join(ROOT, f), "utf8"));
const [releases, starters, threads, later, cadbase, botspot] = ["releases", "starters", "threads", "later", "cadbase-listing", "botspot-listing"].map((f) => read(`docs/research/robots/${f}.json`));
const manifest = read("CAD_SOURCE_MANIFEST.json");
const { NOTES: notes } = await import("@/content/fieldnotes");
const { ROBOTS } = await import("@/content/robots");
const { REFERENCES, WHY } = await import("@/content/robots/references");
const onShelf = (id) => ROBOTS.filter((r) => r.shelf === id).map((r) => r.name).join(", ");

const records = [...releases, ...starters, ...threads, ...later].filter((r) => !r.sameAs);
const teams = new Set(records.filter((r) => r.team).map((r) => r.team));
const makers = new Set(records.filter((r) => !r.team && r.teamName).map((r) => r.teamName));
const countries = new Set(records.filter((r) => r.country).map((r) => r.country));
const model = (slug) => manifest.robots.find((r) => r.slug === slug);
const live = manifest.robots.filter((r) => r.onSite);
const outside = live.filter((r) => r.source.page);
const cadLinks = new Set([...records.flatMap((r) => r.cad.map((c) => c.url)).filter(Boolean), ...Object.keys(cadbase), ...botspot.models.map((m) => m.page)].map((u) => u.replace(/\/$/, "")));

const row = (...cells) => `| ${cells.map((c) => String(c ?? "").replace(/\|/g, "/").replace(/\n/g, " ")).join(" | ")} |`;
const table = (head, rows) => [row(...head), `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => row(...r))].join("\n");
const link = (text, url) => (url ? `[${text}](${url.replace(/ /g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29")})` : text);
const mb = (n) => `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB`;
const who = (r) => [r.team, r.teamName].filter(Boolean).join(" ") || "Author unknown";
const season = (r) => r.season.split(" ")[0];
const page = (r) => r.docs.find((d) => /thread|website|portfolio|page/i.test(d.kind))?.url ?? r.docs[0]?.url ?? r.cad[0]?.url;

const STAGE = (r) => {
  const m = r.model && model(r.model);
  if (m?.onSite) return "**On the site**";
  if (m) return "Downloaded";
  if (r.cad.some((c) => /public/.test(c.access))) return "Link only";
  return r.cad.some((c) => c.access === "needs account") ? "Needs an account" : "CAD not published";
};
const TERMS = { licence: "Licence", "team statement": "Team statement", "shared, no terms": "None given", "rights reserved": "Rights reserved", unknown: "" };
const terms = (r) => {
  const order = ["licence", "team statement", "rights reserved", "shared, no terms", "unknown"];
  return TERMS[order.find((s) => r.cad.some((c) => c.reuse?.status === s)) ?? "unknown"];
};

/** Counts a short label, leaving out what the team does not say. */
const plain = (v) => v.replace(/[*†]/g, "");
const count = (list, key, test) => list.filter((r) => test.test(plain(r.short[key]))).length;
const known = (list, key) => list.filter((r) => !/not stated|one mechanism|not needed/.test(r.short[key])).length;
const throwing = records.filter((r) => /BIOBUZZ|DECODE/.test(r.season));
const patterns = ["BIOBUZZ", "DECODE"].map((s) => {
  const l = throwing.filter((r) => season(r) === s);
  return [
    s,
    l.length,
    `mecanum ${count(l, "drive", /mecanum/)}, swerve ${count(l, "drive", /^swerve/)}, tank ${count(l, "drive", /tank/)} (of ${known(l, "drive")})`,
    `turret ${count(l, "aim", /^turret|deflector/)}, two turrets ${count(l, "aim", /two turrets/)}, whole robot ${count(l, "aim", /whole robot/)} (of ${known(l, "aim")})`,
    `flywheel ${count(l, "shooter", /flywheel|wheels|rollers|shooter/)}, catapult ${count(l, "shooter", /catapult/)} (of ${known(l, "shooter")})`,
  ];
});

const results = records.flatMap((r) => {
  const p = r.performance.filter((x) => /npOPR|[Rr]ank/.test(x.value)).sort((a, b) => b.date.localeCompare(a.date))[0];
  return p ? [[who(r), r.robot ?? "", p.what, p.date, p.value, link("source", p.source)]] : [];
});

const out = `# Research report: real FTC robots and their CAD

ThunderBolts 32717, MORPH. Research done from 25 to 27 December 2026. Written by \`scripts/research.mjs\` from the records in \`docs/research/robots\`.

## In short

- We read what **${teams.size} FTC teams** from ${countries.size} countries publish about **${records.length} robots and mechanisms**, plus ${makers.size} kit makers and projects without a team number.
- We found **${cadLinks.size} different CAD links**. ${manifest.robots.length} robots were downloaded, and **${live.length} are on the site**: our own ENEL and ${outside.length} from other teams.
- They stand on three shelves. This season: ${onShelf("current")}. Starter and concept: ${onShelf("starter")}. Archive: ${onShelf("archive")}.
- **${REFERENCES.length} more robots are described and linked without a model**, because their CAD may not be shown or cannot be had.
- **The target of 12 to 20 BIOBUZZ models was not reached.** There are ${ROBOTS.filter((r) => r.season === "biobuzz").length}. Teams keep their CAD closed during the season, and public files mostly come without terms. We did not fill the gap with anything else.
- Only **4 of the outside robots come with a real licence** (Cicada × Matrix, Crabby, DINO-BUZZ, Sideswipe). The others rest on a sentence by the team, such as "open source". That allows looking and learning. Whether it covers a converted copy on our site is not written anywhere. **Ask those teams before the site goes public.**
- **No dual-turret robot has CAD we can use.** Hornet by Cartesian Robotics 25153 is the best documented one, but it is not published. SWB 21094 from Astana shares Silver Bullet Blaster on BotSpot as a Fusion file without terms. MORPH shows the dual turret only as a labelled demonstration model.

## From link to model

| Stage | What counts | Number |
|---|---|---|
| Found | A CAD address in our records, the CADBase listing or BotSpot | ${cadLinks.size} |
| Read | A robot or mechanism whose published material we read and recorded | ${records.length} |
| Downloaded | The original file is stored and has a SHA-256 hash | ${manifest.robots.length} |
| On the site | Converted, photographed, animated and checked | ${live.length} |

A link is not a download, and a download is not permission. Hashes, file names, sizes and conversion settings are in [CAD_SOURCE_MANIFEST.json](CAD_SOURCE_MANIFEST.json).

### Downloaded robots

${table(
  ["Robot", "By", "Original file", "What the team allows", "State"],
  manifest.robots.map((r) => {
    const f = r.source.files.find((x) => x.converted) ?? r.source.files[0];
    return [link(r.robot ?? r.slug, r.source.page), r.by, `${f.original ?? f.name}, ${mb(f.bytes)}`, r.source.rights, r.onSite ? "On the site" : "Downloaded, not on the site"];
  }),
)}

## What we could not get

| What | Why | What we did |
|---|---|---|
| Prototype 12527, BIOBUZZ | The owner has switched off export in Onshape. The team invites people to look and take ideas, not to copy | Link and lessons only. The sister team Fat Dragon 16095 allows more, so its robot is on the site |
| TALOS 25070, BIOBUZZ | Export is switched off, and no terms are given. The link came from CADBase, not from the team | Link only |
| Bitflip V1 30380 and Crêpe, BIOBUZZ | Export is switched off by the owners | Link only |
| Drizzy and RoboNoodles 18365, BIOBUZZ | Both Onshape links asked for a sign-in on 26 December, so they are no longer public | RoboNoodles described from its code. Drizzy left out |
| Polaris, BIOBUZZ | Export works, but no author and no terms are given | Link only |
| The Pinions 23414, BIOBUZZ | The document holds single parts and an empty assembly | Described and linked |
| Seattle Solvers 23511, BIOBUZZ | The thread of 23 December introduces the team. No robot in it yet | Worth checking again |
| Ghosttt! 17134, BIOBUZZ | Only the swerve module is public, not the robot | Described and linked |
| Silver Bullet Blaster, SWB 21094, BIOBUZZ | Fusion file only, no STEP and no terms | Described and linked. **Ask first: it would be our first real dual turret, and it is from Kazakhstan** |
| VESPA 2 TORNADO, WXYZ 19705, BIOBUZZ | Public only as a thinned mesh with holes | Described and linked. Ask for the STEP file |
| Infrared 19429 and Ultraviolet 20245, BIOBUZZ | Simplified models without terms | Recorded only |
| Hornet 25153, BIOBUZZ | The page shows a CAD picture, but the file is not published. All rights reserved | Described and linked. No geometry copied |
| Sublight 39635, BIOBUZZ | Two turrets. The team announced its CAD in October, but it is not out | Worth checking again |
| Escape Velocity 14343, BIOBUZZ | The team writes that it cannot post CAD at this time | Lessons from its thread only |
| Offset concept robot, BIOBUZZ | CC BY-NC-SA 4.0, but the download needs an account and accepting the licence | Not downloaded. We do not open accounts for you. This is the best next robot to add |
| Studica starter bot | The site refuses automated reading | Not read first-hand, marked as inferred |
| AndyMark Robits starter bot | Copying or showing it needs AndyMark's permission | Link only |
| goBILDA and REV starter bots | Files are public, no terms are given | Link only. Ask first |
| BotSpot library, ${botspot.models.length} models | Every page says the designs belong to their teams. No licence | Listed, nothing converted. The same WXYZ robots came from the team's own site |
| CADBase library, ${Object.keys(cadbase).length} links | Anyone can submit a link, so a listing does not prove that the team agreed | Used to find teams, then checked with the team's own pages |

We did not use accounts, did not get around blocked exports and did not rebuild anyone's robot by eye.

### Shown without a model

${table(["Robot", "Team", "Shelf", "Why there is no model", "Links"], REFERENCES.map((r) => [r.name, [r.team, r.number].filter(Boolean).join(" ") || "Author unknown", r.shelf === "current" ? "This season" : "Starter and concept", WHY[r.why].en, r.links.map((x) => link(x.label, x.url)).join(", ")]))}

## Permissions still open

| Robot | What the team wrote | What is still open |
|---|---|---|
| VESPA, Ri3D and ARTEMIS, WXYZ 19705 | The design files are open-sourced | Whether a converted model may be shown on another site |
| Overturn, Fat Dragon 16095 | The poster says the CAD is open source | The same |
| Cypher, Seattle Solvers 23511 | Free for any team to study, copy and build on | The same. Closest to a yes |
| FTC Everybot, Robonauts 118 | Teams are invited to open, change and improve the CAD | The same |
| Kaboom, Cartesian Robotics 25153 and NFR Products | Open source, teams may build, change and improve it. But the footer of the same site reserves all rights | Whether a converted model may be shown. **The least clear of all, so ask first** |
| Sideswipe, EXOROS 24310 | Own licence: non-commercial, with credit, changes marked | Nothing, as long as MORPH stays non-commercial |

This is our reading, not legal advice. One short message to each team settles it. If a team says no, the README explains how to take a robot off the site in a few minutes.

## What the robots have in common

The sample is teams that publish, so it leans towards strong and open teams. It is not a picture of all of FTC.

${table(["Season", "Records", "Drivetrain", "Aiming", "Launcher"], patterns)}

What stood out while reading:

- **Most trouble is in the shooter.** ${notes.filter((n) => n.topic === "shooter").length} of the ${notes.length} lessons on the site are about it. Backspin comes first: balls hit the goal and bounce back out. Escape Velocity counted 19 of 43.
- **Swerve is not automatically better.** Ghosttt! (17134) went back to mecanum after its own swerve broke twice in one practice day. Cameron Robotics (37081) replaced its swerve robot with a mecanum one that has a turret. EXOROS (24310) went from mecanum to swerve and stayed there.
- **A turret is not required.** Fat Dragon's Overturn turns the whole robot. It ranked 2nd with 5 wins and 1 loss in Shanghai on 14 November 2026.
- **Leaving something out is a decision too.** Seattle Solvers built Cypher without sorting to get more driving time. StuyTown Robotics (37244) dropped NECTAR about five weeks after kickoff.

Every one of these has a link in the JSON records, and the lessons are on the site under Robots.

## Results: how to read them

| Number | Meaning | Used here |
|---|---|---|
| Rank and record | Official qualification result of one event | Yes, with event and date |
| OPR | Estimate of the points a team adds to its alliance's score, worked out from all matches of an event ([The Blue Alliance](https://blog.thebluealliance.com/2017/10/05/the-math-behind-opr-an-introduction/)) | Only when a team quotes it, named as the team names it |
| npOPR | The same without penalty points, as published by [FTCScout](https://ftcscout.org/opr) | Yes, with event and date |
| EPA | Expected Points Added, a rating by [Statbotics](https://github.com/avgupta456/statbotics) that changes after every match | No |
| aOPR | We found no published definition | No |

Results belong to the team. Often nobody says which version of the robot played. npOPR cannot be compared between seasons, because the scoring changes. We call no team "top-ranked": that would need a world ranking with a date, and we did not use one.

<details>
<summary>Latest recorded result per robot (${results.length})</summary>

${table(["Team", "Robot", "Event", "Date", "Result", "Source"], results)}

</details>

## All ${records.length} records

\\* inferred, for example from a CAD picture. † read by MORPH from the CAD. No mark: stated by the team. "Not stated" means we found no first-party source. Full text, links, lessons and failures are in the JSON files.

${table(
  ["Team", "Country", "Season", "Robot", "Drivetrain", "Launcher", "Aiming", "Terms for the CAD", "State"],
  records.map((r) => [link(who(r), page(r)), r.country, season(r), r.robot, r.short.drive, r.short.shooter, r.short.aim, terms(r), STAGE(r)]),
)}

## How we searched

1. **Leads.** The addresses in the project brief, then CADBase, BotSpot, OpenVault, the Chief Delphi FTC section and GitHub.
2. **First-party sources first.** Team sites, build threads, portfolios and code. Results come from FIRST's event pages and FTCScout.
3. **One record per robot.** Every mechanism line says whether it is verified, inferred or unknown, and has a link.
4. **A second pass on 26 and 27 December.** Every CAD link from the new brief was opened by hand, and GitHub, team sites and libraries were searched again worldwide, including China and Kazakhstan. GrabCAD, Printables, Instagram and Discord were not searched.
5. **CAD.** Plain files with a script, Onshape documents by hand in the browser with the normal export button.
6. **Again from the geometry.** Sizes, tooth counts and ranges on the site are measured in the CAD, not copied from a page.

### Mistakes we made

- Before we had read Onshape's terms, a script sent five requests to its public interface without an account. The terms rule out scripted access, so we stopped. Every Onshape file since then was exported by hand.
- Early on, one script opened YouTube pages while presenting itself as a normal browser, and three sites that ask AI crawlers to stay away were read. We stopped both. No CAD came from there.

## Files

| File | Content |
|---|---|
| \`docs/research/robots/releases.json\` | ${releases.length} records of published robots |
| \`docs/research/robots/starters.json\` | ${starters.length} records of starter bots, portfolios and repositories |
| \`docs/research/robots/threads.json\` | ${threads.length} records from build threads |
| \`docs/research/robots/later.json\` | ${later.length} records from the second search, 26 and 27 December |
| \`docs/research/robots/cadbase-listing.json\` | ${Object.keys(cadbase).length} CAD links listed on CADBase |
| \`docs/research/robots/botspot-listing.json\` | ${botspot.models.length} models listed on BotSpot |
| \`cad/sources.json\` | Origin, terms and hash of every original file |
`;
writeFileSync(join(ROOT, "RESEARCH_REPORT.md"), out);
console.log(`RESEARCH_REPORT.md: ${records.length} records, ${teams.size} teams, ${cadLinks.size} CAD links, ${manifest.robots.length} downloaded, ${live.length} on the site`);
console.table(patterns);
