import type { Mechanism } from "../parts";
import type { ArchitectureId } from "@/content/types";

/** Each mechanism family is its own chunk, loaded when a page needs it. */
export const loadMechanism: Record<ArchitectureId, () => Promise<Mechanism>> = {
  "fixed-shooter": async () => new (await import("./shooters")).FixedShooter(),
  "single-turret": async () => new (await import("./shooters")).SingleTurret(),
  "dual-turret": async () => new (await import("./shooters")).DualTurret(),
  "adjustable-hood": async () => new (await import("./shooters")).AdjustableHood(),
  "roller-intake": async () => new (await import("./intakes")).RollerIntake(),
  "deployable-intake": async () => new (await import("./intakes")).DeployableIntake(),
  "flower-intake": async () => new (await import("./intakes")).FlowerIntake(),
  "passive-sorting": async () => new (await import("./handling")).PassiveSorter(),
  "active-sorting": async () => new (await import("./handling")).ActiveSorter(),
  "serial-feed": async () => new (await import("./handling")).SerialFeed(),
  "indexed-feed": async () => new (await import("./handling")).IndexedFeed(),
  "direct-feed": async () => new (await import("./handling")).DirectFeed(),
  mecanum: async () => new (await import("./drives")).MecanumDrive(),
  tank: async () => new (await import("./drives")).TankDrive(),
  swerve: async () => new (await import("./drives")).SwerveDrive(),
};
