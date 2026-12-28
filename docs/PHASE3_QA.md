# Phase III verification

Code checkpoint 51affef, branch architectures. No release. Apple M2, Chrome 159, local production server.

- [npm run check](final-phase3/check.log) passed ESLint, strict TypeScript, 217 tests and the Next build. 139 static pages generated.
- [Playwright](final-phase3/playwright.log) passed 71/71 on the completed build, including model failure, WebGL fallback, keyboard and touch controls, language switching, comparison links, all twelve assemblies, phone landscape and accessibility smoke tests.
- [Browser captures](final-phase3/qa.json) cover 44 checks at 1366 × 768 and 390 × 844 in English, 820 × 1180 in Kazakh and 375 × 812 in Russian. All returned HTTP 200 without page exceptions or horizontal document overflow. Eight selections of NECTAR reported the pressed state. [Focused rerun](final-phase3/focused.json) covers 20 checks after the final Lab and tablet adjustments. A 62 mm gap with equal 72 mm rollers gave 134 mm shaft spacing. Increasing diameter to 74 mm gave 136 mm.
- The first run identified a VESPA pairing regression. Its two independently powered wheels now link to the twin-wheel example. No team speed differential is asserted. One subsequent rerun hit stale assets because Next rebuilt the same standalone directory while the old server was active. The final run started only after the build and server were ready. Keep builds separate when comparing versions.
- Visual inspection caught collisions in the continuous turret labels and tiny models behind text in phone Compare. The final layout uses a dedicated model row on narrow screens and numbered annotations with a matching parts list on portrait tablets. Unused filters collapse on phones.
- These are Chrome viewport and touch simulations. Physical phones, Safari and field testing remain unverified. [Animation limits](../MECHANICAL_ANIMATION_VALIDATION.md) and [timings](PHASE3_PERFORMANCE.md) describe the scope.

## Selected captures

The original 14 baseline images were recovered from the previous session. All final images were captured locally. See the full sets in [baseline-phase3](baseline-phase3/) and [final-phase3](final-phase3/).

|View|Before|After|
|---|---|---|
|Robots, phone|[390](baseline-phase3/390-robots.jpg)|[390](final-phase3/390-robots.jpg)|
|Mechanisms|[1366](baseline-phase3/1366-explore.jpg)|[1366](final-phase3/1366-explore.jpg)|
|Compare|[1366](baseline-phase3/1366-compare.jpg)|[1366](final-phase3/1366-compare.jpg)|
|Build|[1366](baseline-phase3/1366-build.jpg)|[1366](final-phase3/1366-build.jpg)|
|Lab|[1366](baseline-phase3/1366-lab.jpg)|[1366](final-phase3/1366-lab.jpg)|

New views include [tablet turret](final-phase3/820-endless.jpg), [phone comparison](final-phase3/375-gap.jpg), [shaft spacing](final-phase3/390-spacing.jpg), [concepts](final-phase3/concept-posters.jpg) and [ENEL profile](final-phase3/390-enel-profile.jpg).

## Reproduction

Run npm run check, then start one production server with PORT=3685 HOSTNAME=127.0.0.1 npm start. From another shell run the following commands.

```sh
BASE=http://127.0.0.1:3685 npm run test:e2e
node scripts/phase3-qa.mjs http://127.0.0.1:3685 docs/final-phase3
PHASE3=1 OUT=docs/final-phase3/performance.json node scripts/perf.mjs http://127.0.0.1:3685
LOOPS=2 node scripts/memory.mjs http://127.0.0.1:3685 docs/final-phase3/memory.json /en/robots/enel-32717 '/en/compare?q=robots&a=enel-32717&b=vespa-19705' /en/build
node scripts/phase3-report.mjs
```
