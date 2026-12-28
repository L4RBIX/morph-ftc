"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SourceLink } from "@/components/arch/Evidence";
import { useLocale } from "@/components/kit/Locale";
import { byId } from "@/content/architectures";
import { NEXT_STEPS, QUESTIONS, SLOT_NAMES, SUMMARY } from "@/content/build";
import { actuatorTotal, check, decodeConfig, DEFAULT_ANSWERS, encodeConfig, LIMITS, OPTIONS, recommend, SLOTS, type Answers, type Choice, type Config, type Slot } from "@/lib/builder";
import { hang } from "@/lib/optical";
import { nearest, readyMade, type Proof } from "@/lib/match";
import { choiceName, decodeAnswers, encodeAnswers, summaryMarkdown } from "@/lib/summary";
import { count } from "@/lib/usage";
import { RobotSketch } from "./RobotSketch";
import s from "./build.module.css";

export function Builder({ proof, initialAnswers, initialConfig }: { proof: Proof; initialAnswers?: string; initialConfig?: string }) {
  const { locale, ui } = useLocale();
  const [answers, setAnswers] = useState<Answers>(() => decodeAnswers(initialAnswers) ?? DEFAULT_ANSWERS);
  const [own, setOwn] = useState<Partial<Config>>(() => {
    const c = decodeConfig(initialConfig ?? null);
    if (!c) return {};
    const base = recommend(decodeAnswers(initialAnswers) ?? DEFAULT_ANSWERS).config;
    return Object.fromEntries(SLOTS.filter((k) => c[k] !== base[k]).map((k) => [k, c[k]]));
  });
  const [b, setB] = useState<Config | null>(null);

  const { config: base, ranked } = useMemo(() => recommend(answers), [answers]);
  const config = useMemo(() => ({ ...base, ...own }) as Config, [base, own]);
  const issues = useMemo(() => check(config, answers), [config, answers]);
  const total = actuatorTotal(config);
  const changed = SLOTS.some((k) => config[k] !== base[k]);
  const near = useMemo(() => nearest(config, proof.robots), [config, proof]);
  const ready = readyMade(answers, proof);
  const robotOf = (slug: string) => proof.robots.find((r) => r.slug === slug)!;

  useEffect(() => {
    history.replaceState(history.state, "", `?a=${encodeAnswers(answers)}&c=${encodeConfig(config)}`);
  }, [answers, config]);

  const answer = (key: keyof Answers, value: string, many: boolean) =>
    setAnswers((o) => {
      if (!many) return { ...o, [key]: value };
      const list = o[key] as string[];
      return { ...o, [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] };
    });
  const choose = (slot: Slot, id: Choice) => setOwn((o) => ({ ...o, [slot]: id }));

  const download = () => {
    const url = URL.createObjectURL(new Blob([summaryMarkdown(config, answers, locale, location.href, proof)], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `morph-${config.shooter}-${config.drivetrain}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    count("summary_download");
  };

  const sketchLabel = SLOTS.map((k) => `${SLOT_NAMES[k][locale]}: ${choiceName(config[k], locale)}`).join(". ");

  return (
    <>
      <div className={`${s.top} noprint`}>
        <form className={s.questions} onSubmit={(e) => e.preventDefault()}>
          <h1 className="t-lg" style={hang(ui.build.title)}>{ui.build.title}</h1>
          {QUESTIONS.map((q) => {
            const many = q.key === "goals" || q.key === "parts";
            return (
              <fieldset key={q.key} className={s.field}>
                <legend>{q.q[locale]}</legend>
                <div>
                  {Object.entries(q.options).map(([v, text]) => (
                    <label key={v} className={s.opt}>
                      <input type={many ? "checkbox" : "radio"} name={q.key} checked={many ? (answers[q.key] as string[]).includes(v) : answers[q.key] === v} onChange={() => answer(q.key, v, many)} />
                      <span>{text[locale]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
        </form>
        <div className={s.sheet} data-theme="dark">
          <div className={s.stick}>
            <h2 className="t-md">{ui.build.result}</h2>
            <RobotSketch config={config} label={sketchLabel} />
            <ul className={s.slots} aria-live="polite">
              {SLOTS.map((k) => (
                <li key={k}>
                  <label>
                    <span>{SLOT_NAMES[k][locale]}</span>
                    <select value={config[k]} onChange={(e) => choose(k, e.target.value as Choice)}>
                      {OPTIONS[k].map((id) => (
                        <option key={id} value={id}>
                          {choiceName(id, locale)}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
            <p className={s.status} data-bad={issues.some((i) => i.level === "blocked")}>
              <span>{`${ui.build.motors} ${total.motors} ${ui.build.of} ${answers.motors}`}</span>
              <span>{`${ui.build.servos} ${total.servos} ${ui.build.of} ${LIMITS.servos}`}</span>
              <a className="lk" href="#conflicts">
                {issues.length ? `${ui.build.conflicts}: ${issues.length}` : ui.build.none}
              </a>
            </p>
            {changed && (
              <button type="button" className="lk t-sm" style={{ justifySelf: "start", minHeight: 32 }} onClick={() => setOwn({})}>
                {ui.build.back}
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="wrap sec" data-theme="light">
        <p className="t-sm fg-2" style={{ maxWidth: "64ch", paddingBottom: 40 }}>
          {ui.build.guidance}
        </p>
        {near && (
          <div className={s.near}>
            <Image src={`/robots/${near.robot.slug}/front.webp`} alt="" width={near.robot.photo[0]} height={near.robot.photo[1]} sizes="(max-width: 860px) 100vw, 46vw" />
            <div>
              <p className="t-sm fg-3">{ui.build.nearest}</p>
              <h2 className="t-xl" style={hang(near.robot.name)}>{near.robot.name}</h2>
              <p className="fg-2">{`${near.robot.team}, ${near.robot.season}`}</p>
              <dl>
                <div>
                  <dt>{ui.build.same}</dt>
                  <dd>{near.same.map((k) => choiceName(config[k], locale)).join(", ")}</dd>
                </div>
                {near.same.length < SLOTS.length && (
                  <div>
                    <dt>{ui.build.differs}</dt>
                    <dd>{SLOTS.filter((k) => !near.same.includes(k)).map((k) => SLOT_NAMES[k][locale]).join(", ")}</dd>
                  </div>
                )}
              </dl>
              <Link className="btn" data-quiet href={`/${locale}/robots/${near.robot.slug}`}>
                {ui.build.openRobot}
              </Link>
            </div>
          </div>
        )}
        {ready && (
          <Link className={s.ready} href={`/${locale}/robots/${ready.slug}`}>
            <Image src={`/robots/${ready.slug}/front.webp`} alt="" width={robotOf(ready.slug).photo[0]} height={robotOf(ready.slug).photo[1]} sizes="(max-width: 860px) 60vw, 22vw" />
            <span>
              <span className="t-sm fg-3">{ui.build.ready}</span>
              <b>{robotOf(ready.slug).name}</b>
              <span className="fg-2">{ready.text}</span>
            </span>
          </Link>
        )}
        <div className={s.reasons}>
          {SLOTS.map((k) => {
            const id = config[k];
            const row = ranked[k].find((r) => r.id === id)!;
            const next = ranked[k].filter((r) => r.id !== id);
            const arch = byId(id);
            const note = proof.notes[id]?.[0];
            return (
              <article key={k} className={s.reason}>
                <header>
                  <p className="t-sm fg-3">{SLOT_NAMES[k][locale]}</p>
                  <h2 className="t-lg">
                    {arch ? (
                      <Link className="lk" href={`/${locale}/explore/${id}`}>
                        {choiceName(id, locale)}
                      </Link>
                    ) : (
                      choiceName(id, locale)
                    )}
                  </h2>
                  {(proof.on[id] ?? []).slice(0, 2).map((x) => (
                    <Link key={x.slug} className={s.seen} href={`/${locale}/robots/${x.slug}`}>
                      <Image src={`/robots/${x.slug}/front.webp`} alt="" width={robotOf(x.slug).photo[0]} height={robotOf(x.slug).photo[1]} sizes="160px" />
                      <span>
                        <b>{robotOf(x.slug).name}</b>
                        <span className="fg-3">{robotOf(x.slug).team}</span>
                        <span>{x.note}</span>
                      </span>
                    </Link>
                  ))}
                </header>
                <dl className={s.why}>
                  <div>
                    <dt>{ui.build.fits}</dt>
                    <dd>
                      {id !== base[k] && <p className="fg-2">{`${SUMMARY.own[locale]}: ${choiceName(base[k], locale)}`}</p>}
                      {row.for.map((r) => (
                        <p key={r.en}>{r[locale]}</p>
                      ))}
                      {row.against.map((r) => (
                        <p key={r.en}>
                          <b>{ui.build.against}:</b> {r[locale]}
                        </p>
                      ))}
                      {!row.for.length && !row.against.length && <p>{arch ? arch.suits[locale] : ui.build.noSortingNote}</p>}
                    </dd>
                  </div>
                  {arch && (
                    <>
                      <div>
                        <dt>{ui.arch.pros}</dt>
                        <dd>{arch.pros.slice(0, 2).map((c) => <p key={c.text.en}>{c.text[locale]}</p>)}</dd>
                      </div>
                      <div>
                        <dt>{ui.arch.cons}</dt>
                        <dd>{arch.cons.slice(0, 2).map((c) => <p key={c.text.en}>{c.text[locale]}</p>)}</dd>
                      </div>
                      <div>
                        <dt>{ui.build.hard}</dt>
                        <dd>
                          <p>{`${ui.arch.mechanical}: ${arch.mechanical.why[locale]}`}</p>
                          <p>{`${ui.arch.software}: ${arch.software.why[locale]}`}</p>
                        </dd>
                      </div>
                    </>
                  )}
                  <div>
                    <dt>{ui.build.test}</dt>
                    <dd>
                      <p>{NEXT_STEPS[id].test[locale]}</p>
                    </dd>
                  </div>
                  {note && (
                    <div>
                      <dt>{ui.notes.here}</dt>
                      <dd>
                        <p>{note.text}</p>
                        <p className="t-note">
                          <a className="lk fg-2" href={note.url} target="_blank" rel="noreferrer">
                            {note.team}
                          </a>
                        </p>
                      </dd>
                    </div>
                  )}
                  <div className="noprint">
                    <dt>{ui.build.alt}</dt>
                    <dd className={s.alt}>
                      {next.map((r) => (
                        <button key={r.id} type="button" className="lk" onClick={() => choose(k, r.id)}>
                          {choiceName(r.id, locale)}
                        </button>
                      ))}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
          <article className={s.reason} id="conflicts">
            <header>
              <h2 className="t-lg">{ui.build.conflicts}</h2>
            </header>
            <ul className={s.issues}>
              {issues.length === 0 && <li>{ui.build.none}</li>}
              {issues.map((i) => (
                <li key={i.text.en} data-level={i.level}>
                  <b>{ui.build[i.level]}</b>
                  <span>
                    {i.text[locale]}
                    {i.source && (
                      <small>
                        <SourceLink id={i.source} />
                      </small>
                    )}
                  </span>
                </li>
              ))}
              <li>
                <b>{`${ui.build.motors} ${total.motors}/${answers.motors}`}</b>
                <span>{ui.build.budgetNote}</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="wrap sec" data-theme="dark" style={{ paddingBlock: "clamp(56px, 7vw, 104px)" }}>
        {b && (
          <div className={s.versions}>
            {([[ui.build.versionA, config], [ui.build.versionB, b]] as const).map(([name, c]) => {
              const t = actuatorTotal(c);
              const bad = check(c, answers);
              return (
                <div key={name}>
                  <h2 className="t-md">{name}</h2>
                  <RobotSketch config={c} label={name} />
                  <dl>
                    {SLOTS.map((k) => (
                      <div key={k} data-diff={config[k] !== b[k]}>
                        <dt>{SLOT_NAMES[k][locale]}</dt>
                        <dd>{choiceName(c[k], locale)}</dd>
                      </div>
                    ))}
                    <div data-diff={actuatorTotal(config).motors !== actuatorTotal(b).motors}>
                      <dt>{ui.build.motors}</dt>
                      <dd>{t.motors}</dd>
                    </div>
                    <div data-diff={actuatorTotal(config).servos !== actuatorTotal(b).servos}>
                      <dt>{ui.build.servos}</dt>
                      <dd>{t.servos}</dd>
                    </div>
                    <div data-diff={check(config, answers).length !== check(b, answers).length}>
                      <dt>{ui.build.conflicts}</dt>
                      <dd>{bad.length}</dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
        )}
        <div className={`${s.actions} noprint`}>
          <button type="button" className="btn" onClick={download}>
            {ui.build.download}
          </button>
          <button type="button" className="btn" data-quiet onClick={() => window.print()}>
            {ui.build.print}
          </button>
          {b ? (
            <button type="button" className="btn" data-quiet onClick={() => setB(null)}>
              {ui.build.clearB}
            </button>
          ) : (
            <button type="button" className="btn" data-quiet onClick={() => setB(config)}>
              {ui.build.saveB}
            </button>
          )}
        </div>
      </section>
    </>
  );
}
