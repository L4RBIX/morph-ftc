# Permission requests, ready to send

The site went public on 28 December 2026 at https://morphftc.vercel.app. Nothing here has been sent yet, so send these now, Kaboom first. Until a team says yes, its robot is easy to take down: remove its line in `src/content/robots/index.ts` (see the README).

Why they are needed: these teams publish their CAD and invite others to use it, but none of them names a licence or says anything about showing a converted copy on another site. A public file is not the same as permission to repost it. If a team or its school wants a formal agreement, let an adult mentor handle it, and a lawyer if money or a contract comes up.

| Robot on MORPH | Team | Where to write | Status |
|---|---|---|---|
| VESPA, Ri3D, ARTEMIS | WXYZ 19705 | [wxyz19705.xyz](https://wxyz19705.xyz/) | Not sent |
| Overturn | Fat Dragon 16095 | [Build thread](https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608) | Not sent |
| Cypher | Seattle Solvers 23511 | [seattlesolvers.com](https://www.seattlesolvers.com/resources/cad-designs) | Not sent |
| **Kaboom** (first, its terms contradict each other) | Cartesian Robotics 25153 and NFR Products | [team25153.com](https://team25153.com/starterbot) | Not sent |
| Everybot | Robonauts, FRC 118 | [Build thread](https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058) | Not sent |

## The message

Fill in the parts in brackets. Add two screenshots: the robot's page, and its row in the robot library.

> Subject: Showing [ROBOT] on MORPH, a free robot atlas for FTC teams
>
> Hi [TEAM],
>
> We are ThunderBolts, FTC 32717, from Almaty, Kazakhstan. We are building MORPH, a free website that lets teams take real FTC robots apart in 3D and compare how they work. It has no ads and nothing for sale, and it is in English, Russian and Kazakh.
>
> We learned a lot from [ROBOT]. We downloaded the CAD you published at [LINK] and made a page from it: a lighter 3D model for the browser, studio pictures, an animation of the mechanisms and a text with sources. Your team name, number and links stand next to the robot everywhere it appears. The original CAD file is not offered for download.
>
> May we keep this page on the public site?
>
> - If yes, please tell us how you would like to be credited.
> - If something on the page is wrong, tell us and we will fix it.
> - If no, we will take it down. That is completely fine.
>
> If the pictures or the lighter 3D model are useful for your portfolio or website, they are yours. We can send you the files.
>
> The page: [LINK TO THE PAGE]
>
> Thank you for sharing your work,
> ThunderBolts 32717

## No permission needed, but worth telling

These four come with a licence that already covers the page. A short hello is good manners, and they may share the link.

| Robot | Team | Licence |
|---|---|---|
| Cicada × Matrix | Cicada 31678 and LYBOTICS Matrix 19348 | Unlicense, public domain |
| Crabby | Hydraulic Hydras 9384 | CC BY 4.0, the credit line is on the page |
| DINO-BUZZ | Dinonaut 27572 | CC BY 4.0, the credit line is on the page |
| Sideswipe | EXOROS 24310 | The archive's own licence: non-commercial, with credit |

> Hi [TEAM], we are ThunderBolts, FTC 32717. Your open CAD of [ROBOT] is now part of MORPH, a free 3D atlas of FTC robots: [LINK]. Your credit and licence are on the page. If anything is wrong, tell us and we will fix it. Thank you for publishing it.

## Robots worth asking for

- **Silver Bullet Blaster, SWB 21094, Astana. Ask this one first.** Two turrets, and the team already shares the design on [BotSpot](https://www.botspot.kz/en/cad/biobuzz/biobuzz-swb), but only as a Fusion file. Ask for a STEP export and a yes. It would replace our drawn dual turret with a real robot from Kazakhstan.
- **VESPA 2 TORNADO, WXYZ 19705.** Ask together with the request for VESPA: a STEP file of the new robot.
- **Bitflip 30380, Infrared 19429 and Ultraviolet 20245, Universal Genesis 37152, StuyPoofs 37245, Cameron 37081, Overture 23619.** Each has something public, none names terms. A yes and a STEP file is all that is missing.

- **Hornet, Cartesian Robotics 25153.** The best documented dual turret we found. The CAD is not published and all rights are reserved, so it needs an explicit yes and a file from the team. It would replace our drawn demonstration of the dual turret with a real one.
- **12527 Prototype and 25070 TALOS.** Both show their CAD on Onshape with export switched off. They would have to send a file or switch it on.
- **14343 Escape Velocity.** They wrote that they cannot post their CAD this season. Ask again after it.
- **Teams in Kazakhstan** through [BotSpot](https://www.botspot.kz/en), for example MLP 19163. Local robots would make the atlas useful for the teams closest to us, and working with them is outreach that really happened.

## When an answer comes

1. Write the date and the exact words of the answer into the robot's `rights` text in `src/content/robots/<robot>.ts` and into `cad/sources.json`.
2. Run `node scripts/cad/manifest.mjs && node scripts/research.mjs && node scripts/notices.mjs`.
3. Change the status in the table above.
