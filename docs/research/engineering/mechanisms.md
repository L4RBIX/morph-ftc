# FTC mechanism architectures: evidence notes

Accessed 2026-12-25. For MORPH. Current season: 2026-27 BIOBUZZ. Previous: 2025-26 DECODE.

## How to read this

- **[F] Verified fact**: the linked page was opened and says this. For team sources it means "the team reports this", not that anyone measured it independently.
- **[D] Derived**: our own arithmetic from [F] values. Show the working if published.
- **[J] Qualitative judgement**: engineering reasoning, no direct source. Do not publish as a sourced fact.
- **[U] Unverified**: could not be confirmed. Do not publish as fact.
- **[F-title]**: only the video title/channel and, where noted, the publisher's text description were checked. YouTube blocked page and transcript access, so **no video footage was watched**. Someone should watch these before MORPH describes geometry.

CAD links were checked for public access, not opened and measured. No dimension below comes from inspecting CAD.

## 0. Rules and field facts that constrain every architecture

Source for this section: BIOBUZZ Competition Manual, version TU15, https://ftc-resources.firstinspires.org/ftc/game/manual (re-check, team updates change it).

| Item | Value | Ref |
|---|---|---|
| POLLEN diameter | ~2.8 in (7.1 cm) | 9.8 [F] |
| NECTAR diameter | ~3.6 in (9.1 cm) | 9.8 [F] |
| Piece variation | Not perfectly spherical, size may vary | 9.8 [F] |
| CELL opening | ~20 in wide x 14 in tall x 12 in deep | 9.6.2 [F] |
| HIVE pivot axis height | 43.95 in above TILES (pivot, NOT the opening height) | 9.6.1 [F] |
| FLOWER top opening | ~4 in dia, ~21.5 in above TILES | 9.7 [F] |
| FLOWER bottom Retrieval Opening | ~3.55 in tall x 3.57 in deep | 9.7 [F] |
| FLOWER lower ring | ~0.4 in tall, ~2.79 in hole that POLLEN sits in | 9.7 [F] |
| Possession | No more than 4 SCORING ELEMENTS at a time | G407 [F] |
| Start size | 18 in cube | R102 [F] |
| Expanded size | 18 x 24 x 29 in tall, limited physically, not by software | R105 [F] |
| Actuators | Max 8 motors AND 8 servos | R503 [F] |

- [D] NECTAR is ~0.8 in (20 mm) larger than POLLEN. That gap is what passive size sorting and dual-size shooters work with.
- The manual says POLLEN can be removed from the bottom. [F 9.7] [D] The opening (3.55 in) is slightly smaller than a nominal NECTAR (3.6 in), but both vary, so do not claim NECTAR can never come out.
- [D] Actuator budget: 4 drive + 1 intake motor leaves 3 motors for transfer, flywheels and turret(s). This is the main limit on dual-shooter and dual-turret ideas.

---

## 1. Shooters

### 1.1 Fixed shooter (robot aims with the drivetrain)

- **How**: flywheel and hood bolted to the chassis. The robot turns to face the goal; range is set by wheel speed (and hood, if any).
- **Must be true**: heading error x distance stays inside the opening. [D] lateral miss = d tan(error): 2 deg at 100 in = 3.5 in. A POLLEN centred on a square-on 20 in CELL has about +/-8.6 in, so about 4.9 deg at 100 in before any shot scatter. Off-axis views shrink this.
- **Advantages** [J]: fewest actuators, no rotating wiring, straight feed path, most rigid.
- **Disadvantages**: cannot drive one way and aim another. 17134 reported that light defence or small adjustments made its fixed shooter miss the HIVE. [F] https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/17
- **Failure modes**: backspin bounce-outs (1.6), feed dead spots, being pushed while aiming.
- **Maintenance** [J]: wheel wear, hood surface, belts, set screws.
- **Packaging**: shooter can sit low and in line with the intake.
- **Programming**: lowest. Heading lock plus distance-to-RPM table.

Examples
1. **FTC 28395 Pixel Raptors** (BIOBUZZ). V0 had a fixed shooter with too many backspin bounce-outs. V2 used a topspin hooded shooter with the turret locked straight and went 6-0. V3 has a working 300 deg turret. Best single source for a fixed-to-turret story. [F] https://pixelraptors.pages.dev/robot
2. **FTC 17134 Ghosttt!** (BIOBUZZ, Open Alliance). Fixed topspin shooter. Moved from a 2.25 in to a 3 in flywheel and from a 60 deg to a 74 deg exit angle. Geometry: post 15, https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/15 . Match result (5 wins, 1 loss in scrimmage qualification): post 17, linked above. [F]
3. **FTC 16010 Astra Machina BIOBUZZ Ri3D**. Fixed-angle flywheel on one goBILDA 5000-series bare motor geared 20:30 (page states 4000 rpm), 11 x 14 in mecanum base, Gecko plus vector-wheel intake, public CAD. [F] https://roboftc.github.io/robots/2astrari3d.html
4. **FTC 16010 Astra Machina Ri3D** (DECODE). Fixed-angle flywheel, two 6000 rpm motors, chain drive so ratios can be swapped, 15 x 14 in drivetrain. [F] https://roboftc.github.io/robots/astrari3d.html

### 1.2 Single rotating turret

- **How**: shooter rides on a bearing and yaws independently of the chassis, using vision, odometry, or both.
- **Must be true**
  - The feed enters on or near the rotation axis, or the feed must work at all turret angles. gm0 notes that small centre bearings make it hard to pass pieces through the middle. [F] https://gm0.org/en/latest/docs/common-mechanisms/turrets/full-turret.html
  - The bearing takes thrust, radial and moment loads. gm0 warns lazy susans are not designed for lateral loads and a shooter's reaction force could damage one. [F] same link
  - Aim is solved from the turret's position, not the robot centre. [F] 11138 README, below
  - Travel limits and wire management are designed in, with an unwrap move. [J]
- **Advantages**: aim while driving or being pushed; separates intake direction from shot direction.
- **Disadvantages**: extra actuator(s), height, wiring, tuning, one more thing to fall off.
- **Failure modes**: 14343's turret fell off in two qualification matches; the team linked it to lack of rigidity and planned aluminium plates. [F] https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/32
- **Maintenance** [J]: ring fasteners every match, bearing play, belt/gear mesh, cable strain relief, re-zero.
- **Packaging**: keep the swept circle inside the 18 in cube; leave a clear centre for the ball.
- **Programming**: high. Localisation, angle wrap, soft limits, velocity lead for shooting on the move.

Examples
1. **FTC 11138 Robo Eclipse "Penumbra"** (DECODE). Best software source. Continuous-rotation servo plus 8192 CPR encoder through 45:102 gearing (~0.02 deg resolution), limits -175 to +90 deg, bilinear shot tables, dual-flywheel shooter with servo hood. [F] https://github.com/FelixYBW/FTC11138 . Caution: the README describes DECODE balls as foam. Do not repeat that; they are perforated plastic.
2. **FTC 16010 Astra Machina "Explorer"** (DECODE). Lazy susan bearing, 435 rpm motor at 16T:84T, two 6000 rpm flywheel motors, counter roller to cut spin. Public CAD. [F] https://roboftc.github.io/robots/explorer.html
   - [D] 435 x 16/84 = 82.9 rpm at the turret, about 497 deg/s no-load.
3. **FTC 23511 Seattle Solvers "Cypher"** (DECODE). Two Axon servos, X-contact bearing, adjustable hood, two 6000 rpm motors. Page warns CAD may not match the robot exactly. [F] https://roboftc.github.io/robots/cypher.html . Public CAD: https://cad.onshape.com/documents/c021b03986672773c2100272/w/74f0a8f10b4c93fb8fe556c1/e/b8bffd930c2a2d8248794936

More: 28395 (300 deg BIOBUZZ turret, above). 26463 H.E.R.O. Limelight turret, https://herorobotics.netlify.app/robots . 14450 RoboRebels, turret code run at Worlds 2026, https://github.com/inevident/ROBOREBELSDECODE . 18225 High Definition, physics-based turret feedforward for an off-centre mass, https://github.com/ethan7sky/ethan7sky . 12527 Prototype, shoot-while-moving write-up, https://www.chiefdelphi.com/t/ftc-12527-prototype-2026-build-thread/506197/27 [F]

### 1.3 Dual turret

**Status: real FTC examples exist as designs/prototypes. Competitive performance is unverified.**

- **How**: two independently aimed shooters. In BIOBUZZ the natural split is one per ball size, so each has fixed compression.
- **Must be true** [J]: two swept circles fit in 18 in; pieces are separated upstream; motor and servo budget closes; both feeds keep pace.
- [D] Budget: 4 drive + 1 intake + 2 flywheels = 7 of 8 motors with only one motor per flywheel. Turret yaw and hoods then use 4 of 8 servos.
- **Advantages** [J]: no compression change between sizes, some redundancy.
- **Disadvantages**: 14343 rejected it, citing many actuators and added complexity elsewhere. [F] https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/26
- **Failure modes / maintenance** [J]: everything in 1.2, twice, plus mis-sorted pieces reaching the wrong shooter.
- **Programming** [J]: two aim solutions, two lever-arm offsets, piece routing.

Examples
1. **FTC 12736 Electric Mayhem Green** (BIOBUZZ). Publisher's description names a passive sorting mechanism and dual turrets. [F for the description; F-title for the video] https://www.chiefdelphi.com/t/fun-ftc-biobuzz-content-thread/524050/22 , video https://www.youtube.com/watch?v=rsdIMsG-dhE
   - The team ended mid-season; its core members continued with the robot as **39635 Sublight**. [F] https://www.chiefdelphi.com/t/12736-electric-mayhem-green-2026-27-build-thread/524051/6
   - [U] Whether the finished robot kept two turrets, or competed with them.
2. **FTC 17011 Mercenary Robotics** (BIOBUZZ). Short titled "Pollen and Nectar Dual Turrets". [F-title] https://www.youtube.com/shorts/PBvupSeBTzY . [U] mechanism details and match use.
3. **FRC (not FTC) 9072 TigerBots "Asura"**, 2026 REBUILT. Dual 720 deg turrets, 33-2 record, public CAD post. [F] https://www.chiefdelphi.com/t/team-9072-tigerbots-2026-cad-and-code-release/521421
   - FRC counterpoint: teams say indexing, not the shooter, limits throughput, and that two turrets cost space. Opinion thread. [F as opinion] https://www.chiefdelphi.com/t/why-wasnt-double-turret-more-prominent/526652

Related, **two shooters but not described as turrets**: FTC 12737 Electric Mayhem White (BIOBUZZ), two intakes and two shooters, one of each per ball type. [F] https://www.chiefdelphi.com/t/12737-2026-2027-season-build-thread-biobuzz/524059/10

### 1.4 Adjustable hood

- **How**: a curved backing moves around the flywheel, changing the release point and so the launch angle.
- **Must be true**: hood arc stays concentric with the wheel so compression is constant through travel [J]; the hood is stiff; its position is known and repeatable.
- **Advantages**: a second control variable. 12862 with a fixed ~55 deg launcher only hit reliably from 108 in; tilting the robot back opened up closer shots. Direct evidence of why angle matters. [F] https://www.chiefdelphi.com/t/ftc-12862-build-thread-2025-decode/505789/10
- **Disadvantages**: servo, gear/linkage, slop, second tuning axis.
- **Failure modes**: 14343 reported shooter flex on every shot and a hood that did not work at its first league meet. [F] https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/32
- **Material**: a commenter on 12862's thread advised polycarbonate over acrylic because acrylic shatters under stress. [F as advice] https://www.chiefdelphi.com/t/ftc-12862-build-thread-2025-decode/505789/16
- **Programming**: 2-D table (speed and angle against distance). 11138 gates firing on both flywheel speed and hood position. [F]

Examples: 23511 Cypher (Axon servo hood); 11138; 26463 (angle follows distance); **EMU Robotics 4729** designed an arced rack-and-pinion hood on an Axon Max, scaled from FRC 1678's 2022 shooter [F, design stage] https://www.chiefdelphi.com/t/emu-robotics-ftc/506276/5

### 1.5 Flywheel configurations

**A. Single wheel + static hood**
- [F] No slip on the wheel or on the stationary hood gives V_ball = V_surface / 2, with backspin. FRC 449 paper, Appendix A, https://robot.mbhs.edu/media/whitepapers/2026/flywheel-calculations-latest.pdf
- Fewer parts, compact; needs twice the surface speed of (B) for the same exit speed. [D]

**B. Dual opposed wheels / powered hood roller**
- [F] V_ball = (V1 + V2) / 2, and spin is proportional to (V1 - V2) / 2. Equal speeds give no spin; a faster top roller gives topspin. Same paper, section 2.3.

**Inertia and speed drop** (ball entering at rest, no spin)
- [D from the paper's equations] single + hood: w_f/w_i = 1 / (1 + m r_w^2 (1+k) / (4 I_w)), where I_ball = k m r_b^2.
- [D] equal dual wheels: w_f/w_i = 1 / (1 + m r_w^2 / I_w), with I_w the total for both wheels.
- More I_w means less droop per shot but slower spin-up. [F] https://frcdesign-org.pages.dev/learning-course/stage2/2A/exit-velocity
- [F] Paper: max energy transfer from rest is 50% for both types; the dual type can put more of it into linear motion. The author states the no-slip, rigid-ball and no-compression assumptions are **not experimentally validated**. Treat outputs as an estimate and calibrate by test. [J]
- [F] The paper claims its model predicts much higher flywheel energy loss than ReCalc, i.e. that ReCalc underestimates flywheel energy loss. ReCalc: https://www.reca.lc/flywheel

**Compression: measured FTC data**
- 12527 (DECODE 5 in artifacts, 1:1 motor): 15 mm too much, short range only; 10 mm reached the far zone but with a large speed drop; 6-8 mm all worked; 5 mm gave too little friction for speed to control distance. [F] https://www.chiefdelphi.com/t/ftc-12527-prototype-2026-build-thread/506197/22
- 14343 (BIOBUZZ POLLEN): reducing compression cut droop from 400 to 250 rpm per ball, and table speeds fell by about 400 rpm. [F] https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/32
- Do not carry the DECODE millimetres over to POLLEN or NECTAR; ball size differs. [J]

**Inertia: FTC example**: 17134 added two Colson wheels as mass and needed slightly lower flywheel speed; it uses two motors and velocity PIDF to hold speed over four shots. [F] posts 15 and 16 of its thread.

**Named examples**
- Single wheel + hood: 12862 Waldon Robotics prototyped both types and chose the single flywheel by decision matrix. [F] https://www.chiefdelphi.com/t/ftc-12862-build-thread-2025-decode/505789/8
- Wheel + counter roller: 16010 Explorer; 14343 (powered counter rollers).
- Two-flywheel: 19705 WXYZ Ri3D, described by the publisher as a two-flywheel shooter. [F description, F-title] https://www.youtube.com/watch?v=DOWwamIKOog . [U] wheel layout.

### 1.6 BIOBUZZ-specific: spin and two ball sizes

- **Backspin**: 14343 measured 24 of 43 shots staying in the HIVE with a fixed solid hood (44% bounce-out), counting only shots that landed in the HIVE. [F] https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/12 . 28395, 17134 and 12527 independently moved toward or favoured topspin. [F] Four teams agree, but only 14343 published counts.
- **One shooter, two sizes**: 14343 tried a passively sprung flywheel, found it did not converge, and switched to active (servo) switching. [F] post 27, https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/27

---

## 2. Intakes

General source: gm0 https://gm0.org/en/latest/docs/common-mechanisms/active-intake/types-of-intakes.html and https://gm0.org/en/latest/docs/common-mechanisms/active-intake/principles-of-an-intake.html

### 2.1 Roller (tubing, rubber band, flap, foam)

- **How**: a wide horizontal shaft sweeps balls in. gm0: rubber-band intakes are great with balls. [F]
- **Must be true** [J]: roller surface speed exceeds drive speed toward the ball, or balls are pushed away; roller-to-floor gap is smaller than the ball; there is a surface to squeeze against.
- **Advantages**: wide, tolerant, cheap. **Disadvantages**: bands and tubing wear, less control of position.
- **Failure modes**: 12862's pool-noodle roller slipped on its shaft and vibration loosened set screws (fixed with threadlocker). [F] posts 14 and 17, https://www.chiefdelphi.com/t/ftc-12862-build-thread-2025-decode/505789/17
- **Examples**: 26463 surgical tubing, three-stage; 12737 (DECODE) rubber-band rollers, intake from two sides, https://www.chiefdelphi.com/t/ftc-12737-2025-26-decode-build-thread/505298/14 ; 12862 pool noodle. [F]

### 2.2 Compliant wheel (gecko, boot, star, vector)

- **How**: soft wheels deform around the ball. Softer grips better and wears faster. [F gm0]
- **Conflict to show users**: gm0 rates compliant wheels poor on balls, but many DECODE and BIOBUZZ ball robots use them. 4729 found 1/2 in compliant wheels the most effective of those it tested, but needed high speed, and balls sometimes bounced off first. [F] https://www.chiefdelphi.com/t/emu-robotics-ftc/506276/2
- **Vectoring**: angled wheels push balls to the centre. 28395 uses a floating vector-wheel intake. 17134 printed TPU vector flap wheels. [F]
- **Maintenance** [J]: wheel tearing, hub slip, hair on shafts.
- **Examples**: 16010 Explorer (three stages, one 435 rpm motor); 28395; 4729. goBILDA's BIOBUZZ StarterBot also uses a Gecko wheel intake. [F] https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/

### 2.3 Deployable / over-bumper

- FTC robots have no FRC-style bumpers, so "over-bumper" is an **FRC term**. The FTC equivalent is an intake that folds out past the frame, or a sprung/floating roller. [J]
- **Must be true**: stowed inside 18 in; deployed inside 18 x 24 x 29 in with a physical stop. [F R102, R105]
- **Advantage**: reach into corners, more intake area. **Risk**: takes hits outside the frame. gm0 advises making it very robust or flexible enough to spring back. [F]
- **Examples**
  - **FTC 6165 MSET Cuttlefish**, Freight Frenzy, flip-up intake on slides (gm0 gallery example, not a ball game with a shooter). [F] https://gm0.org/en/latest/docs/common-mechanisms/transfers/transfer-types.html
  - **FTC 4729**: sprung intake pressing down on artifacts, which the team compares to FRC over-the-bumper intakes. [F, design] https://www.chiefdelphi.com/t/emu-robotics-ftc/506276/5
  - **FTC 16095/12527**: "liftable intake" announced for the next robot. [F as a plan] https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/6
  - [U] No fully documented fold-out ball intake on a finished DECODE or BIOBUZZ robot was found.

### 2.4 Active transfer

- **How**: powered belts, rollers or wheels move balls from intake to shooter.
- **Must be true**: no gap longer than the contact spacing; the ball is always touching something driven. [J]
- **Failure modes (well evidenced)**: dead spots. 12527 (intake to transfer), 17134 (throughput), 14343 (transfer to shooter) all reported them. [F]
- 14343 also found that stopping the transfer mid-feed left a ball touching the wheel and caused short shots. [F] post 32
- **Programming**: start feed only at flywheel speed; reverse to clear jams; do not let the feed setpoint chatter.
- **Examples**: 26463 (three stages with an Axon-driven flicker); 16010 Ri3D (belt-linked 96 mm boot wheels on one 1150 rpm motor); 12527. [F]

### 2.5 FLOWER (vertical stand) collection

- **Geometry**: POLLEN leaves from a 3.55 x 3.57 in opening at the bottom, sitting in a ring ~0.4 in high. [F manual 9.7]
- **Must be true** [J]: the tool fits the opening, lifts the ball over the lip, and moves it into the main intake without needing precise parking.
- **Is it worth it?** Teams disagree. 14343 first judged flowers not worthwhile, then listed the missing flower intake as its main weakness after matches where no robot could empty flowers. [F] posts 5 and 27
- **Failure modes**: 14343's string-released flower intake skipped and broke; it planned a linkage instead. [F] post 32
- **Examples**: goBILDA StarterBot (pulls POLLEN from the FLOWER into the intake) [F] https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/ ; 12737 (uses the goBILDA flower intake) [F]; 12527/16095 open CAD test robot with flower intake, turret and shooter [F] https://www.chiefdelphi.com/t/ftc-12527-16095-build-thread-2027-biobuzz/525608/4
- [U] REV's StarterBot "servo poker": seen only in a search snippet; the REV docs page did not load.

---

## 3. Sorting

### 3.1 None / passive
- **How**: first in, first out. Order is whatever was collected.
- **Best evidence in this file**: **12862 Waldon Robotics** ran a spindexer to a qualifier Inspire win, then replaced it with a FIFO ramp before the state championship. It judged the spindexer too complex and slow and estimated the robot became about twice as fast in practice matches. [F, team estimate] posts 36 and 37, https://www.chiefdelphi.com/t/ftc-12862-build-thread-2025-decode/505789/36
- 12737 (DECODE) also dropped its indexer to simplify, since patterns only scored twice a match. [F] post 2 of 505298

### 3.2 Active (diverter or spindexer)
- **How**: a servo gate or rotating carousel picks which ball goes next.
- **Must be true**: carousel stops within the feed's alignment tolerance; ball identity is tracked; 5 in balls need a large disc. 4729's is 291 mm. [F] post 5
- **Failure modes**: alignment (12862's magnetic sensing alone failed; it added an encoder, later both) [F] posts 17, 21, 34; fins interfering with intake [F] post 22; jams.
- **Alternative**: 18225's "virtual spindexer" shoots at low speed and re-collects to reorder, with no added mechanism. [F] https://github.com/ethan7sky/ethan7sky
- **Examples**: 11138 (three slots at 120 deg); 12862; 4729 (design). 26154 concluded a non-spindexer colour sorter was near impossible in 18 in. [F, opinion] https://www.chiefdelphi.com/t/ftc-26154-7-degrees-of-freedom-2025-26-build-thread/506059/4

### 3.3 Sensor-assisted
- **REV Color Sensor V3**: APDS-9151, I2C address 0x52, RGB + alpha + proximity, 1-10 cm proximity range, 3.3 V. [F] https://docs.revrobotics.com/rev-crossover-products/sensors/color-sensor/specs
  - [J] The fixed I2C address means one per bus unless a multiplexer is used.
- **Method**: 12527 uses distance to detect a ball, hue (not raw RGB) to classify it, and the **median** of samples to reject outliers. Its readings: above ~220 purple, above ~160 green, ~148 empty. Robot-specific, never copy. [F] https://www.chiefdelphi.com/t/ftc-12527-prototype-2026-build-thread/506197
- **Perforated balls** [J]: a hole passing the sensor gives a bad sample, another reason to filter.
- **Beyond colour**: 11138 detects balls with a laser time-of-flight sensor and identifies jams from motor current. [F]
- **BIOBUZZ** [J]: size already separates POLLEN from NECTAR; colour is needed only to tell red from blue NECTAR.

### 3.4 Mechanical separation by size
- **How**: rails, a gap or a height gate let the ~2.8 in ball drop or pass and hold the ~3.6 in ball. Uses the 0.8 in difference. [D]
- **Must be true** [J]: gap sits between the *largest* POLLEN and *smallest* NECTAR (measure real balls); balls arrive single file; gravity or drive always clears the gate.
- **Advantages** [J]: no sensor, no actuator, no code. **Risk**: two POLLEN arriving together act like a larger object; slope changes when the robot tips.
- **Examples**
  - **12736 Electric Mayhem Green**: passive sorting mechanism. [F description] link in 1.3
  - **7129 Robot in 30 Hours** (BIOBUZZ): described by 14343 as a gravity sorting mechanism. [F as third-party description, F-title] https://www.youtube.com/watch?v=RIt5xxJ2Yxs
  - **12737**: separate intake and shooter per ball type, so separation happens at the intake. [F]
  - **24290 RoboRulers**: "Pollen and Nectar Sorter Concept". [F-title] https://www.youtube.com/shorts/Azg89e2GDSM . [U] whether passive.
- [U] No published throughput or error rate for any passive sorter was found.

### 3.5 Rejection / outtake
- **Why**: G407 caps possession at 4. 14343 received a yellow card after its robot could hold 6 POLLEN. [F] post 31, https://www.chiefdelphi.com/t/ftc-14343-escape-velocity-biobuzz-build-thread/524080/31
- **How**: reverse the intake, or route the unwanted ball out.
- **Examples**: 11138 ejects a wedged fourth ball automatically (DECODE limit was 3) [F]; 14343 found its geometry rejects opposing NECTAR, by accident [F] post 24, video https://www.youtube.com/watch?v=MtJ7bU8pRC4 [F-title].
- **Lesson**: FTC 26581 Tundra Tech (Snow Rover 2, DECODE) wished it had a way to clear a ball stuck in the shooter. [F] https://blueprint.hackclub.com/projects/1302

---

## 4. Storage and feed

| Type | How | Must be true | Strength | Weakness | Verified example |
|---|---|---|---|---|---|
| Linear path | Straight powered or sloped lane | Ball always touching a driven surface or on enough slope | Few parts | No reorder | 12862 final FIFO ramp; 17134 V1 straight tunnel [F] |
| Indexed (spindexer) | Rotating pockets | Repeatable angular stop | Any order | Footprint, alignment time, jams | 11138; 4729 design [F] |
| Magazine / belt | Belts hold balls in series | Grip without over-compression; stop before the wheel | Fast bursts | Belt slip, last-ball gap | Snow Rover 2 uptake belts and tensioners [F]; 8644 Brainstormers O-ring conveyor, Ultimate Goal rings, not balls [F gm0] |
| Direct feed | Intake pushes straight into the shooter | Balls held off the wheel until ready | Shortest path | Early contact with the flywheel | 16010 Ri3D [F] |

- gm0: belts touch the piece continuously, which can reduce jams, but have less grip and may slip; roller conveyors grip better but can trap pieces between rollers; entrances and exits are the usual jam points. [F] https://gm0.org/en/latest/docs/common-mechanisms/transfers/transfer-types.html
- **Common failure**: balls touching the flywheel early. 12527 and 17134 both reported it; 17134 wants a physical stop. [F] Design in a gate or flicker.
- **Lever feed trap**: 4729 widened its lever to 25 mm so it could not enter the artifact's 20 mm holes. Applies to any perforated ball. [F] https://www.chiefdelphi.com/t/emu-robotics-ftc/506276/5
- **Spindexer programming**: 11138 moves to the nearest 120 deg slot so slips do not accumulate, uses static-friction feedforward and a move timeout, and rotates about 480 deg to fire a volley. [F]
- **Maintenance** [J]: belt tension, pocket cracks, encoder coupling, lane debris.

---

## 5. Drivetrains

### 5.1 Mecanum
- **How**: rollers at 45 deg; mixing four independent wheels gives translation in any direction plus rotation. [F] https://gm0.org/en/latest/docs/common-mechanisms/drivetrains/holonomic.html
- **Must be true**: all four wheels loaded, rollers forming an X from above, four independent motors.
- **Advantages**: strafing, kits, library support. **Disadvantages**: less traction than traction wheels, strafes slower than it drives, no motor redundancy. [F gm0]
- **Failure modes / maintenance** [J]: roller bearing debris, uneven weight causing drift, loose hubs.
- **Packaging**: SWYFT in-wheel motors free centre space (12737 DECODE). [F]
- **goBILDA Strafer V5** (listed as discontinued): four 312 rpm 5203 motors, 96 mm wheels, 5.14 ft/s theoretical, 9.13 lb. [F] https://www.gobilda.com/strafer-chassis-kit-v5/ . [D] check: 312/60 x pi x 0.096 m = 1.57 m/s = 5.15 ft/s.
- **Examples**: 28395 (BIOBUZZ); 26463; 11138; 17134 after its swerve failed. [F]

### 5.2 Tank / 6WD
- **How**: left and right sides driven separately. Drop the centre wheel (gm0 suggests ~1/8 in) or fit corner omnis to reduce scrub. [F] https://gm0.org/en/latest/docs/common-mechanisms/drivetrains/tank.html
- **Advantages**: traction, simplicity, fewer motors possible. **Disadvantages**: no strafing, so a fixed shooter must turn to aim.
- **Turret pairing** [J]: a turret removes much of tank's aiming penalty. No verified FTC DECODE or BIOBUZZ example of this pairing was found. [U]
- **Examples**
  - **REV 2025-26 DUO StarterBot** (DECODE kit robot): two drive motors, six wheels (grip, traction, omni). [F] https://www.revrobotics.com/content/technical-resources/DUO/FTC-Kickoff-Concepts/2025-26/2025-26_REV_DUO_FTC_Starter_Bot_Build_Guide.pdf
  - **FTC 7236 Recharged Green**, Rover Ruckus, drop-centre 6WD (gm0). [F]
  - **FTC 25636** thread (2024-25): chassis switchable between tank and mecanum. [F] https://www.chiefdelphi.com/t/first-tech-challenge-teams-25636-25637-build-thread/470586
  - [U, do not use] 25710 Alpine Robotics lists 6WD for DECODE, but its page also describes lifts and scoring nodes, which do not fit DECODE. Looks like template text.
- [U] No competitive custom 6WD DECODE or BIOBUZZ robot was verified.

### 5.3 X-drive / holonomic omni
- **How**: four omni wheels at 45 deg on the corners. Strafe speed equals forward speed. Hard to package, and usually direct-driven. [F gm0]
- **Speed**: for the same wheel speed it moves sqrt(2) faster forward or sideways than normally oriented wheels, and slower on the 45 deg diagonal. [F gm0; D for the factor]
- **Example**: **Ball-Bot**, X-layout driven-ball chassis used in DECODE and reported at the 2026 World Championship with a 3rd-place innovation award. The team said the X layout made the rest of the robot harder to design; it drew batteries down ~0.5 V more than mecanum in a one-minute test. Public CAD. [F] https://www.chiefdelphi.com/t/introducing-ball-bot-a-driven-ball-chassis-design-for-first-tech-challenge/519056
  - Uses driven balls, not standard omni wheels. Posted by user "rwwin"; **team number not stated in the text read**. The thread also names FTC 11995 TACA as fielding its own version.
- [U] No DECODE or BIOBUZZ X-drive with standard omni wheels was verified.

### 5.4 Swerve
- **How**: each module steers and drives its wheel. Coaxial = one steer + one drive actuator; differential = two motors share both jobs.
- **Must be true** [J]: absolute module angle, low steering backlash, wheel-flip optimisation, actuator budget. [D] Four coaxial modules use 4 motors + 4 servos, half of each limit. A two-module differential uses 4 motors.
- **Advantages**: full traction in every direction. **Disadvantages**: build precision, tuning, wear.
- **Examples**
  - **23511 Cypher** (DECODE): coaxial, 6000 rpm motors and Axon servos, public CAD. [F] https://roboftc.github.io/robots/cypher.html
  - **17134 Ghosttt!** (BIOBUZZ): differential, mostly 3D printed. **Broke twice in one day of practice and was swapped for mecanum before the scrimmage.** Best cautionary example. [F] https://www.chiefdelphi.com/t/ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/16

---

## 5A. Fields not covered above (all [J] unless marked)

Fills the remaining brief fields per architecture. Engineering judgement, no direct source.

| Architecture | Must be true | Packaging | Maintenance | Programming |
|---|---|---|---|---|
| Dual turret | Pieces split upstream; both feeds keep pace | Two swept circles inside 18 in; little storage left | Two rings, two wire loops, two zeros | Two aim solutions plus routing |
| Adjustable hood | Concentric arc, stiff mount | Clear space behind and above the wheel | Gear mesh, servo spline, hood liner | Angle table, position check before firing |
| Single wheel + hood | Enough wrap for the ball to reach no-slip | Compact, one shaft | Wheel wear, hood liner | One velocity loop |
| Dual wheels | Speeds matched or deliberately offset | Shafts both sides of the ball | Two bearing sets, belt between them | One or two velocity loops |
| Roller intake | Roller faster than ground speed | Full front width | Replace bands and tubing | On, off, reverse |
| Compliant-wheel intake | Squeeze against a hard surface | Needs a backing plate or ramp | Torn wheels, hub screws | On, off, reverse, stall detection |
| Deployable intake | Hard stop within 18 x 24 x 29 in | Stow volume and a clear swing path | Hinges, latch, wiring at the pivot | Deploy state, interlock with drive |
| Active transfer | Driven contact the whole way | Straight path uses least space | Belt tension, debris | Interlock with flywheel speed |
| FLOWER intake | Works with sloppy alignment | One side at floor level | Linkage, lift tip | Align assist, timed sequence |
| No sorting | Order does not matter | Smallest | Least | Least |
| Diverter | Ball identity known before the gate | Two lanes after the gate | Gate servo, sensor window | Classify, then actuate in time |
| Spindexer | Repeatable stop, ball fully seated | Largest footprint | Encoder coupling, pocket wear | Homing, slot tracking, jam recovery |
| Size separation | Gap between largest POLLEN and smallest NECTAR | Drop height or slope | Check gap after hits | None, or a count sensor |
| Outtake | Reverse path is never blocked | Shares the intake | As intake | Count pieces, auto-reverse at 5 |
| Linear feed | No unpowered gap | Long and thin | Low | Low |
| Magazine / belt | Even squeeze along its length | Needs length or height | Belt stretch and tracking | Position sensors per ball |
| Direct feed | A gate holds balls off the wheel | Shortest | Gate servo | Fire on flywheel ready |
| Mecanum | Four wheels loaded | Wheels at four corners, open centre | Rollers, hubs | Field-centric, heading hold |
| Tank / 6WD | Centre wheel dropped or corner omnis | Side rails, open centre | Chains or belts | Simplest; turn to aim |
| X-drive | 45 deg wheels, balanced load | Corners and centre blocked | Omni rollers | Same mixing idea as mecanum |
| Swerve | Absolute angle, low backlash | Tall modules at corners | Gears, module bearings, fasteners | Highest: module optimisation, zeroing |

---

## 6. Constants and equations

### 6.1 Motors (12 V, manufacturer values)

| Motor | Free speed | Stall torque (listed) | Stall torque (N·m) [D] | Stall A | Free A | Source |
|---|---|---|---|---|---|---|
| goBILDA 5203 1:1 | 6000 rpm | 1.47 kg·cm (20.45 oz-in) | 0.144 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-motor-1-1-ratio-24mm-length-8mm-rex-shaft-6000-rpm-3-3-5v-encoder) |
| 5203 5.2:1 | 1150 | 7.9 kg·cm | 0.775 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-planetary-gear-motor-5-2-1-ratio-24mm-length-8mm-rex-shaft-1150-rpm-3-3-5v-encoder/) |
| 5203 13.7:1 | 435 | 18.7 kg·cm | 1.83 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-planetary-gear-motor-13-7-1-ratio-24mm-length-8mm-rex-shaft-435-rpm-3-3-5v-encoder/) |
| 5203 19.2:1 | 312 | 24.3 kg·cm | 2.38 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-planetary-gear-motor-19-2-1-ratio-24mm-length-8mm-rex-shaft-312-rpm-3-3-5v-encoder/) |
| 5203 26.9:1 | 223 | 38.0 kg·cm | 3.73 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-planetary-gear-motor-26-9-1-ratio-24mm-length-8mm-rex-shaft-223-rpm-3-3-5v-encoder/) |
| 5203 50.9:1 | 117 | 68.4 kg·cm | 6.71 | 9.2 | 0.25 | [link](https://gobilda.com/5203-series-yellow-jacket-planetary-gear-motor-50-9-1-ratio-24mm-length-8mm-rex-shaft-117-rpm-3-3-5v-encoder/) |
| REV HD Hex, bare | 6000 | 0.105 N·m | 0.105 | 8.5 | 0.4 | [link](https://docs.revrobotics.com/duo-build/motion/motors/hd-hex-motor) |

- [D] Exact ratios from goBILDA's formulas: 5.182, 13.734, 19.203, 26.851, 50.895. Encoder counts per output rev: 28, 145.1, 384.5, 537.7, 751.8, 1425.1. [F]
- [D] Peak power, T_stall x w_free / 4: 5203 bare = 22.6 W. HD Hex = 16.5 W by the same formula; REV lists 15 W.
- [D] The listed 5.2:1 torque is ~4% above bare torque x ratio, which gears cannot do. Treat listed torques as rounded, +/-5% or worse.
- The 3.7:1 (1620 rpm) page did not load at the URL tried; omitted.
- Real speed is lower under load and at real battery voltage. Do not design at free speed. [J]

### 6.2 Motor line
T = T_stall (1 - w/w_free); I = I_free + (I_stall - I_free)(1 - w/w_free). Standard linear DC motor model. [J: textbook, no page cited here]

### 6.3 Mecanum kinematics (45 deg rollers)
With vx forward, vy left, w counter-clockwise, half-track l, half-wheelbase b, wheel radius R:
- FL = (vx - vy - (l+b) w)/R
- BL = (vx + vy - (l+b) w)/R
- BR = (vx - vy + (l+b) w)/R
- FR = (vx + vy + (l+b) w)/R

[F] Ryan Brott, *Mobile Robot Kinematics for FTC*, section 2.3: https://github.com/acmerobotics/road-runner/blob/master/doc/pdf/Mobile_Robot_Kinematics_for_FTC.pdf . WPILib implementation: https://docs.wpilib.org/en/stable/docs/software/kinematics-and-odometry/mecanum-drive-kinematics.html

**Caution**: gm0's version writes the turn term as 2 r_b, which equals (l+b) only for a square wheelbase. Use (l+b). [F for gm0's text, D for the comparison] https://gm0.org/en/latest/docs/software/concepts/kinematics.html

### 6.4 Flywheel exit speed
- Single wheel + static hood: V = w R / 2. Dual: V = (w1 R1 + w2 R2) / 2. [F, FRC 449 paper]
- [D] Ideal ceiling at 6000 rpm free speed: 72 mm wheel, 22.6 m/s surface, 11.3 m/s single; 96 mm wheel, 30.2 m/s surface, 15.1 m/s single. Real values are lower. Calibrate with a measured efficiency factor.

### 6.5 Projectile, no drag
[F] basis: https://en.wikipedia.org/wiki/Projectile_motion and http://hyperphysics.phy-astr.gsu.edu/hbase/traj.html
- y = x tan(a) - g x^2 / (2 v^2 cos^2(a))
- [D] v = sqrt( g x^2 / (2 cos^2(a) (x tan(a) - h)) ), valid only when x tan(a) > h (h = target height minus release height)
- [D] entry slope = 2h/x - tan(a). More negative = steeper descent.
- [D] flight time = x / (v cos(a)); needed for shoot-on-the-move lead.
- **Limits** [J]: perforated light balls have real drag and Magnus lift (backspin up, topspin down), so real shots deviate. Teams above use measured tables. No drag coefficient for POLLEN or NECTAR was found. [U]

---

## 7. Gaps

- [U] Finished, competing FTC dual-turret robot with documented results.
- [U] BIOBUZZ or DECODE custom 6WD, and X-drive with standard omni wheels.
- [U] Fold-out ball intake on a finished current-season robot.
- [U] Passive sorter accuracy or throughput.
- [U] POLLEN and NECTAR mass and drag. Weigh real ones; needed for any droop calculation.
- [U] CELL opening height above the floor: shown in manual figures, not in the text read here.
- REV Kickoff Concepts pages for DECODE and BIOBUZZ returned "page not found", so REV's launcher guidance (including a 115 mm wheel-to-hood figure seen in a search snippet) is not cited.
- Selection bias: teams that publish are not a random sample. Do not state "most teams use X" from this file.
