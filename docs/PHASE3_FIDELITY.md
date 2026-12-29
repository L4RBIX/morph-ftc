# Phase III visual fidelity release, 2026-12-29

Live at https://morphftc.vercel.app, deployment `dpl_FKiNYBEoaJAbDHBsMmFYyUCbK1RH`.
Undo with `vercel rollback dpl_Fz942tU9iv2Mw7uFjuD8LN8y6geQ` (the release of 2026-12-28).

Before and after, two mechanisms per row: `docs/fidelity/before-after.jpg`. Single captures at 1366, 820 and 390 px are in `docs/fidelity/before` and `docs/fidelity/after`.

## Mechanical checks

Measured on the drawn triangles.

| Check | Limit | Where |
|---|---|---|
| Ball against every solid part, five benches, both balls, 200 moments | 5 mm: half of the 8 mm squeeze we assume for a ball, plus 1 mm for drawing | tests/advanced.test.ts |
| Ball against every solid part, launchers and turrets, 100 moments, four hood angles | 2.5 mm | tests/launcher.test.ts |
| Ball never jumps between moments | 20 mm per step | tests/advanced.test.ts |
| Servo rod keeps its length over the whole gap range | exact | tests/advanced.test.ts |
| Slip ring drum turns, brushes stay on the chassis | exact | tests/inspection.test.ts |
| 26 open holes, closed shell, right diameter, wall and bore | 0.0001 mm for the skins | tests/gamePieces.test.ts |

The two-wheel bench is checked with NECTAR at an 86 mm gap. The fixed hood jams NECTAR at a 66 mm gap on purpose: that is the lesson of the page.

Catapult: checked by eye only. Parts against parts, apart from the ball, are also checked by eye only.

## What is illustration, not simulation

- The dent in the soft wheel follows the outline of the ball. It is not a material model.
- 24 mm of give for a soft wheel and 8 mm for a ball are our own round numbers. Measure yours.
- The slip ring is drawn large. Rule R612 asks for an unmodified commercial one.
- The goal is small and lower than in the game, so that it stays in the picture.

## Speed

MacBook Air M2, Chrome, 1440 x 900 at double density, production build on this computer. The first run was on battery, the second on mains. Raw data: `docs/fidelity/before/performance.json`, `docs/fidelity/performance.json`.

| Page | Ready before, ms | Ready now, ms | Draw calls per frame before | Now |
|---|---:|---:|---:|---:|
| ENEL | 915 | 910 | 92 | 85 |
| Compare gaps | 590 | 706 | 117 | 261 |
| Adjustable hood | 1752 | 653 | 99 | 86 |
| Fixed hood | 1462 | 638 | 44 | 88 |
| Compliant wheel | 918 | 646 | 46 | 88 |
| Adjustable compression | 625 | 527 | 71 | 173 |
| Floating wheel | 887 | 633 | 67 | 163 |
| Differential flywheels | 1537 | 678 | 62 | 126 |
| Continuous turret | 574 | 1110 | 115 | 163 |
| Catapult | 1476 | 547 | 67 | 103 |

All ten pages run at a median of 60 frames a second, with nothing drawn while idle. Four pages got faster mainly because they open on the bench and no longer fetch a whole robot first: adjustable hood, fixed hood, differential flywheels, catapult. The detailed parts cost draw calls. An earlier run of the continuous turret was ready in 686 ms, so single load times vary. The bench code adds 11 to 14 KB of script. The stills grew from 2.1 to 3.2 MB in total, loaded one at a time.

## Tests

253 unit tests, 75 browser tests, lint, types and the production build pass. On the live site: 24 page loads in three languages without an error, all stills and the ENEL model identical to the repository, 19 browser tests. The form and usage tests were not run there, because they would write to the live server.

## Still open

- No terms found for AndyMark's CAD. See docs/BIOBUZZ_GAME_PIECES.md.
- Nothing here has been compared with a real bench.
- Russian and Kazakh texts have not been read by a native editor.
- Permission questions to other teams: docs/permission-requests.md.
