"use client";

import { useRef, useState } from "react";
import { Claims, type PlainClaim } from "@/components/arch/Claims";
import { useLocale } from "@/components/kit/Locale";
import { Scrub, Transport } from "@/components/kit/Scrub";
import { Stage } from "@/components/kit/Stage";
import { useFullscreen } from "@/components/kit/useFullscreen";
import { usePlayer } from "@/components/kit/usePlayer";
import { Views } from "@/components/kit/Views";
import { hang } from "@/lib/optical";
import type { View } from "@/three/Director";
import tools from "@/components/kit/Scrub.module.css";
import s from "./robots.module.css";

export type ViewerGroup = { id: string; name: string; note: string; what: PlainClaim[] };
type Props = { slug: string; name: string; thesis: string; who: string[]; groups: ViewerGroup[]; stageNames: string[]; stageTexts: string[]; large?: boolean };

/** A robot on its stage with its list of mechanisms. Picking one leaves it in full finish and turns the rest to clay. */
export function RobotViewer({ slug, name, thesis, who, groups, stageNames, stageTexts, large }: Props) {
  const { locale, ui } = useLocale();
  const root = useRef<HTMLElement>(null);
  const player = usePlayer(undefined, { cutaway: 0 });
  const full = useFullscreen(root);
  const [on, setOn] = useState<string | null>(null);
  const [view, setView] = useState<{ name: View; key: number }>({ name: "hero", key: 0 });

  const pick = (id: string) => {
    const next = on === id ? null : id;
    setOn(next);
    // Most mechanisms sit behind a panel, so looking at one opens the side.
    player.setCutaway(next !== null);
  };

  return (
    <section ref={root} className={s.viewer} data-theme="dark" data-large={large || undefined}>
      <header className={s.title}>
        <h1 className="t-xl" style={hang(name)}>{name}</h1>
        <p className="t-md fg-2">{thesis}</p>
      </header>
      <div className={s.view}>
        <Stage subject={{ robot: slug, focus: on ? [on] : null }} id={slug} name={name} kind={who.join(", ")} parts={groups.map((g) => ({ id: g.id, name: g.name, note: g.note }))} player={player} tone="dark" compact priority view={view.name} viewKey={view.key} fine />
      </div>
      <div className={s.parts}>
        <p className={`${s.who} t-sm fg-2`}>
          {who.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </p>
        <ol>
          {groups.map((g, i) => (
            <li key={g.id} data-on={on === g.id}>
              <button type="button" aria-expanded={on === g.id} onClick={() => pick(g.id)}>
                <span className="t-num">{i + 1}</span>
                <span>
                  <b>{g.name}</b>
                  <span className="t-note fg-3">{g.note}</span>
                </span>
              </button>
              <div className={s.more} inert={on !== g.id}>
                <div>
                  <Claims items={g.what} locale={locale} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.controls}>
        <div>
          <p className={s.now} aria-live="polite">
            {stageTexts[player.stage]}
          </p>
          <Scrub player={player} stages={stageNames} />
        </div>
        <div className={s.tools}>
          <Transport player={player} open={ui.viewer.open} />
          <div className={s.right}>
            <Views view={view.name} onView={(v) => setView((o) => ({ name: v, key: o.key + 1 }))} />
            {full.can && (
              <button type="button" className={tools.tool} aria-pressed={full.on} onClick={full.toggle}>
                {ui.viewer.fullscreen}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
