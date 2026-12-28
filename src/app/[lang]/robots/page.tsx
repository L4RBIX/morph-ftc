import { axes, aiming, launches, profileRows } from "@/content/robots/profile";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Atlas, type Filter, type FilterId } from "@/components/robots/Atlas";
import s from "@/components/robots/atlas.module.css";
import tables from "@/components/robots/robots.module.css";
import { References } from "@/components/robots/References";
import { FieldNotes } from "@/components/notes/FieldNotes";
import { Notes } from "@/components/notes/Notes";
import { Title } from "@/components/kit/Title";
import { NOTES, NOTE_TEAMS, TOPIC, TOPICS } from "@/content/fieldnotes";
import { DRIVE, factsOf, INTAKE, LAUNCHER, ROBOTS, SEASON, SHELF, SHELVES, STRATEGY, teamsOf, type Robot } from "@/content/robots";
import { UI } from "@/content/ui";
import { formatNumber, isLocale, resolve } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "/robots", UI.robots.title[lang], UI.robots.intro[lang]) : {};
}


export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const ui = resolve(UI, lang);
  const tag: Record<FilterId, (r: Robot) => string> = {
    season: (r) => r.season,
    drive: (r) => r.tags.drive,
    launcher: (r) => r.tags.launcher,
    intake: (r) => r.tags.intake,
    strategy: (r) => r.tags.strategy,
    aim: (r) => r.profile.aim,
    launch: (r) => r.profile.launch,
    effort: (r) => String(r.mechanical.level),
  };
  const word: Record<FilterId, (v: string) => string> = {
    season: (v) => `${SEASON[v as keyof typeof SEASON].name} ${SEASON[v as keyof typeof SEASON].year}`,
    drive: (v) => DRIVE[v as keyof typeof DRIVE][lang],
    launcher: (v) => LAUNCHER[v as keyof typeof LAUNCHER][lang],
    intake: (v) => INTAKE[v as keyof typeof INTAKE][lang],
    strategy: (v) => STRATEGY[v as keyof typeof STRATEGY][lang],
    aim: (v) => aiming[v as keyof typeof aiming][lang],
    launch: (v) => launches[v as keyof typeof launches][lang],
    effort: (v) => ui.arch.levels[Number(v) - 1],
  };
  const ids = Object.keys(tag) as FilterId[];
  // Only values some robot really has are offered, so no filter can lead to an empty hall on its own.
  const filters: Filter[] = ids.map((id) => ({
    id,
    label: id === "aim" || id === "launch" ? axes[id][lang] : ui.robots[id],
    options: [...new Set(ROBOTS.map(tag[id]))].sort().map((value) => ({ value, label: word[id](value) })),
  }));
  const rows: [string, (r: Robot) => React.ReactNode][] = [
    [ui.robots.season, (r) => SEASON[r.season].name],
    [`${ui.robot.size}, ${ui.robot.mm}`, (r) => factsOf(r.slug).mm.join(" × ")],
    [ui.robots.drive, (r) => DRIVE[r.tags.drive][lang]],
    [ui.robots.intake, (r) => INTAKE[r.tags.intake][lang]],
    [ui.robot.holds, (r) => r.holds[lang]],
    [ui.robots.launcher, (r) => LAUNCHER[r.tags.launcher][lang]],
    [axes.aim[lang], (r) => profileRows(r, lang)[0][1]],
    [axes.launch[lang], (r) => launches[r.profile.launch][lang]],
    [ui.robot.motors, (r) => r.motors ?? ui.robot.unknown],
    [ui.robot.parts, (r) => formatNumber(factsOf(r.slug).parts, lang)],
    [ui.robots.rights, (r) => r.rights.name[lang]],
  ];
  return (
    <>
      <section data-theme="light" className="wrap" style={{ paddingBottom: "clamp(64px, 8vw, 128px)" }}>
        <header className={s.head}>
          <Title text={ui.robots.title} tail={ui.robots.tail} />
          <p className="t-md fg-2" style={{ fontWeight: 400 }}>
            {ui.robots.intro}
          </p>
        </header>
        <Atlas
          filters={filters}
          shelves={[
            ...SHELVES.map((id) => ({ id, name: SHELF[id].name[lang], about: SHELF[id].about[lang], below: id === "archive" ? undefined : <References shelf={id} locale={lang} /> })),
            { id: "all", name: ui.robots.everything, about: ui.robots.everythingAbout },
          ]}
          robots={ROBOTS.map((r) => ({
            slug: r.slug,
            name: r.name,
            team: teamsOf(r),
            season: `${SEASON[r.season].name} ${SEASON[r.season].year}`,
            shelf: r.shelf,
            thesis: r.thesis[lang],
            // Above the starting height once it has unfolded.
            tall: factsOf(r.slug).mm[2] > 457,
            tags: Object.fromEntries(ids.map((id) => [id, tag[id](r)])) as Record<FilterId, string>,
          }))}
        />
      </section>
      <section data-theme="dark" className="wrap sec">
        <h2 className="t-lg">
          {ui.robots.table}
          <br />
          <span className="fg-3">{ui.robots.tableTail}</span>
        </h2>
        <div className={`${tables.scroll} ${s.table}`} tabIndex={0} role="region" aria-label={ui.robots.table}>
          <table className={tables.table}>
            <thead>
              <tr>
                <th scope="col">{ui.robots.robot}</th>
                {rows.map(([h]) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROBOTS.map((r) => (
                <tr key={r.slug}>
                  <th scope="row">
                    <Link className="lk" href={`/${lang}/robots/${r.slug}`}>
                      {r.name}
                    </Link>
                  </th>
                  {rows.map(([h, cell]) => (
                    <td key={h}>{cell(r)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section data-theme="light" className="wrap sec">
        <div className={s.head} style={{ paddingTop: 0 }}>
          <Title as="h2" text={ui.robots.evolution} tail={ui.robots.evolutionTail} />
          <p>
            <Link className="btn" href={`/${lang}/robots/evolution`}>
              {ui.robots.evolutionLink}
            </Link>
          </p>
        </div>
      </section>
      <section id="notes" data-theme="light" className="wrap sec">
        <header className={s.head} style={{ paddingTop: 0 }}>
          <Title as="h2" text={ui.notes.title} tail={ui.notes.tail.replace("{n}", String(NOTE_TEAMS))} />
          <p className="fg-2">{ui.notes.intro}</p>
        </header>
        <FieldNotes
          label={ui.notes.topics}
          topics={TOPICS.map((id) => {
            const items = NOTES.filter((n) => n.topic === id);
            return { id, name: TOPIC[id][lang], count: items.length, body: <Notes items={items} locale={lang} wide /> };
          })}
        />
      </section>
    </>
  );
}
