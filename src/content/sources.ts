/** Every external source cited on the site. Links were opened on `CHECKED`. */
export const CHECKED = "2026-12-25";
export const MANUAL_VERSION = "TU15, 24 Dec 2026";

export type Source = { title: string; by: string; url: string; kind: "rules" | "team" | "reference" | "vendor" | "ours" };

const CD = "https://www.chiefdelphi.com/t/";
const EV = `${CD}ftc-14343-escape-velocity-biobuzz-build-thread/524080/`;
const GH = `${CD}ftc-17134-ghosttt-build-thread-open-alliance-2026-27/523966/`;
const WR = `${CD}ftc-12862-build-thread-2025-decode/505789/`;

export const SOURCES = {
  manual: { title: "BIOBUZZ Competition Manual", by: "FIRST", url: "https://ftc-resources.firstinspires.org/ftc/game/manual", kind: "rules" },
  "field-check": { title: "Field Acceptance Checklist 26-27.3", by: "FIRST", url: "https://ftc-resources.firstinspires.org/ftc/archive/2027/field/field-check", kind: "rules" },
  qa: { title: "Official Team Q&A", by: "FIRST", url: "https://ftc.game/qa", kind: "rules" },
  ip: { title: "Trademark and copyright policy", by: "FIRST", url: "https://www.firstinspires.org/hubfs/web/about/policy/ip-policy-trademarks-copyrighted-materials-first-lego.pdf", kind: "rules" },
  andymark: { title: "BIOBUZZ scoring elements", by: "AndyMark", url: "https://andymark.com/products/biobuzz-scoring-elements", kind: "vendor" },
  enel: { title: "ENEL v1 v11, team CAD assembly", by: "ThunderBolts 32717", url: "", kind: "ours" },
  raptors: { title: "Robot page: fixed shooter to turret", by: "FTC 28395 Pixel Raptors", url: "https://pixelraptors.pages.dev/robot", kind: "team" },
  "ghosttt-17": { title: "Build thread, scrimmage report", by: "FTC 17134 Ghosttt!", url: `${GH}17`, kind: "team" },
  "ghosttt-8": { title: "Build thread, screws and swerve", by: "FTC 17134 Ghosttt!", url: `${GH}8`, kind: "team" },
  "ghosttt-16": { title: "Build thread, swerve to mecanum", by: "FTC 17134 Ghosttt!", url: `${GH}16`, kind: "team" },
  eclipse: { title: "Penumbra code and README", by: "FTC 11138 Robo Eclipse", url: "https://github.com/FelixYBW/FTC11138", kind: "team" },
  explorer: { title: "Explorer, public CAD", by: "FTC 16010 Astra Machina", url: "https://roboftc.github.io/robots/explorer.html", kind: "team" },
  "ri3d-biobuzz": { title: "BIOBUZZ Robot in 3 Days, public CAD", by: "FTC 16010 Astra Machina", url: "https://roboftc.github.io/robots/2astrari3d.html", kind: "team" },
  "ri3d-decode": { title: "DECODE Robot in 3 Days, public CAD", by: "FTC 16010 Astra Machina", url: "https://roboftc.github.io/robots/astrari3d.html", kind: "team" },
  sideswipe: { title: "Sideswipe, robot pages", by: "FTC 24310 EXOROS", url: "https://adriancontras.dev/", kind: "team" },
  cameron: { title: "Build thread, first event with swerve", by: "FTC 37081 Cameron Robotics", url: `${CD}cameron-robotics-37081-biobuzz-2026-2027-build-thread/525091/5`, kind: "team" },
  perpetuum: { title: "DECODE code, README", by: "FTC 17870 Perpetuum Mobile", url: "https://github.com/Perpetuum-Mobile-FTC/Decode/blob/main/TeamCode/README.md", kind: "team" },
  cypher: { title: "Cypher, public CAD", by: "FTC 23511 Seattle Solvers", url: "https://roboftc.github.io/robots/cypher.html", kind: "team" },
  "ev-bounce": { title: "Build thread, bounce-out count", by: "FTC 14343 Escape Velocity", url: `${EV}12`, kind: "team" },
  "ev-dual": { title: "Build thread, why not two turrets", by: "FTC 14343 Escape Velocity", url: `${EV}26`, kind: "team" },
  "ev-sizes": { title: "Build thread, one shooter for two sizes", by: "FTC 14343 Escape Velocity", url: `${EV}27`, kind: "team" },
  "ev-card": { title: "Build thread, possession yellow card", by: "FTC 14343 Escape Velocity", url: `${EV}31`, kind: "team" },
  "ev-meet": { title: "Build thread, first league meet", by: "FTC 14343 Escape Velocity", url: `${EV}32`, kind: "team" },
  green: { title: "BIOBUZZ content thread, reveal description", by: "FTC 12736 Electric Mayhem Green", url: `${CD}fun-ftc-biobuzz-content-thread/524050/22`, kind: "team" },
  mercenary: { title: "Pollen and Nectar Dual Turrets (video title)", by: "FTC 17011 Mercenary Robotics", url: "https://www.youtube.com/shorts/PBvupSeBTzY", kind: "team" },
  tigerbots: { title: "2026 CAD and code release", by: "FRC 9072 TigerBots", url: `${CD}team-9072-tigerbots-2026-cad-and-code-release/521421`, kind: "team" },
  "waldon-angle": { title: "Build thread, 55 degree launcher", by: "FTC 12862 Waldon Robotics", url: `${WR}10`, kind: "team" },
  "waldon-ramp": { title: "Build thread, spindexer to ramp", by: "FTC 12862 Waldon Robotics", url: `${WR}36`, kind: "team" },
  "waldon-roller": { title: "Build thread, slipping roller", by: "FTC 12862 Waldon Robotics", url: `${WR}17`, kind: "team" },
  hero: { title: "Robots page", by: "FTC 26463 H.E.R.O.", url: "https://herorobotics.netlify.app/robots", kind: "team" },
  "proto-compression": { title: "Build thread, compression test", by: "FTC 12527 Prototype", url: `${CD}ftc-12527-prototype-2026-build-thread/506197/22`, kind: "team" },
  "proto-colour": { title: "Build thread, colour sensor method", by: "FTC 12527 Prototype", url: `${CD}ftc-12527-prototype-2026-build-thread/506197`, kind: "team" },
  "proto-flower": { title: "BIOBUZZ test robot, open CAD", by: "FTC 12527 and 16095", url: `${CD}ftc-12527-16095-build-thread-2027-biobuzz/525608/4`, kind: "team" },
  white: { title: "2025-26 DECODE build thread", by: "FTC 12737 Electric Mayhem White", url: `${CD}ftc-12737-2025-26-decode-build-thread/505298/14`, kind: "team" },
  "white-two": { title: "2026-27 build thread, one path per ball", by: "FTC 12737 Electric Mayhem White", url: `${CD}12737-2026-2027-season-build-thread-biobuzz/524059/10`, kind: "team" },
  emu: { title: "Compliant wheel tests", by: "FTC 4729 EMU Robotics", url: `${CD}emu-robotics-ftc/506276/2`, kind: "team" },
  "emu-index": { title: "Rotary indexer design", by: "FTC 4729 EMU Robotics", url: `${CD}emu-robotics-ftc/506276/5`, kind: "team" },
  snowrover: { title: "Snow Rover 2 project page", by: "FTC 26581 Tundra Tech", url: "https://blueprint.hackclub.com/projects/1302", kind: "team" },
  "gm0-intake": { title: "Types of intakes", by: "Game Manual 0", url: "https://gm0.org/en/latest/docs/common-mechanisms/active-intake/types-of-intakes.html", kind: "reference" },
  "gm0-transfer": { title: "Transfer types", by: "Game Manual 0", url: "https://gm0.org/en/latest/docs/common-mechanisms/transfers/transfer-types.html", kind: "reference" },
  "gm0-turret": { title: "Full turret", by: "Game Manual 0", url: "https://gm0.org/en/latest/docs/common-mechanisms/turrets/full-turret.html", kind: "reference" },
  "gm0-holonomic": { title: "Holonomic drivetrains", by: "Game Manual 0", url: "https://gm0.org/en/latest/docs/common-mechanisms/drivetrains/holonomic.html", kind: "reference" },
  "gm0-tank": { title: "Tank drivetrains", by: "Game Manual 0", url: "https://gm0.org/en/latest/docs/common-mechanisms/drivetrains/tank.html", kind: "reference" },
  strafer: { title: "Strafer Chassis Kit V5", by: "goBILDA", url: "https://www.gobilda.com/strafer-chassis-kit-v5/", kind: "vendor" },
  "gobilda-starter": { title: "2026-27 StarterBot resource guide", by: "goBILDA", url: "https://www.gobilda.com/ftc-starter-bot-resource-guide-2026-2027-season/", kind: "vendor" },
  "gobilda-5203": { title: "5203 Series Yellow Jacket motor data", by: "goBILDA", url: "https://gobilda.com/5203-series-yellow-jacket-motor-1-1-ratio-24mm-length-8mm-rex-shaft-6000-rpm-3-3-5v-encoder", kind: "vendor" },
  "rev-starter": { title: "2025-26 DUO StarterBot guide", by: "REV Robotics", url: "https://www.revrobotics.com/content/technical-resources/DUO/FTC-Kickoff-Concepts/2025-26/2025-26_REV_DUO_FTC_Starter_Bot_Build_Guide.pdf", kind: "vendor" },
  "rev-colour": { title: "Color Sensor V3 specifications", by: "REV Robotics", url: "https://docs.revrobotics.com/rev-crossover-products/sensors/color-sensor/specs", kind: "vendor" },
  kinematics: { title: "Mobile Robot Kinematics for FTC", by: "Ryan Brott", url: "https://github.com/acmerobotics/road-runner/blob/master/doc/pdf/Mobile_Robot_Kinematics_for_FTC.pdf", kind: "reference" },
  "flywheel-paper": { title: "Flywheel calculations", by: "FRC 449 Blair Robot Project", url: "https://robot.mbhs.edu/media/whitepapers/2026/flywheel-calculations-latest.pdf", kind: "reference" },
  projectile: { title: "Trajectories", by: "HyperPhysics", url: "http://hyperphysics.phy-astr.gsu.edu/hbase/traj.html", kind: "reference" },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
