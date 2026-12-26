"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { SceneBoundary } from "@/components/kit/Stage";
import { useScrollProgress } from "@/components/kit/useScrollProgress";
import { useWebgl } from "@/lib/gl";
import { hang } from "@/lib/optical";
import { requestDraw } from "@/three/playhead";
import s from "./home.module.css";

const StoryScene = dynamic(() => import("@/three/StoryScene"), { ssr: false });
const CHAPTERS = 6;
const GROUPS = ["shooter", "turret", "feed", "intake", "drivetrain"] as const;

/**
 * Hero and exploded story in one pinned scene. The page opens on a photograph. The first scroll or drag hands over to the
 * live model, seen by the same camera, and from there scroll is the scrub line: the robot comes apart and runs a cycle.
 */
export function Story({ slug }: { slug: string }) {
  const { locale, ui } = useLocale();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  const webgl = useWebgl() === "on";
  // The scene reports the chapter it is showing. Without a scene, scroll position decides.
  const [shown, setShown] = useState(0);
  const [scrolled, setScrolled] = useState(0);
  const [settled, setSettled] = useState(true);
  const [live, setLive] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const chapter = webgl && state === "ready" ? shown : scrolled;

  useScrollProgress(root, (p) => {
    goal.current = p * CHAPTERS;
    root.current?.style.setProperty("--t", (p * CHAPTERS).toFixed(4));
    setScrolled(Math.round(p * CHAPTERS));
    requestDraw();
  });
  // The bar at the top reads the theme below it.
  useEffect(() => {
    dispatchEvent(new Event("morph:theme"));
  }, [chapter]);
  const onReady = useCallback(() => setState("ready"), []);
  const onError = useCallback(() => setState("failed"), []);
  const onProgress = useCallback((p: number) => root.current?.style.setProperty("--load", String(p)), []);

  const names = Object.fromEntries(ui.home.chapters.slice(1).map((c) => [c.id, c.name]));

  return (
    <section ref={root} className={s.story} data-state={webgl ? state : "failed"} data-live={live && state === "ready"} style={{ height: `${(CHAPTERS + 1) * 100}svh` }}>
      {ui.home.chapters.map((c, i) => (
        <span key={c.id} id={c.id} className={s.anchor} style={{ top: `${(i + 1) * 100}svh` }} />
      ))}
      <div ref={pin} className={s.pin} data-theme={chapter === 0 ? "dark" : "light"} data-nav-clear data-labels={chapter === 1 && settled}>
        <h1 className={s.headline} lang={locale}>
          <span style={hang(ui.home.headline[0])}>{ui.home.headline[0]}</span>
          <span style={hang(ui.home.headlineTail)}>{ui.home.headlineTail}</span>
        </h1>

        <div ref={photo} className={s.photo}>
          <Image src={`/robots/${slug}/front.webp`} alt="" fill priority sizes="(max-aspect-ratio: 1/1) 110vw, 100svh" />
        </div>
        {webgl && state !== "failed" && (
          <SceneBoundary onError={onError}>
            <StoryScene slug={slug} className={s.canvas} goal={goal} photo={photo} container={pin} label={ui.home.robot} onChapter={setShown} onSettle={setSettled} onLive={setLive} onReady={onReady} onProgress={onProgress} onError={onError} />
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
        {/* On the whole robot the labels are the way to each chapter; afterwards the rail takes over. */}
        <div className={s.area} data-leader-area inert={chapter !== 1}>
          {GROUPS.map((g) => (
            <a key={g} className={s.label} data-leader={g} href={`#${g}`}>
              {names[g]}
            </a>
          ))}
        </div>

        <div className={s.hero} inert={chapter !== 0}>
          <div>
            <p>{ui.home.sub}</p>
            <Link className="btn" href={`/${locale}/compare`}>
              {ui.home.cta}
            </Link>
          </div>
          <Link className={`${s.robot} t-note`} href={`/${locale}/robots/${slug}`}>
            {ui.home.robot}
          </Link>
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

        <nav className={s.rail} inert={chapter < 2}>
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
