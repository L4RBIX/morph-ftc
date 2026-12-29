// Standalone orthographic inspection of the same geometry code as the player.
// The temporary page and its module graph stay in this browser process.
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { chromium } from "@playwright/test";

const ts = (f) => stripTypeScriptTypes(readFileSync(f, "utf8"));
const routes = {
  "/pieces.js": ts("src/lib/gamePieces.ts"),
  "/geometry.js": ts("src/three/gamePieces.ts").replace("@/lib/gamePieces", "./pieces.js").replace('"three"', '"./three.module.js"'),
  "/three.module.js": readFileSync("node_modules/three/build/three.module.js", "utf8"),
  "/three.core.js": readFileSync("node_modules/three/build/three.core.js", "utf8"),
};
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 490 } });
  await page.route("https://morph.invalid/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") return route.fulfill({ contentType: "text/html", body: `
      <meta charset="utf-8"><style>
      body{margin:0;background:#e7e5df;color:#1b1b19;font:21px Helvetica,sans-serif}
      header{font-size:29px;letter-spacing:-1px;margin:25px 35px 0;padding-bottom:16px;border-bottom:1px solid #bfbbb2}
      small{float:right;font-size:18px;margin-top:9px;letter-spacing:0;color:#585550}
      footer{display:grid;grid-template-columns:repeat(4,1fr);text-align:center}
      span{display:block;color:#585550;font-size:17px;margin-top:6px}
      </style>
      <header>MORPH  /  BIOBUZZ <small>Educational geometry · common scale</small></header>
      <canvas></canvas>
      <footer>
      <div>POLLEN<span>Ø 71.12 mm</span></div>
      <div>Red NECTAR<span>Ø 91.44 mm</span></div>
      <div>Blue NECTAR<span>Ø 91.44 mm</span></div>
      <div>POLLEN section<span>1.778 mm wall</span></div>
      </footer>` });
    return routes[path] ? route.fulfill({ contentType: "text/javascript", body: routes[path] }) : route.abort();
  });
  await page.goto("https://morph.invalid/");
  const stats = await page.evaluate(async () => {
    const THREE = await import("/three.module.js");
    const { PieceLibrary, pieceMaterial } = await import("/geometry.js");
    const close = new PieceLibrary(), distant = new PieceLibrary("robot");
    const render = new THREE.WebGLRenderer({ canvas: document.querySelector("canvas"), antialias: true, alpha: true, preserveDrawingBuffer: true });
    render.setSize(1400, 320);
    render.localClippingEnabled = true;
    const scene = new THREE.Scene();
    const h = 320 / 280 / 2;
    const camera = new THREE.OrthographicCamera(-2.5, 2.5, h, -h, 0.1, 20);
    camera.position.set(0, 0, 6);
    const light = new THREE.DirectionalLight("#fff9ed", 2.3);
    light.position.set(-3, 6, 4);
    const back = new THREE.DirectionalLight("#edf4ff", 2.5);
    back.position.set(5, 3, -2);
    scene.add(light, back, new THREE.HemisphereLight("#ffffff", "#eee9dc", 1.65));
    const pieces = ["pollen", "nectarRed", "nectarBlue", "pollen"];
    pieces.forEach((kind, index) => {
      const material = pieceMaterial(kind);
      const ball = new THREE.Mesh(close.geometry(kind), material);
      ball.position.x = (index - 1.5) * 1.25;
      ball.rotation.set(0.25, 0.11, 0.12);
      if (index === 3) material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(-0.7, 0.1, -1).normalize(), 0.7 * ball.position.x / Math.sqrt(1.5))];
      scene.add(ball);
    });
    render.render(scene, camera);
    return pieces.slice(0, 3).map((kind) => [kind, close.geometry(kind).index.count/3, distant.geometry(kind).index.count/3]);
  });
  console.table(stats);
  await page.screenshot({ path: "docs/fidelity/game-pieces.png" });
} finally {
  await browser.close();
}
