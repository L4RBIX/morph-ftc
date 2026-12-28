import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/** Parsed models kept in memory. Going back to a robot is instant; the fifth one pushes the oldest out. */
const KEEP = 4;
const cache = new Map<string, Promise<THREE.Group>>();
let loader: GLTFLoader | null = null;

const free = (scene: THREE.Object3D) =>
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.dispose();
  });

export function loadRobot(url: string, onProgress?: (share: number) => void): Promise<THREE.Group> {
  const known = cache.get(url);
  if (known) {
    // Most recently used moves to the end.
    cache.delete(url);
    cache.set(url, known);
    return known;
  }
  loader ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const job = loader.loadAsync(url, (e) => e.total && onProgress?.(e.loaded / e.total)).then((g) => g.scene as THREE.Group);
  job.catch(() => {
    if (cache.get(url) === job) cache.delete(url);
  });
  cache.set(url, job);
  for (const [old, scene] of cache) {
    if (cache.size <= KEEP) break;
    cache.delete(old);
    scene.then(free, () => {});
  }
  return job;
}

/** Drops the GPU copies. The parsed model stays in the cache and is uploaded again if the robot comes back. */
export const releaseGpu = free;
