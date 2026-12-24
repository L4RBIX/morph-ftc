"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";

export const ENEL_LOW = "/models/enel-low.glb";
export const ENEL_FINE = "/models/enel-fine.glb";

/** 1 scene unit = 100 mm, for ENEL and for every concept mechanism. */
export const SCALE = 10;

export type EnelGroup = "drivetrain" | "intake" | "feed" | "turret" | "shooter" | "chassis";

/** Values the page animates. Read every frame, never stored in React state. */
export type EnelPose = {
  explode: number;
  /** Deploy arm: 0 = lowered as drawn in CAD, 1 = raised. */
  lift: number;
  turret: number;
  spin: number;
  /** Group kept at full strength; others recede. null = all equal. */
  focus: EnelGroup | null;
};

export const restPose = (): EnelPose => ({ explode: 0, lift: 0, turret: 0, spin: 0, focus: null });

/** Exploded offsets in metres, in the CAD frame: +x intake, +y up, ±z sides. */
const EXPLODE: Record<string, [number, number, number]> = {
  Wheel0: [-0.05, 0, -0.15],
  Wheel1: [0.03, 0, -0.15],
  Wheel2: [-0.05, 0, 0.15],
  Wheel3: [0.03, 0, 0.15],
  Deploy: [0.24, 0.02, 0],
  Shaft0: [0.14, 0.05, 0],
  Shaft1: [0.1, 0.1, 0],
  Shaft2: [0.085, 0.135, 0],
  Shaft3: [0.07, 0.17, 0],
  Shaft4: [0.055, 0.205, 0],
  Turret: [-0.05, 0.19, 0],
  Shaft5: [0, 0.14, 0],
  Shaft6: [-0.08, 0.05, 0.03],
  Shaft7: [-0.08, 0.05, -0.03],
};

const GROUP_OF: Record<string, EnelGroup> = {
  Wheel0: "drivetrain", Wheel1: "drivetrain", Wheel2: "drivetrain", Wheel3: "drivetrain",
  Deploy: "intake", Shaft0: "intake",
  Shaft1: "feed", Shaft2: "feed", Shaft3: "feed", Shaft4: "feed",
  Turret: "turret", Shaft6: "turret", Shaft7: "turret",
  Shaft5: "shooter",
  Chassis: "chassis",
};

/** Strength of the groups that are not being discussed. */
const GHOST = 0.045;

/** Node whose origin anchors each group's leader line. */
const ANCHORS: Record<EnelGroup, [string, [number, number, number]]> = {
  drivetrain: ["Wheel3", [0, 0, 0.03]],
  intake: ["Deploy", [0.14, -0.09, 0.05]],
  feed: ["Shaft3", [0, 0.02, 0]],
  turret: ["Turret", [0.07, 0.009, 0.03]],
  shooter: ["Shaft5", [0, 0.03, 0.02]],
  chassis: ["Chassis", [-0.15, 0.05, 0.17]],
};

function plateTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 144;
  const g = c.getContext("2d")!;
  g.fillStyle = "#183861";
  g.fillRect(0, 0, 512, 144);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "600 108px Geologica, Arial, sans-serif";
  g.fillText("32717", 256, 78);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

class EnelRig {
  readonly root = new THREE.Group();
  private nodes = new Map<string, THREE.Object3D>();
  private home = new Map<string, THREE.Vector3>();
  private ghosts = new Map<EnelGroup, THREE.MeshStandardMaterial[]>();
  private disposables: { dispose(): void }[] = [];
  private tmp = new THREE.Vector3();

  constructor(source: THREE.Object3D) {
    const model = source.clone(true);
    for (const name of Object.keys(GROUP_OF)) {
      const node = model.getObjectByName(name);
      if (!node) continue;
      this.nodes.set(name, node);
      this.home.set(name, node.position.clone());
    }
    // One material set per group, so a group can recede without touching the rest.
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const group = this.groupOf(o);
      const list = this.ghosts.get(group) ?? [];
      const src = o.material as THREE.MeshStandardMaterial;
      let mat = list.find((m) => m.name === src.name);
      if (!mat) {
        mat = src.clone();
        list.push(mat);
        this.ghosts.set(group, list);
        this.disposables.push(mat);
      }
      o.material = mat;
    });
    // Number plates: the CAD carries blank navy plates, the digits are applied here.
    const tex = plateTexture();
    const geo = new THREE.PlaneGeometry(0.135, 0.039);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.1 });
    this.disposables.push(tex, geo, mat);
    this.ghosts.get("chassis")?.push(mat);
    const chassis = this.nodes.get("Chassis");
    for (const s of [-1, 1]) {
      const plate = new THREE.Mesh(geo, mat);
      plate.position.set(-0.074, 0.055, 0.1842 * s);
      if (s < 0) plate.rotation.y = Math.PI;
      chassis?.add(plate);
    }
    this.root.add(model);
    this.root.scale.setScalar(SCALE);
  }

  private groupOf(o: THREE.Object3D): EnelGroup {
    for (let n: THREE.Object3D | null = o; n; n = n.parent) if (n.name in GROUP_OF) return GROUP_OF[n.name];
    return "chassis";
  }

  apply(p: EnelPose) {
    for (const [name, off] of Object.entries(EXPLODE)) {
      const node = this.nodes.get(name);
      const home = this.home.get(name);
      if (node && home) node.position.set(home.x + off[0] * p.explode, home.y + off[1] * p.explode, home.z + off[2] * p.explode);
    }
    const set = (n: string, axis: "y" | "z", v: number) => {
      const node = this.nodes.get(n);
      if (node) node.rotation[axis] = v;
    };
    set("Deploy", "z", p.lift * THREE.MathUtils.degToRad(71));
    set("Turret", "y", p.turret);
    set("Shaft6", "y", -4 * p.turret);
    set("Shaft7", "y", -4 * p.turret);
    for (let i = 0; i < 5; i++) set(`Shaft${i}`, "z", p.spin);
    set("Shaft5", "z", -2.2 * p.spin);
    for (const [group, mats] of this.ghosts) {
      const dim = p.focus !== null && p.focus !== group && !(p.focus === "turret" && group === "shooter");
      for (const m of mats) {
        const want = dim ? GHOST : 1;
        if (m.opacity === want) continue;
        m.opacity = THREE.MathUtils.lerp(m.opacity, want, 0.2);
        if (Math.abs(m.opacity - want) < 0.01) m.opacity = want;
        const clear = m.opacity < 1;
        if (m.transparent !== clear) {
          m.transparent = clear;
          m.depthWrite = !clear;
          m.needsUpdate = true;
        }
      }
    }
  }

  get settling() {
    for (const mats of this.ghosts.values()) for (const m of mats) if (m.opacity !== 1 && Math.abs(m.opacity - GHOST) > 0.001) return true;
    return false;
  }

  anchor = (id: string, out: THREE.Vector3) => {
    const a = ANCHORS[id as EnelGroup];
    const node = a && this.nodes.get(a[0]);
    if (!node) return false;
    out.copy(this.tmp.set(...a[1]));
    node.localToWorld(out);
    return true;
  };

  dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}

export type EnelProps = {
  pose: RefObject<EnelPose>;
  url?: string;
  position?: [number, number, number];
  rotationY?: number;
  onRig?: (anchor: EnelRig["anchor"]) => void;
};

export function Enel({ pose, url = ENEL_LOW, position = [0, 0, 0], rotationY = 0, onRig }: EnelProps) {
  const { scene } = useGLTF(url, false, true);
  const invalidate = useThree((s) => s.invalidate);
  const rig = useMemo(() => new EnelRig(scene), [scene]);
  useEffect(() => {
    onRig?.(rig.anchor);
    invalidate();
    return () => rig.dispose();
  }, [rig, onRig, invalidate]);
  useFrame(() => {
    rig.apply(pose.current);
    if (rig.settling) invalidate();
  });
  return (
    <group position={position} rotation-y={rotationY}>
      <primitive object={rig.root} />
    </group>
  );
}
