# Performance report

Measured 2026-12-25 with `npm run perf` on the production build, served locally, Chrome, 1440x900 at 2x, MacBook Air M2 16 GB.

**Read the timings with care.** Another project was rendering in Blender on the same GPU the whole time (load averages: 19.29 22.97 17.64). Earlier runs the same night gave a home median anywhere from 30 to 60 fps. Transfer sizes, layout shift and idle draw calls do not depend on that. Rerun on an idle machine before quoting frame rates. There is no network throttling here and no test on a real phone or school PC yet.

| Page | Script KB | Model KB | LCP ms | 3D ready ms | Layout shift | Draw calls in 2 s idle | Median fps / 95th percentile frame ms |
|---|---|---|---|---|---|---|---|
| home | 593 | 2056 | 1560 | 2008 | 0 | 0 | 60 / 150.1 |
| architecture | 574 | - | 280 | 704 | 0 | 0 | 30 / 83.3 |
| compare | 576 | - | 336 | 1024 | 0 | 0 | 60 / 66.6 |
| lab | 289 | - | 320 | - | 0 | 0 | - |
| sources | 289 | - | 232 | - | 0 | 0 | - |

## What keeps it light

- Nothing is drawn unless something changed. A player runs one cycle and stops.
- Three.js loads only on pages that show a model, after the text and a still image.
- The home page loads one robot. Phones get the 1.7 MB file, larger screens the 3.4 MB file, both compressed further in transit.
- The fourteen concept mechanisms are built in code, so they need no model download.
- Studio light is rendered once into a small cube map. No HDR file.
- Pixel ratio drops when frames get slow and recovers after.
- Without WebGL, or if a model fails, the still image and all text remain.
