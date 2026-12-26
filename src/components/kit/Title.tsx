import type { ElementType } from "react";
import { hang } from "@/lib/optical";

/** Page headline in two tones, both lines flush with the margin. */
export function Title({ as: Tag = "h1", text, tail, className = "t-xl" }: { as?: ElementType; text: string; tail?: string; className?: string }) {
  return (
    <Tag className={className}>
      <span className="block" style={hang(text)}>
        {text}{" "}
      </span>
      {tail && (
        <span className="block fg-3" style={hang(tail)}>
          {tail}
        </span>
      )}
    </Tag>
  );
}
