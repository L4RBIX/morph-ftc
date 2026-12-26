"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import arch from "@/components/arch/arch.module.css";
import { useLocale } from "@/components/kit/Locale";
import form from "@/components/sources/sources.module.css";
import { SUBMIT } from "@/content/submit";
import { resolve } from "@/lib/i18n";
import { asText, EMPTY, faults, LICENCES, MOST, read, SEASONS, STAGES, USES, type Field, type Submission } from "@/lib/submission";
import s from "./submit.module.css";

const KEY = "morph.submission";
type State = "idle" | "sending" | "sent" | "failed";

export function SubmitForm() {
  const { locale } = useLocale();
  const t = resolve(SUBMIT, locale);
  const uid = useId();
  const ref = useRef<HTMLFormElement>(null);
  const [d, setD] = useState<Submission>(EMPTY);
  const [state, setState] = useState<State>("idle");
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrong = tried ? faults(d) : {};
  const count = Object.keys(wrong).length;

  // A draft survives a closed tab. It is read after the first paint, because the server cannot know it.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the browser's copy is only known here
      if (saved) setD({ ...read(JSON.parse(saved)), may: false, adult: false });
    } catch {
      // No storage or a damaged draft: start with an empty form.
    }
  }, []);
  const change = (next: Partial<Submission>) => {
    const all = { ...d, ...next };
    setD(all);
    setCopied(false);
    if (state === "failed") setState("idle");
    try {
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      // Private mode: the form works without a draft.
    }
  };
  const reset = () => {
    setD(EMPTY);
    setTried(false);
    setState("idle");
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Nothing was stored.
    }
  };

  const id = (k: Field) => `${uid}${k}`;
  const said = (k: Field) => (wrong[k] ? (k === "works" && wrong[k] === "empty" ? t.worksShort : t.faults[wrong[k]]) : "");
  const attrs = (k: Field, hint?: string) => ({
    id: id(k),
    name: k,
    "aria-invalid": wrong[k] ? true : undefined,
    "aria-describedby": [wrong[k] && `${id(k)}-e`, hint && `${id(k)}-h`].filter(Boolean).join(" ") || undefined,
  });
  const field = (k: Field, input: ReactNode, hint?: string) => (
    <div className={s.field}>
      <label htmlFor={id(k)}>{t.fields[k]}</label>
      {input}
      {hint && (
        <p id={`${id(k)}-h`} className="t-note fg-3">
          {hint}
        </p>
      )}
      <Said id={`${id(k)}-e`} text={said(k)} />
    </div>
  );
  const line = (k: "team" | "country" | "contact" | "robot" | "cad" | "credit" | "terms", more: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    field(k, <input {...attrs(k)} value={d[k]} maxLength={MOST[k]} onChange={(e) => change({ [k]: e.target.value })} {...more} />);
  const area = (k: "docs" | "works" | "learned", rows: number, hint?: string) =>
    field(k, <textarea {...attrs(k, hint)} rows={rows} value={d[k]} maxLength={MOST[k]} onChange={(e) => change({ [k]: e.target.value })} />, hint);

  const value = (k: Field) => {
    if (k === "season") return t.season[d.season];
    if (k === "stage") return t.stage[d.stage];
    if (k === "use") return d.use && t.use[d.use].name;
    if (k === "licence") return d.licence && t.licence[d.licence];
    if (k === "may" || k === "adult") return d[k] ? t.yes : "";
    return d[k];
  };
  const text = asText(d, (k) => t.fields[k], value);
  const save = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `morph-robot-${d.number || "team"}.txt` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const first = (Object.keys(EMPTY) as Field[]).find((k) => faults(d)[k]);
    if (first) {
      const el = ref.current?.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
      return;
    }
    setState("sending");
    try {
      const r = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, locale }) });
      if (!r.ok) return setState("failed");
      reset();
      setState("sent");
      scrollTo({ top: 0 });
    } catch {
      setState("failed");
    }
  };

  if (state === "sent")
    return (
      <div className={arch.row} role="status">
        <h2 className="t-lg">{t.sent}</h2>
        <div style={{ display: "grid", gap: 24, justifyItems: "start" }}>
          <p>{t.sentBody}</p>
          <button type="button" className="btn" onClick={reset}>
            {t.another}
          </button>
        </div>
      </div>
    );

  const part = (i: number, children: ReactNode) => (
    <fieldset className={arch.row}>
      <div className={s.about}>
        <legend className="t-lg">
          <span className="fg-3">{i + 1}</span> {t.parts[i].title}
        </legend>
        <p className="fg-2">{t.parts[i].body}</p>
      </div>
      <div className={`${form.form} ${s.fields}`}>{children}</div>
    </fieldset>
  );
  return (
    <form ref={ref} onSubmit={send} noValidate className={s.whole}>
      {part(
        0,
        <>
          <div className={s.two}>
            {line("team", { autoComplete: "organization" })}
            {field("number", <input {...attrs("number")} inputMode="numeric" maxLength={5} value={d.number} onChange={(e) => change({ number: e.target.value.replace(/\D/g, "") })} />)}
          </div>
          {line("country")}
          {line("contact")}
        </>,
      )}
      {part(
        1,
        <>
          {line("robot")}
          <div className={s.two}>
            {field(
              "season",
              <select {...attrs("season")} value={d.season} onChange={(e) => change({ season: e.target.value as Submission["season"] })}>
                {SEASONS.map((v) => (
                  <option key={v} value={v}>
                    {t.season[v]}
                  </option>
                ))}
              </select>,
            )}
            {field(
              "stage",
              <select {...attrs("stage")} value={d.stage} onChange={(e) => change({ stage: e.target.value as Submission["stage"] })}>
                {STAGES.map((v) => (
                  <option key={v} value={v}>
                    {t.stage[v]}
                  </option>
                ))}
              </select>,
            )}
          </div>
          {line("cad", { type: "url", inputMode: "url", placeholder: "https://" })}
          {area("docs", 3, t.hints.docs)}
        </>,
      )}
      {part(
        2,
        <>
          {area("works", 6)}
          {area("learned", 4)}
        </>,
      )}
      {part(
        3,
        <>
          <div className={s.field} role="radiogroup" aria-labelledby={`${id("use")}-l`} aria-describedby={wrong.use ? `${id("use")}-e` : undefined}>
            <p id={`${id("use")}-l`} className={s.label}>
              {t.fields.use}
            </p>
            {USES.map((v) => (
              <label key={v} className={s.choice} data-on={d.use === v}>
                <input type="radio" name="use" value={v} checked={d.use === v} onChange={() => change({ use: v })} />
                <span>
                  <b>{t.use[v].name}</b>
                  <span className="fg-2">{t.use[v].body}</span>
                </span>
              </label>
            ))}
            <Said id={`${id("use")}-e`} text={said("use")} />
          </div>
          {d.use === "model" && (
            <>
              {field(
                "licence",
                <select {...attrs("licence", t.hints.licence)} value={d.licence} onChange={(e) => change({ licence: e.target.value as Submission["licence"] })}>
                  <option value="">{t.choose}</option>
                  {LICENCES.map((v) => (
                    <option key={v} value={v}>
                      {t.licence[v]}
                    </option>
                  ))}
                </select>,
                t.hints.licence,
              )}
              {d.licence === "other" && line("terms")}
              {line("credit", { placeholder: d.team && d.number ? `${d.team} ${d.number}` : undefined })}
            </>
          )}
          {(["may", "adult"] as const).map((k) => (
            <div key={k} className={s.field}>
              <label className={s.tick}>
                <input type="checkbox" {...attrs(k)} checked={d[k]} onChange={(e) => change({ [k]: e.target.checked })} />
                <span>{t.fields[k]}</span>
              </label>
              <Said id={`${id(k)}-e`} text={said(k)} />
            </div>
          ))}
          <p className="t-note fg-3">{t.privacy}</p>
          <p role="status" className={form.note}>
            {state === "failed" ? t.failed : count > 0 ? t.check.replace("{n}", String(count)) : ""}
          </p>
          <div className={form.actions}>
            <button type="submit" className="btn" disabled={state === "sending"}>
              {state === "sending" ? t.sending : t.send}
            </button>
            {state === "failed" && (
              <>
                <button type="button" className="btn" data-quiet onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}>
                  {copied ? t.copied : t.copy}
                </button>
                <button type="button" className="btn" data-quiet onClick={save}>
                  {t.download}
                </button>
                <a className="btn" data-quiet href="https://www.instagram.com/thunderbolts.ftc/" target="_blank" rel="noreferrer">
                  Instagram
                </a>
              </>
            )}
          </div>
          <p className="t-note fg-3">
            {t.saved}{" "}
            <button type="button" className="lk" onClick={reset}>
              {t.clear}
            </button>
          </p>
        </>,
      )}
    </form>
  );
}

function Said({ id, text }: { id: string; text: string }) {
  return text ? (
    <p id={id} className={form.note}>
      {text}
    </p>
  ) : null;
}
