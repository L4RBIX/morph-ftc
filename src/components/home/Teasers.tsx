"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RobotSketch } from "@/components/build/RobotSketch";
import { Fill } from "@/components/kit/Fill";
import { useLocale } from "@/components/kit/Locale";
import { Scrub } from "@/components/kit/Scrub";
import { Stage } from "@/components/kit/Stage";
import type { Fit } from "@/three/robot/still";
import { reducedMotion, usePlayer } from "@/components/kit/usePlayer";
import { Dial } from "@/components/lab/Module";
import { crossing, ShotFigure } from "@/components/lab/ShotFigure";
import { SLOT_NAMES } from "@/content/build";
import { LAB } from "@/content/lab";
import type { Config } from "@/lib/builder";
import { deg, exitSpeed } from "@/lib/physics";
import { pairHref } from "@/lib/address";
import { choiceName } from "@/lib/summary";
import s from "./home.module.css";

type Side = { id: string; name: string; kind: string; fit: Fit; stages: string[] };

/** True once the element has come near the viewport. */
function useNear<T extends HTMLElement>(margin = "400px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, near] as const;
}

export function CompareTeaser({ a, b, stages }: { a: Side; b: Side; stages: string[] }) {
  const { locale, ui } = useLocale();
  const [ref, near] = useNear<HTMLElement>();
  const player = usePlayer();
  const { toggle } = player;
  // Runs one cycle the first time it is really in view, so the idea explains itself.
  useEffect(() => {
    if (!near || !ref.current || reducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        toggle();
      },
      { threshold: 0.6 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starts once
  }, [near]);
  return (
    <section ref={ref} className={s.compare} data-theme="dark">
      <header className="wrap">
        <Fill text={ui.home.compareTitle} tail={ui.home.compareTail} className="t-xl" />
        <div>
          <p className="fg-2">{ui.home.compareBody}</p>
          <Link className="btn" href={pairHref(locale, "robots", a.id, b.id)}>
            {ui.home.cta}
          </Link>
        </div>
      </header>
      <div className={s.duo}>
        {[a, b].map((x) => (
          <div key={x.id}>
            {near && <Stage subject={{ robot: x.id }} id={`home-${x.id}`} name={x.name} kind={x.kind} parts={[]} player={player} tone="dark" fit={x.fit} compact drag={false} zoom={false} />}
            <p>
              <b>{x.name}</b>
              <span className="fg-3">{x.kind}</span>
              <span className={`${s.captions} fg-2`}>
                {x.stages.map((t, i) => (
                  <span key={i} data-on={i === player.stage}>
                    {t}
                  </span>
                ))}
              </span>
            </p>
          </div>
        ))}
      </div>
      <div className="wrap">
        <Scrub player={player} stages={stages} />
      </div>
    </section>
  );
}

export function LabTeaser() {
  const { locale, ui } = useLocale();
  const [rpm, setRpm] = useState(2700);
  const v = exitSpeed(rpm, 0.048, "hood", 0.8);
  const hit = crossing(2.4, v, deg(62));
  return (
    <section className={`${s.lab} wrap sec`} data-theme="light">
      <div className={s.copy}>
        <Fill text={ui.home.labTitle} tail={ui.home.labTail} />
        <p className="fg-2">{ui.home.labBody}</p>
        <Dial label={LAB.shot.speed[locale]} value={rpm} min={2000} max={4000} step={20} unit={LAB.units.rpm[locale]} onChange={setRpm} />
        <Link className="btn" href={`/${locale}/lab`}>
          {ui.home.openLab}
        </Link>
      </div>
      <ShotFigure v={v} angle={62} distance={2.4} ok={hit.hit} label={hit.hit ? LAB.shot.in[locale] : hit.below ? LAB.shot.short[locale] : LAB.shot.over[locale]} />
    </section>
  );
}

const SETS: Config[] = [
  { drivetrain: "mecanum", intake: "roller-intake", sorting: "no-sorting", feeding: "serial-feed", shooter: "fixed-shooter" },
  { drivetrain: "mecanum", intake: "deployable-intake", sorting: "no-sorting", feeding: "serial-feed", shooter: "single-turret" },
  { drivetrain: "tank", intake: "flower-intake", sorting: "passive-sorting", feeding: "direct-feed", shooter: "adjustable-hood" },
];

export function BuildTeaser() {
  const { locale, ui } = useLocale();
  const [i, setI] = useState(0);
  const c = SETS[i];
  return (
    <section className={`${s.build} wrap sec`} data-theme="dark">
      <div className={s.sketch}>
        <RobotSketch config={c} label={Object.values(c).map((x) => choiceName(x, locale)).join(", ")} />
        <div role="group" aria-label={ui.home.buildTitle}>
          {SETS.map((x, k) => (
            <button key={x.shooter} type="button" aria-pressed={k === i} onClick={() => setI(k)}>
              {`${SLOT_NAMES.shooter[locale]}: ${choiceName(x.shooter, locale).toLocaleLowerCase(locale)}`}
            </button>
          ))}
        </div>
      </div>
      <div className={s.copy}>
        <Fill text={ui.home.buildTitle} tail={ui.home.buildTail} />
        <p className="fg-2">{ui.home.buildBody}</p>
        <Link className="btn" href={`/${locale}/build`}>
          {ui.home.openBuild}
        </Link>
      </div>
    </section>
  );
}
