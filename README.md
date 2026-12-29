# MORPH

**Every design is a decision.** An atlas of real FTC robots, by ThunderBolts 32717, Almaty.

MORPH takes real competition robots apart, using CAD their own teams published. Students can see how a mechanism works, put two designs side by side and write down why they chose one. No account. English, Russian and Kazakh.

![Home page](docs/screenshots/1920/home.jpg)

| Page | What it does |
|---|---|
| Home | A studio photograph of ENEL turns into the live 3D model and comes apart as you scroll |
| Robots | Real robots at one scale on three shelves: this season, starter and concept, archive. Each has a 3D model to run, open and take apart, the decisions behind it, what the team learned, results and terms. Then robots we may only link to, one team across two seasons (`/robots/evolution`), and short lessons from other teams |
| Mechanisms | Twenty-two mechanisms: how they work, gains, costs, failure modes, and which real robot shows them |
| Submit | Other teams send in a robot, its CAD link and their permission |
| Compare | Two robots or two mechanisms on one timeline, with linked cameras and an address you can share |
| Build | Eight questions, a suggested robot, real examples of it, conflicts, version B, a summary to download or print |
| Lab | Shot, gearing, mecanum, balance and roller gap calculators with open formulas |
| Sources | How claims are labelled, what we do not know, CAD terms, every source, feedback |

## Run it

Needs Node 24.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | Does |
|---|---|
| `npm run check` | Lint, types, unit tests, production build |
| `npm start` | Serves the production build |
| `npm run test:e2e` | Browser tests against the production build. Needs Google Chrome and a finished build |
| `npm run perf` | Measures a running production build on port 3000 |
| `node scripts/posters.mjs [id]` | Redraws the still images. Needs `npm run dev` |

## Reports

| File | Answers |
|---|---|
| [RESEARCH_REPORT.md](RESEARCH_REPORT.md) | Which teams and robots we read, what was downloaded, what was blocked, which permissions are open |
| [CAD_SOURCE_MANIFEST.json](CAD_SOURCE_MANIFEST.json) | Origin, hash and conversion settings of every model |
| [ASSET_PIPELINE.md](ASSET_PIPELINE.md) | How a STEP file becomes photographs and a web model |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Whose work is in here and under which terms |
| [VISUAL_QA_REPORT.md](VISUAL_QA_REPORT.md) | What changed on screen, and what was checked |
| [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) | Measured load, frame rate and memory |

## Robots

**Add one.** Follow [ASSET_PIPELINE.md](ASSET_PIPELINE.md), then:

1. Write `src/content/robots/<name>.ts` in three languages and `src/three/robot/moves/<name>.ts` for the movement.
2. Register both in the `index.ts` files next to them.
3. Add origin, terms and hash to `cad/sources.json`.
4. Run `node scripts/cad/manifest.mjs && node scripts/research.mjs && node scripts/notices.mjs && npm test`.

**Shelves.** `shelf` in a robot's file is `current`, `starter` or `archive`. When a season ends, move its robots to `archive`. Robots without permission to show the CAD go into `src/content/robots/references.ts`: words and links, no geometry.

**When a team submits one.** It arrives at `MORPH_WEBHOOK_URL` or in `robots.jsonl` inside `MORPH_DATA_DIR`. Reply to the team, check that the CAD opens, keep their exact words of permission in `rights`, and show them the page before it goes public.

**Take one down**, for example when its team asks:

1. Remove it from `ROBOTS` in `src/content/robots/index.ts`.
2. Delete `public/robots/<slug>` and run `node scripts/posters.mjs` with `npm run dev` open, because mechanism pictures may show it.
3. Run the scripts from step 4 above, then build and deploy. The model is also in the Git history. If the repository is public, remove it there too.

## Settings

All optional.

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address, for links, sitemap and share images. Set it **before** building |
| `MORPH_WEBHOOK_URL` | Feedback and anonymous counts are sent here as JSON |
| `MORPH_DATA_DIR` | Or they are appended to `.jsonl` files in this folder |

With neither set, the feedback form says so and offers to copy the text and open Instagram. Counts are off until a visitor turns them on. There are no cookies and no identifiers.

## Deploy

The site runs on Vercel, project `morphftc`, at https://morphftc.vercel.app. The teams listed under "Permissions still open" in the research report have not been asked yet.

- **Vercel:** `vercel deploy --prod` from this folder. `.vercelignore` keeps CAD originals, tests and documents out of the upload. `NEXT_PUBLIC_SITE_URL` is set in the project. `MORPH_WEBHOOK_URL` is not, so forms offer to copy the text until it is. After connecting your own domain, change `NEXT_PUBLIC_SITE_URL` and deploy again. Files written on Vercel do not last, so do not use `MORPH_DATA_DIR` there.
- **Own server:** `docker compose up -d --build app`. Mount a folder and point `MORPH_DATA_DIR` at it. Put HTTPS and a request limit on `/api/` in front, because the app has no rate limit of its own.

## Change the content

- Mechanisms: `src/content/{shooters,intakes,handling,drives}.ts`. Lessons: `src/content/fieldnotes.ts`. Every claim carries an evidence label, and verified ones need a source. The tests enforce both, in all three languages.
- Demonstration mechanisms: `src/three/mechanisms/`. One scene unit is 100 mm.
- Builder rules: `src/lib/builder.ts`. Formulas: `src/lib/physics.ts`.
- When FIRST publishes a team update, recheck `docs/research/engineering/season-rules.md` and change `MANUAL_VERSION`.

## Design system

Tokens and type roles live in `src/app/globals.css`. Two themes, warm paper and near-black, one brass accent. Brass means one thing: the line you drag, or a part being pointed at. Type is Geologica, with Martian Mono for measured values only.

## Credits

- ENEL CAD, demonstration models, diagrams and text: ThunderBolts 32717. Ask before reusing the ENEL model.
- All other robots belong to the teams that designed them: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Started from [ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template), MIT. See `LICENSE`.
- An independent student project. FIRST and FIRST Tech Challenge are trademarks of FIRST, which does not sponsor or endorse it.
