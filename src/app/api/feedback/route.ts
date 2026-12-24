import { isLocale } from "@/lib/i18n";
import { readJson, store } from "@/lib/store";

export async function POST(request: Request) {
  const b = await readJson(request, 12_000);
  const message = typeof b?.message === "string" ? b.message.trim() : "";
  const kind = Number(b?.kind);
  const team = typeof b?.team === "string" ? b.team : "";
  if (!b || message.length < 10 || message.length > 2000 || !Number.isInteger(kind) || kind < 0 || kind > 3 || !/^\d{0,5}$/.test(team))
    return Response.json({ error: "invalid" }, { status: 400 });
  const ok = await store("feedback", { kind: ["error", "translation", "example", "idea"][kind], message, team, locale: typeof b.locale === "string" && isLocale(b.locale) ? b.locale : "en" });
  return ok ? Response.json({ ok }) : Response.json({ error: "unavailable" }, { status: 503 });
}
