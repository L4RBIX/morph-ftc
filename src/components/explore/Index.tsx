"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useLocale } from "@/components/kit/Locale";
import type { ArchitectureId } from "@/content/types";
import s from "./index.module.css";

export type Group = { id: string; name: string; question: string; items: { id: ArchitectureId; name: string; thesis: string }[] };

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
                    <Image className={s.thumb} src={`/posters/${x.id}.webp`} alt="" width={1200} height={900} sizes="40vw" />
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
            <Image key={x.id} src={`/posters/${x.id}.webp`} alt="" width={1200} height={900} sizes="50vw" data-on={on === x.id} />
          ))}
        </div>
      </div>
    </div>
  );
}
