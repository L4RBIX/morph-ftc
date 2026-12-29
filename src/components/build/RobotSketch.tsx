import { BALL_MM } from "@/lib/gamePieces";
import { PieceSymbol } from "@/components/kit/PieceSymbol";
import type { Config } from "@/lib/builder";
import s from "./build.module.css";

const G = 372;
const ball = (x: number, y: number, r = 21) => <PieceSymbol key={`${x}-${y}`} x={x} y={y} r={r} />;

function Flywheel({ x, y, hood, small = false }: { x: number; y: number; hood: boolean; small?: boolean }) {
  const k = small ? 0.72 : 1;
  const arc = (r: number, a0: number, a1: number) => {
    const p = (a: number) => `${x + Math.cos((a * Math.PI) / 180) * r * k} ${y + Math.sin((a * Math.PI) / 180) * r * k}`;
    return `M${p(a0)}A${r * k} ${r * k} 0 0 1 ${p(a1)}`;
  };
  return (
    <g>
      <path d={arc(72, 150, 262)} className={s.hood} />
      {hood && <path d={arc(84, 200, 300)} className={s.accent} />}
      {hood && <path d={arc(72, 262, 296)} className={s.dash} />}
      <circle cx={x} cy={y} r={29 * k} className={s.dark} />
      <circle cx={x} cy={y} r={8 * k} className={s.metal} />
    </g>
  );
}

/** Side elevation of the chosen architecture inside the 18 in starting cube. Schematic. */
export function RobotSketch({ config: c, label }: { config: Config; label: string }) {
  const turret = c.aiming === "single-turret" || c.aiming === "endless-turret";
  const dual = c.aiming === "dual-turret";
  // The upper wheel or roller of shooters that grip the ball from both sides.
  const pair = c.shooter === "twin-wheels" || c.shooter === "floating-wheel" || c.shooter === "adjustable-gap";
  return (
    <svg viewBox="0 0 640 430" role="img" aria-label={label} className={s.sketch}>
      <line x1="0" x2="640" y1={G} y2={G} className={s.line} />
      <rect x="140" y={G - 300} width="300" height="300" className={s.dash} />
      <path d={`M140 ${G + 14}v14M440 ${G + 14}v14M140 ${G + 21}H440`} className={s.thin} />
      <text x="290" y={G + 46} textAnchor="middle" className={s.txt}>
        457 mm
      </text>

      {/* Storage and feed */}
      {c.feeding === "serial-feed" && (
        <g>
          <path d="M416 338 236 208" className={s.lane} />
          {[[392, 292], [357, 266], [322, 241], [287, 216]].map(([x, y]) => ball(x, y))}
        </g>
      )}
      {c.feeding === "direct-feed" && (
        <g>
          <path d="M416 338Q330 300 268 224" className={s.lane} />
          {ball(352, 272)}
          <circle cx="330" cy="222" r="18" className={s.dark} />
        </g>
      )}
      {c.feeding === "indexed-feed" && (
        <g>
          <path d="M426 338 376 306" className={s.lane} />
          <rect x="216" y="222" width="170" height="78" rx="4" className={s.drum} />
          {[244, 283, 322, 359].map((x) => ball(x, 266, 17))}
          <path d="M301 222v-16M264 222v78M302 222v78M340 222v78" className={s.line} />
        </g>
      )}

      {/* Sorting sits between intake and storage */}
      {c.sorting === "passive-sorting" && (
        <g>
          <path d="M432 300 350 214M412 318 330 232" className={s.accent} />
          <PieceSymbol kind="nectarRed" x={430} y={262} r={21 * BALL_MM.nectar / BALL_MM.pollen} />
        </g>
      )}
      {c.sorting === "active-sorting" && (
        <g>
          <rect x="398" y="222" width="24" height="12" className={s.dark} />
          <path d="M410 234 388 286M410 234 424 282" className={s.dash} />
          <path d="M374 306 346 238" className={s.accent} />
          <circle cx="374" cy="306" r="6" className={s.metal} />
        </g>
      )}

      {/* Drivetrain */}
      <rect x="150" y={G - 62} width="280" height="30" className={s.dark} />
      {c.drivetrain === "swerve"
        ? [186, 394].map((x) => (
            <g key={x}>
              <rect x={x - 25} y={G - 70} width="50" height="9" className={s.brass} />
              <rect x={x - 11} y={G - 61} width="22" height="42" className={s.dark} />
              <circle cx={x} cy={G - 23} r="23" className={s.wheel} />
              <circle cx={x} cy={G - 23} r="13" className={s.rim} />
              <circle cx={x} cy={G - 23} r="5" className={s.metal} />
            </g>
          ))
        : (c.drivetrain === "mecanum" ? [186, 394] : [180, 290, 400]).map((x) => (
            <g key={x}>
              <circle cx={x} cy={G - 31} r="31" className={s.wheel} />
              {c.drivetrain === "mecanum"
                ? [-16, -5, 6, 17].map((d) => <path key={d} d={`M${x + d - 8} ${G - 18}l14 -26`} className={s.roll} />)
                : <circle cx={x} cy={G - 31} r="19" className={s.rim} />}
              <circle cx={x} cy={G - 31} r="5" className={s.metal} />
            </g>
          ))}

      {/* Intake, facing right */}
      {c.intake === "roller-intake" && <circle cx="424" cy={G - 72} r="25" className={s.dark} />}
      {c.intake === "roller-intake" && <circle cx="424" cy={G - 72} r="6" className={s.metal} />}
      {c.intake === "deployable-intake" && (
        <g>
          <path d={`M408 ${G - 96} 512 ${G - 58}`} className={s.arm} />
          <path d={`M408 ${G - 96} 424 ${G - 206}`} className={s.dash} />
          <circle cx="512" cy={G - 58} r="22" className={s.dark} />
          <circle cx="512" cy={G - 58} r="6" className={s.metal} />
          <circle cx="408" cy={G - 96} r="7" className={s.metal} />
        </g>
      )}
      {c.intake === "flower-intake" && (
        <g>
          <path d={`M560 ${G}V80M612 ${G}V80`} className={s.line} />
          {[G - 28, G - 71, G - 114].map((y) => ball(586, y))}
          <path d={`M410 ${G - 92} 540 ${G - 40}`} className={s.arm} />
          <circle cx="544" cy={G - 38} r="13" className={s.dark} />
          <circle cx="410" cy={G - 92} r="7" className={s.metal} />
        </g>
      )}

      {/* Shooter */}
      {turret && <rect x="164" y="190" width="150" height="12" className={s.brass} />}
      {turret && <path d="M172 182a68 12 0 0 1 134 0" className={s.accent} />}
      {dual ? (
        <g>
          <rect x="150" y="190" width="100" height="10" className={s.brass} />
          <rect x="264" y="190" width="100" height="10" className={s.brass} />
          <Flywheel x={204} y={150} hood={false} small />
          <Flywheel x={318} y={150} hood={false} small />
        </g>
      ) : (
        <>
          <path d={`M204 ${turret ? 190 : 310}V150h70V${turret ? 190 : 226}`} className={s.frame} />
          {c.shooter === "catapult" ? (
            <g>
              <path d="M286 178 176 150" className={s.arm} />
              <path d="M286 178 252 78" className={s.dash} />
              <circle cx="286" cy="178" r="8" className={s.metal} />
              {ball(190, 131)}
            </g>
          ) : pair ? (
            <g>
              <circle cx="238" cy="160" r="29" className={s.dark} />
              <circle cx="238" cy="160" r="8" className={s.metal} />
              <circle cx="222" cy="68" r="22" className={s.dark} />
              <circle cx="222" cy="68" r="6" className={s.metal} />
              {c.shooter !== "twin-wheels" && <path d="M222 68 292 88" className={s.accent} />}
              {c.shooter === "floating-wheel" && <path d="M262 80l4-9 6 5 4-9 6 5 4-9" className={s.line} />}
              {c.shooter === "adjustable-gap" && <rect x="282" y="78" width="24" height="16" className={s.dark} />}
            </g>
          ) : (
            <Flywheel x={238} y={148} hood={c.shooter === "adjustable-hood"} />
          )}
          {c.shooter === "soft-wheels" && <circle cx="238" cy="148" r="22" className={s.dash} />}
          {c.aiming === "endless-turret" && <path d="M239 202v58M229 260h20" className={s.accent} />}
        </>
      )}
    </svg>
  );
}
