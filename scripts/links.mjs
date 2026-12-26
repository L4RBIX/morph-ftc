// Checks every outside link the site shows: node scripts/links.mjs [build folder, default .next]   Writes docs/links.json
// Links come from the built pages, so nothing is missed. One request at a time per site, and robots.txt is respected.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, ".."), built = join(root, process.argv[2] ?? ".next", "server/app");
if (!existsSync(built)) throw new Error("No production build found. Run: npm run build");
const AGENT = "link-check/1.0", PAUSE = 600, LIMIT = 15_000;
/** Names under which a site may have closed itself to this script or to the assistants that run it. */
const WE = ["*", "link-check", "claudebot", "claude-user", "claude-web", "claude-searchbot", "anthropic-ai"];

const links = new Map();
for (const f of readdirSync(built, { recursive: true }))
  if (String(f).endsWith(".html"))
    for (const [, raw] of readFileSync(join(built, String(f)), "utf8").matchAll(/<a [^>]*?href="(https?:\/\/[^"]+)"/g)) {
      const url = raw.replaceAll("&amp;", "&").split("#")[0];
      if (!url.includes("//localhost")) links.set(url, [...new Set([...(links.get(url) ?? []), "/" + String(f).replace(/\.html$/, "")])]);
    }

const ask = (url, method) => fetch(url, { method, redirect: "follow", headers: { "user-agent": AGENT, accept: "*/*" }, signal: AbortSignal.timeout(LIMIT) });
/** Rules of a robots.txt that apply to us, longest first, the way search engines read them. */
async function rules(origin) {
  try {
    const r = await ask(origin + "/robots.txt", "GET");
    if (!r.ok || !/text\/plain/.test(r.headers.get("content-type") ?? "")) return [];
    const out = [];
    let names = [], open = false;
    for (const line of (await r.text()).split("\n")) {
      const [, key, value] = line.replace(/#.*/, "").match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) ?? [];
      if (!key) continue;
      if (/^user-agent$/i.test(key)) { names = open ? [...names, value.toLowerCase()] : [value.toLowerCase()]; open = true; continue; }
      open = false;
      if (/^(dis)?allow$/i.test(key) && value && names.some((n) => WE.includes(n)))
        out.push({ no: /^dis/i.test(key), size: value.length, at: new RegExp("^" + value.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replaceAll("*", ".*").replace(/\\\$$|\$$/, "$")) });
    }
    return out.sort((a, b) => b.size - a.size || a.no - b.no);
  } catch { return []; }
}

const hosts = Map.groupBy(links.keys(), (u) => new URL(u).origin), result = {};
await Promise.all([...hosts].map(async ([origin, urls]) => {
  const robots = await rules(origin);
  for (const url of urls) {
    const { pathname, search } = new URL(url);
    if (robots.find((r) => r.at.test(pathname + search))?.no) { result[url] = { state: "closed to scripts", pages: links.get(url).length }; continue; }
    let state;
    try {
      let r = await ask(url, "HEAD");
      if (!r.ok) { await new Promise((d) => setTimeout(d, PAUSE)); r = await ask(url, "GET"); await r.body?.cancel(); }
      state = r.ok ? "ok" : [401, 403, 406, 429, 503, 999].includes(r.status) ? `refuses scripts (${r.status})` : `broken (${r.status})`;
      if (r.ok && r.redirected && new URL(r.url).pathname === "/" && pathname !== "/") state = "ok, but lands on the front page";
    } catch (e) { state = `no answer (${e.cause?.code ?? e.name})`; }
    result[url] = { state, pages: links.get(url).length };
    await new Promise((d) => setTimeout(d, PAUSE));
  }
}));

const tally = Object.groupBy(Object.entries(result), ([, r]) => r.state);
writeFileSync(join(root, "docs/links.json"), JSON.stringify({ date: new Date().toISOString(), checked: links.size, links: Object.fromEntries(Object.entries(result).sort()) }, null, 1) + "\n");
console.log(`${links.size} links on ${hosts.size} sites`);
for (const [state, list] of Object.entries(tally)) console.log(`${state}: ${list.length}${state === "ok" ? "" : "\n  " + list.map(([u]) => u).join("\n  ")}`);
