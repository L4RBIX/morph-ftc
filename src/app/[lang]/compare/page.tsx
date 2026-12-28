import { profileRows } from "@/content/robots/profile";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Claims, plain } from "@/components/arch/Claims";
import arch from "@/components/arch/arch.module.css";
import { Compare, type QuestionChoice, type Side } from "@/components/compare/Compare";
import s from "@/components/compare/compare.module.css";
import { Notes } from "@/components/notes/Notes";
import { FAMILY } from "@/content/families";
import { notesOn } from "@/content/fieldnotes";
import { creditOf, CYCLE, DRIVE, factsOf, framed, GROUP, HOOD, INTAKE, LAUNCHER, type GroupId, type Robot } from "@/content/robots";
import { FAMILIES, type Architecture, type Claim } from "@/content/types";
import { UI } from "@/content/ui";
import { formatNumber, isLocale, resolve } from "@/lib/i18n";
import { pairHref, type Question } from "@/lib/address";
import { SCENARIOS } from "@/content/scenarios";
import { choices, readLook, readPair, type Pick } from "@/lib/pair";
import { pageMeta } from "@/lib/site";
import { sideBySide } from "@/three/robot/still";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };


export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { a, b } = readPair(await searchParams);
  const name = (x: Pick) => x.robot?.name ?? x.arch!.name[lang];
  return pageMeta(lang, "/compare", `${name(a)} / ${name(b)}`, UI.home.compareBody[lang]);
}

const ORDER = Object.keys(GROUP) as GroupId[];

export default async function Page({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const { question, a, b } = readPair(query);
  const whole = question === "robots";
  const ui = resolve(UI, lang);

  // The same mechanism carries the same number on both sides.
  const numbered = whole ? ORDER.filter((g) => [a, b].some((x) => x.robot!.groups.some((r) => r.id === g))) : [];
  // The names above and the captions below reach a little into the stage.
  const fits = whole ? sideBySide([a, b].map((x) => framed(x.id)), [0.84, 0.86]) : null;
  const side = ({ id, robot, arch: principle, groups }: Pick): Side => {
    if (!robot)
      return {
        id,
        name: principle!.name[lang],
        thesis: principle!.thesis[lang],
        kind: ui.compare.concept,
        subject: { concept: principle!.id },
        parts: resolve(principle!.parts, lang),
        stages: principle!.stages.map((t) => t[lang]),
      };
    const seen = robot.groups.filter((g) => !groups || groups.includes(g.id));
    return {
      id,
      name: robot.name,
      thesis: principle ? principle.name[lang] : robot.thesis[lang],
      kind: creditOf(robot, lang),
      subject: { robot: id, focus: groups ?? null, family: whole ? undefined : principle!.family },
      parts: seen.map((g) => ({ id: g.id, name: GROUP[g.id][lang], note: g.note[lang], n: whole ? numbered.indexOf(g.id) + 1 : undefined })),
      stages: principle ? principle.stages.map((t) => t[lang]) : robot.cycle.map((t, i) => (robot.stages ? `${robot.stages[i][lang]}. ${t[lang]}` : t[lang])),
      fit: fits?.[id === a.id ? 0 : 1],
    };
  };
  const questions: QuestionChoice[] = (["robots", ...FAMILIES] as Question[]).map((q) => ({
    id: q,
    name: q === "robots" ? ui.compare.robots : FAMILY[q].question[lang],
    stages: (q === "robots" ? CYCLE : FAMILY[q].stages).map((t) => t[lang]),
    options: choices(q).map((x) => ({ id: x.id, name: x.robot?.name ?? x.arch!.name[lang], real: !!x.robot })),
  }));

  const level = (n: number, why: string) => <p>{`${ui.arch.levels[n - 1]}. ${why}`}</p>;
  const claims = (items: readonly Claim[], r?: Robot) => <Claims items={plain(items, lang, r?.sources)} locale={lang} />;
  type Row = [string, (x: Pick) => React.ReactNode];
  const robotRows: Row[] = [
    [
      ui.compare.facts,
      ({ robot }) => {
        const r = robot!;
        const f = factsOf(r.slug);
        const line: [string, React.ReactNode][] = [
          [`${ui.robot.size}, ${ui.robot.mm}`, f.mm.join(" × ")],
          [ui.robot.motors, r.motors ?? ui.robot.unknown],
          [ui.robot.servos, r.servos ?? ui.robot.unknown],
          [ui.robot.parts, formatNumber(f.parts, lang)],
          [ui.robots.drive, DRIVE[r.tags.drive][lang]],
          [ui.robots.intake, INTAKE[r.tags.intake][lang]],
          [ui.robot.holds, r.holds[lang]],
          ...profileRows(r, lang).slice(0, 2),
          [ui.robots.launcher, r.tags.launcher === "none" ? LAUNCHER.none[lang] : `${LAUNCHER[r.tags.launcher][lang]}. ${HOOD[r.tags.hood][lang]}`],
        ];
        return (
          <dl className={s.facts}>
            {line.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        );
      },
    ],
    [
      ui.compare.chose,
      ({ robot }) => (
        <div className={s.choices}>
          {robot!.decisions.map((d) => (
            <div key={d.chose.en}>
              <h3 className="t-md">{d.chose[lang]}</h3>
              {claims(d.facts, robot)}
            </div>
          ))}
        </div>
      ),
    ],
    [ui.robot.learned, ({ robot }) => (robot!.learned.length ? claims(robot!.learned, robot) : <p className="fg-3">{ui.robot.nothing}</p>)],
    [ui.arch.mechanical, ({ robot }) => level(robot!.mechanical.level, robot!.mechanical.why[lang])],
    [ui.arch.software, ({ robot }) => level(robot!.software.level, robot!.software.why[lang])],
    [ui.robot.reading, ({ robot }) => claims(robot!.reading, robot)],
    [ui.robot.open, ({ robot }) => <Claims items={plain(robot!.open, lang, robot!.sources)} locale={lang} bare />],
  ];
  const on = (f: (x: Architecture) => React.ReactNode) => (x: Pick) => f(x.arch!);
  const noted = [a, b].some((x) => x.arch && notesOn(x.arch.id).length > 0);
  const archRows: Row[] = [
    ...(a.robot || b.robot
      ? [
          [
            ui.compare.here,
            (x: Pick) => (x.robot ? claims(x.robot.groups.filter((g) => x.groups!.includes(g.id)).flatMap((g) => g.what), x.robot) : <p className="fg-3">{ui.compare.concept}</p>),
          ] as Row,
        ]
      : []),
    [ui.arch.pros, on((x) => claims(x.pros))],
    [ui.arch.cons, on((x) => claims(x.cons))],
    [ui.arch.mechanical, on((x) => level(x.mechanical.level, x.mechanical.why[lang]))],
    [ui.arch.software, on((x) => level(x.software.level, x.software.why[lang]))],
    [ui.arch.packaging, on((x) => <p>{x.packaging[lang]}</p>)],
    [ui.arch.maintenance, on((x) => <p>{x.maintenance[lang]}</p>)],
    [ui.arch.failures, on((x) => <ul className={arch.fails}>{x.failures.map((f) => <li key={f.en}>{f[lang]}</li>)}</ul>)],
    ...(noted ? [[ui.notes.here, on((x) => <Notes items={notesOn(x.id).slice(0, 4)} locale={lang} />)] as Row] : []),
    [ui.arch.season, on((x) => claims(x.season))],
    [ui.arch.suits, on((x) => <p>{x.suits[lang]}</p>)],
  ];

  return (
    <>
      <Compare key={JSON.stringify([question, readLook(query)])} a={side(a)} b={side(b)} question={questions.find((q) => q.id === question)!} questions={questions} look={readLook(query)} />
      <section data-theme="light" className="wrap sec" style={{ paddingTop: 40 }}>
        <div className="t-note fg-3" style={{ display: "grid", gap: 4, maxWidth: "80ch", paddingBottom: 40 }}>
          <p>{ui.compare.sync}</p>
          <p>{whole ? ui.compare.robotsWhy : ui.compare.why}</p>
          <p>
            {ui.arch.qualitative}: {ui.arch.mechanical.toLocaleLowerCase(lang)}, {ui.arch.software.toLocaleLowerCase(lang)}
          </p>
        </div>
        <nav className={s.scenarios} aria-label={ui.home.compareBody}>
          {SCENARIOS.map(({ a, b, name, q, tune, view }) => (
            <Link key={name.en} prefetch={false} className="lk" href={pairHref(lang, q, a, b, { t: 0.72, view, apart: false, open: false, show: "", tune })}>
              {name[lang]}
            </Link>
          ))}
        </nav>
        <div className={s.heads}>
          {[a, b].map((x) => (
            <p key={x.id} className="t-md">
              <Link className="lk" href={x.robot ? `/${lang}/robots/${x.id}` : `/${lang}/explore/${x.id}`}>
                {x.robot?.name ?? x.arch!.name[lang]}
              </Link>
              {x.robot && x.arch && <span className="fg-3">{`, ${x.arch.name[lang].toLocaleLowerCase(lang)}`}</span>}
            </p>
          ))}
        </div>
        <div className={s.table}>
          {(whole ? robotRows : archRows).map(([title, cell]) => (
            <div key={title} className={s.line}>
              <h2 className="t-sm fg-3" style={{ fontWeight: 400 }}>
                {title}
              </h2>
              <div>{cell(a)}</div>
              <div>{cell(b)}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
