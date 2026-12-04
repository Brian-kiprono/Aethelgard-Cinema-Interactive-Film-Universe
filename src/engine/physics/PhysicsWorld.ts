import RAPIER from '@dimforge/rapier3d-compat';

let rapierReadyPromise: Promise<void> | null = null;

export function ensureRapierInitialized(): Promise<void> {
  if (!rapierReadyPromise) {
    rapierReadyPromise = RAPIER.init();
  }
  return rapierReadyPromise;
}

export interface DynamicPropSync {
  body: RAPIER.RigidBody;
  tag: string;
}

export class WorldPhysicsSimulation {
  public world: RAPIER.World;
  public playerBody: RAPIER.RigidBody;
  public playerCollider: RAPIER.Collider;
  public characterController: RAPIER.KinematicCharacterController;
  private taggedColliders: Map<string, RAPIER.Collider[]> = new Map();
  private verticalVelocity = 0;
  private grounded = false;

  constructor(spawnPosition: [number, number, number]) {
    this.world = new RAPIER.World({ x: 0, y: -18, z: 0 });

    // Ground floor plane collider (large safe exploration apron)
    const groundDesc = RAPIER.ColliderDesc.cuboid(65, 0.5, 65).setTranslation(0, -0.5, 0);
    this.world.createCollider(groundDesc);

    // Outer natural perimeter invisible boundary walls so the player never falls off the world
    this.addStaticBox([0, 6, -48], [50, 12, 1]);
    this.addStaticBox([0, 6, 48], [50, 12, 1]);
    this.addStaticBox([-48, 6, 0], [1, 12, 50]);
    this.addStaticBox([48, 6, 0], [1, 12, 50]);

    // Player kinematic body + capsule collider
    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
      spawnPosition[0],
      spawnPosition[1],
      spawnPosition[2],
    );
    this.playerBody = this.world.createRigidBody(bodyDesc);
    const colDesc = RAPIER.ColliderDesc.capsule(0.55, 0.35);
    this.playerCollider = this.world.createCollider(colDesc, this.playerBody);

    this.characterController = this.world.createCharacterController(0.05);
    this.characterController.enableAutostep(0.55, 0.35, true);
    this.characterController.enableSnapToGround(0.4);
    this.characterController.setMaxSlopeClimbAngle((48 * Math.PI) / 180);
  }

  public addStaticBox(
    center: [number, number, number],
    halfExtents: [number, number, number],
    tag?: string,
  ): RAPIER.Collider {
    const desc = RAPIER.ColliderDesc.cuboid(halfExtents[0], halfExtents[1], halfExtents[2]).setTranslation(
      center[0],
      center[1],
      center[2],
    );
    const collider = this.world.createCollider(desc);
    if (tag) {
      const list = this.taggedColliders.get(tag) || [];
      list.push(collider);
      this.taggedColliders.set(tag, list);
    }
    return collider;
  }

  public addDynamicBox(
    center: [number, number, number],
    halfExtents: [number, number, number],
    mass = 4,
  ): RAPIER.RigidBody {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(center[0], center[1], center[2])
      .setLinearDamping(1.2)
      .setAngularDamping(1.5);
    const body = this.world.createRigidBody(bodyDesc);
    const colDesc = RAPIER.ColliderDesc.cuboid(halfExtents[0], halfExtents[1], halfExtents[2]).setDensity(
      mass,
    );
    this.world.createCollider(colDesc, body);
    return body;
  }

  public unlockZoneBarrier(zoneId: string): void {
    const colliders = this.taggedColliders.get(zoneId);
    if (!colliders) return;
    for (const col of colliders) {
      this.world.removeCollider(col, true);
    }
    this.taggedColliders.delete(zoneId);
  }

  public setPlayerPosition(pos: [number, number, number]): void {
    this.verticalVelocity = 0;
    this.playerBody.setNextKinematicTranslation({ x: pos[0], y: pos[1], z: pos[2] });
    this.world.step();
  }

  public stepPlayer(
    deltaSec: number,
    moveX: number,
    moveZ: number,
    jumpRequested: boolean,
  ): { x: number; y: number; z: number; grounded: boolean } {
    const dt = Math.min(deltaSec, 0.05);
    if (this.grounded) {
      this.verticalVelocity = jumpRequested ? 7.2 : -0.4;
    } else {
      this.verticalVelocity = Math.max(-20, this.verticalVelocity - 18 * dt);
    }

    const desiredTranslation = {
      x: moveX * dt,
      y: this.verticalVelocity * dt,
      z: moveZ * dt,
    };

    this.characterController.computeColliderMovement(this.playerCollider, desiredTranslation);
    const corrected = this.characterController.computedMovement();
    this.grounded = this.characterController.computedGrounded();

    const pos = this.playerBody.translation();
    const nextPos = {
      x: pos.x + corrected.x,
      y: pos.y + corrected.y,
      z: pos.z + corrected.z,
    };

    // Out-of-bounds safety net
    if (nextPos.y < -8) {
      nextPos.x = 0;
      nextPos.y = 2.5;
      nextPos.z = 26;
      this.verticalVelocity = 0;
    }

    this.playerBody.setNextKinematicTranslation(nextPos);
    this.world.step();

    return {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      grounded: this.grounded,
    };
  }

  public dispose(): void {
    this.taggedColliders.clear();
    this.world.free();
  }
}
