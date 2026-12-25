import type { Level } from "@/content/types";
import s from "./arch.module.css";

/** Three named steps with a slider on one of them. Deliberately not a score. */
export function Gauge({ title, level, why, names }: { title: string; level: Level; why: string; names: readonly string[] }) {
  return (
    <div className={s.gauge}>
      <h3 className="t-md">{title}</h3>
      <div className={s.scale}>
        <i style={{ left: `calc(${(level - 1) * 50}% - ${(level - 1) * 4}px)` }} />
        {names.map((n, i) => (
          <span key={n} data-on={i + 1 === level}>
            {n}
          </span>
        ))}
      </div>
      <p className="fg-2">{why}</p>
    </div>
  );
}
