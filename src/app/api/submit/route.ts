import { isLocale } from "@/lib/i18n";
import { readJson, store } from "@/lib/store";
import { faults, read } from "@/lib/submission";

export async function POST(request: Request) {
  const b = await readJson(request, 24_000);
  if (!b) return Response.json({ error: "invalid" }, { status: 400 });
  const d = read(b);
  const wrong = faults(d);
  if (Object.keys(wrong).length) return Response.json({ error: "invalid", fields: wrong }, { status: 400 });
  // Permission to show the model is only kept when it was given for the model.
  const terms = d.use === "model" ? {} : { licence: "", terms: "", credit: "" };
  const ok = await store("robots", { ...d, ...terms, locale: typeof b.locale === "string" && isLocale(b.locale) ? b.locale : "en" });
  return ok ? Response.json({ ok }) : Response.json({ error: "unavailable" }, { status: 503 });
}
