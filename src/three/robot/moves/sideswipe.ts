import type { Motion, RobotSetup } from "./common";

export const setup: RobotSetup = { cut: 0, covers: { nodes: [], cut: 1 }, pins: {} };
export const motion: Motion = { balls: [], pose: () => {} };
