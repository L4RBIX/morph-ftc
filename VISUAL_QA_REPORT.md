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

### The same laptop with the browser's own bars, 1366 × 625

A 1366 × 768 screen never gives a page all 768 rows. Tabs and address bar take about 140 of them. The first rounds missed that, and this is where most of the late faults were. There are no "before" pictures at this size.

| Home | Compare | One robot |
|---|---|---|
| ![](docs/screenshots/window/home.jpg) | ![](docs/screenshots/window/compare.jpg) | ![](docs/screenshots/window/robot.jpg) |

## The eight complaints in the brief

| Complaint | What changed |
|---|---|
| The hero robot hides the headline | The robot stands lower and to one side, and its size follows the headline. In wide windows it may cross the foot of a letter or two, by a fifth of a letter at most. In upright windows it does not touch the headline. A test checks 14 windows in three languages |
| Comparison robots look worse than ENEL | Compare opens on two real robots from their teams' CAD, in the same studio light as ENEL. Drawn models remain only where they explain a principle, and say so |
| Loading labels overlap the interface | No label is drawn. A photograph from the same camera stands in place until the model is ready, with a thin line for progress. Screen readers still hear that a model is loading |
| Transparent exploded parts look muddy | Nothing is transparent. Parts outside the mechanism in question turn to matt clay |
| Parts disappear into dark backgrounds | Dark pages have a lit backdrop and a rim light. Black plates carry a visible edge |
| Compare wastes space | Robots fill their half at one common scale. In low laptop windows the words stand to the left, so the robot gets the whole height and is nearly twice as large |
| Captions are too faint | Secondary text is at least 4.5 : 1 against its background. The accessibility tests check it on every main page |
| Quality differs from section to section | One studio for everything: same lamps, same materials, same colour curve in photographs, films and live models |

## The larger library, 27 December 2026

| This season | Starter and concept | One team, two seasons | Submit your robot |
|---|---|---|---|
| ![](docs/screenshots/1366/robots.jpg) | ![](docs/screenshots/1366/starter.jpg) | ![](docs/screenshots/1366/evolution.jpg) | ![](docs/screenshots/1366/submit.jpg) |

**One scale in the hall.** Checked, not assumed. All twelve pictures come from the same camera: same direction, same 23.9° lens, 2,200 pixels to a metre, 1600 × 1418 on the page. A unit test measures each silhouette against the size of the CAD in millimetres. Perspective makes near parts a little larger, so the ratio may only move between 1.65 and 2.05 px per mm. Robots stand as their CAD has them: Everybot with its tower up, Overturn with its arm out.

**Found and fixed in this round**

- Lab: the top of a high throw went under the menu. The drawing now fits the whole path, or stops at the edge and writes the height next to an arrow.
- Kaboom, cut open: the cut ran through the wall of the ball channel and hid the balls. It now runs between the wall and the balls.
- Kaboom's side plates came out too light. They were darkened by eye against the picture in Onshape, and all pictures were made again.
- Kaboom drives on two rubber wheels and two omni wheels, but the tank page spoke only of six wheels. The text now covers both, and the robot turns about the axle that grips. A test checks that those wheels never slide sideways.
- On phones a driving robot left the picture on one side during its demonstration. The camera now stands further back.
- Low robots had their name across the picture on their own page.
- The descriptions of robots without a model were missing from the page until their shelf was opened, so search engines and the link check could not see them.

## Phones, 28 December 2026

Checked at 390 × 700, 360 × 640 and, held sideways, 667 × 331, 844 × 340 and 915 × 380, all emulated in desktop Chrome. Eleven page types upright, four sideways: nothing wider than the screen, no errors.

- On robot and mechanism pages the Play button was below the first screen. The robot's height now depends on what the words and the line leave over.
- In Compare seven numbers covered a robot 170 px wide. On phones they now wait for the Labels button, and the robots are larger.
- Held sideways, Compare put the robots one above the other and showed only the first. They now stand side by side. Robot and mechanism pages show the whole robot beside its name.
- ARTEMIS and VESPA were an empty space until their photographs came. They now load with the page.
- Small links were 20 px high to a finger. They now take 40 px.

## How it was checked

- In the installed Chrome, on the running site, by looking at screenshots of every page. Main sizes: 390 × 844, 820 × 1180, 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080. Browser windows on laptops: 1366 × 625, 1280 × 600. The home page and Compare also at 1180 × 820, 1024 × 768, 1000 × 900, 1024 × 1366, 768 × 1024, 600 × 960, and on sideways phones.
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
- In the hall, an enlarged photograph lay over "Clear filters" and caught the click. A test found it.
- The loading pictures of the drawn models were mirrored, so each model flipped over once it had loaded. Picture and model now come from the same scene.
- Five of the fifteen drawn models drove or reached out of the picture during their cycle. The camera now measures the whole path first, and a test follows all fifteen.
- Every page downloaded the texts of the whole robot library. They now stay on the server.

**Layout**

- Number pins floated in the air when the robot was cut open. They now move to the nearest part that is left.
- The list of mechanisms ran off the bottom of a laptop screen on robots with seven groups.
- A caption of two lines made the robot jump.
- Large headlines stood up to 14 px to the right of the text below them, because letters carry empty space on their left.
- The Kazakh Compare page was wider than a phone.
- Names of neighbouring robots touched in the hall.
- Models were cut off at the edge of the canvas. They now fade out.
- In real laptop windows the home robot stood over the headline, and on a phone held sideways the page fell apart. Both have their own layout now.
- In low windows the list of parts looked complete at five of seven. The rows are tighter now, and the list fades out where it goes on.
- In low windows Compare showed small robots, and Play was below the edge of the screen.
- In Russian and Kazakh, captions in Compare ran into each other in low windows.
- ENEL's results table was cut off on a tablet.
- In the lab, the title of an axis touched its numbers.
- On a phone held sideways, part labels lay on top of each other. They are numbers there now.
- The "457 mm" label stood behind Everybot when filters left it first in the row.

**Light and colour**

- Yellow and blue plates were pale in the photographs and strong in the live model. Photographs now go through the live model's colour curve.
- The live studio had no floor, so upright metal plates mirrored darkness. It now has the lit floor of the real studio.

## Automated

`npx vitest run` checks the numbers, the wording in three languages, file hashes, rights, and 20,000 positions of each robot's movement. `npx playwright test` drives the production build: menus, languages, scroll, every robot, playing, pausing, dragging, comparing, Build, downloads, the lab, feedback, broken models, phone and tablet sizes, and accessibility. `node scripts/links.mjs` opens every outside link. Last full run, 27 December 2026, on the build with twelve robots:

| Check | Result |
|---|---|
| Unit tests | 157 of 157 |
| Browser tests | 69 of 69, 28 December, with six new ones for phones |
| The same without a graphics chip | 63 of 63. Run just before the last two changes, which moved the camera on phones and shortened the tank's path |
| Fresh copy from git, 26 December, not repeated since | installs and builds. All 96 pages, 56 pictures and films open |
| Types and lint | no complaints |
| Outside links | 181 on 35 sites. 160 open. 16 are closed to scripts by the site's own rules and were not tried: 15 Onshape documents and one GitHub history page. Five did not answer on 27 December: three goBILDA pages, one FIRST document and our Instagram. The goBILDA and FIRST ones were tried twice, and neither site could be reached from this network at all. Check them again before going public |
| Words against robots in Compare | 26 December: all fifteen drawn models and the first ten robots, three languages, low windows, through the cycle: nothing behind words. 27 December: DINO-BUZZ and Kaboom by eye at 1366 × 625 and 390 × 844, one moment in each language |

## Not checked

- No real phone, tablet or school PC. Phone sizes were emulated in desktop Chrome.
- No Safari and no Firefox.
- No screen reader. The tests check structure, names and contrast, not how it sounds.
- Russian and Kazakh were not read by a native engineer.
- The movements are plausible, not measured. Axes, pivots and limits come from the CAD. Timing is illustrative, and the site says so.
