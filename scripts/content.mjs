// Lets plain Node scripts read the site's own content, which is TypeScript with "@/" paths and JSON:
//   import "./content.mjs"; const { ROBOTS } = await import("@/content/robots");
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = new URL("../src/", import.meta.url);
registerHooks({
  resolve(spec, context, next) {
    if (!/^(@\/|\.|file:)/.test(spec)) return next(spec, context);
    const url = spec.startsWith("@/") ? new URL(spec.slice(2), SRC) : new URL(spec, context.parentURL);
    if (!url.href.startsWith(SRC.href)) return next(spec, context);
    const base = fileURLToPath(url);
    const hit = [base, `${base}.ts`, `${base}/index.ts`].find((f) => existsSync(f) && /\.\w+$/.test(f));
    return hit ? { url: pathToFileURL(hit).href, shortCircuit: true, format: hit.endsWith(".json") ? "module" : "module-typescript" } : next(spec, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".json")) return next(url, context);
    return { format: "module", shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), "utf8")}` };
  },
});
