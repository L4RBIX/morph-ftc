import { appendFile, mkdir, stat } from "node:fs/promises";
import { join } from "node:path";

/** Stop appending to a log at this size, so a flood cannot fill the disk. */
const MAX_BYTES = 20_000_000;

/**
 * Where submissions go. Both are optional:
 *   MORPH_WEBHOOK_URL  receives each record as JSON
 *   MORPH_DATA_DIR     a writable folder for JSON Lines files
 * With neither set the route answers 503 and the page offers another way.
 */
export async function store(name: "feedback" | "events" | "robots", record: Record<string, unknown>): Promise<boolean> {
  const row = { ...record, at: new Date().toISOString() };
  const hook = process.env.MORPH_WEBHOOK_URL;
  const dir = process.env.MORPH_DATA_DIR;
  try {
    if (hook) {
      const r = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: name, ...row }), signal: AbortSignal.timeout(5000) });
      return r.ok;
    }
    if (dir) {
      await mkdir(dir, { recursive: true });
      const file = join(dir, `${name}.jsonl`);
      const size = await stat(file).then((s) => s.size, () => 0);
      if (size > MAX_BYTES) return false;
      await appendFile(file, JSON.stringify(row) + "\n");
      return true;
    }
  } catch (e) {
    console.error(`store ${name}:`, e instanceof Error ? e.message : e);
  }
  return false;
}

/** Parses a small JSON body and rejects anything else. */
export async function readJson(request: Request, max: number): Promise<Record<string, unknown> | null> {
  const text = await request.text().catch(() => "");
  if (!text || text.length > max) return null;
  try {
    const v: unknown = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
