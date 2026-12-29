import { BALL_MM } from "@/lib/gamePieces";
import { PieceSymbol } from "@/components/kit/PieceSymbol";
import { useLocale } from "@/components/kit/Locale";
import { LAB } from "@/content/lab";
import { formatNumber } from "@/lib/i18n";
import { CELL, deg, G, heightAt } from "@/lib/physics";
import s from "./lab.module.css";

/** Pixels per metre: as drawn, and the smallest at which the robot can still be read. */
const SCALE = 172;
const SMALLEST = 112;
const FLOOR = 470;
const X0 = 100;
/** Room above the highest ball, px. */
const HEAD = 30;
export const RELEASE = 0.35;
/** Radius of a POLLEN, m. */
const BALL = BALL_MM.pollen / 2000;

/** Distance along the leaning opening where the ball centre crosses it, or null. */
export function crossing(distance: number, v: number, angle: number) {
  const lean = Math.tan(deg(CELL.tilt));
  // The opening is the segment from its low edge, leaning away from the robot.
  let prev = heightAt(distance, v, angle, RELEASE) - CELL.bottom;
  if (prev < 0) return { hit: false, below: true, x: distance, y: CELL.bottom + prev };
  for (let i = 1; i <= 300; i++) {
    const x = distance + i * 0.002;
    const y = heightAt(x, v, angle, RELEASE);
    const plane = CELL.bottom + (x - distance) / lean;
    const d = y - plane;
    if (d <= 0) return { hit: plane <= CELL.top, below: false, x, y };
    prev = d;
  }
  return { hit: false, below: false, x: distance, y: CELL.top };
}

/** Side view, to scale: 18 in robot, field height, CELL opening from the manual. */
export function ShotFigure({ v, angle, distance, ok, label }: { v: number; angle: number; distance: number; ok: boolean; label: string }) {
  const { locale } = useLocale();
  const metres = (n: number, digits: number) => `${formatNumber(n, locale, digits)} ${LAB.units.m[locale]}`;
  const a = deg(angle);
  // A steep, fast shot climbs past the top of the drawing. The drawing then takes a smaller scale, the same both ways.
  // Beyond that the arc ends at the upper edge, and the height it would reach is written there.
  const peak = RELEASE + (v * Math.sin(a)) ** 2 / (2 * G);
  const S = Math.max(SMALLEST, Math.min(SCALE, (FLOOR - HEAD) / (peak + BALL)));
  const ceiling = (FLOOR - HEAD) / S - BALL;
  const px = (x: number) => X0 + x * S;
  const py = (y: number) => FLOOR - y * S;
  const pts: string[] = [];
  const stop = ok ? crossing(distance, v, a).x + 0.12 : 4;
  for (let x = 0; x <= stop; x += 0.03) {
    const y = heightAt(x, v, a, RELEASE);
    if (y < 0 || y > ceiling + 1e-6) break;
    pts.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`);
  }
  const lean = Math.tan(deg(CELL.tilt));
  const topX = distance + (CELL.top - CELL.bottom) * lean;
  const depth = 0.3;
  const back = [Math.cos(deg(30)) * depth, -Math.sin(deg(30)) * depth];
  const ball = BALL * S;
  return (
    <svg viewBox="0 0 900 520" role="img" aria-label={label} className={s.svg}>
      <line x1="0" x2="900" y1={FLOOR} y2={FLOOR} className={s.ink} />
      {/* Robot, 18 in long */}
      <g className={s.solid}>
        <rect x={px(-0.36)} y={py(0.17)} width={0.457 * S} height={0.13 * S} />
        <circle cx={px(-0.27)} cy={py(0.048)} r={0.048 * S} />
        <circle cx={px(0.01)} cy={py(0.048)} r={0.048 * S} />
        <path d={`M${px(-0.2)} ${py(0.17)}L${px(-0.2)} ${py(0.3)}L${px(-0.06)} ${py(0.4)}L${px(0.02)} ${py(0.17)}z`} />
      </g>
      <circle cx={px(-0.09)} cy={py(0.3)} r={0.048 * S} className={s.wheel} />
      {/* Aim ray */}
      <line x1={px(0)} y1={py(RELEASE)} x2={px(0.42 * Math.cos(a))} y2={py(RELEASE + 0.42 * Math.sin(a))} className={s.thin} />
      <path d={`M${px(0.3)} ${py(RELEASE)}A${0.3 * S} ${0.3 * S} 0 0 0 ${px(0.3 * Math.cos(a))} ${py(RELEASE + 0.3 * Math.sin(a))}M${px(0)} ${py(RELEASE)}H${px(0.36)}`} className={s.thin} />
      <text x={px(0.4)} y={py(RELEASE) + 4} className={s.txt}>{`${angle}°`}</text>
      {/* CELL */}
      <path d={`M${px(distance)} ${py(CELL.bottom)}L${px(distance + back[0])} ${py(CELL.bottom + back[1])}L${px(topX + back[0])} ${py(CELL.top + back[1])}L${px(topX)} ${py(CELL.top)}`} className={s.cell} />
      <line x1={px(distance)} y1={py(CELL.bottom)} x2={px(topX)} y2={py(CELL.top)} className={s.open} data-ok={ok} />
      {/* Dimensions */}
      <g className={s.dim}>
        <path d={`M${px(0)} ${FLOOR + 14}V${FLOOR + 30}M${px(distance)} ${FLOOR + 14}V${FLOOR + 30}M${px(0)} ${FLOOR + 22}H${px(distance)}`} />
        <path d={`M${px(distance)} ${py(CELL.bottom) + 8}V${FLOOR}`} strokeDasharray="3 5" />
      </g>
      <text x={px(distance / 2)} y={FLOOR + 42} className={s.txt} textAnchor="middle">{metres(distance, 2)}</text>
      <text x={px(distance) + 8} y={FLOOR - 90} className={s.txt}>
        {metres(CELL.bottom, 2)}
      </text>
      <polyline points={pts.join(" ")} className={s.path} />
      {peak > ceiling + 1e-6 && (
        <text x={Number(pts[pts.length - 1].split(",")[0]) + 16} y={HEAD + 5} className={s.txt}>{`↑ ${metres(peak, 1)}`}</text>
      )}
      {pts.filter((_, i) => i % 9 === 0).map((p) => {
        const [x, y] = p.split(",").map(Number);
        return <PieceSymbol key={p} x={x} y={y} r={ball} />;
      })}
    </svg>
  );
}
