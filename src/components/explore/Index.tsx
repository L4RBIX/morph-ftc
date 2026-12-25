"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useLocale } from "@/components/kit/Locale";
import type { ArchitectureId } from "@/content/types";
import s from "./index.module.css";

/** `still` shows the mechanism on a real robot where there is one; `on` is that robot, `credit` whose CAD it is. */
type Item = { id: ArchitectureId; name: string; thesis: string; still: string; on: string; credit: string };
export type Group = { id: string; name: string; question: string; items: Item[] };

/** A parts list with one stage beside it. The still follows pointer and keyboard focus. */
export function Index({ groups, children }: { groups: Group[]; children?: ReactNode }) {
  const { locale } = useLocale();
  const [on, setOn] = useState<ArchitectureId>(groups[0].items[0].id);
  return (
    <div className={s.index}>
      <div className={s.list}>
        {children}
        {groups.map((g) => (
          <section key={g.id} id={g.id} className={s.group}>
            <h2 className={s.q}>
              {g.question}
              <span>{g.name}</span>
            </h2>
            <ul>
              {g.items.map((x) => (
                <li key={x.id}>
                  <Link href={`/${locale}/explore/${x.id}`} className={s.item} data-on={on === x.id} onPointerEnter={() => setOn(x.id)} onFocus={() => setOn(x.id)}>
                    <Image className={s.thumb} src={x.still} alt="" width={1600} height={1200} sizes="40vw" />
                    <span className={s.name}>{x.name}</span>
                    <span className={s.thesis}>{x.thesis}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className={s.preview} aria-hidden="true">
        <div>
          {groups.flatMap((g) => g.items).map((x) => (
            <figure key={x.id} data-on={on === x.id}>
              <Image src={x.still} alt="" width={1600} height={1200} sizes="50vw" />
              <figcaption>
                <b>{x.on}</b>
                {x.credit}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
