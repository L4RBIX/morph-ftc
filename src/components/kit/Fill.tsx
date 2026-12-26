import type { ElementType } from "react";
import { hang } from "@/lib/optical";

/** Two-tone headline whose words fill in while it scrolls into view. */
export function Fill({ as: Tag = "h2", text, tail, className = "t-lg" }: { as?: ElementType; text: string; tail?: string; className?: string }) {
  const lead = text.split(" ");
  const rest = tail?.split(" ") ?? [];
  const word = (w: string, i: number) => (
    <span key={i} style={{ "--i": i } as React.CSSProperties}>
      {w}{" "}
    </span>
  );
  return (
    <Tag className={`fill ${className}`} style={hang(text)}>
      {lead.map(word)}
      {rest.length > 0 && <br />}
      {rest.map((w, i) => word(w, i + lead.length))}
    </Tag>
  );
}
