// Runs the production build: node scripts/serve.mjs   (PORT, default 3000)
// The standalone server does not carry static files, so they are linked in first.
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";
const root = join(import.meta.dirname, "..");
const dist = process.env.MORPH_DIST ?? ".next";
const out = join(root, dist, "standalone");
if (!existsSync(join(out, "server.js"))) {
  console.error("No production build found. Run: npm run build");
  process.exit(1);
}
cpSync(join(root, "public"), join(out, "public"), { recursive: true });
cpSync(join(root, dist, "static"), join(out, dist, "static"), { recursive: true });
await import(join(out, "server.js"));
