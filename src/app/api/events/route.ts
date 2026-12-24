import { readJson, store } from "@/lib/store";
import { EVENTS } from "@/lib/usage";

/** Anonymous counts. Only a known event name, a short subject and a yes/no flag are kept. */
export async function POST(request: Request) {
  const b = await readJson(request, 500);
  const event = EVENTS.find((e) => e === b?.event);
  const subject = typeof b?.subject === "string" && /^[a-z:-]{1,48}$/.test(b.subject) ? b.subject : undefined;
  if (!b || !event) return Response.json({ error: "invalid" }, { status: 400 });
  const ok = await store("events", { event, subject, returning: b.returning === true });
  return new Response(null, { status: ok ? 204 : 503 });
}
