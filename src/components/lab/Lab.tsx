"use client";

import { PieceSymbol } from "@/components/kit/PieceSymbol";
import { useMemo, useState } from "react";
import { useLocale } from "@/components/kit/Locale";
import { LAB } from "@/content/lab";
import { formatNumber, resolve } from "@/lib/i18n";
import { shaftSpacing, BALL_MM, pinch, rimSpeed, turretMove, CELL, centreOfMass, compression, deg, desaturate, exitSpeed, gearedMotor, mecanumWheels, MOTOR_5203, radToRpm, rpmToRad, slopeAt, speedFor, tipping } from "@/lib/physics";
import { Dial, Module, Readout } from "./Module";
import { crossing, RELEASE, ShotFigure } from "./ShotFigure";
import s from "./lab.module.css";

const useLab = () => {
  const { locale } = useLocale();
  return useMemo(() => resolve(LAB, locale), [locale]);
};
const useNum = () => {
  const { locale } = useLocale();
  return (v: number, d = 0) => formatNumber(v, locale, d);
};

const SHOT = { rpm: 3100, angle: 62, distance: 2.4, wheel: 96, transfer: 80 };

export function Shot() {
  const t = useLab();
  const n = useNum();
  const [q, set] = useState(SHOT);
  const up = (k: keyof typeof SHOT) => (v: number) => set((o) => ({ ...o, [k]: v }));
  const r = q.wheel / 2000;
  const v = exitSpeed(q.rpm, r, "hood", q.transfer / 100);
  const a = deg(q.angle);
  const hit = crossing(q.distance, v, a);
  const mid = (CELL.bottom + CELL.top) / 2;
  const midX = q.distance + (mid - CELL.bottom) * Math.tan(deg(CELL.tilt));
  const need = speedFor(midX, mid - RELEASE, a);
  const needRpm = need && Math.round(radToRpm((need * 2) / r / (q.transfer / 100)) / 50) * 50;
  const edge = BALL_MM.pollen / 2000;
  const margin = Math.min(hit.y - CELL.bottom, CELL.top - hit.y);
  const ok = hit.hit && margin > edge;
  const word = ok ? t.shot.in : hit.hit || (hit.below && CELL.bottom - hit.y < edge) ? t.shot.rim : hit.below ? t.shot.short : t.shot.over;
  return (
    <Module
      id="shot"
      title={t.shot.title}
      formula={t.shot.formula}
      assumes={t.shot.assumes}
      onReset={() => set(SHOT)}
      verdict={word}
      figure={<ShotFigure v={v} angle={q.angle} distance={q.distance} ok={ok} label={`${t.shot.title} ${word}`} />}
      readouts={
        <>
          <Readout label={t.shot.exit}>{`${n(v, 1)} ${t.units.ms}`}</Readout>
          <Readout label={t.shot.entry}>{`${n(Math.abs((slopeAt(q.distance, v, a) * 180) / Math.PI))}°`}</Readout>
          <Readout label={t.shot.needed}>
            {needRpm ? (
              <>
                {`${n(needRpm)} ${t.units.rpm} `}
                {needRpm <= 6000 && needRpm >= 1000 && needRpm !== q.rpm && (
                  <button type="button" className={`lk ${s.set}`} onClick={() => up("rpm")(needRpm)}>
                    {t.shot.set}
                  </button>
                )}
              </>
            ) : (
              t.shot.flat
            )}
          </Readout>
        </>
      }
      controls={
        <>
          <Dial label={t.shot.speed} value={q.rpm} min={1000} max={6000} step={50} unit={t.units.rpm} onChange={up("rpm")} />
          <Dial label={t.shot.angle} value={q.angle} min={35} max={78} step={1} format={(x) => `${x}°`} onChange={up("angle")} />
          <Dial label={t.shot.distance} value={q.distance} min={0.8} max={3.4} step={0.05} unit={t.units.m} format={(x) => n(x, 2)} onChange={up("distance")} />
          <Dial label={t.shot.wheel} value={q.wheel} min={48} max={120} step={4} unit={t.units.mm} onChange={up("wheel")} />
          <Dial label={t.shot.transfer} value={q.transfer} min={50} max={100} step={1} format={(x) => `${x}%`} onChange={up("transfer")} />
        </>
      }
    />
  );
}

const RATIOS = [1, 3.7, 5.2, 13.7, 19.2, 26.9, 50.9, 71.2];
const MOTOR = { i: 4, load: 0.8 };

export function Motor() {
  const t = useLab();
  const n = useNum();
  const [q, set] = useState(MOTOR);
  const ratio = RATIOS[q.i];
  const stall = MOTOR_5203.stallNm * ratio;
  // Axis limits stay fixed, so changing the ratio visibly trades speed for torque.
  const maxT = 6;
  const maxW = 1700;
  const load = Math.min(q.load, maxT);
  const m = gearedMotor(ratio, load);
  const peak = gearedMotor(ratio, stall / 2).powerW;
  const X = (tq: number) => 70 + (tq / maxT) * 780;
  const Y = (rpm: number) => 300 - (Math.min(rpm, maxW) / maxW) * 270;
  const YP = (w: number) => 470 - (w / 26) * 100;
  const startT = m.freeRpm > maxW ? stall * (1 - maxW / m.freeRpm) : 0;
  const endT = Math.min(stall, maxT);
  const curve = Array.from({ length: 41 }, (_, i) => {
    const tq = (i / 40) * endT;
    return `${X(tq).toFixed(1)},${YP(gearedMotor(ratio, tq * 0.9999).powerW).toFixed(1)}`;
  }).join(" ");
  const drag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 900;
    set((o) => ({ ...o, load: Math.round(Math.min(maxT, Math.max(0, ((x - 70) / 780) * maxT)) * 20) / 20 }));
  };
  const word = m.stalled ? t.motor.stall : load > stall / 2 ? t.motor.past : t.motor.ok;
  return (
    <Module
      id="gearing"
      title={t.motor.title}
      formula={t.motor.formula}
      assumes={t.motor.assumes}
      onReset={() => set(MOTOR)}
      verdict={word}
      figure={
        <svg viewBox="0 0 900 530" role="img" aria-label={`${t.motor.title} ${word}`} className={`${s.svg} ${s.dragX}`} onPointerDown={drag} onPointerMove={drag}>
          {[0, 500, 1000, 1500].map((v) => (
            <g key={v}>
              <line x1="70" x2="850" y1={Y(v)} y2={Y(v)} className={s.gridl} />
              <text x="60" y={Y(v) + 4} textAnchor="end" className={s.txt}>{n(v)}</text>
            </g>
          ))}
          <text x="70" y="18" className={s.txt}>{`${t.motor.speed}, ${t.units.rpm}`}</text>
          <line x1={X(startT)} y1={Y(m.freeRpm * (1 - startT / stall))} x2={X(endT)} y2={Y(m.freeRpm * (1 - endT / stall))} className={s.ink2} />
          <line x1={X(load)} x2={X(load)} y1="26" y2={YP(0)} className={s.datum} />
          <text x="70" y="345" className={`${s.txt} ${s.halo}`}>{`${t.motor.power}, ${t.units.w}`}</text>
          <line x1="70" x2="850" y1={YP(0)} y2={YP(0)} className={s.gridl} />
          <text x="60" y={YP(peak) + 4} textAnchor="end" className={s.txt}>{n(peak)}</text>
          <polyline points={curve} className={s.ink2} />
          {[0, 1, 2, 3, 4, 5, 6].map((v) => (
            <text key={v} x={X(v)} y="492" textAnchor="middle" className={s.txt}>{v}</text>
          ))}
          <text x="850" y="522" textAnchor="end" className={s.txt}>{`${t.motor.axis}, ${t.units.nm}`}</text>
          {!m.stalled && Y(m.rpm) > 30 && <circle cx={X(load)} cy={Y(m.rpm)} r="7" className={s.point} />}
          {!m.stalled && <circle cx={X(load)} cy={YP(m.powerW)} r="7" className={s.point} />}
        </svg>
      }
      readouts={
        <>
          <Readout label={t.motor.speed}>{`${n(m.rpm)} ${t.units.rpm}`}</Readout>
          <Readout label={t.motor.power}>{`${n(m.powerW, 1)} ${t.units.w}`}</Readout>
          <Readout label={t.motor.current}>{`${n(m.current, 1)} ${t.units.a}`}</Readout>
        </>
      }
      controls={
        <>
          <Dial label={t.motor.ratio} value={q.i} min={0} max={RATIOS.length - 1} step={1} format={(i) => `${n(RATIOS[i], RATIOS[i] % 1 ? 1 : 0)}:1`} onChange={(i) => set((o) => ({ ...o, i }))} />
          <Dial label={t.motor.load} value={q.load} min={0} max={maxT} step={0.05} unit={t.units.nm} format={(x) => n(x, 2)} onChange={(x) => set((o) => ({ ...o, load: x }))} />
        </>
      }
    />
  );
}

const DRIVE = { x: 0.6, y: 0.7, w: 0 };

export function Drive() {
  const t = useLab();
  const n = useNum();
  const [q, set] = useState(DRIVE);
  const reach = 0.35;
  const raw = mecanumWheels(q.x, q.y, q.w, reach, 0.048);
  const { wheels, scale } = desaturate(raw, rpmToRad(312));
  const list = [wheels.fl, wheels.fr, wheels.rl, wheels.rr].map(radToRpm);
  const at: [number, number][] = [[325, 130], [575, 130], [325, 390], [575, 390]];
  const go = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = e.currentTarget.getBoundingClientRect();
    const X = ((e.clientX - b.left) / b.width) * 900 - 450;
    const Y = ((e.clientY - b.top) / b.height) * 520 - 260;
    const c = (v: number) => Math.round(Math.max(-1.5, Math.min(1.5, v)) * 20) / 20;
    set((o) => ({ ...o, x: c(-Y / 130), y: c(-X / 130) }));
  };
  const tip = [450 - q.y * scale * 130, 260 - q.x * scale * 130];
  const limited = scale < 0.999;
  return (
    <Module
      id="mecanum"
      title={t.drive.title}
      formula={t.drive.formula}
      assumes={t.drive.assumes}
      onReset={() => set(DRIVE)}
      verdict={limited ? `${t.drive.limited} ${n(scale * 100)}%` : t.drive.free}
      figure={
        <svg viewBox="0 0 900 520" role="img" aria-label={t.drive.title} className={`${s.svg} ${s.dragXY}`} onPointerDown={go} onPointerMove={go}>
          <rect x="350" y="70" width="200" height="380" className={s.outline} />
          <path d="M430 92 450 74 470 92" className={s.ink} />
          {at.map(([x, y], i) => {
            const L = (list[i] / 312) * 88;
            const hand = i === 0 || i === 3 ? 1 : -1;
            return (
              <g key={x + "" + y}>
                <rect x={x - 24} y={y - 52} width="48" height="104" className={s.solid} />
                {[-36, -12, 12, 36].map((d) => (
                  <line key={d} x1={x - 18} y1={y + d - 9 * hand} x2={x + 18} y2={y + d + 9 * hand} className={s.rollerl} />
                ))}
                <g transform={`translate(${x + (x < 450 ? -56 : 56)} ${y})`}>
                  <line x1="0" y1="0" x2="0" y2={-L} className={s.vec} />
                  {Math.abs(L) > 4 && <path d={`M-6 ${-L + Math.sign(L) * 9}L0 ${-L - Math.sign(L) * 3}L6 ${-L + Math.sign(L) * 9}z`} className={s.vecHead} />}
                  <text x={x < 450 ? -16 : 16} y="5" textAnchor={x < 450 ? "end" : "start"} className={s.txt}>{`${n(list[i])} ${t.units.rpm}`}</text>
                </g>
              </g>
            );
          })}
          <line x1="450" y1="260" x2={tip[0]} y2={tip[1]} className={s.vecMain} />
          <circle cx="450" cy="260" r="4" className={s.dotInk} />
          <circle cx={450 - q.y * 130} cy={260 - q.x * 130} r="13" className={s.point} />
          <text x="450" y="508" textAnchor="middle" className={s.txt}>{t.drive.pad}</text>
        </svg>
      }
      readouts={t.drive.wheels.map((w, i) => (
        <Readout key={w} label={w}>{`${n(list[i])} ${t.units.rpm}`}</Readout>
      ))}
      controls={
        <>
          <Dial label={t.drive.forward} value={q.x} min={-1.5} max={1.5} step={0.05} unit={t.units.ms} format={(x) => n(x, 2)} onChange={(x) => set((o) => ({ ...o, x }))} />
          <Dial label={t.drive.left} value={q.y} min={-1.5} max={1.5} step={0.05} unit={t.units.ms} format={(x) => n(x, 2)} onChange={(y) => set((o) => ({ ...o, y }))} />
          <Dial label={t.drive.turn} value={Math.round((q.w * 180) / Math.PI)} min={-240} max={240} step={10} format={(x) => `${n(x)}°/s`} onChange={(x) => set((o) => ({ ...o, w: deg(x) }))} />
        </>
      }
    />
  );
}

const MASS = { m: 2.2, h: 330, x: -40, b: -60, mu: 0.9 };

export function Balance() {
  const t = useLab();
  const n = useNum();
  const [q, set] = useState(MASS);
  const up = (k: keyof typeof MASS) => (v: number) => set((o) => ({ ...o, [k]: v }));
  const parts = [
    { m: 6, x: 0, y: 0.08 },
    { m: 0.6, x: q.b / 1000, y: 0.09 },
    { m: q.m, x: q.x / 1000, y: q.h / 1000 },
  ];
  const c = centreOfMass(parts);
  const tip = tipping(c, 0.3);
  const X = (m: number) => 450 + m * 900;
  const Y = (m: number) => 470 - m * 900;
  const outside = Math.abs(c.x) >= 0.15;
  const word = outside ? t.mass.outside : tip.brakeG < q.mu ? t.mass.tips : t.mass.slides;
  const side = 60 + q.m * 14;
  return (
    <Module
      id="balance"
      title={t.mass.title}
      formula={t.mass.formula}
      assumes={t.mass.assumes}
      onReset={() => set(MASS)}
      verdict={word}
      figure={
        <svg viewBox="0 0 900 520" role="img" aria-label={`${t.mass.title} ${word}`} className={s.svg}>
          <line x1="0" x2="900" y1={Y(0)} y2={Y(0)} className={s.ink} />
          <rect x={X(-0.225)} y={Y(0.14)} width={0.45 * 900} height={0.1 * 900} className={s.solid} />
          {[-0.15, 0.15].map((x) => (
            <circle key={x} cx={X(x)} cy={Y(0.048)} r={0.048 * 900} className={s.wheel} />
          ))}
          <rect x={X(q.b / 1000) - 60} y={Y(0.115)} width="120" height="44" className={s.battery} />
          <line x1={X(q.x / 1000)} x2={X(q.x / 1000)} y1={Y(0.14)} y2={Y(q.h / 1000)} className={s.ink} />
          <rect x={X(q.x / 1000) - side / 2} y={Y(q.h / 1000) - side / 2.6} width={side} height={side / 1.3} className={s.solid} />
          {/* The line that decides: from the front contact patch to the centre of mass. */}
          <line x1={X(0.15)} y1={Y(0)} x2={X(c.x)} y2={Y(c.y)} className={s.datum} />
          <line x1={X(c.x)} y1={Y(c.y)} x2={X(c.x)} y2={Y(0)} className={s.thin} />
          <g transform={`translate(${X(c.x)} ${Y(c.y)})`}>
            <circle r="15" className={s.comBg} />
            <path d="M0-15A15 15 0 0 1 15 0H0zM0 15A15 15 0 0 1-15 0H0z" className={s.comFg} />
          </g>
          <text x={X(0.24)} y={Y(c.y) + 5} className={s.txt}>{`${n(c.y * 1000)} ${t.units.mm}`}</text>
          <line x1={X(c.x) + 22} x2={X(0.235)} y1={Y(c.y)} y2={Y(c.y)} className={s.thin} />
          <path d={`M${X(0.15)} 486V502M${X(c.x)} 486V502M${X(c.x)} 494H${X(0.15)}`} className={s.thin} />
          <text x={X(0.15) + 10} y="499" className={s.txt}>{`${n((0.15 - c.x) * 1000)} ${t.units.mm}`}</text>
          <path d="M700 60h110m-14-8 14 8-14 8" className={s.ink} />
        </svg>
      }
      readouts={
        <>
          <Readout label={t.mass.com}>{`${n(c.y * 1000)} ${t.units.mm}`}</Readout>
          <Readout label={t.mass.brake}>{`${n(tip.brakeG, 2)} g`}</Readout>
          <Readout label={t.mass.front}>{`${n(tip.frontLoad * 100)}%`}</Readout>
        </>
      }
      controls={
        <>
          <Dial label={t.mass.turretMass} value={q.m} min={0.5} max={5} step={0.1} unit={t.units.kg} format={(x) => n(x, 1)} onChange={up("m")} />
          <Dial label={t.mass.turretHeight} value={q.h} min={180} max={440} step={5} unit={t.units.mm} onChange={up("h")} />
          <Dial label={t.mass.turretX} value={q.x} min={-150} max={150} step={5} unit={t.units.mm} onChange={up("x")} />
          <Dial label={t.mass.batteryX} value={q.b} min={-150} max={150} step={5} unit={t.units.mm} onChange={up("b")} />
          <Dial label={t.mass.grip} value={q.mu} min={0.4} max={1.4} step={0.05} format={(x) => `μ ${n(x, 2)}`} onChange={up("mu")} />
        </>
      }
    />
  );
}

const GAP = { gap: 62, roller: 72 };

export function Gap() {
  const t = useLab();
  const n = useNum();
  const [q, set] = useState(GAP);
  const balls = [
    { name: "POLLEN", d: BALL_MM.pollen, x: 250 },
    { name: "NECTAR", d: BALL_MM.nectar, x: 650 },
  ];
  const K = 2;
  const Y = 450;
  const c = balls.map((b) => compression(b.d, q.gap));
  const word = c[0] > 0 ? t.gap.both : c[1] > 0 ? t.gap.split : t.gap.neither;
  return (
    <Module
      id="gap"
      title={t.gap.title}
      formula={t.gap.formula}
      assumes={t.gap.assumes}
      onReset={() => set(GAP)}
      verdict={word}
      figure={
        <svg viewBox="0 0 900 520" role="img" aria-label={`${t.gap.title} ${word}`} className={s.svg}>
          <line x1="0" x2="900" y1={Y} y2={Y} className={s.ink} />
          {balls.map((b, i) => {
            const rr = (q.roller / 2) * K;
            const cy = Y - q.gap * K - rr;
            const br = (b.d / 2) * K;
            return (
              <g key={b.name}>
                <circle cx={b.x} cy={cy} r={rr} className={s.roller} />
                <PieceSymbol x={b.x} y={Y - br} r={br} kind={i ? "nectarRed" : "pollen"} />
                {/* Combined deformation required at the nip. */}
                <clipPath id={`clip${i}`}>
                  <circle cx={b.x} cy={cy} r={rr} />
                </clipPath>
                <circle cx={b.x} cy={Y - br} r={br} clipPath={`url(#clip${i})`} className={s.overlap} />
                <circle cx={b.x} cy={cy} r={rr} className={s.rollerRim} />
                <circle cx={b.x} cy={cy} r="7" className={s.hub} />
                <path d={`M${b.x + 130} ${Y}V${Y - q.gap * K}M${b.x + 122} ${Y}h16M${b.x + 122} ${Y - q.gap * K}h16`} className={s.thin} />
                <text x={b.x + 144} y={Y - (q.gap * K) / 2 + 4} className={s.txt}>{`${q.gap} ${t.units.mm}`}</text>
                <text x={b.x} y={Y + 32} textAnchor="middle" className={s.txt}>{`${b.name} ${n(b.d, 2)} ${t.units.mm}`}</text>
              </g>
            );
          })}
        </svg>
      }
      readouts={<>
        {balls.map((b, i) => (
          <Readout key={b.name} label={`${t.gap.squeeze}, ${b.name}`}>
            {c[i] > 0 ? `${n(b.d - q.gap, 2)} ${t.units.mm}, ${n(c[i] * 100)}%` : t.gap.none}
          </Readout>
        ))}
        <Readout label={t.gap.centre}>{n(shaftSpacing(q.gap, q.roller))} {t.units.mm}</Readout>
      </>}
      controls={
        <>
          <Dial label={t.gap.gap} value={q.gap} min={40} max={100} step={1} unit={t.units.mm} onChange={(gap) => set((o) => ({ ...o, gap }))} />
          <Dial label={t.gap.roller} value={q.roller} min={40} max={100} step={2} unit={t.units.mm} onChange={(roller) => set((o) => ({ ...o, roller }))} />
        </>
      }
    />
  );
}

const SPIN = { a: 1800, b: 3100, diameter: 96 };

export function Spin() {
  const { spin: t, units, shot } = useLab();
  const n = useNum();
  const [q, set] = useState(SPIN);
  const v1 = rimSpeed(q.a, q.diameter);
  const v2 = rimSpeed(q.b, q.diameter);
  const word = v1 > v2 ? t.forward : v1 < v2 ? t.back : t.same;
  return (
    <Module id="spin" title={t.title} formula={t.formula} assumes={t.assumes} verdict={word} onReset={() => set(SPIN)}
      figure={
        <svg className={s.svg} viewBox="0 0 900 520" role="img" aria-label={word}>
          {Object.entries(BALL_MM).map(([ball, d], i) => (
            <g transform={`translate(${150 + 430 * i} 240)`} key={ball}>
              {[v1, v2].map((u, j) => {
                const y = (j ? 1 : -1) * (q.diameter + d) * 0.7;
                const w = u * 5;
                return (
                  <g key={j} transform={`translate(0 ${y})`}>
                    <circle r={q.diameter * 0.7} className={s.roller} />
                    <circle r="7" className={s.hub} />
                    <path d={`M90 0h${w}`} className={s.vecMain} />
                    {w > 0 && <path d={`M${90 + w} 0l-10 -6v12z`} className={s.vecHead} />}
                    <text x="90" y="30" className={s.txt}>{n(u, 1)} {units.ms}</text>
                  </g>
                );
              })}
              <PieceSymbol r={d * 0.7} kind={i ? "nectarRed" : "pollen"} />
              {v1 !== v2 && <g transform={v1 > v2 ? undefined : "scale(-1 1)"}>
                <path d="M-25 0a25 25 0 1 1 25 25" fill="none" stroke="white" strokeWidth="3" />
                <path d="M-9 25l12 -7v14z" fill="white" />
              </g>}
              <text y="250" textAnchor="middle" className={s.txt}>{ball.toUpperCase()}</text>
            </g>
          ))}
        </svg>
      }
      readouts={<>
        <Readout label={t.delta}>{n(v1 - v2, 2)} {units.ms}</Readout>
        <Readout label={shot.exit}>{n((v1 + v2) / 2, 2)} {units.ms}</Readout>
        {Object.entries(BALL_MM).map(([ball, d]) => <Readout key={ball} label={ball.toUpperCase()}>{n(pinch(v1, v2, d).spinRpm)} {units.rpm}</Readout>)}
      </>}
      controls={<>
        {(["a", "b"] as const).map((k) => <Dial key={k} label={t[k]} min={0} max={6000} step={50} value={q[k]} unit={units.rpm} onChange={(value) => set({ ...q, [k]: value })} />)}
        <Dial label={t.diameter} value={q.diameter} min={48} max={120} step={4} unit={units.mm} onChange={(diameter) => set({ ...q, diameter })} />
      </>}
    />
  );
}

const TURN = { input: 300, pinion: 20, ring: 120, from: 710, to: 35 };

export function Turn() {
  const { turn: t, units } = useLab();
  const n = useNum();
  const [q, set] = useState(TURN);
  const m = turretMove(q.input, q.pinion, q.ring, q.from, q.to, 720);
  const word = `${t.path} · ${n(m.delta)}°`;
  return (
    <Module id="turn" title={t.title} formula={t.formula} assumes={t.assumes} verdict={word} onReset={() => set(TURN)}
      figure={
        <svg className={s.svg} viewBox="0 0 640 500" role="img" aria-label={word}>
          <g transform="translate(320 250)">
            <circle r="190" className={s.ink} />
            {Array.from({ length: 72 }, (_, i) => <path key={i} transform={`rotate(${i * 5})`} d={`M0 -190v${i % 6 ? 8 : 20}`} className={s.ink} />)}
            {[0, 90, 180, 270].map((a) => <text key={a} x={220 * Math.sin(deg(a))} y={6 - 220 * Math.cos(deg(a))} className={s.txt} textAnchor="middle">{a}°</text>)}
            <path d="M0 0V-165" transform={`rotate(${q.from})`} className={s.ink2} />
            <path d="M0 0V-165" transform={`rotate(${q.to})`} className={s.vecMain} />
            <path d="M0 -165l-8 18h16z" transform={`rotate(${q.to})`} className={s.vecHead} />
            <path transform={`rotate(${q.from})`} d={`M0 -135A135 135 0 0 ${m.delta > 0 ? 1 : 0} ${135 * Math.sin(deg(m.delta))} ${-135 * Math.cos(deg(m.delta))}`} className={s.vecMain} fill="none" />
            <circle r="10" className={s.point} />
          </g>
        </svg>
      }
      readouts={<>
        <Readout label={t.ratio}>{n(m.ratio, 2)} ∶ 1</Readout>
        <Readout label={t.speed}>{n(m.speed, 1)}°/{t.sec}</Readout>
        <Readout label={t.end}>{n(m.end)}°</Readout>
        <Readout label={t.time}>{n(m.seconds, 3)} {t.sec}</Readout>
      </>}
      controls={([["from", -1080, 1080, 1, "°"], ["to", 0, 359, 1, "°"], ["input", 10, 600, 10, units.rpm], ["pinion", 12, 48, 1], ["ring", 60, 240, 1]] as const).map(([k, min, max, step, unit]) =>
        <Dial key={k} label={t[k]} min={min} max={max} step={step} value={q[k]} unit={unit} onChange={(value) => set({ ...q, [k]: value })} />)}
    />
  );
}

const BUDGET = { available: 8, drive: 4, path: 2, aim: 2, other: 0 };

export function Budget() {
  const { budget: t } = useLab();
  const [q, set] = useState(BUDGET);
  const used = q.drive + q.path + q.aim + q.other;
  const left = q.available - used;
  const word = left < 0 ? t.over : t.ok;
  const cells = Math.max(used, q.available);
  const top = 170 - 38 * (Math.ceil(cells / 8) - 1);
  return (
    <Module id="budget" title={t.title} formula={t.formula} assumes={t.assumes} verdict={word} onReset={() => set(BUDGET)}
      figure={
        <svg className={s.svg} viewBox="0 0 640 340" role="img" aria-label={word}>
          {Array.from({ length: cells }, (_, i) => (
            <g key={i} transform={`translate(${54 + (i % 8) * 76} ${top + Math.floor(i / 8) * 76})`}>
              <circle r="30" className={i >= q.available ? s.overBudget : i >= used ? s.thin : s.roller} />
              <circle r="8" className={i < used ? s.hub : s.thin} />
            </g>
          ))}
        </svg>
      }
      readouts={<>
        <Readout label={t.used}>{used}</Readout>
        <Readout label={t.left}>{left}</Readout>
      </>}
      controls={Object.keys(BUDGET).map((key) => {
        const k = key as keyof typeof BUDGET;
        return <Dial key={k} label={t[k]} min={0} max={8} step={1} value={q[k]} onChange={(value) => set({ ...q, [k]: value })} />;
      })}
    />
  );
}
