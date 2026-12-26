import Image from "next/image";
import type { Facts } from "@/content/robots";
import s from "./robots.module.css";

type Props = { slug: string; facts: Facts; names: { side: string; top: string }; unit: string };
const pc = (v: number) => `${(v * 100).toFixed(2)}%`;

/** Side and top at one scale with the overall size on them, as on a workshop drawing. Sizes and edges are measured by scripts/cad/publish.py. */
export function Drawn({ slug, facts, names, unit }: Props) {
  const { side, top } = facts.outline ?? {};
  if (!side || !top) return null;
  const [length, width, height] = facts.mm;
  const [topW, topH] = facts.shots.top;
  // The length runs across the first picture and down the second.
  const share = (side[2] - side[0]) / (((top[3] - top[1]) * topH) / topW);
  const views = [
    { shot: "side", name: names.side, box: side, across: length, up: height },
    { shot: "top", name: names.top, box: top, across: width, up: length },
  ];
  return (
    <div className={s.drawn} style={{ "--share": share.toFixed(3) } as React.CSSProperties}>
      {views.map(({ shot, name, box: [x0, y0, x1, y1], across, up }) => (
        <figure key={shot}>
          <div>
            <Image src={`/robots/${slug}/${shot}.webp`} alt="" width={facts.shots[shot][0]} height={facts.shots[shot][1]} sizes="(max-width: 860px) 94vw, 46vw" />
            <span className={s.across} style={{ left: pc(x0), right: pc(1 - x1), top: `calc(${pc(y1)} + 18px)` }}>
              <b className="t-num">{`${across} ${unit}`}</b>
            </span>
            <span className={s.up} style={{ top: pc(y0), bottom: pc(1 - y1), left: `calc(${pc(x1)} + 14px)` }}>
              <b className="t-num">{`${up} ${unit}`}</b>
            </span>
          </div>
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
