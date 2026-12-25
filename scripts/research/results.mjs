// Dated event results for the teams on the site, straight from FTCScout's public API:
//   node scripts/research/results.mjs            -> src/content/robots/results.json
// Numbers are never typed by hand. npOPR is the API field opr.totalPointsNp; OPR (with penalties) is not shown.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const API = "https://api.ftcscout.org/rest/v1";
const root = join(import.meta.dirname, "../..");
const wanted = JSON.parse(readFileSync(join(root, "scripts/research/teams.json"), "utf8"));
const today = new Date().toISOString().slice(0, 10);
// One request at a time, a second apart: it is a free service with a rate limit.
let last = Promise.resolve();
const get = (path) => (last = last.catch(() => {}).then(() => ask(path)));
async function ask(path) {
  for (let i = 0; i < 6; i++) {
    await new Promise((d) => setTimeout(d, 1100));
    const r = await fetch(API + path, { headers: { "User-Agent": "ftc-research-script" }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (r?.ok) return r.json();
    if (r?.status === 404) return null;
    const wait = Number(r?.headers.get("retry-after")) || 8 * (i + 1);
    await new Promise((d) => setTimeout(d, wait * 1000));
  }
  throw new Error(`No answer: ${path}`);
}
const events = new Map();
const event = (season, code) => {
  const k = `${season}/${code}`;
  if (!events.has(k)) events.set(k, get(`/events/${k}`));
  return events.get(k);
};
const out = {};
const jobs = wanted.map(({ team, season }) => async () => {
  const [info, played, awards] = await Promise.all([get(`/teams/${team}`), get(`/teams/${team}/events/${season}`), get(`/teams/${team}/awards?season=${season}`)]);
  const rows = [];
  for (const p of played ?? []) {
    const e = await event(season, p.eventCode);
    if (!e || !p.stats) continue;
    const s = p.stats;
    rows.push({
      code: p.eventCode, name: e.name, type: e.type, date: e.end ?? e.start, rank: s.rank, record: [s.wins, s.losses, s.ties], played: s.qualMatchesPlayed,
      npOPR: s.opr?.totalPointsNp === undefined ? null : +s.opr.totalPointsNp.toFixed(2),
      awards: (awards ?? []).filter((a) => a.eventCode === p.eventCode).map((a) => ({ type: a.type, place: a.placement })),
    });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  out[`${team}/${season}`] = { team, name: info?.name, school: info?.schoolName, city: info?.city, country: info?.country, season, retrieved: today, source: `https://ftcscout.org/teams/${team}?season=${season}`, events: rows };
});
for (const job of jobs) await job();
writeFileSync(join(root, "src/content/robots/results.json"), JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n");
for (const r of Object.values(out)) for (const e of r.events) console.log(r.team, r.name, r.season, e.code, e.date, `#${e.rank}`, e.record.join("-"), e.npOPR, e.awards.map((a) => `${a.type}${a.place}`).join(","));
