"use client";

import { useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/kit/Locale";
import { optedIn, setOptIn, subscribe } from "@/lib/usage";
import s from "./sources.module.css";

export function Feedback() {
  const { locale, ui } = useLocale();
  const [kind, setKind] = useState(0);
  const [message, setMessage] = useState("");
  const [team, setTeam] = useState("");
  const [state, setState] = useState<"idle" | "short" | "sending" | "sent" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const text = `${ui.feedback.kinds[kind]}${team ? `, ${team}` : ""}\n${message.trim()}`;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) return setState("short");
    setState("sending");
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, message: message.trim(), team, locale }) });
      setState(r.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  };

  if (state === "sent")
    return (
      <p className="t-md" role="status">
        {ui.feedback.sent}
      </p>
    );
  return (
    <form className={s.form} onSubmit={send} noValidate>
      <label>
        <span>{ui.feedback.kind}</span>
        <select value={kind} onChange={(e) => setKind(Number(e.target.value))}>
          {ui.feedback.kinds.map((k, i) => (
            <option key={k} value={i}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{ui.feedback.message}</span>
        <textarea rows={5} maxLength={2000} value={message} aria-invalid={state === "short"} aria-describedby="fb-state" onChange={(e) => (setMessage(e.target.value), state !== "sending" && setState("idle"))} />
      </label>
      <label>
        <span>{ui.feedback.team}</span>
        <input inputMode="numeric" maxLength={5} value={team} onChange={(e) => setTeam(e.target.value.replace(/\D/g, ""))} />
      </label>
      <p id="fb-state" role="status" className={s.note}>
        {state === "short" && ui.feedback.short}
        {state === "failed" && ui.feedback.failed}
      </p>
      <div className={s.actions}>
        <button type="submit" className="btn" disabled={state === "sending"}>
          {state === "sending" ? ui.feedback.sending : ui.feedback.send}
        </button>
        {state === "failed" && (
          <>
            <button type="button" className="btn" data-quiet onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}>
              {copied ? ui.feedback.copied : ui.feedback.copy}
            </button>
            <a className="btn" data-quiet href="https://www.instagram.com/thunderbolts.ftc/" target="_blank" rel="noreferrer">
              Instagram
            </a>
          </>
        )}
      </div>
    </form>
  );
}

export function UsageSwitch() {
  const { ui } = useLocale();
  const on = useSyncExternalStore(subscribe, optedIn, () => false);
  return (
    <label className={s.switch}>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => setOptIn(e.target.checked)} />
      <i aria-hidden="true" />
      <span>{ui.stats.on}</span>
    </label>
  );
}
