# Asset pipeline

How a team's STEP file becomes the photographs and the 3D model on the site. Geometry is copied at every step. Nothing is redrawn.

```
STEP file ─ read.py ─ (split.py) ─ lighten.mjs ─ assemble.py ─┬─ pack.mjs ──── public/robots/<slug>/robot-std.glb
                                       cad/robots/<slug>.json ─┘└─ shoot.py ─── publish.py ─ public/robots/<slug>/*.webp
```

## Set up

| Need | Version used | Why |
|---|---|---|
| Node | 24 | `lighten.mjs`, `pack.mjs`, `manifest.mjs` |
| Python | 3.12 with `cad/requirements.txt` | OpenCascade reads the STEP file |
| Blender | 5.3 | Studio renders with Cycles |
| Disk | about 1 GB per robot while it is being converted | `cad/originals`, `cad/work` (not in git) |

```bash
python3.12 -m venv cad/venv && cad/venv/bin/pip install -r cad/requirements.txt
```

## Where everything is

| What | Where | In git |
|---|---|---|
| CAD files as the teams published them | `cad/originals/<slug>/` | No: large, and most licences do not cover reposting. `CAD_SOURCE_MANIFEST.json` has the link and SHA-256 of each |
| Robot in Blender, one object per CAD part | `cad/work/<slug>/model.blend` | No, steps 1 to 6 make it again |
| ENEL in its lit studio, ready to render | `cad/work/enel-32717/studio.blend` | No, see [Studio](#studio) |
| Decisions about a robot | `cad/robots/<slug>.json` | Yes |
| Photographs, film and web model | `public/robots/<slug>/` | Yes |

## Convert a robot

`<slug>` is `name-teamnumber`, for example `vespa-19705`.

| # | Command | What it does | Limit |
|---|---|---|---|
| 1 | `python3 -I scripts/cad/fetch.py <slug>` | Downloads CAD that teams publish as plain files and checks the SHA-256 | Onshape files are exported by hand, see below |
| 2 | `cad/venv/bin/python -I scripts/cad/read.py <slug> <file.step>` | Tessellates every unique part. Keeps names, assembly path, exact placement, colours and surface normals | 0.12 mm, 0.35 rad (ENEL 0.09 mm, 0.3 rad) |
| 3 | `cad/venv/bin/python -I scripts/cad/split.py <slug>` | Only when one CAD part holds pieces of two mechanisms. Separates loose pieces, moves nothing | |
| 4 | `node scripts/cad/lighten.mjs <slug>` | Removes triangles that carry no shape. Photographs and web model both start here | 0.05 mm |
| 5 | Write `cad/robots/<slug>.json` | Which part belongs to which mechanism, the axes it turns about, which way it comes apart | |
| 6 | `Blender -b --factory-startup -P scripts/cad/assemble.py -- <slug> preview` | Builds the scene, one object per CAD part, and four quick views | |
| 7 | `node scripts/cad/pack.mjs <slug> std` | Web model: simplified, hidden and tiny parts left out, soft shadows baked in, Meshopt-compressed | 0.6 mm. Parts under 5.5 mm are left out |
| 8 | `Blender -b cad/work/<slug>/model.blend -P scripts/studio/shoot.py -- <slug> draft` | Quick renders to check framing and colours | |
| 9 | The same with `final` | Finished renders. Close anything heavy first | |
| 10 | `cad/venv/bin/python -I scripts/cad/publish.py <slug>` | Writes the `.webp` files, camera positions and measured facts | |
| 11 | `node scripts/cad/manifest.mjs` | Rewrites `CAD_SOURCE_MANIFEST.json` and checks the originals against their hashes | |

If mechanism groups change in step 5, repeat steps 6, 7 and 10. An old model with new groups highlights nothing.

**Onshape.** Its terms rule out scripted access, so open the team's public link, choose Export, STEP, and save the file to `cad/originals/<slug>/`. Keep the Onshape tab in front until the download starts. In a background tab the export stops.

## The robot file

`cad/robots/<slug>.json` holds every decision a person made about a robot. The geometry stays in the CAD.

| Field | Meaning |
|---|---|
| `frame` | Which CAD axis is the front and which is up, and the outline that sets the origin, with the reason |
| `size` | Parts left out of the measured size, such as a game piece in the CAD |
| `pose` | Arms and lifts turned or moved to a driving position, with the reason |
| `nodes` | Moving pieces: mechanism group, pivot in CAD millimetres, axis, parent, direction in the exploded view |
| `cuts` | For CAD where two mechanisms are fused into one body: a cut plane, and with `then` a second cut of one half. Triangles are sorted by side, none are moved |
| `rules` | Which CAD parts go to which piece, by part number, name or position. `skip` needs a reason |
| `surfaces`, `finish` | How a material looks. The colour comes from the CAD unless a reason is given. `bare` colours only what the CAD leaves uncoloured, so raised lettering keeps its own colour |
| `shots` | Cameras for the renders |

Pivots and axes are read from shafts, bearings and gears in the CAD. The movement itself is in `src/three/robot/moves/<name>.ts`. Its timing is illustrative.

Shadow is baked for the assembled robot. Once an arm swings out, a lift rises, a side is opened or the robot comes apart, that shadow fades and the light of the live studio takes over.

## What the web model leaves out

- Parts smaller than 5.5 mm, such as most screws.
- Parts that no ray can reach, even with the robot taken apart.
- Textures. Colour, roughness, metalness and shadow are stored per corner of the mesh, so there is nothing for KTX2 to compress.

Every moving piece is one mesh for its painted parts and one for its metal ones, so a robot takes 23 to 89 draw calls instead of about a thousand.

## Studio

`scripts/studio/studio.py` holds the light: large soft sources, a rim light and a shadow catcher on a transparent background, so the page colour shows through. `surfaces.py` decides how rubber, steel, anodised aluminium and printed plastic respond. The still and the live model share one camera, which is why the home page can fade from one to the other.

They also share light and colour:

- `src/three/Studio.tsx` holds the same five softboxes at the same places and strengths, plus the lit studio floor that metal plates mirror. Reflections allow for the softboxes standing 1.35 m away (`nearby` in `src/three/robot/material.ts`), so a flat plate shows a gradient.
- Blender saves the renders with its AgX curve, which washes out strong colours. `scripts/studio/grade.py` undoes that and goes 60 % of the way to the curve of the live model. Blender bakes the table once into `cad/work/grade.cube`; `publish.py` and `film.py` apply it, so changing it needs no new renders.
- Floor strength and exposure of the live studio were chosen by measuring still against live model, pixel by pixel, on ENEL, Cypher and VESPA.

To open the studio in Blender, save it as a file first. This renders nothing and takes a few seconds:

```bash
Blender -b cad/work/enel-32717/model.blend -P scripts/studio/shoot.py -- enel-32717 scene front
```

The Robots page and Compare draw every robot at one scale. The scale comes from the studio camera and from where the robot ends in its photograph, `outline` in `src/content/robots/facts.json`. The line-up shot has extra rows above and below (`room` in `shoot.py`) for tall robots and arms that reach forward, and a test fails if a robot touches the edge of its picture.

Films are rendered frame by frame and can be stopped and resumed:

```bash
FRAMES=1-24 Blender -b cad/work/enel-32717/model.blend -P scripts/studio/shoot.py -- enel-32717 assembly 97 1280 800 40
```

A large still needs about 6.5 GB of memory. On a 16 GB Mac run one render at a time.

## Add a robot

1. Check the terms first. No permission to show the CAD means a link and no model.
2. Add the source to `cad/sources.json`: page, terms, file name, size, SHA-256.
3. Do steps 1 to 10.
4. Write `src/content/robots/<name>.ts` in English, Russian and Kazakh, and add it to `ROBOTS` in `src/content/robots/index.ts`.
5. `npm test` checks files, rights, claims, languages and 20,000 positions of the movement.
6. `node scripts/posters.mjs index:<mechanism>` if the robot should lead a mechanism page. It draws the small picture on the Mechanisms page from the live model.
