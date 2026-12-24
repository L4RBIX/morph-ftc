# MORPH

**Every design is a decision.** An FTC robot architecture explorer by ThunderBolts 32717, Almaty.

MORPH helps FTC teams see how mechanisms work, compare them side by side, and write down why they chose one. No account. English, Russian and Kazakh.

![Home page](docs/screenshots/desktop/home.jpg)

| Page | What it does |
|---|---|
| Home | The ENEL robot comes apart as you scroll |
| Explore | Fourteen mechanisms: 3D model, cycle, cutaway, gains, costs, failure modes, team examples, sources |
| Compare | Two mechanisms on one timeline |
| Build | Eight questions, a suggested robot, conflicts, version B, a summary to download or print |
| Lab | Shot, gearing, mecanum, balance and roller gap calculators with open formulas |
| Sources | How claims are labelled, what we do not know, every source, feedback |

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
| `npm run test:e2e` | 31 browser tests against the production build. Needs Google Chrome and a finished build |
| `npm run perf` | Measures a running production build on port 3000 |
| `node scripts/posters.mjs [id]` | Redraws the still images. Needs `npm run dev` |

## Settings

All optional.

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address, for links, sitemap and share images. Set it **before** building |
| `MORPH_WEBHOOK_URL` | Feedback and anonymous counts are sent here as JSON |
| `MORPH_DATA_DIR` | Or they are appended to `.jsonl` files in this folder |

With neither set, the feedback form says so and offers to copy the text and open Instagram. Counts are off until a visitor turns them on. There are no cookies and no identifiers.

## Deploy

Nothing has been deployed. When the team agrees:

- **Vercel:** import the repository, set `NEXT_PUBLIC_SITE_URL` and `MORPH_WEBHOOK_URL`, deploy. Files written on Vercel do not last, so do not use `MORPH_DATA_DIR` there.
- **Own server:** `docker compose up -d --build app`. Mount a folder and point `MORPH_DATA_DIR` at it. Put HTTPS and a request limit on `/api/` in front, because the app has no rate limit of its own.

## Change the content

- Mechanisms: `src/content/{shooters,intakes,handling,drives}.ts`. Every claim carries an evidence label, and verified ones need a source from `src/content/sources.ts`. The tests enforce both, in all three languages.
- 3D mechanisms: `src/three/mechanisms/`. One scene unit is 100 mm.
- Builder rules: `src/lib/builder.ts`. Formulas: `src/lib/physics.ts`.
- When FIRST publishes a team update, recheck `docs/research/engineering/season-rules.md` and change `MANUAL_VERSION`.
- Give a changed model a new file name. Models are cached for a year.

## Design system

Tokens and type roles live in `src/app/globals.css`. Two themes, warm paper and near-black, one brass accent. Brass means one thing: the line you drag, or a part being pointed at. Type is Geologica, with Martian Mono for measured values only.

## Credits

- ENEL CAD, concept models, diagrams and text: ThunderBolts 32717. Ask before reusing the ENEL model.
- Started from [ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template), MIT. See `LICENSE`.
- Layout study of [iyo.ai](https://www.iyo.ai/) in `docs/research/iyo-ai`. No iyO code or assets are used. The study page is at `/reference` in development only.
- Visual audit with [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, CC BY 4.0.
- Geologica and Martian Mono, SIL Open Font License.
- An independent student project. FIRST and FIRST Tech Challenge are trademarks of FIRST, which does not sponsor or endorse it.
