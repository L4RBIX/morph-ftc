# MORPH Phase III • released 2026-12-29

Live: https://morphftc.vercel.app (`dpl_FKiNYBEoaJAbDHBsMmFYyUCbK1RH`), from branch `architectures`. Not merged into `main`; there is no git remote.
Undo: `vercel rollback dpl_Fz942tU9iv2Mw7uFjuD8LN8y6geQ`.
What changed, checks, speed and open points: docs/PHASE3_FIDELITY.md. Scoring elements: docs/BIOBUZZ_GAME_PIECES.md.

Redraw the studio stills, on mains power, about 40 s each:

    node --experimental-transform-types scripts/studio/mechanisms.mjs
    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/studio/mechanisms.py -- final
    cad/venv/bin/python -I scripts/studio/publish_mechanisms.py

`scripts/posters.mjs index:<id>` would overwrite those stills with plain browser pictures. For the eight benches use it only without `index:`.
Release: build into .next-prod, run `BASE=http://localhost:<port> npx playwright test`, then `vercel deploy --prod`.
Next action: none in code. Waiting on the open points in docs/PHASE3_FIDELITY.md.

---

# Earlier handoff, before the release

# MORPH Phase III • local, no deployment

Branch architectures. Mobile baseline e5e6bc1, research 2695b11, implementation 51affef. Earlier uncommitted Phase III changes are included. The local preview uses http://127.0.0.1:3685/en while running. Restart with npm start after a production build.

Twelve authentic CADs, five external engineering references, 22 mechanisms including seven new educational models, six Compare presets, eight Lab modules. ENEL uses both 48 mm Gecko wheels and mirrored Vector Gen2 parts. Exact teammate intent is unresolved. No additional redistributable assembly was verified.

Read ADVANCED_ARCHITECTURES_RESEARCH.md, MECHANICAL_ANIMATION_VALIDATION.md and docs/PHASE3_QA.md. Final check passed 217 unit and 71 browser tests. docs/PHASE3_PERFORMANCE.md records measurements and limits. Do not rebuild into a running test server. No pending code tasks identified. Next external work would require licensed source CAD or measured bench data. Release only with explicit approval.
