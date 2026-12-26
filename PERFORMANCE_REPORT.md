# Performance report

Measured on 26 December 2026 on a MacBook Air M2 with 16 GB, in Chrome 159, on the finished build running on the same computer. The Phase I site was measured the same evening with the same script. Each number is one first visit with an empty cache.

## In short

- Every 3D page moves at 60 frames a second, also with the processor slowed to a quarter.
- Nothing is drawn while nothing moves: 0 draw calls on every page.
- The home page downloads 2.5 to 2.6 MB. It was 2.9 MB when the site had one robot. It now has ten.
- A picture or headline is there within 0.7 seconds on every page, even on the slowed computer. The live robot follows after about 3.5 seconds there, and two robots in Compare after 4.2.
- Without a graphics chip 3D is not usable: 4 to 20 frames a second. Those computers get photographs, and a button for people who want to try anyway.

## A fast and a slow computer

"Fast" is the MacBook as it is, 1440 × 900 at double pixel density. "Slow" has the processor slowed to a quarter, a 10 Mbit/s connection, and a 1366 × 768 screen. The graphics chip cannot be slowed this way, so a real school laptop can still be slower.

| Page | Main content, fast | Main content, slow | 3D live, fast | 3D live, slow | Frames a second, both | Download, slow |
|---|---|---|---|---|---|---|
| Home | 0.1 s | 0.4 s | 0.9 s | 3.4 s | 60 | 2.5 MB |
| Robots | 0.3 s | 0.3 s | no 3D | no 3D | | 0.9 MB |
| One robot | 0.1 s | 0.3 s | 0.9 s | 3.5 s | 60 | 2.5 MB |
| Mechanism on a real robot | 0.6 s | 0.6 s | 0.6 s | 3.4 s | 60 | 2.6 MB |
| Compare, two robots | 0.1 s | 0.4 s | 0.9 s | 4.2 s | 60 | 4.0 MB |
| Compare, drawn models | 0.3 s | 0.3 s | 0.5 s | 1.9 s | 60 | 0.8 MB |
| Build | 0.1 s | 0.5 s | no 3D | no 3D | | 0.5 MB |
| Lab | 0.1 s | 0.4 s | no 3D | no 3D | | 0.5 MB |
| Sources | 0.1 s | 0.2 s | no 3D | no 3D | | 0.4 MB |

"Main content" is Chrome's Largest Contentful Paint. "3D live" is the moment the model can be turned. Until then its photograph stands in the same place. Nothing on any page jumps while it loads (layout shift 0.001 or less).

Loading times on the fast computer change from run to run. The two drawn models were live after 0.5, 1.0 and 1.1 seconds in three runs. Downloads, frame rates and idle drawing do not vary like that.

## Compared with Phase I

| | Phase I | Now |
|---|---|---|
| Home, download, slow | 2.9 MB | 2.5 MB |
| Home, 3D live, slow | 3.4 s | 3.4 s |
| Home, draw calls per frame | 110 | 86 |
| Mechanism page, main content, slow | 2.0 s | 0.6 s |
| Mechanism page, 3D live, slow | 1.8 s | 3.4 s |
| Mechanism page, download | 0.7 MB | 2.6 MB |
| Compare, drawn models, 3D live, slow | 2.1 s | 1.9 s |
| Script on text pages | 284 KB | 258 KB |

The mechanism page got heavier on purpose. It now shows the mechanism on a real robot where one exists, and that model has to be downloaded. The drawn principle is still there and needs no download.

## No graphics chip

Chrome was made to draw everything with the processor.

| Page | Frames a second | Longest waits between frames |
|---|---|---|
| Home | 20 | 1.9 s |
| One robot | 6 | 0.5 s |
| Compare, two robots | 4 | 1.0 s |

That is why MORPH looks for a graphics chip first. Without one it shows the photographs and all the text, and 3D starts only when someone presses the button.

## Memory

One tab walked through the home page, all ten robots and Compare, twice (`docs/memory.json`). Another opened the same three robots eight times (`docs/memory-repeat.json`).

| | First page | After 12 pages | After 24 pages |
|---|---|---|---|
| Page's own data | 10 MB | 18 MB | 18 MB |
| Chrome's process for the page | 363 MB | 487 MB | 545 MB |
| Graphics | 119 MB | 150 MB | 150 MB |

- The site keeps the last four robots, so going back is instant. The fifth pushes out the oldest.
- Leaving a page frees the robot's copy on the graphics chip. Graphics memory stays between 119 and 150 MB the whole way.
- With the same three robots again and again, the page's own data levels off at 14 to 15 MB. Chrome's process grew from 400 to 409 MB over the last seven rounds, less than half a megabyte per page. We did not find out whether that ever stops.

## What each robot costs

| Robot | File | Triangles | Draw calls | On the graphics chip |
|---|---|---|---|---|
| DINO-BUZZ | 1.1 MB | 95,000 | 31 | not measured |
| Kaboom | 1.2 MB | 121,000 | 27 | not measured |
| Cicada × Matrix | 1.0 MB | 98,000 | 23 | 2.2 MB |
| ARTEMIS | 1.8 MB | 155,000 | 72 | 3.9 MB |
| Ri3D | 1.9 MB | 167,000 | 52 | 4.0 MB |
| VESPA | 2.1 MB | 177,000 | 68 | 4.3 MB |
| Everybot | 2.1 MB | 193,000 | 43 | not measured |
| ENEL | 2.2 MB | 177,000 | 37 | 4.5 MB |
| Overturn | 2.2 MB | 154,000 | 55 | 4.5 MB |
| Crabby | 2.7 MB | 280,000 | 26 | 6.3 MB |
| Cypher | 2.8 MB | 236,000 | 89 | 6.0 MB |
| Sideswipe | 3.1 MB | 236,000 | 79 | 6.5 MB |

File sizes are on disk. The server compresses them again, so ENEL arrives as 1.6 MB. No page loads a robot it does not show.

**The library with twelve robots,** 27 December 2026, production build, 1440 × 900, everything loaded in the first 1.5 seconds:

| Page | In total | Robot pictures | 3D models |
|---|---|---|---|
| Robots, this season | 649 KB | 119 KB | none |
| Robots, archive | 853 KB | 318 KB | none |
| Robots, all twelve | 875 KB | 345 KB | none |
| Submit | 453 KB | none | none |
| ARTEMIS and VESPA | 3,692 KB | none | 2,833 KB, both robots |

Pictures further down load when they come near, so more robots do not make the first page heavier. Frame rates were not measured again, because the laptop was on battery and macOS slows it down there.

## What keeps it light

- **Drawing only on change.** A player runs one cycle and stops. Canvases outside the window do not draw.
- **Simplified with a limit.** No surface moves by more than 0.6 mm. Screws under 5.5 mm and parts nobody can see are left out. Meshopt compresses the rest.
- **Few pieces.** Everything that moves together is one mesh for its painted parts and one for its metal ones. A robot with a thousand parts takes 23 to 89 draw calls.
- **3D comes last.** Text and photograph first, then three.js, then the model. Pages without 3D never load three.js.
- **The robot library stays on the server.** For a while every page downloaded the texts of all robots in three languages. That was found by measuring and is fixed: about 90 KB less script on text pages and 145 KB less on the home page.
- **Sharpness follows speed.** If frames get slow, the site draws fewer pixels and goes back up when it can.

## Left out on purpose

- **Several levels of detail.** Each robot has one web version, plus photographs. The heaviest one, 280,000 triangles, holds 60 frames a second here. On a computer without a graphics chip a lighter model would not help enough, so it gets photographs. If a real phone turns out slow, `pack.mjs` can write a second, lighter version.
- **KTX2.** It compresses textures, and the robots have none. Colour, roughness and shadow are stored in the mesh.
- **Instancing.** Repeated parts are merged into the piece they move with. Drawing them as instances would save memory and add draw calls.

## A trap for the next measurement

Chrome's Energy Saver holds every page at 30 frames a second when the battery is low, even an empty page. An early run on 11 % battery showed 30 everywhere for that reason. The script now uses its own Chrome profile with Energy Saver off.

## Measure again

```bash
npm run build && npm start          # in one window
npm run perf -- http://localhost:3000 fast     # or slow, or soft for no graphics chip
node scripts/memory.mjs http://localhost:3000 docs/memory.json /en /en/robots/enel-32717 /en/compare
```

Raw numbers: `docs/performance.json`, `docs/baseline-phase1/performance-same-day.json`, `docs/memory.json`, `docs/memory-repeat.json`.

## Not measured

- No real phone, tablet or school PC. The slow computer is a simulation.
- No Safari and no Firefox.
- No battery use and no heat.
- No server on the internet. Everything ran on one computer, so distance to a server is missing.
