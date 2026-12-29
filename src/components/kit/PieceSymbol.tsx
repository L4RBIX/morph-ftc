import { pieceAxes, PIECES, type PieceKind } from "@/lib/gamePieces";

// Orthographic diagram of the near shell. Each bore projects to an ellipse.
// A shallow tilt keeps the polar rim visible. Omit tangent holes at icon scale.
function face(kind: PieceKind) {
  const spec = PIECES[kind];
  const r = spec.holeMm / spec.diameterMm;
  const offset = Math.sqrt(1 - r * r);
  const pitch = 0.42;
  const round = (n: number) => +n.toFixed(4);
  return "M-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0Z" + pieceAxes(kind).map(([x, v, w]) => {
    const z = w * Math.cos(pitch) + v * Math.sin(pitch);
    if (z <= r) return "";
    const y = w * Math.sin(pitch) - v * Math.cos(pitch);
    const angle = Math.atan2(y, x);
    const dx = round(-Math.sin(angle) * r);
    const dy = round(Math.cos(angle) * r);
    const arc = `a${round(r)} ${round(r * z)} ${round(angle * 180 / Math.PI + 90)} 0 0 `;
    return `M${round(x * offset + dx)} ${round(y * offset + dy)}${arc}${-2*dx} ${-2*dy}${arc}${2*dx} ${2*dy}Z`;
  }).join("");
}
const faces = { pollen: face("pollen"), nectarRed: face("nectarRed"), nectarBlue: face("nectarBlue") };

export function PieceSymbol({ kind = "pollen", x = 0, y = 0, r }: { kind?: PieceKind; x?: number; y?: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`} fill={PIECES[kind].color} stroke="none" aria-hidden="true">
      <circle r="0.997" opacity="0.4" />
      <path fillRule="evenodd" d={faces[kind]} />
    </g>
  );
}
