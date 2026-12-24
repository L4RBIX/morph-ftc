"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { SceneBoundary, useWebgl } from "@/components/kit/Stage";
import { useScrollProgress } from "@/components/kit/useScrollProgress";
import { SLOT_NAMES } from "@/content/build";
import { UI } from "@/content/ui";
import { requestDraw } from "@/three/playhead";
import s from "./home.module.css";

const StoryScene = dynamic(() => import("@/three/StoryScene"), { ssr: false });
const CHAPTERS = 6;
const GROUPS = ["shooter", "turret", "feed", "intake", "drivetrain"] as const;

/**
 * Hero and exploded story in one pinned scene. Scroll is the scrub line:
 * the robot comes apart as the page moves, and the studio lights come on.
 */
export function Story() {
  const { locale, ui } = useLocale();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  const webgl = useWebgl();
  // The scene reports the chapter it is showing. Without a scene, scroll position decides.
  const [shown, setShown] = useState(0);
  const [scrolled, setScrolled] = useState(0);
  const [settled, setSettled] = useState(true);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const chapter = webgl && state === "ready" ? shown : scrolled;

  useScrollProgress(root, (p) => {
    goal.current = p * CHAPTERS;
    root.current?.style.setProperty("--t", (p * CHAPTERS).toFixed(4));
    setScrolled(Math.round(p * CHAPTERS));
    requestDraw();
  });
  const onChapter = useCallback((i: number) => {
    setShown(i);
  }, []);
  // The bar at the top reads the theme below it.
  useEffect(() => {
    dispatchEvent(new Event("morph:theme"));
  }, [chapter]);
  const onReady = useCallback(() => setState("ready"), []);
  const onFail = useCallback(() => setState("failed"), []);
  const onLoad = useCallback((p: number) => root.current?.style.setProperty("--load", String(p)), []);

  const names: Record<(typeof GROUPS)[number], string> = {
    drivetrain: SLOT_NAMES.drivetrain[locale],
    intake: SLOT_NAMES.intake[locale],
    feed: UI.home.chapters[3].name[locale],
    turret: UI.home.chapters[4].name[locale],
    shooter: SLOT_NAMES.shooter[locale],
  };

  return (
    <section ref={root} className={s.story} data-state={webgl ? state : "failed"} style={{ height: `${(CHAPTERS + 1) * 100}svh` }}>
      {ui.home.chapters.map((c, i) => (
        <span key={c.id} id={c.id} className={s.anchor} style={{ top: `${(i + 1) * 100}svh` }} />
      ))}
      <div ref={pin} className={s.pin} data-theme={chapter === 0 ? "dark" : "light"} data-nav-clear data-labels={chapter === 1 && settled}>
        <h1 className={s.headline} lang={locale}>
          <span>{ui.home.headline[0]}</span>
          <span>{ui.home.headlineTail}</span>
        </h1>

        <Image className={s.poster} src="/posters/enel.webp" alt="" width={1200} height={900} priority sizes="100vw" />
        {webgl && state !== "failed" && (
          <SceneBoundary onError={onFail}>
            <StoryScene className={s.canvas} goal={goal} container={pin} label={ui.home.robot} onChapter={onChapter} onSettle={setSettled} onReady={onReady} onLoad={onLoad} />
          </SceneBoundary>
        )}

        <svg className={s.leaders} aria-hidden="true">
          {GROUPS.map((g, i) => (
            <g key={g}>
              <path data-line={g} />
              <g data-dot={g}>
                <circle r="3" />
                <text y="4">{i + 1}</text>
              </g>
            </g>
          ))}
        </svg>
        <div className={s.area} data-leader-area>
          {GROUPS.map((g) => (
            <div key={g} className={s.label} data-leader={g}>
              {names[g]}
            </div>
          ))}
        </div>

        <div className={s.hero} inert={chapter !== 0}>
          <div>
            <p>{ui.home.sub}</p>
            <Link className="btn" href={`/${locale}/compare`}>
              {ui.home.cta}
            </Link>
          </div>
          <p className={`${s.robot} t-note`}>{ui.home.robot}</p>
        </div>
        <span className={s.load} aria-hidden="true" />

        <div className={s.chapters}>
          {ui.home.chapters.map((c, i) => (
            <article key={c.id} data-on={chapter === i + 1} inert={chapter !== i + 1}>
              <h2 className="t-lg">
                {c.title}
                <br />
                <span className="fg-3">{c.tail}</span>
              </h2>
              <p>{c.body}</p>
              {"href" in c && (
                <Link className="lk" href={`/${locale}/explore/${c.href}`}>
                  {ui.home.read}
                </Link>
              )}
            </article>
          ))}
        </div>

        <nav className={s.rail} inert={chapter === 0}>
          <span className={s.railLine} aria-hidden="true" />
          {ui.home.chapters.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} aria-current={chapter === i + 1 ? "step" : undefined}>
              {c.name}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
