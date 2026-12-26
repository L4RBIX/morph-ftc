# Research report: real FTC robots and their CAD

ThunderBolts 32717, MORPH. Research done from 25 to 27 December 2026. Written by `scripts/research.mjs` from the records in `docs/research/robots`.

## In short

- We read what **53 FTC teams** from 12 countries publish about **79 robots and mechanisms**, plus 8 kit makers and projects without a team number.
- We found **193 different CAD links**. 12 robots were downloaded, and **12 are on the site**: our own ENEL and 11 from other teams.
- They stand on three shelves. This season: ENEL, VESPA, Overturn. Starter and concept: Everybot, Kaboom, Ri3D, DINO-BUZZ. Archive: ARTEMIS, Sideswipe, Cypher, Cicada × Matrix, Crabby.
- **23 more robots are described and linked without a model**, because their CAD may not be shown or cannot be had.
- **The target of 12 to 20 BIOBUZZ models was not reached.** There are 7. Teams keep their CAD closed during the season, and public files mostly come without terms. We did not fill the gap with anything else.
- Only **4 of the outside robots come with a real licence** (Cicada × Matrix, Crabby, DINO-BUZZ, Sideswipe). The others rest on a sentence by the team, such as "open source". That allows looking and learning. Whether it covers a converted copy on our site is not written anywhere. **Ask those teams before the site goes public.**
- **No dual-turret robot has CAD we can use.** Hornet by Cartesian Robotics 25153 is the best documented one, but it is not published. SWB 21094 from Astana shares Silver Bullet Blaster on BotSpot as a Fusion file without terms. MORPH shows the dual turret only as a labelled demonstration model.

## From link to model

| Stage | What counts | Number |
|---|---|---|
| Found | A CAD address in our records, the CADBase listing or BotSpot | 193 |
| Read | A robot or mechanism whose published material we read and recorded | 79 |
| Downloaded | The original file is stored and has a SHA-256 hash | 12 |
| On the site | Converted, photographed, animated and checked | 12 |

A link is not a download, and a download is not permission. Hashes, file names, sizes and conversion settings are in [CAD_SOURCE_MANIFEST.json](CAD_SOURCE_MANIFEST.json).

### Downloaded robots

| Robot | By | Original file | What the team allows | State |
|---|---|---|---|---|
| ENEL | ThunderBolts 32717 | enel+v1.stp, 412 MB | Own CAD of ThunderBolts 32717. | On the site |
| [VESPA](https://wxyz19705.xyz/seasons/2027-en.html) | WXYZ 19705 | 19705 2026-27 VESPA.step, 95 MB | Team statement: this season's design files are open-sourced. No licence named, reposting not mentioned. | On the site |
| [Ri3D](https://wxyz19705.xyz/seasons/2027-en.html) | WXYZ 19705 | 19705 2026-27 Ri3D.step, 87 MB | Team statement: the complete Ri3D design files are open-sourced to help more teams. No licence named, reposting not mentioned. | On the site |
| [ARTEMIS](https://wxyz19705.xyz/seasons/2026-en.html) | WXYZ 19705 | 19705 2025-26 ARTEMIS.step (two more characters in the archive are unreadable), 79 MB | Team statement: this season's design files are open-sourced. No licence named, reposting not mentioned. | On the site |
| [Overturn](https://cad.onshape.com/documents/40637a2b9fc2c8edd36e3ea8/w/b5d09ae35a489304447fe2a9/e/4484509e8693031c2f17779a) | Fat Dragon 16095 | Full.step, 127 MB | Team statement: the release poster calls the CAD open source. No licence named, reposting not mentioned. | On the site |
| [Cypher](https://cad.onshape.com/documents/c021b03986672773c2100272/w/e693f3949bf6e50777651f00/e/b8bffd930c2a2d8248794936) | Seattle Solvers 23511 | Full.step, 123 MB | Team statement: the designs are free for any team to study, copy and build on. No licence named, reposting not mentioned. | On the site |
| [Sideswipe](https://github.com/adisimaimulte1/ftc-cad-archive/releases/tag/sideswipe-v3) | EXOROS 24310 | Sideswipe_V3_STEP.stp, 406 MB | Licence file of the archive: own text, non-commercial use with credit. | On the site |
| [Cicada × Matrix](https://github.com/cicadaroboticsteam-art/FTC-Decode-30-hours-Robot-matrix-cicada-) | Cicada 31678 and LYBOTICS Matrix 19348 | cicada and matrix robot.step, 138 MB | Unlicense (public domain). | On the site |
| [Crabby](https://github.com/AloeVeraZ/FTC9384-2023-Robot-Crabby) | Hydraulic Hydras 9384 | final bot.step, 125 MB | CC BY 4.0. | On the site |
| [Everybot](https://cad.onshape.com/documents/c40bc43ecc02e7dfec90dc2c/w/9992f4c6dc5bd529d4dfe21f/e/055657638df373143b51c6b2) | Robonauts FTC Everybot (project of FRC 118) | FTC Everybot.step, 83 MB | Team statement: teams are invited to open, study, modify and improve the CAD. No licence named, reposting not mentioned. | On the site |
| [DINO-BUZZ](https://github.com/Siwachanat/DINO_BUZZ) | FTC 27572 Dinonaut | DINO-BUZZ.step, unpacked from DINO-BUZZ_CAD.7z, 182 MB | CC BY 4.0, credit "Team Dinonaut (FTC 27572)". Models of bought parts belong to their makers. | On the site |
| [Kaboom](https://cad.onshape.com/documents/17509b83e990e2a10bd6c702/w/4ac065ba4f054a424f70f2f5/e/bac0efc49da2f2d61088f516) | FTC 25153 Cartesian Robotics and NFR Products | KABOOM with Drive Base(Gobilda Motors), 54 MB | Team statement: open source, teams may manufacture, modify and improve it. No licence named, and the site's footer reserves all rights. Ask before publishing. | On the site |

## What we could not get

| What | Why | What we did |
|---|---|---|
| Prototype 12527, BIOBUZZ | The owner has switched off export in Onshape. The team invites people to look and take ideas, not to copy | Link and lessons only. The sister team Fat Dragon 16095 allows more, so its robot is on the site |
| TALOS 25070, BIOBUZZ | Export is switched off, and no terms are given. The link came from CADBase, not from the team | Link only |
| Bitflip V1 30380 and Crêpe, BIOBUZZ | Export is switched off by the owners | Link only |
| Drizzy and RoboNoodles 18365, BIOBUZZ | Both Onshape links asked for a sign-in on 26 December, so they are no longer public | RoboNoodles described from its code. Drizzy left out |
| Polaris, BIOBUZZ | Export works, but no author and no terms are given | Link only |
| The Pinions 23414, BIOBUZZ | The document holds single parts and an empty assembly | Described and linked |
| Seattle Solvers 23511, BIOBUZZ | The thread of 23 December introduces the team. No robot in it yet | Worth checking again |
| Ghosttt! 17134, BIOBUZZ | Only the swerve module is public, not the robot | Described and linked |
| Silver Bullet Blaster, SWB 21094, BIOBUZZ | Fusion file only, no STEP and no terms | Described and linked. **Ask first: it would be our first real dual turret, and it is from Kazakhstan** |
| VESPA 2 TORNADO, WXYZ 19705, BIOBUZZ | Public only as a thinned mesh with holes | Described and linked. Ask for the STEP file |
| Infrared 19429 and Ultraviolet 20245, BIOBUZZ | Simplified models without terms | Recorded only |
| Hornet 25153, BIOBUZZ | The page shows a CAD picture, but the file is not published. All rights reserved | Described and linked. No geometry copied |
| Sublight 39635, BIOBUZZ | Two turrets. The team announced its CAD in October, but it is not out | Worth checking again |
| Escape Velocity 14343, BIOBUZZ | The team writes that it cannot post CAD at this time | Lessons from its thread only |
| Offset concept robot, BIOBUZZ | CC BY-NC-SA 4.0, but the download needs an account and accepting the licence | Not downloaded. We do not open accounts for you. This is the best next robot to add |
| Studica starter bot | The site refuses automated reading | Not read first-hand, marked as inferred |
| AndyMark Robits starter bot | Copying or showing it needs AndyMark's permission | Link only |
| goBILDA and REV starter bots | Files are public, no terms are given | Link only. Ask first |
| BotSpot library, 11 models | Every page says the designs belong to their teams. No licence | Listed, nothing converted. The same WXYZ robots came from the team's own site |
| CADBase library, 120 links | Anyone can submit a link, so a listing does not prove that the team agreed | Used to find teams, then checked with the team's own pages |

We did not use accounts, did not get around blocked exports and did not rebuild anyone's robot by eye.

### Shown without a model

| Robot | Team | Shelf | Why there is no model | Links |
|---|---|---|---|---|
| Hornet | Cartesian Robotics 25153 | This season | The owner keeps all rights to the CAD. | [page](https://team25153.com/robots/hornet) |
| Silver Bullet Blaster | SWB 21094 | This season | Published only as a Fusion file, which our tools cannot open. | [files](https://www.botspot.kz/en/cad/biobuzz/biobuzz-swb) |
| VESPA 2 TORNADO | WXYZ 19705 | This season | Public only as a simplified mesh with holes in it, made for a simulator. | [code](https://github.com/ErmesLee/BioBuzzSim) |
| Prototype | Prototype 12527 | This season | The CAD can be viewed, but the team has switched export off. | [page](https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/6), [cad](https://cad.onshape.com/documents/22be76a700fda42adfaa2341/w/cdcc4e13183d93d7ff58a572/e/6e8aa394e3e928b991eb558a) |
| TALOS | TALOS 25070 | This season | The CAD can be viewed, but the team has switched export off. | [code](https://github.com/Talos-Edurobots/BIOBUZZ), [cad](https://cad.onshape.com/documents/5946d503ee37a0ac02193290/w/4f80ba17502276eff41696b0/e/f2125581bf6db6ea9e1f4e03) |
| Bitflip V1 | Bitflip 30380 | This season | The CAD can be viewed, but the team has switched export off. | [code](https://github.com/BitflipFTC/BioBuzz), [cad](https://cad.onshape.com/documents/311e7074d942f0567dca8747/w/0ca9b9601718a20f3ceddd6b/e/9e32ef4765607d91f417e043) |
| BIOBUZZ V1 | RoboNoodles 18365 | This season | The CAD link now asks for a sign-in. | [code](https://github.com/dapperrobonoodles18365/RoboNoodles26-27) |
| Robot two | Cameron Robotics 37081 | This season | The CAD is public, but nothing says that others may show it. | [page](https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5) |
| Winnie | Beargineers 27628 | This season | The team has not published its CAD. | [code](https://github.com/Beargineers/Biobuzz) |
| Cantus | Electric Mayhem White 12737 | This season | The team has not published its CAD. | [page](https://www.chiefdelphi.com/t/12737-2026-2027-season-build-thread-biobuzz/524059/1) |
| Aperoei | Team Orange 16409 | This season | The team has not published its CAD. | [page](https://www.ftcteamorange.com/ri1w-biobuzz-2026-2027-robot) |
| StuyPoofs | StuyPoofs 37245 | This season | The CAD is public, but nothing says that others may show it. | [page](https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1), [cad](https://cad.onshape.com/documents/2133dd596725f9288a16be01/w/034c13750029583ecd359033/e/b1e08542315841107b60a53f) |
| Bensalem Ball Juggler | Universal Genesis 37152 | This season | The CAD is public, but nothing says that others may show it. | [code](https://github.com/FTC-37152-Universal-Genesis/Biobuzz), [cad](https://cad.onshape.com/documents/46d62bb56122ce5bc5e441cb/w/e87792f018e93ca3ca5eb7a7) |
| OVERTURE | Overture 23619 | This season | The CAD is public, but nothing says that others may show it. | [page](https://www.chiefdelphi.com/t/overture-23619-ftc-build-blog-2026-2027-open-alliance/524046/1), [cad](https://cad.onshape.com/documents/e7e7665d44ea06dec7272c2c/w/c0a9d4ca8aed0e86f2df057e/e/102406d20c6494e8694d3807) |
| Ghosttt! | Ghosttt! 17134 | This season | Only some parts are public, not the whole robot. | [page](https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966), [cad](https://cad.onshape.com/documents/1d9cf2fa888717abafae0592/w/a869243fac2e7fede12e0998/e/a38f176789c1105a5e9fff49) |
| The Pinions | The Pinions 23414 | This season | Only some parts are public, not the whole robot. | [page](https://www.chiefdelphi.com/t/ftc-23414-the-pinions-2026-2027-build-thread/523925/1), [cad](https://cad.onshape.com/documents/6cfb9b102665af9a32750773/w/587f90795fdc29b9fec01353/e/f2553662791f9a645101eeae) |
| Robits StarterBot | AndyMark | Starter and concept | The owner keeps all rights to the CAD. | [page](https://andymark.com/pages/2026-2027-robits-starterbot-base) |
| goBILDA StarterBot | goBILDA | Starter and concept | The CAD is public, but nothing says that others may show it. | [page](https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/) |
| DUO Starter Bot | REV Robotics | Starter and concept | The CAD is public, but nothing says that others may show it. | [page](https://www.revrobotics.com/content/technical-resources/DUO/FTC-Kickoff-Concepts/2026-27/2026-27_REV_DUO_FTC_Starter_Bot-Build_Guide_1567.pdf), [cad](https://cad.onshape.com/documents/9cb9eb90e973fd37d10ee178/w/b9c02b0f4e09998f08becbd2/e/a55c018c62564f3ea8812a47) |
| BIOBUZZ Concept Robot | Offset Robotics | Starter and concept | The download needs an account with the maker. | [page](https://offsetrobotics.com/biobuzz-robot-cad) |
| Astra Machina Ri3D | Astra Machina 16010 | Starter and concept | The CAD is public, but nothing says that others may show it. | [page](https://roboftc.github.io/robots/2astrari3d.html), [cad](https://a360.co/4xZz0o4) |
| Crêpe | Author unknown | Starter and concept | The CAD can be viewed, but the team has switched export off. | [cad](https://cad.onshape.com/documents/143cb861045cbdddd8c0feba/w/6d66aab782fd75f5b6057b17/e/0a7d39cc104c5c9f0680d6e8) |
| Polaris | Author unknown | Starter and concept | The CAD is public, but nothing says that others may show it. | [cad](https://cad.onshape.com/documents/b5a139068ac8353239181286/w/dbe9e4718d26dd67d91d1af5/e/2e6d0962debec50d03a9560e) |

## Permissions still open

| Robot | What the team wrote | What is still open |
|---|---|---|
| VESPA, Ri3D and ARTEMIS, WXYZ 19705 | The design files are open-sourced | Whether a converted model may be shown on another site |
| Overturn, Fat Dragon 16095 | The poster says the CAD is open source | The same |
| Cypher, Seattle Solvers 23511 | Free for any team to study, copy and build on | The same. Closest to a yes |
| FTC Everybot, Robonauts 118 | Teams are invited to open, change and improve the CAD | The same |
| Kaboom, Cartesian Robotics 25153 and NFR Products | Open source, teams may build, change and improve it. But the footer of the same site reserves all rights | Whether a converted model may be shown. **The least clear of all, so ask first** |
| Sideswipe, EXOROS 24310 | Own licence: non-commercial, with credit, changes marked | Nothing, as long as MORPH stays non-commercial |

This is our reading, not legal advice. One short message to each team settles it. If a team says no, the README explains how to take a robot off the site in a few minutes.

## What the robots have in common

The sample is teams that publish, so it leans towards strong and open teams. It is not a picture of all of FTC.

| Season | Records | Drivetrain | Aiming | Launcher |
|---|---|---|---|---|
| BIOBUZZ | 45 | mecanum 29, swerve 1, tank 5 (of 35) | turret 17, two turrets 3, whole robot 11 (of 31) | flywheel 36, catapult 3 (of 39) |
| DECODE | 32 | mecanum 12, swerve 5, tank 0 (of 17) | turret 18, two turrets 0, whole robot 8 (of 26) | flywheel 28, catapult 1 (of 29) |

What stood out while reading:

- **Most trouble is in the shooter.** 12 of the 54 lessons on the site are about it. Backspin comes first: balls hit the goal and bounce back out. Escape Velocity counted 19 of 43.
- **Swerve is not automatically better.** Ghosttt! (17134) went back to mecanum after its own swerve broke twice in one practice day. Cameron Robotics (37081) replaced its swerve robot with a mecanum one that has a turret. EXOROS (24310) went from mecanum to swerve and stayed there.
- **A turret is not required.** Fat Dragon's Overturn turns the whole robot. It ranked 2nd with 5 wins and 1 loss in Shanghai on 14 November 2026.
- **Leaving something out is a decision too.** Seattle Solvers built Cypher without sorting to get more driving time. StuyTown Robotics (37244) dropped NECTAR about five weeks after kickoff.

Every one of these has a link in the JSON records, and the lessons are on the site under Robots.

## Results: how to read them

| Number | Meaning | Used here |
|---|---|---|
| Rank and record | Official qualification result of one event | Yes, with event and date |
| OPR | Estimate of the points a team adds to its alliance's score, worked out from all matches of an event ([The Blue Alliance](https://blog.thebluealliance.com/2017/10/05/the-math-behind-opr-an-introduction/)) | Only when a team quotes it, named as the team names it |
| npOPR | The same without penalty points, as published by [FTCScout](https://ftcscout.org/opr) | Yes, with event and date |
| EPA | Expected Points Added, a rating by [Statbotics](https://github.com/avgupta456/statbotics) that changes after every match | No |
| aOPR | We found no published definition | No |

Results belong to the team. Often nobody says which version of the robot played. npOPR cannot be compared between seasons, because the scoring changes. We call no team "top-ranked": that would need a world ranking with a date, and we did not use one.

<details>
<summary>Latest recorded result per robot (41)</summary>

| Team | Robot | Event | Date | Result | Source |
|---|---|---|---|---|---|
| 23511 Seattle Solvers | Cypher | West Coast Invitational | 2026-07-11 | Ranked 4th, 5-3-0; npOPR 120.70 | [source](https://ftcscout.org/teams/23511?season=2025) |
| 19705 WXYZ | VESPA | China Changsha #2 Qualifier | 2026-12-20 | Ranked 11th, 3-3-0; npOPR 71.76; Design Award 2nd | [source](https://ftcscout.org/teams/19705?season=2026) |
| 19705 WXYZ | ARTEMIS | World Robot Contest South China Championships 2026 - Sanya FTC program & China Off-Season Event | 2026-07-24 | Ranked 27th, 3-3-0; npOPR 95.95; winning alliance (2nd team) | [source](https://ftcscout.org/teams/19705?season=2025) |
| 24310 EXOROS | Sideswipe | Romania Championship - COANDA Division | 2026-03-15 | Ranked 33rd, 2-4-0; npOPR 92.50 | [source](https://ftcscout.org/teams/24310?season=2025) |
| 31678 Cicada Robotics team, with 19348 LYBOTICS Matrix Roboteam | Cicada x Matrix 30-hour robot | Libya Championship (team 31678, robot not stated) | 2026-02-07 | Ranked 17th, 1-4-0; npOPR 35.26; Connect Award 1st | [source](https://ftcscout.org/teams/31678?season=2025) |
| 16010 Astra Machina | Explorer | Nebraska Championship (team result, robot not stated) | 2026-02-28 | Ranked 2nd, 5-0-0; npOPR 124.63; Inspire Award 2nd; winning alliance (2nd team) | [source](https://ftcscout.org/teams/16010?season=2025) |
| 16010 Astra Machina | Can't Out Astra The Machina | Michiana Premier Event Presented by GEARS - Jones Division (team result, robot not stated) | 2026-06-21 | Ranked 5th, 9-0-1; npOPR 146.10; division finalist alliance (alliance captain); Control Award 1st | [source](https://ftcscout.org/teams/16010?season=2025) |
| 18221 Meta^Infinity |  | Bucharest Twin Cup | 2026-08-01 | Ranked 18th, 5-4-0; npOPR 190.61 | [source](https://ftcscout.org/teams/18221?season=2025) |
| 30030 Exodus | Rohan | Multinational Tech Invitational | 2026-06-28 | Ranked 2nd, 6-2-0; npOPR 236.52; winning alliance (alliance captain) | [source](https://ftcscout.org/teams/30030?season=2025) |
| 12682 The Golden Ratio | Blitz (name inferred) | League Championship | 2026-02-21 | League ranking 1; champion alliance captain; Inspire Award 2nd; "OPR" 74.84 (team's label) | [source](https://goldenratiorobotics.com/2025-2026-competition-decode/) |
| 12682 The Golden Ratio | Blitz (name inferred) | Michiana Premier Event Presented by GEARS - Jones Division | 2026-06-21 | Ranked 3rd, 9-1-0; npOPR 161.05; Inspire Award 1st | [source](https://ftcscout.org/teams/12682?season=2025) |
| 4410 ARC Lightning |  | FIRST World Championship - Jackson Division | 2026-05-02 | Ranked 20th, 6-4-0; npOPR 154.55; Inspire Award 2nd | [source](https://ftcscout.org/teams/4410?season=2025) |
| 18603 TeraBridges | ORACLE | Western Edge Premier Event - Sea Division | 2026-05-31 | Ranked 5th, 8-2-0; npOPR 155.63; division-winning alliance (2nd team); Connect Award 1st; winning alliance (2nd team) | [source](https://ftcscout.org/teams/18603?season=2025) |
| 11444 Garnet Squadron |  | FIRST World Championship - Edison Division | 2026-05-02 | Ranked 46th, 4-6-0; npOPR 125.76 | [source](https://ftcscout.org/teams/11444?season=2025) |
| 31663 RSR Cuttlefish |  | FIRST World Championship - Lovelace Division | 2026-05-02 | Ranked 47th, 2-8-0; npOPR 80.27 | [source](https://ftcscout.org/teams/31663?season=2025) |
| 23849 Droid Force |  | West Coast Invitational | 2026-07-11 | Ranked 2nd, 6-2-0; npOPR 144.22 | [source](https://ftcscout.org/teams/23849?season=2025) |
| 22105 Runtime Terror |  | FIRST World Championship - Edison Division | 2026-05-02 | Ranked 11th, 7-3-0; npOPR 119.07 | [source](https://ftcscout.org/teams/22105?season=2025) |
| 18365 RoboNoodles |  | SDFTC Bombus Meet 2 | 2026-12-12 | Ranked 3rd, 4-1-1; npOPR 45.18 | [source](https://ftcscout.org/teams/18365?season=2026) |
| 9384 Hydraulic Hydras | Crabby | New York-NYC CHAMPIONSHIP | 2023-03-05 | Qualification rank 9, record 4-2-0 | [source](https://ftcscout.org/teams/9384?season=2022) |
| 9384 Hydraulic Hydras | EggWUUUHH | New York-NYC FTC CHAMPIONSHIP 2023 | 2024-03-03 | Qualification rank 13, record 3-3-0; Design Award, 2nd place | [source](https://ftcscout.org/teams/9384?season=2023) |
| 27628 Beargineers | ALPHA, BETA, GAMMA (three full rebuilds) | European Premier Event - Lovelace Division | 2026-06-17 | Qualification rank 22, record 4-4-0 | [source](https://ftcscout.org/teams/27628?season=2025) |
| 13684 Infinity Tech | Ball-E (duplicate chassis Spinfinity used at the World Championship) | InnovateHER All Girls | 2026-05-29 | Qualification rank 2, record 4-1-0; winning alliance | [source](https://ftcscout.org/teams/13684?season=2025) |
| 18535 Frozen Code | The Ice King | Minnesota FTC State Championship - Galaxy Division | 2026-02-13 | Qualification rank 12, record 4-4-0 | [source](https://ftcscout.org/teams/18535?season=2025) |
| 16409 Team Orange | Code Orange | Benelux Championship - Ockels Division | 2026-02-07 | Qualification rank 9, record 4-4-0 | [source](https://ftcscout.org/teams/16409?season=2025) |
| 16409 Team Orange | Aperoei | Scrimmage Breda | 2026-11-21 | Qualification rank 1, record 5-1-0; finalist alliance | [source](https://ftcscout.org/teams/16409?season=2026) |
| 17860 Helix |  | Zilele Roboticii #5 | 2026-11-28 | Qualification rank 4, record 5-1-0 | [source](https://ftcscout.org/teams/17860?season=2026) |
| 32314 Marcus Bartholomew the Third Senior |  | Adventist Robotics Championship | 2026-04-11 | Qualification rank 6, record 3-2-0; Control Award, 1st place | [source](https://ftcscout.org/teams/32314?season=2025) |
| 23070 Royal Turtles | BaseBot 2026 and BaseBot+ | Royal Rumble II | 2026-07-17 | Qualification rank 2, record 4-1-0 | [source](https://ftcscout.org/teams/23070?season=2025) |
| 3216 Robophins |  | FIRST World Championship - Lovelace Division | 2026-04-29 | Qualification rank 29, record 6-4-0 | [source](https://ftcscout.org/teams/3216?season=2025) |
| 30501 Artificial unIntelligence |  | Kentucky Championship | 2026-02-07 | Qualification rank 20, record 1-4-0; Innovate Award, 1st place; Compass Award, 1st place | [source](https://ftcscout.org/teams/30501?season=2025) |
| 5214 Helios-5214 |  | Lobster Cup International - World Invitational in Silicon Valley | 2026-08-08 | Qualification rank 5, record 4-2-0 | [source](https://ftcscout.org/teams/5214?season=2025) |
| 17870 Perpetuum Mobile |  | Romania North League Tournament | 2026-02-21 | Qualification rank 25, record 0-6-0 | [source](https://ftcscout.org/teams/17870?season=2025) |
| 28659 Hot Wheels (listed as Hotwheels) |  | Kazakhstan Central Asia Championship - Kerei Division | 2026-02-10 | Qualification rank 32, record 3-5-0 | [source](https://ftcscout.org/teams/28659?season=2025) |
| 24935 Antares (listed as ANTARES X_X) |  | Lepsi FEST | 2026-06-13 | Qualification rank 15, record 1-4-0 | [source](https://ftcscout.org/teams/24935?season=2025) |
| 18858 ARC | Everybot, no-flower version | Team-reported world rank after the first two meets | 2026-11-02 | 57th, npOPR 55 | [source](https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058/69) |
| 21094 SWB | Bumble V and Silver Bullet Blaster | Astana FIRST Regional | 2026-11-22 | Rank 4, record 5-1-0, npOPR 75.02 | [source](https://ftcscout.org/teams/21094?season=2026) |
| 25300 URAN 92 | URAN V2 | Almaty Palantyr FIRST Regional | 2026-11-29 | Rank 20, record 3-3-0, npOPR 39.26 | [source](https://ftcscout.org/teams/25300?season=2026) |
| 19705 WXYZ | VESPA 2 TORNADO | China Changsha #2 Qualifier | 2026-12-20 | Rank 11, record 3-3-0, npOPR 71.76 | [source](https://ftcscout.org/teams/19705?season=2026) |
| 19429 Mona Shores Robotics | Infrared | Michigan - FiM Championship NW - Woodie Flowers Division | 2026-12-12 | Rank 8, record 6-2-0, npOPR 66.39 | [source](https://ftcscout.org/teams/19429?season=2026) |
| 20245 Mona Shores Robotics | Ultraviolet | Michigan - FiM Championship NW - Marie Curie Division | 2026-12-12 | Rank 3, record 6-2-0, npOPR 102.94 | [source](https://ftcscout.org/teams/20245?season=2026) |
| 24620 Jett | Deep Charge | Wu League Tournament | 2026-12-12 | Rank 10, record 4-1-0, npOPR 58.39 | [source](https://ftcscout.org/teams/24620?season=2026) |

</details>

## All 79 records

\* inferred, for example from a CAD picture. † read by MORPH from the CAD. No mark: stated by the team. "Not stated" means we found no first-party source. Full text, links, lessons and failures are in the JSON files.

| Team | Country | Season | Robot | Drivetrain | Launcher | Aiming | Terms for the CAD | State |
|---|---|---|---|---|---|---|---|---|
| [23511 Seattle Solvers](https://www.seattlesolvers.com/robots/decode-2025-26) | USA | DECODE | Cypher | swerve | flywheel, servo hood | turret | Team statement | **On the site** |
| [19705 WXYZ](https://wxyz19705.xyz/seasons/2027-en.html) | China | BIOBUZZ | VESPA | mecanum† | two flywheels | turning deflector over fixed flywheels | Team statement | **On the site** |
| [19705 WXYZ](https://wxyz19705.xyz/seasons/2027-en.html) | China | BIOBUZZ | WXYZ Ri3D 2026-27 | mecanum† | flywheel† | turret† | Team statement | **On the site** |
| [19705 WXYZ](https://wxyz19705.xyz/seasons/2026-en.html) | China | DECODE | ARTEMIS | mecanum† | flywheel, servo hood† | turret | Team statement | **On the site** |
| [24310 EXOROS](https://adriancontras.dev/) | Romania | DECODE | Sideswipe | swerve | flywheel, servo hood | turret | Licence | Link only |
| [24310 EXOROS](https://adriancontras.dev/) | Romania | DECODE | Sideswipe | swerve | flywheel, fixed | whole robot | Licence | Link only |
| [24310 EXOROS](https://adriancontras.dev/) | Romania | DECODE | Sideswipe | swerve | flywheel, servo hood | whole robot | Licence | **On the site** |
| [31678 Cicada Robotics team, with 19348 LYBOTICS Matrix Roboteam](https://www.lybotics.com/) | Libya | DECODE | Cicada x Matrix 30-hour robot | mecanum† | flywheel, fixed† | whole robot† | Licence | **On the site** |
| [16010 Astra Machina](https://roboftc.github.io/robots/2astrari3d.html) | USA | BIOBUZZ | Astra Machina Ri3D (BIOBUZZ) | mecanum | flywheel, fixed | whole robot* | Team statement | Link only |
| [16010 Astra Machina](https://roboftc.github.io/robots/astrari3d.html) | USA | DECODE | Astra Machina Ri3D (DECODE) | not stated | flywheel, fixed | whole robot* | Team statement | Link only |
| [16010 Astra Machina](https://roboftc.github.io/robots/explorer.html) | USA | DECODE | Explorer | not stated | flywheel, counter-roller | turret | None given | Link only |
| [16010 Astra Machina](https://roboftc.github.io/robots/cant.html) | USA | DECODE | Can't Out Astra The Machina | not stated | flywheel, counter-rollers | turret | None given | Link only |
| [18221 Meta^Infinity](https://metainfinity.org/) | USA | DECODE |  | mecanum | flywheel, servo hood | turret | Team statement | Link only |
| [30030 Exodus](https://www.youtube.com/watch?v=gaTss6W49CQ) | USA | DECODE | Rohan | not stated | not stated | not stated | Team statement | Link only |
| [12682 The Golden Ratio](https://goldenratiorobotics.com/blitz-and-pacman-decode/) | USA | DECODE | Blitz (name inferred) | not stated | flywheel* | turret* | Team statement | Link only |
| [12682 The Golden Ratio](https://goldenratiorobotics.com/blitz-and-pacman-decode/) | USA | DECODE | Blitz (name inferred) | not stated | flywheel* | turret* | Team statement | Link only |
| [4410 ARC Lightning](https://www.andoverrobotics.com/our-teams_1/4410-arc-lightning) | USA | DECODE |  | mecanum | flywheel, servo hood | turret | Team statement | Link only |
| [18603 TeraBridges](https://www.ftc18603.org/about/robot/) | USA | DECODE | ORACLE | mecanum | flywheel, servo hood | turret | None given | Link only |
| [11444 Garnet Squadron](https://www.youtube.com/watch?v=lo8UIfuKYCM) | USA | DECODE |  | not stated | flywheel* | turret* | Team statement | Link only |
| [31663 RSR Cuttlefish](https://cad.onshape.com/documents/47ca6e8f34bfeede509312d9/w/3fdf7b2f2fbe58fc379ea05e/e/7a407a6b6335bb65ed7a40c8) | Canada | DECODE |  | not stated | flywheel, hood* | turret* | None given | Link only |
| [23849 Droid Force](https://github.com/FTC-23849/FTC-23849-DECODE/tree/Worlds) | USA | DECODE |  | mecanum* | flywheel, servo hood | turret | None given | Link only |
| [22105 Runtime Terror](https://cad.onshape.com/documents/fbf5f644193fb48f84061189/w/049b9a07ad6abe18f0ec57cb/e/f14f1bbfd54340dc9a5fc215) | USA | DECODE |  | not stated | flywheel, hood* | turret* | Team statement | Link only |
| [30380 Bitflip](https://www.bitflip.club/) | USA | BIOBUZZ |  | mecanum* | flywheel, fixed hood | turret | Team statement | Link only |
| [18365 RoboNoodles](https://github.com/dapperrobonoodles18365/RoboNoodles26-27) | USA | BIOBUZZ |  | mecanum* | flywheel | turret | None given | Link only |
| [Author unknown](https://cad.onshape.com/documents/965b8384dc27bc27ebb5c92d/w/a3812c5ab6e93aeb85ff4c47/e/db680d6b4bdd71c5704e35f0) |  | BIOBUZZ | Undershooter | one mechanism only | flywheel* | turret* | None given | Link only |
| [Author unknown](https://cad.onshape.com/documents/b5a139068ac8353239181286/w/dbe9e4718d26dd67d91d1af5/e/2e6d0962debec50d03a9560e) |  | BIOBUZZ | Polaris | mecanum* | flywheel* | turret* | None given | Link only |
| [Author unknown](https://cad.onshape.com/documents/143cb861045cbdddd8c0feba/w/6d66aab782fd75f5b6057b17/e/0a7d39cc104c5c9f0680d6e8) |  | BIOBUZZ | Crêpe | mecanum* | flywheel* | turret* | Team statement | Link only |
| [Author unknown](https://cad.onshape.com/documents/374cd425e3bf5a9555f301d2/w/c979da7eea24c80e7e30bff8/e/9b950a4672c3d58434dad9e2) |  | BIOBUZZ | Biobuzz robot by Drizzy | mecanum* | flywheel* | turret* | None given | Link only |
| [goBILDA](https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/) | USA | BIOBUZZ | goBILDA StarterBot 6WD (3200-2627-0003) | tank | flywheel, fixed hood | not stated | None given | Link only |
| [REV Robotics](https://www.revrobotics.com/content/technical-resources/DUO/FTC-Kickoff-Concepts/2026-27/2026-27_REV_DUO_FTC_Starter_Bot-Build_Guide_1567.pdf) | USA | BIOBUZZ | REV DUO FTC Starter Bot 2026-27 | tank | flywheel | not stated | None given | Link only |
| [AndyMark](https://andymark.com/pages/2026-2027-robits-starterbot-base) | USA | BIOBUZZ | Robits BIOBUZZ StarterBot (am-5832) | tank | catapult | whole robot | Rights reserved | Link only |
| [Studica Robotics](https://www.studica.com/ftc-starter-bot-resource-guide-2026-2027) |  | BIOBUZZ | Studica FTC Starter Bot 2026-27 | not stated | flywheel, hood* | not stated |  | CAD not published |
| [9384 Hydraulic Hydras](https://github.com/AloeVeraZ/FTC9384-2023-Robot-Crabby) | USA | POWERPLAY | Crabby | mecanum | none: lifts and places | turret | Licence | **On the site** |
| [9384 Hydraulic Hydras](https://github.com/AloeVeraZ/FTC9384-2024-Robot) | USA | CENTERSTAGE | EggWUUUHH | mecanum | none: lifts and places | not needed | Licence | Link only |
| [Offset Robotics](https://offsetrobotics.com/biobuzz-robot-cad) | Australia | BIOBUZZ | Offset BIOBUZZ Concept Robot | mecanum | flywheel, servo hood | turret | Licence | Needs an account |
| [CM Robotics](https://sites.google.com/view/cmrobotics/layerone-starter-bots) |  | DECODE | LayerOne starter bot | not stated | not stated | not stated |  | CAD not published |
| [27628 Beargineers](https://beargineers.nl/assets/27628_Decode_Portfolio.pdf) | Netherlands | DECODE | ALPHA, BETA, GAMMA (three full rebuilds) | not stated | flywheel | turret on the third version |  | CAD not published |
| [27628 Beargineers](https://beargineers.nl/platform/) | Netherlands | BIOBUZZ | Winnie (called A2 in the CAD) | mecanum | two flywheels, one per ball type | whole robot |  | CAD not published |
| [13684 Infinity Tech](https://www.infinitytechrobotics.com/wp-content/uploads/2025-26-Decode-Team-Portfolio-Worlds-1.pdf) | USA | DECODE | Ball-E (duplicate chassis Spinfinity used at the World Championship) | not stated | flywheel, adjustable hood | turret |  | CAD not published |
| [18535 Frozen Code](https://docs.google.com/presentation/d/1GxxhBzBl_LQl841tJ58Lo9VuUVoH_T0-1kFDdEUiMyM/edit?usp=sharing) | USA | DECODE | The Ice King | not stated | flywheel | whole robot |  | CAD not published |
| [16409 Team Orange](https://www.ftcteamorange.com/decode-2025-2026-robot) | Netherlands | DECODE | Code Orange | not stated | flywheel, fixed hood | not stated |  | CAD not published |
| [16409 Team Orange](https://www.ftcteamorange.com/ri1w-biobuzz-2026-2027-robot) | Netherlands | BIOBUZZ | Aperoei | not stated | flywheel | not stated |  | CAD not published |
| [37152 Team Universal Genesis](https://github.com/FTC-37152-Universal-Genesis/Biobuzz#readme) | USA | BIOBUZZ | Bensalem Ball Juggler | mecanum | flywheel, adjustable hood | turret | None given | Link only |
| [17860 Helix](https://www.helixrobotics.ro/) | Romania | BIOBUZZ |  | tank | flywheel | turret |  | CAD not published |
| [32314 Marcus Bartholomew the Third Senior](https://wccarobotics.github.io/ftc/ftc-decode-portfolio-32314-v1.0.pdf) | USA | DECODE |  | mecanum | two flywheels, one per lane | whole robot |  | CAD not published |
| [23070 Royal Turtles](https://www.dbsrobotics.org/basebot/) | China | DECODE | BaseBot 2026 and BaseBot+ | mecanum | flywheel | not stated | Team statement | Link only |
| [3216 Robophins](https://www.chiefdelphi.com/t/ftc-3216-build-thread/512955) | USA | DECODE |  | not stated | not stated | turret | None given | Link only |
| [30501 Artificial unIntelligence](https://www.chiefdelphi.com/t/ftc-30501-build-thread/509673) | USA | DECODE |  | mecanum | flywheel, servo hood | turret | None given | Link only |
| [5214 Helios-5214](https://github.com/FTC-5214/Decode2026) | USA | DECODE |  | mecanum | catapult | whole robot |  | CAD not published |
| [17870 Perpetuum Mobile](https://www.perpetuummobile.tech/robot.html) | Romania | DECODE |  | swerve | two flywheels, servo hood | whole robot | Rights reserved | CAD not published |
| [28659 Hot Wheels (listed as Hotwheels)](https://luojopwsakebynwwvaav.supabase.co/storage/v1/object/public/materials/Hot_Wheels_FTC/robot/portfolio/1769958466828-portfolio--.pdf) | Kazakhstan | DECODE |  | mecanum | flywheel | not stated |  | CAD not published |
| [24935 Antares (listed as ANTARES X_X)](https://luojopwsakebynwwvaav.supabase.co/storage/v1/object/public/materials/Antares_FTC/robot/portfolio/1770029312719-anta.pdf) | Kazakhstan | DECODE |  | mecanum | two-motor shooter | not stated |  | CAD not published |
| [16095 Fat Dragon](https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/1) | China | BIOBUZZ | Overturn | mecanum | flywheel, servo hood | whole robot | Team statement | **On the site** |
| [12527 Prototype](https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/1) | China | BIOBUZZ |  | mecanum* | flywheel | turret | Team statement | Link only |
| [Robonauts FTC Everybot (project of FRC team 118 Robonauts)](https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058/1) | USA | BIOBUZZ | 2026-2027 FTC Everybot | mecanum | catapult | whole robot* | Team statement | **On the site** |
| [18858 ARC](https://www.chiefdelphi.com/t/the-2026-2027-robonauts-ftc-everybot-low-resource-build/524058/69) | USA | BIOBUZZ | Everybot, no-flower version | mecanum* | catapult | not stated |  | CAD not published |
| [17134 Ghosttt!](https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/1) | Netherlands | BIOBUZZ |  | mecanum, after a swerve that kept breaking | flywheel, fixed | whole robot | None given | Link only |
| [14343 Escape Velocity](https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/1) | USA | BIOBUZZ |  | mecanum | flywheel, counter-rollers | turret |  | CAD not published |
| [23414 The Pinions](https://www.chiefdelphi.com/t/ftc-23414-the-pinions-2026-2027-build-thread/523925/1) | USA | BIOBUZZ | Modified goBILDA StarterBot | not stated | flywheel, fixed hood | whole robot | None given | Link only |
| [23619 Overture (PrepaTec - OVERTURE Purple)](https://www.chiefdelphi.com/t/overture-23619-ftc-build-blog-2026-2027-open-alliance/524046/1) | Mexico | BIOBUZZ |  | mecanum* | flywheel* | turret | None given | Link only |
| [37081 Cameron Robotics](https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5) | Canada | BIOBUZZ | Robot one (swerve) | swerve | not stated | not stated |  | CAD not published |
| [37081 Cameron Robotics](https://www.chiefdelphi.com/t/cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5) | Canada | BIOBUZZ | Robot two (turret) | mecanum | flywheel, adjustable hood | turret | None given | Link only |
| [12737 Electric Mayhem White](https://www.chiefdelphi.com/t/12737-2026-2027-season-build-thread-biobuzz/524059/1) | USA | BIOBUZZ | Cantus | mecanum | two shooters, one per ball type | not stated |  | CAD not published |
| [39635 Sublight (formerly 12736 Electric Mayhem Green)](https://www.chiefdelphi.com/t/ftc-39635-sublight-2026-2027-build-thread/526382/1) | USA | BIOBUZZ |  | mecanum* | two shooters* | two turrets* |  | CAD not published |
| [25153 Cartesian Robotics](https://team25153.com/robots/hornet) | Türkiye | BIOBUZZ | Hornet | mecanum | two flywheels, servo hoods | two turrets | Rights reserved | CAD not published |
| [25153 Cartesian Robotics](https://team25153.com/starterbot) | Türkiye | BIOBUZZ | Kaboom (BIOBUZZ starter bot) | tank | flywheel | whole robot | Team statement | **On the site** |
| [25070 TALOS EduRobots](https://talosedurobots.gr/) | Greece | BIOBUZZ |  | mecanum | flywheel, servo hood | turret | None given | Link only |
| [37244 StuyTown Robotics](https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1) | USA | BIOBUZZ | Bluebell | mecanum* | two sets of wheels | not stated | None given | CAD not published |
| [37245 StuyPoofs](https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1) | USA | BIOBUZZ |  | mecanum* | flywheel and hood wheels | whole robot* | None given | Link only |
| [37246 StuyTide](https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1) | USA | BIOBUZZ | Tsunami | mecanum | two sets of rollers | whole robot | None given | CAD not published |
| [37247 The Pink Flamingos (formerly BlayzingBulldogs)](https://www.chiefdelphi.com/t/stuy-ftc-37244-37245-37246-37247-build-blog-26-27/525071/1) | USA | BIOBUZZ | TrailBlayzer | mecanum* | two wheels at one speed | not stated | None given | CAD not published |
| [27572 Dinonaut](https://github.com/Siwachanat/DINO_BUZZ) | Thailand | BIOBUZZ | DINO-BUZZ | mecanum | flywheel | whole robot | Licence | **On the site** |
| [21094 SWB](https://www.botspot.kz/en/cad/biobuzz/biobuzz-swb) | Kazakhstan | BIOBUZZ | Bumble V and Silver Bullet Blaster | not stated | flywheel* | two turrets* | None given | Link only |
| [25300 URAN 92](https://github.com/AendeGitHub/UrSimulator) | Kazakhstan | BIOBUZZ | URAN V2 | not stated | not stated | not stated |  | CAD not published |
| [19705 WXYZ](https://github.com/ErmesLee/BioBuzzSim) | China | BIOBUZZ | VESPA 2 TORNADO | mecanum* | three flywheels, moving hood* | turret* | Licence | Link only |
| [19429 Mona Shores Robotics](https://github.com/Mona-Shores-FTC-Robotics/biobuzz) | USA | BIOBUZZ | Infrared | not stated | not stated | not stated | None given | Link only |
| [20245 Mona Shores Robotics](https://github.com/Mona-Shores-FTC-Robotics/biobuzz) | USA | BIOBUZZ | Ultraviolet | not stated | not stated | not stated | None given | Link only |
| [RobotGoat](https://github.com/Na-Li-CDS/robogoats-ftc) |  | BIOBUZZ | RobotGoat | not stated | not stated | not stated | None given | Link only |
| [24620 Jett](https://ftcscout.org/teams/24620) | USA | BIOBUZZ | Deep Charge | not stated | not stated | not stated |  | CAD not published |

## How we searched

1. **Leads.** The addresses in the project brief, then CADBase, BotSpot, OpenVault, the Chief Delphi FTC section and GitHub.
2. **First-party sources first.** Team sites, build threads, portfolios and code. Results come from FIRST's event pages and FTCScout.
3. **One record per robot.** Every mechanism line says whether it is verified, inferred or unknown, and has a link.
4. **A second pass on 26 and 27 December.** Every CAD link from the new brief was opened by hand, and GitHub, team sites and libraries were searched again worldwide, including China and Kazakhstan. GrabCAD, Printables, Instagram and Discord were not searched.
5. **CAD.** Plain files with a script, Onshape documents by hand in the browser with the normal export button.
6. **Again from the geometry.** Sizes, tooth counts and ranges on the site are measured in the CAD, not copied from a page.

### Mistakes we made

- Before we had read Onshape's terms, a script sent five requests to its public interface without an account. The terms rule out scripted access, so we stopped. Every Onshape file since then was exported by hand.
- Early on, one script opened YouTube pages while presenting itself as a normal browser, and three sites that ask AI crawlers to stay away were read. We stopped both. No CAD came from there.

## Files

| File | Content |
|---|---|
| `docs/research/robots/releases.json` | 28 records of published robots |
| `docs/research/robots/starters.json` | 26 records of starter bots, portfolios and repositories |
| `docs/research/robots/threads.json` | 19 records from build threads |
| `docs/research/robots/later.json` | 8 records from the second search, 26 and 27 December |
| `docs/research/robots/cadbase-listing.json` | 120 CAD links listed on CADBase |
| `docs/research/robots/botspot-listing.json` | 11 models listed on BotSpot |
| `cad/sources.json` | Origin, terms and hash of every original file |
