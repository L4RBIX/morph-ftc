"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Fill } from "@/components/kit/Fill";
import { useScrollProgress } from "@/components/kit/useScrollProgress";
import s from "./reference.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const FEATURES = [
  ["Grip", "Soft fins deform around the ball and hold it across the full width."],
  ["Climb", "The ramp turns horizontal speed into height for the transfer."],
  ["Clear", "Reversing the roller is the first answer to a jam."],
];
const VARIANTS = [
  ["roller-intake", "Fixed"],
  ["deployable-intake", "Fold-out"],
  ["serial-feed", "Magazine"],
] as const;
const SPEC = [
  ["Ball, small", "2.8 in"],
  ["Ball, large", "3.6 in"],
  ["Start size", "18 in cube"],
  ["Motors", "8 at most"],
  ["Servos", "8 at most"],
  ["Held at once", "4 at most"],
];
const QUESTIONS = [
  ["Why does this page exist?", "It is a layout study. It rebuilds the section order, proportions and scroll behaviour of iyo.ai with our own code, text and objects."],
  ["Is any source code or media copied?", "No. Every object is drawn in code by our team, and the type is Geologica and Martian Mono."],
  ["Is it part of the product?", "No. It runs in development only and is left out of production."],
];

/** Independent reconstruction of the iyO One page structure, used to test the shared kit. */
export function Reference() {
  const story = useRef<HTMLElement>(null);
  const [apart, setApart] = useState(0);
  const [feature, setFeature] = useState(0);
  const [variant, setVariant] = useState(0);
  useScrollProgress(story, (p) => setApart(Math.min(1, p * 1.25)));
  return (
    <main className={s.page}>
      <nav className={s.nav}>
        <b>Study</b>
        <a href="#spec">Dimensions</a>
      </nav>

      <section className={s.hero} data-theme="dark">
        <h1>Roller one</h1>
        <Scene className={s.heroScene} id="roller-intake" tone="dark" camera={[5.4, 2.6, 6.6]} target={[0, 1.75, 0]} />
      </section>

      <section className={s.statement} data-theme="dark">
        <p className="t-note fg-3">Overview</p>
        <div>
          <Fill as="p" className={s.big} text="A roller intake is the first machine most teams build. It touches the ball once and from then on the robot owns it. Everything after that depends on this moment." />
          <div className={s.features}>
            {FEATURES.map(([name, text], i) => (
              <button key={name} type="button" aria-expanded={feature === i} onClick={() => setFeature(i)}>
                <span>{name}</span>
                <span className={s.more}>{text}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={s.story} ref={story} data-theme="dark">
        <div className={s.pin}>
          <Scene className={s.full} id="roller-intake" tone="dark" camera={[6.8, 3.2, 8.4]} target={[0, 1.3, 0]} explode={apart} />
        </div>
      </section>

      <section className={s.panel} data-theme="light" style={{ background: "#f3f2ef" }}>
        <Scene className={s.full} id="roller-intake" tone="light" scale={0.72} camera={[1.2, 1.9, 6.4]} target={[0, 1.35, 0]} />
        <Fill text="Full width" tail="for rough aim" className="t-md" />
        <p>The roller spans the whole front of the robot, so the driver only has to be roughly right.</p>
      </section>
      <section className={s.panel} data-theme="light">
        <Scene className={s.full} id="deployable-intake" tone="light" scale={0.68} camera={[-3.5, 3.6, 7.2]} target={[0, 1.1, 0]} />
        <Fill text="Folds inside" tail="reaches past the frame" className="t-md" />
        <p>Arms add reach and free starting volume. The hinge then takes every hit from outside the frame.</p>
      </section>

      <section className={s.choose} data-theme="dark">
        <Fill text="Which one" tail="will you build?" className="t-lg" />
        <Scene className={s.chooseScene} id={VARIANTS[variant][0]} tone="dark" camera={[6.2, 3.6, 7.6]} target={[0, 1.3, 0]} />
        <div className={s.options} role="group" aria-label="Variant">
          {VARIANTS.map(([id, name], i) => (
            <button key={id} type="button" aria-pressed={variant === i} onClick={() => setVariant(i)}>
              {name}
            </button>
          ))}
        </div>
      </section>

      <section className={s.spec} id="spec" data-theme="light" style={{ background: "#e3e1db" }}>
        <div>
          <Fill text="The numbers" tail="that shape it" className="t-md" />
          <dl>
            {SPEC.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="t-num">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Scene className={s.specScene} id="roller-intake" tone="light" camera={[0, 1.4, 10]} target={[0, 1.3, 0]} />
      </section>

      <section className={s.faq} data-theme="light" style={{ background: "#f3f2ef" }}>
        {QUESTIONS.map(([q, a], i) => (
          <details key={q}>
            <summary>
              <span className="t-num fg-3">0{i + 1}</span>
              <span className="t-md">{q}</span>
              <i aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
