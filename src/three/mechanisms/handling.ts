import * as THREE from "three";
import { Mechanism, mix, NECTAR_R, POLLEN_R, seg, lin, type XYZ } from "../parts";

/* Sorting cycle: 0.0 enter, 0.2 measure, 0.4 decide, 0.6 separate, 0.8 clear. */

/** Rails spaced between the two ball diameters: POLLEN drops, NECTAR rolls on. */
export class PassiveSorter extends Mechanism {
  private pollen = this.kit.ball("pollen");
  private nectar = this.kit.ball("nectarBlue");
  view = { camera: [5.4, 4.6, 8.4] as XYZ, target: [0, 1.25, 0] as XYZ };
  private slope = -0.16;
  constructor() {
    super();
    const k = this.kit;
    this.root.add(this.pollen, this.nectar);
    const rails = new THREE.Group();
    // Clear gap 0.80 units: wider than 0.711 (POLLEN), narrower than 0.914 (NECTAR).
    for (const s of [-1, 1]) {
      const r = k.mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 20).rotateZ(Math.PI / 2), k.m.brass);
      r.position.z = s * 0.46;
      rails.add(r);
    }
    const bridge = k.box(1.7, 0.05, 0.8, k.m.brushed);
    bridge.position.set(-1.85, 0.02, 0);
    rails.add(bridge);
    rails.rotation.z = this.slope;
    this.part("rails", rails, [0, 1.75, 0], [0, 1.1, 0], [0.9, 0, 0.46]);
    const wall: [number, number][] = [[-2.8, 0], [2.8, 0], [2.8, 1.75], [2.3, 1.95], [-2.3, 2.75], [-2.8, 2.75]];
    const holes: [number, number, number][] = [[-2.2, 0.6, 0.22], [2.2, 0.6, 0.22], [-2.2, 1.6, 0.18]];
    const near = this.cover(k.plate(wall, 0.05, k.m.frame, holes));
    const far = k.plate(wall, 0.05, k.m.frame, holes);
    this.part("frame", far, [0, 0, -0.75], [0, 0, -0.7], [-2.2, 2.7, 0]);
    this.part("cover", near, [0, 0, 0.75], [0, 0, 1.5], [2.2, 1.9, 0]);
    const chute = k.plate([[-1.3, 0.75], [1.4, 0.2], [2.6, 0.2], [2.6, 0.15], [1.4, 0.15], [-1.3, 0.7]], 1.4, k.m.brushed);
    this.part("chute", chute, [0, 0, 0], [0, -0.8, 0.0], [1.6, 0.2, 0.7]);
    const tie = new THREE.Group();
    for (const [x, y] of [[-2.55, 0.25], [-2.55, 2.5], [2.6, 1.4]] as const) {
      const b = k.bar(1.5, 0.05, k.m.brass, 18);
      b.position.set(x, y, 0);
      tie.add(b);
    }
    this.root.add(tie);
  }
  private onRail(x: number, r: number) {
    // Height of a ball resting on two rails 0.46 either side of centre.
    return 1.75 + x * Math.tan(this.slope) + Math.sqrt(Math.max(0, (r + 0.06) ** 2 - 0.46 ** 2));
  }
  protected animate(p: number) {
    const px = mix(-2.5, -0.55, seg(p, 0, 0.42));
    const onBridge = 1.75 + px * Math.tan(this.slope) + 0.05 + POLLEN_R;
    const fall = seg(p, 0.42, 0.62);
    const roll = seg(p, 0.62, 0.95);
    if (fall < 1) this.pollen.position.set(px + fall * 0.3, mix(onBridge, 0.55 + POLLEN_R + 0.02, fall * fall), 0);
    else this.pollen.position.set(mix(-0.25, 2.2, roll), mix(0.93, 0.2 + POLLEN_R, Math.min(1, roll * 1.5)), 0);
    this.pollen.rotation.z = -px * 2.8 - roll * 6;
    const nx = mix(-2.5, 2.4, seg(p, 0.12, 0.9));
    const bridgeY = 1.75 + nx * Math.tan(this.slope) + 0.05 + NECTAR_R;
    const railY = this.onRail(nx, NECTAR_R);
    this.nectar.position.set(nx - 0.92 * (1 - seg(p, 0.1, 0.3)), mix(bridgeY, railY, seg(nx, -1.2, -0.8)), 0);
    this.nectar.rotation.z = -nx * 2.2;
  }
}

/** Colour or size sensor plus a servo flap. */
export class ActiveSorter extends Mechanism {
  private pollen = this.kit.ball("pollen");
  private nectar = this.kit.ball("nectarBlue");
  private flap = new THREE.Group();
  private beam: THREE.Mesh;
  view = { camera: [5.2, 5.6, 8.0] as XYZ, target: [0.1, 1.0, 0] as XYZ };
  constructor() {
    super();
    const k = this.kit;
    this.root.add(this.pollen, this.nectar);
    const floor = k.plate([[-2.7, 0], [2.7, 0], [2.7, 0.05], [-2.7, 0.05]], 3.3, k.m.brushed);
    this.part("floor", floor, [0, 0.55, 0], [0, -0.7, 0], [-1.6, 0.05, 1.6]);
    const wallAt = (pts: XYZ[], id: string, ex: XYZ, cover = false) => {
      const g = new THREE.Group();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]);
        const w = k.box(a.distanceTo(b) + 0.04, 0.8, 0.05, k.m.frame);
        w.position.copy(a).add(b).multiplyScalar(0.5);
        w.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
        if (cover) this.cover(w);
        g.add(w);
      }
      this.part(id, g, [0, 1.0, 0], ex, [0, 0.4, 1.0]);
    };
    wallAt([[-2.7, 0, 0.56], [-0.4, 0, 0.56], [1.1, 0, 1.6], [2.7, 0, 1.6]], "cover", [0, 0, 1.2], true);
    wallAt([[-2.7, 0, -0.56], [-0.4, 0, -0.56], [1.1, 0, -1.6], [2.7, 0, -1.6]], "guide", [0, 0, -1.0]);
    const split = k.plate([[1.0, -0.4], [2.7, -0.4], [2.7, 0.4], [1.0, 0.4]], 0.05, k.m.frame);
    this.root.add(split);
    split.position.set(0, 1.0, 0);
    const blade = k.box(1.35, 0.7, 0.05, k.m.brass);
    blade.position.x = -0.68;
    const post = k.bar(0.95, 0.06, k.m.brushed, 18);
    post.rotation.x = Math.PI / 2;
    this.flap.add(blade, post);
    this.part("flap", this.flap, [1.0, 1.0, 0], [0, 1.2, 0], [-0.7, 0.3, 0]);
    const servo = k.servo();
    servo.rotation.x = -Math.PI / 2;
    this.part("servo", servo, [0.9, 1.72, 0], [0, 1.9, 0], [0.1, 0.1, 0.1]);
    const sensor = new THREE.Group();
    sensor.add(k.box(0.36, 0.05, 0.26, k.m.housing));
    const eye = k.bar(0.06, 0.05, k.m.lens, 18);
    eye.rotation.x = Math.PI / 2;
    eye.position.y = -0.04;
    const cone = new THREE.ConeGeometry(0.3, 0.62, 28, 1, true);
    this.beam = k.mesh(cone, k.m.signal);
    this.beam.position.y = -0.36;
    sensor.add(eye, this.beam);
    const arch = k.plate([[-0.7, -0.05], [-0.62, 0.82], [0.62, 0.82], [0.7, -0.05], [0.62, -0.05], [0.56, 0.75], [-0.56, 0.75], [-0.62, -0.05]], 0.12, k.m.frame);
    arch.rotation.y = Math.PI / 2;
    arch.position.y = -0.76;
    sensor.add(arch);
    this.part("sensor", sensor, [-1.25, 2.0, 0], [-0.3, 1.1, 0], [0, 0.1, 0]);
  }
  protected animate(p: number) {
    // POLLEN passes first; the flap then swings for own NECTAR.
    const y = 0.6;
    const pu = seg(p, 0, 0.55);
    const px = mix(-2.4, 2.35, pu);
    this.pollen.position.set(px, y + POLLEN_R, mix(0, 0.82, seg(px, -0.3, 1.2)));
    this.pollen.rotation.z = -px * 2.8;
    const nu = p < 0.42 ? 0.24 * seg(p, 0.12, 0.42) : p < 0.6 ? 0.24 : 0.24 + 0.76 * seg(p, 0.6, 0.98);
    const nx = mix(-2.35, 2.3, nu) - 0.75 * (1 - seg(p, 0.1, 0.36));
    this.nectar.position.set(nx, y + NECTAR_R, mix(0, -0.82, seg(nx, -0.3, 1.2)));
    this.nectar.rotation.z = -nx * 2.2;
    this.flap.rotation.y = mix(0.38, -0.38, seg(p, 0.46, 0.6));
    this.beam.visible = p < 0.6;
  }
}

/* Feeding cycle: 0.0 load, 0.2 queue, 0.4 ready, 0.6 release, 0.8 advance. */

/** Four balls in a line on powered rollers, first in, first out. */
export class SerialFeed extends Mechanism {
  private balls = [0, 1, 2, 3, 4].map(() => this.kit.ball());
  private rollers = [0, 1, 2, 3].map(() => this.kit.roller(1.5, 0.27, [-0.16, 0.16], 0.2));
  private gate = new THREE.Group();
  view = { camera: [5.6, 3.8, 8.4] as XYZ, target: [0, 1.55, 0] as XYZ };
  private dir = new THREE.Vector3(-0.86, 0.51, 0).normalize();
  private s0 = new THREE.Vector3(1.75, 0.75, 0);
  constructor() {
    super();
    const k = this.kit;
    this.root.add(...this.balls);
    const side: [number, number][] = [[2.5, 0.1], [2.6, 0.7], [-0.9, 3.0], [-2.3, 3.2], [-2.3, 0.1]];
    const holes: [number, number, number][] = [[-1.7, 0.7, 0.24], [-0.8, 0.7, 0.24], [0.1, 0.6, 0.2], [-1.7, 1.6, 0.24]];
    const near = this.cover(k.plate(side, 0.05, k.m.frame, holes));
    const far = k.plate(side, 0.05, k.m.frame, holes);
    this.part("frame", far, [0, 0, -0.62], [0, 0, -0.6], [-1.6, 3.0, 0]);
    this.part("cover", near, [0, 0, 0.62], [0, 0, 1.4], [-1.9, 0.6, 0]);
    const n = new THREE.Vector3(0.51, 0.86, 0);
    const slab = k.box(4.4, 0.05, 1.15, k.m.brushed);
    slab.rotation.z = Math.atan2(this.dir.y, this.dir.x) + Math.PI;
    const mid = this.s0.clone().addScaledVector(this.dir, 1.75).addScaledVector(n, -POLLEN_R - 0.03);
    this.part("path", slab, mid.toArray() as XYZ, [-0.4, -0.75, 0], [1.4, 0, 0.5]);
    this.rollers.forEach((r, i) => {
      const c = this.s0.clone().addScaledVector(this.dir, 0.36 + i * 0.86).addScaledVector(n, POLLEN_R + 0.24);
      this.part(i === 1 ? "rollers" : `roller${i}`, r, c.toArray() as XYZ, [0.45, 0.8, 0], [0, 0.27, 0.2]);
    });
    this.gate.add(k.box(0.05, 0.62, 0.7, k.m.brass));
    const gatePos = this.s0.clone().addScaledVector(this.dir, 3.62);
    this.gate.rotation.z = Math.atan2(this.dir.y, this.dir.x);
    this.part("gate", this.gate, gatePos.toArray() as XYZ, [-0.6, 0.7, 0], [0, 0.3, 0.3]);
  }
  protected animate(p: number) {
    const pitch = 0.78;
    const load = seg(p, 0, 0.36);
    const out = seg(p, 0.62, 0.8);
    const adv = seg(p, 0.8, 1);
    this.balls.forEach((b, i) => {
      // i = 0 leaves first. Ball 4 waits outside: the robot already holds four.
      const slot = 3.2 - i * pitch;
      const d = i === 0 ? slot + out * 1.9 : mix(slot - 2.2, slot, seg(load, i * 0.05, 1)) + adv * pitch;
      if (i === 0) b.position.copy(this.s0).addScaledVector(this.dir, mix(1.6, 3.2, load) + out * 1.9);
      else b.position.copy(this.s0).addScaledVector(this.dir, d);
      b.visible = i < 4 && d > -0.9 && !(i === 0 && out >= 0.995);
      b.rotation.z = d * 2.8;
    });
    const drive = load * 7 + out * 6 + adv * 4;
    this.rollers.forEach((r) => (r.rotation.z = -drive));
    const gate = this.parts.find((q) => q.id === "gate")!.node;
    gate.position.y += 0.75 * seg(p, 0.52, 0.62) * (1 - seg(p, 0.8, 0.88));
  }
}

/** Rotary magazine: four pockets, any ball can be brought to the exit. */
export class IndexedFeed extends Mechanism {
  private drum = new THREE.Group();
  private balls = [this.kit.ball("pollen"), this.kit.ball("pollen"), this.kit.ball("nectarBlue"), this.kit.ball("pollen")];
  private kicker = this.kit.roller(0.5, 0.26, [0], 0.3);
  view = { camera: [4.6, 6.4, 7.4] as XYZ, target: [0, 1.05, 0] as XYZ };
  constructor() {
    super();
    const k = this.kit;
    const R = 1.62;
    const floor = k.disc(R, 0.05, k.m.brushed, 0.1);
    floor.geometry.rotateX(Math.PI / 2);
    this.part("floor", floor, [0, 0.55, 0], [0, -0.7, 0], [1.1, 0.05, 1.1]);
    // Curved outer wall with an exit slot.
    const wall = k.mesh(new THREE.CylinderGeometry(R, R, 0.95, 72, 1, true, 0.35, Math.PI * 2 - 0.9), k.m.clear);
    this.part("wall", wall, [0, 1.05, 0], [0, 0, 0], [-1.1, 0.45, 1.1]);
    const hub = k.bar(1.0, 0.24, k.m.brass, 30);
    hub.rotation.x = Math.PI / 2;
    this.drum.add(hub);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const fin = k.box(1.28, 0.62, 0.05, k.m.frame);
      fin.position.set(Math.cos(a) * 0.86, 0, Math.sin(a) * 0.86);
      fin.rotation.y = -a;
      this.drum.add(fin);
    }
    this.part("drum", this.drum, [0, 1.05, 0], [0, 1.4, 0], [0, 0.5, 0]);
    this.balls.forEach((b) => this.drum.add(b));
    const motor = k.motor(0.9, 0.18);
    motor.rotation.x = -Math.PI / 2;
    this.part("motor", motor, [0, 0.12, 0], [0, -1.4, 0], [0.18, 0, 0]);
    this.kicker.rotation.y = Math.PI / 2;
    this.part("kicker", this.kicker, [0, 1.72, 1.5], [0, 0.8, 0.8], [0, 0.26, 0]);
    const legs = new THREE.Group();
    for (const a of [0.8, 2.4, 3.9, 5.5]) {
      const post = k.bar(0.55, 0.05, k.m.brass, 16);
      post.rotation.x = Math.PI / 2;
      post.position.set(Math.cos(a) * 1.4, 0.27, Math.sin(a) * 1.4);
      legs.add(post);
    }
    this.root.add(legs);
  }
  protected animate(p: number) {
    // Quarter-turn to queue, half-turn to bring the chosen NECTAR to the exit (+z).
    const a = mix(0, Math.PI / 2, seg(p, 0.05, 0.22)) + mix(0, Math.PI / 2, seg(p, 0.34, 0.56)) + mix(0, Math.PI / 2, seg(p, 0.82, 1));
    this.drum.rotation.y = a;
    const out = seg(p, 0.6, 0.8);
    this.balls.forEach((b, i) => {
      const th = (i * Math.PI) / 2 + Math.PI / 2;
      const r = i === 2 ? POLLEN_R : POLLEN_R;
      let rad = 0.98;
      if (i === 2) rad += out * 2.1;
      // Exit is at world +z once the drum has turned half a revolution.
      b.position.set(Math.cos(th) * rad, (i === 2 ? NECTAR_R : r) - 0.45, Math.sin(th) * rad);
      b.visible = !(i === 2 && out >= 0.995);
      b.rotation.x = -out * (i === 2 ? 5 : 0);
    });
    this.kicker.rotation.x = p > 0.55 && p < 0.82 ? lin(p, 0.55, 0.82) * 14 : 0;
  }
}

/** Intake hands straight to the shooter: no storage. */
export class DirectFeed extends Mechanism {
  private ball = this.kit.ball();
  private next = this.kit.ball();
  private front = this.kit.roller(1.7, 0.38, [-0.45, 0, 0.45]);
  private mid = this.kit.roller(1.5, 0.3, [-0.2, 0.2]);
  private wheel = this.kit.flywheel(0.48, 0.34);
  view = { camera: [5.6, 3.6, 8.6] as XYZ, target: [0, 1.45, 0] as XYZ };
  constructor() {
    super();
    const k = this.kit;
    this.root.add(this.ball, this.next);
    const side: [number, number][] = [[1.9, 0.1], [2.0, 0.55], [1.2, 1.5], [0.2, 2.7], [-0.9, 3.0], [-1.6, 2.4], [-1.6, 0.1]];
    const holes: [number, number, number][] = [[-1.0, 0.6, 0.24], [-0.2, 0.5, 0.2], [-1.0, 1.4, 0.2]];
    const near = this.cover(k.plate(side, 0.05, k.m.frame, holes));
    this.part("frame", k.plate(side, 0.05, k.m.frame, holes), [0, 0, -0.75], [0, 0, -0.6], [-1.2, 2.6, 0]);
    this.part("cover", near, [0, 0, 0.75], [0, 0, 1.4], [-1.2, 0.8, 0]);
    this.part("roller", this.front, [1.35, 1.02, 0], [0.9, 0.5, 0], [0, 0.38, 0.4]);
    this.part("transfer", this.mid, [0.55, 1.75, 0], [0.6, 0.9, 0], [0, 0.3, 0.2]);
    this.part("flywheel", this.wheel, [-0.35, 1.75, 0], [-0.5, 1.4, 0], [0, 0.48, 0.17]);
    const guide = k.plate([[1.75, 0.02], [1.2, 0.08], [0.6, 0.32], [0.1, 0.62], [0.13, 0.66], [0.62, 0.37], [1.2, 0.13], [1.75, 0.06]], 1.4, k.m.brushed);
    this.part("path", guide, [0, 0, 0], [0.2, -0.8, 0], [0.6, 0.35, 0.7]);
  }
  protected animate(p: number) {
    const pts: XYZ[] = [[2.9, 0.36, 0], [1.5, 0.42, 0], [1.05, 0.6, 0], [0.5, 1.02, 0], [0.2, 1.3, 0], [0.46, 1.95, 0], [0.18, 2.42, 0], [-0.35, 2.58, 0], [-1.6, 2.9, 0], [-3.0, 3.35, 0]];
    const u = 0.34 * seg(p, 0, 0.3) + 0.1 * seg(p, 0.3, 0.6) + 0.56 * lin(p, 0.6, 0.84);
    const f = Math.min(pts.length - 1.001, u * (pts.length - 1));
    const i = Math.floor(f);
    this.ball.position.set(...pts[i]).lerp(new THREE.Vector3(...pts[i + 1]), f - i);
    this.ball.rotation.z = u * 16;
    this.ball.visible = p < 0.845;
    this.next.position.set(mix(4.2, 2.9, seg(p, 0.8, 1)), POLLEN_R, 0);
    this.next.rotation.z = -this.next.position.x * 2.8;
    this.front.rotation.z = p * 26;
    this.mid.rotation.z = p * 24;
    this.wheel.rotation.z = -p * 60;
  }
}
