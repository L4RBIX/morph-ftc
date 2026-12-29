# BIOBUZZ scoring elements in MORPH

## Which number is used where

| | POLLEN | NECTAR, red and blue |
|---|---:|---:|
| Manual TU15, section 9.8 | about 2.8 in | about 3.6 in |
| **Used on the site** for physics, collisions and pictures | **71.12 mm** | **91.44 mm** |
| Measured in the AndyMark STEP | 71.12 mm | 91.948 mm |
| Wall in the STEP | 1.778 mm | 2.159 mm |
| Bore in the STEP | 11.176 mm | 16.129 mm |
| Holes, rows from pole to pole | 1, 4, 8, 8, 4, 1 | 1, 4, 8, 8, 4, 1 |

The manual says "approximately", so real balls differ a little. The NECTAR file is 0.508 mm larger than the manual's nominal size. One number is used everywhere, the nominal one, and the other is recorded here. Measure your own balls before you cut a gap.

The manual names the material: Gopher ResisDent polyethylene, yellow (am-5851_yellow), red (am-5852_red), blue (am-5852_blue).

## Sources

- FIRST, Competition Manual TU15, section 9.8. Read again on 2026-12-29.
- AndyMark, https://ftc.andymark.com/products/biobuzz-scoring-elements. The three STEP files were downloaded on 2026-12-29 and stay in `cad/originals/biobuzz`, which git and Vercel both ignore.

| File | SHA-256 |
|---|---|
| am-5851_yellow Pollen.STEP | `3876dea7b683c2085286da2899504555aab1a13720ab8c02c1d0107e1095f445` |
| am-5852_red Red Alliance Nectar.STEP | `d25b13b0bcf422196f68afb374a823209ace6f3609b9b4c99b55b8617cb04610` |
| am-5852_blue Blue Alliance Nectar.STEP | `d085dfaa85e816f8f80b1e667b3d94f4c10d7fff3e2194cf48bec6ab628e9c15` |

`scripts/cad/verify_game_pieces.py` reads diameters, wall, bores and hole directions from these files. The result is in `docs/fidelity/measurements.json`.

## What is published

`src/lib/gamePieces.ts` holds the numbers, `src/three/gamePieces.ts` builds a shell from them: two spherical skins joined by 26 bores. No surface, mesh or drawing from AndyMark is in the repository or on the site.

We found no terms that allow the supplier's files to be published again. We publish dimensions and our own drawing of a simple shape, call it an educational model, and name the source. That is our reasoning, not legal advice, and not a permission from FIRST or AndyMark. If either objects, only `src/three/gamePieces.ts` and the stills need to change.

Left out: the seam between the two halves, the maker's marks, surface texture and wear. Colours are matched by eye.

## Detail levels

| Use | Triangles per ball |
|---|---:|
| Mechanisms, close to the camera | under 13,500 |
| Whole robots | under 6,500 |
| Diagrams | one SVG path, projected from the same hole directions |

Balls of one kind share one geometry. DECODE artifacts (127 mm) and the POWERPLAY cone keep their own models.
