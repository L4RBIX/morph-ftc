/** TU15 §9.8 nominal envelopes. Use these for collisions, drawings and calculations.
 * AndyMark STEP dimensions and measurements are documented in docs/BIOBUZZ_GAME_PIECES.md.
 * Physical diameters vary. The NECTAR CAD is 0.508 mm larger than the manual nominal. */
export const BALL_MM = { pollen: 71.12, nectar: 91.44 } as const;
export type BallSize = keyof typeof BALL_MM;

const nectar = {
  diameterMm: BALL_MM.nectar, cadDiameterMm: 91.948, holeMm: 16.129, wallMm: 2.159,
  innerLatitude: 17.98459, outerLatitude: 52.17212,
};
export const PIECES = {
  pollen: {
    diameterMm: BALL_MM.pollen, cadDiameterMm: 71.12, holeMm: 11.176, wallMm: 1.778,
    innerLatitude: 15.59734, outerLatitude: 49.07444, twist: -33.15762,
    sku: "am-5851_yellow", color: "#f4c51d",
  },
  nectarRed: { ...nectar, twist: 22.5, sku: "am-5852_red", color: "#cf342c" },
  nectarBlue: { ...nectar, twist: -33.15762, sku: "am-5852_blue", color: "#205db9" },
} as const;
export type PieceKind = keyof typeof PIECES;

/** Radial bore axes, Y up. One polar opening and four plus eight holes per half.
 * The orientation of the upper shell differs between the two NECTAR CADs. */
export function pieceAxes(kind: PieceKind): [number, number, number][] {
  const { innerLatitude, outerLatitude, twist } = PIECES[kind];
  const rad = Math.PI / 180;
  const axes: [number, number, number][] = [];
  for (const sign of [-1, 1]) {
    const start = sign === 1 ? twist : 0;
    axes.push([0, sign, 0]);
    for (const [latitude, count, offset] of [[outerLatitude, 4, 0], [innerLatitude, 8, 22.5]]) {
      const y = Math.sin(latitude * rad) * sign;
      const radius = Math.cos(latitude * rad);
      for (let i = 0; i < count; i++) {
        const azimuth = (start + offset + i * 360 / count) * rad;
        axes.push([radius * Math.sin(azimuth), y, radius * Math.cos(azimuth)]);
      }
    }
  }
  return axes;
}
