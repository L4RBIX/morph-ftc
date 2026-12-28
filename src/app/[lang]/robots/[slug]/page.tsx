import { profileRows } from "@/content/robots/profile";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Claims, plain } from "@/components/arch/Claims";
import { Gauge } from "@/components/arch/Gauge";
import arch from "@/components/arch/arch.module.css";
import { Drawn } from "@/components/robots/Drawn";
import { Film } from "@/components/robots/Film";
import { Results } from "@/components/robots/Results";
import { RobotViewer } from "@/components/robots/RobotViewer";
import s from "@/components/robots/robots.module.css";
import { CYCLE, factsOf, GROUP, robotBySlug, ROBOTS, SEASON, teamsOf } from "@/content/robots";
import { UI } from "@/content/ui";
import { formatDate, formatNumber, isLocale, resolve } from "@/lib/i18n";
import { pairHref } from "@/lib/address";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateStaticParams = () => ROBOTS.map((r) => ({ slug: r.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const r = robotBySlug(slug);
  if (!r || !isLocale(lang)) return {};
  return pageMeta(lang, `/robots/${slug}`, `${r.name}, ${r.teams.map((t) => t.name).join(", ")}`, r.intro[lang]);
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const r = robotBySlug(slug);
  if (!r || !isLocale(lang)) notFound();
  const ui = resolve(UI, lang);
  const facts = factsOf(slug);
  const claims = (items: typeof r.learned) => plain(items, lang, r.sources);
  const teams = teamsOf(r);
  const season = SEASON[r.season];
  const error = Math.max(...Object.values(facts.web).map((w) => w.largestErrorMm));
  const measured: [string, React.ReactNode][] = [
    [`${ui.robot.size}. ${ui.robot.sizeNote}`, `${facts.mm.join(" × ")} ${ui.robot.mm}`],
    [ui.robot.parts, formatNumber(facts.parts, lang)],
    [ui.robot.motors, r.motors ?? ui.robot.unknown],
    [ui.robot.servos, r.servos ?? ui.robot.unknown],
    [ui.robot.holds, r.holds[lang]],
    [ui.robot.published, formatDate(r.published, lang)],
    ...profileRows(r, lang),
  ];
  const shot = (name: string) => facts.shots[name];
  // Close-ups hang in pairs. The view from behind shows the whole robot and closes the section.
  const photos = (r.gallery ?? []).filter((g) => shot(g.shot));
  // First the other robots of the same team, where one design turns into the next, then robots built for the same game.
  const sameTeam = (x: typeof r) => x.teams.some((t) => t.number !== null && r.teams.some((o) => o.number === t.number));
  const near = ROBOTS.filter((x) => x.slug !== slug)
    .sort((a, b) => Number(sameTeam(b)) - Number(sameTeam(a)) || Number(b.season === r.season) - Number(a.season === r.season))
    .slice(0, 5);
  const prints = photos.filter((g) => g.shot !== "rear"), rear = photos.find((g) => g.shot === "rear");
  return (
    <>
      <RobotViewer
        slug={slug}
        name={r.name}
        thesis={r.thesis[lang]}
        who={[teams, `${r.place[lang]}`, `${season.name} ${season.year}`]}
        groups={r.groups.map((g) => ({ id: g.id, name: GROUP[g.id][lang], note: g.note[lang], what: claims(g.what) }))}
        stageNames={(r.stages ?? CYCLE).map((t) => t[lang])}
        stageTexts={r.cycle.map((t) => t[lang])}
        large={Math.max(...facts.mm) > 500 || facts.mm[2] < 300}
      />

      <section data-theme="light" className="wrap sec">
        <p className={s.intro}>{r.intro[lang]}</p>
        <dl className={s.facts}>
          {measured.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={arch.row} style={{ borderTop: 0, paddingTop: "clamp(64px, 8vw, 128px)" }}>
          <h2 className="t-lg">
            {r.rights.kind === "own" ? ui.robot.decisionsOwn : ui.robot.decisions}
            <br />
            <span className="fg-3">{ui.robot.decisionsTail}</span>
          </h2>
        </div>
        {r.decisions.map((d) => (
          <div key={d.chose.en} className={arch.row}>
            <h3 className="t-md">{d.chose[lang]}</h3>
            <Claims items={claims(d.facts)} locale={lang} />
          </div>
        ))}
      </section>

      {(r.gallery || shot("exploded")) && (
        <section data-theme="dark" className={`${s.gallery} wrap`}>
          {r.film ? (
            <figure>
              <Film {...r.film} file={`/robots/${slug}/${r.film.file}`} ends={[ui.robot.whole, ui.robot.together]} />
              <figcaption style={{ marginInline: "auto", textAlign: "center" }}>{ui.robot.filmNote}</figcaption>
            </figure>
          ) : shot("exploded") && (
            <figure className={s.wide}>
              <Image src={`/robots/${slug}/exploded.webp`} alt="" width={shot("exploded")[0]} height={shot("exploded")[1]} sizes="94vw" />
              <figcaption>{ui.robot.whole}</figcaption>
            </figure>
          )}
          <Drawn slug={slug} facts={facts} names={ui.viewer.views} unit={ui.robot.mm} />
          {prints.length > 0 && (
            <div className={s.duo}>
              {prints.map((g) => (
                <figure key={g.shot}>
                  <Image src={`/robots/${slug}/${g.shot}.webp`} alt="" width={shot(g.shot)[0]} height={shot(g.shot)[1]} sizes="(max-width: 860px) 94vw, 46vw" />
                  <figcaption>{g.caption[lang]}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {rear && (
            <figure className={s.wide}>
              <Image src={`/robots/${slug}/rear.webp`} alt="" width={shot("rear")[0]} height={shot("rear")[1]} sizes="94vw" />
              <figcaption>{rear.caption[lang]}</figcaption>
            </figure>
          )}
        </section>
      )}

      {r.learned.length > 0 && (
        <section data-theme="dark" className="wrap sec">
          <div className={arch.row} style={{ borderTop: 0, padding: 0 }}>
            <h2 className="t-lg">
              {ui.robot.learned}
              <br />
              <span className="fg-3">{ui.robot.learnedTail}</span>
            </h2>
            <Claims items={claims(r.learned)} locale={lang} />
          </div>
        </section>
      )}

      <section data-theme="light" className="wrap sec">
        <div className={arch.row} style={{ borderTop: 0, paddingTop: 0 }}>
          <div>
            <h2 className="t-lg">{ui.robot.reading}</h2>
            <p className="t-note fg-3" style={{ marginTop: 12 }}>
              {ui.robot.readingNote}
            </p>
          </div>
          <Claims items={claims(r.reading)} locale={lang} />
        </div>
        <div className={`${arch.row} ${arch.pair}`}>
          <Gauge title={ui.arch.mechanical} level={r.mechanical.level} why={r.mechanical.why[lang]} names={ui.arch.levels} />
          <Gauge title={ui.arch.software} level={r.software.level} why={r.software.why[lang]} names={ui.arch.levels} />
        </div>
        <div className={arch.row}>
          <h2 className="t-md">{ui.robot.open}</h2>
          <Claims items={claims(r.open)} locale={lang} bare />
        </div>
        <Results robot={r} locale={lang} />
        <div className={arch.row} id="source">
          <h2 className="t-md">{ui.robot.source}</h2>
          <div style={{ display: "grid", gap: 20, maxWidth: "56ch" }}>
            <p>
              <b style={{ fontWeight: 500 }}>{r.rights.name[lang]}.</b> {r.rights.text[lang]}
            </p>
            {r.rights.credit && (
              <p className="t-sm fg-2" lang="en" style={{ overflowWrap: "anywhere" }}>
                {r.rights.credit}
              </p>
            )}
            <p className={arch.meta} style={{ fontSize: "var(--t-sm)" }}>
              {r.sources.cad.url && (
                <a className="lk" href={r.sources.cad.url} target="_blank" rel="noreferrer">
                  {ui.robot.openCad}
                </a>
              )}
              {r.rights.url && (
                <a className="lk" href={r.rights.url} target="_blank" rel="noreferrer">
                  {ui.robot.licence}
                </a>
              )}
              <span>{`${ui.robot.retrieved} ${formatDate(r.retrieved, lang)}`}</span>
            </p>
            <p className="fg-2">{ui.robot.convertedBody.replace("{error}", formatNumber(error, lang))}</p>
            <p className="fg-2">{ui.robot.motion}</p>
          </div>
        </div>
        <div className={arch.row}>
          <h2 className="t-md">{ui.robot.compare}</h2>
          <div className={arch.next}>
            {near.map((x) => (
              <Link key={x.slug} href={pairHref(lang, "robots", slug, x.slug)}>
                <span className="t-md">{x.name}</span>
                <span className="t-sm fg-3">{sameTeam(x) ? `${ui.robot.sameTeam}, ${SEASON[x.season].name}` : x.thesis[lang]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
