# Visual QA report

What was looked at after the Phase II rebuild, what was wrong, and what is still unchecked. "Before" is the Phase I site, photographed before any work on it started. Both sets show the same pages at the same window sizes and scroll positions.

## Before and after

### 1366 × 768, an ordinary school laptop

| Page | Before | After |
|---|---|---|
| Home | ![](docs/baseline-phase1/1366/home.jpg) | ![](docs/screenshots/1366/home.jpg) |
| Home, scrolled 3 screens | ![](docs/baseline-phase1/1366/home-2300.jpg) | ![](docs/screenshots/1366/home-2300.jpg) |
| Mechanism page | ![](docs/baseline-phase1/1366/arch.jpg) | ![](docs/screenshots/1366/arch.jpg) |
| All mechanisms | ![](docs/baseline-phase1/1366/explore.jpg) | ![](docs/screenshots/1366/explore.jpg) |
| Compare | ![](docs/baseline-phase1/1366/compare.jpg) | ![](docs/screenshots/1366/compare.jpg) |
| Build | ![](docs/baseline-phase1/1366/build.jpg) | ![](docs/screenshots/1366/build.jpg) |
| Robots | did not exist | ![](docs/screenshots/1366/robots.jpg) |
| One robot | did not exist | ![](docs/screenshots/1366/robot.jpg) |

### 390 × 844, a phone

| Home before | Home after | Compare before | Compare after | Mechanism before | Mechanism after |
|---|---|---|---|---|---|
| ![](docs/baseline-phase1/390/home.jpg) | ![](docs/screenshots/390/home.jpg) | ![](docs/baseline-phase1/390/compare.jpg) | ![](docs/screenshots/390/compare.jpg) | ![](docs/baseline-phase1/390/arch.jpg) | ![](docs/screenshots/390/arch.jpg) |

The 1920 × 1080 pairs are in `docs/baseline-phase1/1920` and `docs/screenshots/1920`.

## The eight complaints in the brief

| Complaint | What changed |
|---|---|
| The hero robot hides the headline | The robot stands lower and to one side. It crosses the foot of two letters, and every word reads at every size and in all three languages |
| Comparison robots look worse than ENEL | Compare opens on two real robots from their teams' CAD, in the same studio light as ENEL. Drawn models remain only where they explain a principle, and say so |
| Loading labels overlap the interface | No label is drawn. A photograph from the same camera stands in place until the model is ready, with a thin line for progress. Screen readers still hear that a model is loading |
| Transparent exploded parts look muddy | Nothing is transparent. Parts outside the mechanism in question turn to matt clay |
| Parts disappear into dark backgrounds | Dark pages have a lit backdrop and a rim light. Black plates carry a visible edge |
| Compare wastes space | Robots fill their half at one common scale. The drawn drivetrains keep their size, because their longest move already nearly reaches the edge of the pane |
| Captions are too faint | Secondary text is at least 4.5 : 1 against its background. The accessibility tests check it on every main page |
| Quality differs from section to section | One studio for everything: same lamps, same materials, same colour curve in photographs, films and live models |

## How it was checked

- In the installed Chrome, on the running site, by looking at screenshots of every page. Sizes: 390 × 844, 820 × 1180, 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080.
- Every robot: whole, taken apart, cut open, and at five to eight moments of its cycle. The moments show whether balls pass through walls, rollers touch what they should, and arms stop where the CAD says.
- Every mechanism page on every real robot that has the mechanism, and as a drawn principle.
- English, Russian and Kazakh on every page type. Kazakh is the longest and broke the most.
- With reduced motion, without WebGL, without a graphics chip, and with a model file that fails to load.
- Photograph against live model, pixel by pixel from the same camera, to set the light.

## Found and fixed

**Things that were wrong, not just ugly**

- The Build page was never in git. An ignore rule meant for build output matched every folder called `build`. The site worked on this computer and could not be built from a fresh copy.
- Play could start a moment before zero, and mechanism pages threw an error.
- On computers without a graphics chip the page stalled for up to five seconds. They now get the photograph and a button to switch 3D on.
- The drawn tank slid sideways on its curve. Its wheels cannot do that. It now follows a true arc.
- Swerve and mecanum robots ended their demonstration with the closed side to the viewer, so the wheels in an X could not be seen.
- In Cypher's raised lettering the team's own colours were painted over.

**Layout**

- Number pins floated in the air when the robot was cut open. They now move to the nearest part that is left.
- The list of mechanisms ran off the bottom of a laptop screen on robots with seven groups.
- A caption of two lines made the robot jump.
- Large headlines stood up to 14 px to the right of the text below them, because letters carry empty space on their left.
- The Kazakh Compare page was wider than a phone.
- Names of neighbouring robots touched in the hall.
- Models were cut off at the edge of the canvas. They now fade out.

**Light and colour**

- Yellow and blue plates were pale in the photographs and strong in the live model. Photographs now go through the live model's colour curve.
- The live studio had no floor, so upright metal plates mirrored darkness. It now has the lit floor of the real studio.

## Automated

`npx vitest run` checks the numbers, the wording in three languages, file hashes, rights, and 20,000 positions of each robot's movement. `npx playwright test` drives the production build: menus, languages, scroll, every robot, playing, pausing, dragging, comparing, Build, downloads, the lab, feedback, broken models, phone and tablet sizes, and accessibility. `node scripts/links.mjs` opens every outside link. Results of the last full run are in the table below.

<!-- results -->

## Not checked

- No real phone, tablet or school PC. Phone sizes were emulated in desktop Chrome.
- No Safari and no Firefox.
- No screen reader. The tests check structure, names and contrast, not how it sounds.
- Russian and Kazakh were not read by a native engineer.
- The movements are plausible, not measured. Axes, pivots and limits come from the CAD. Timing is illustrative, and the site says so.
