import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { sharedPlayerInput } from '@/src/engine/controls/PlayerInputContext';
import type { WorldPhysicsSimulation } from '@/src/engine/physics/PhysicsWorld';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface SceneControllerProps {
  world: WorldDefinition;
  physics: WorldPhysicsSimulation | null;
}

// Reusable scratch vectors (zero per-frame GC allocations)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export function SceneController({ world, physics }: SceneControllerProps) {
  const { camera, gl } = useThree();
  const playerMeshRef = useRef<THREE.Group>(null);
  const yawRef = useRef(world.spawnYaw);
  const pitchRef = useRef(0.22);
  const playerPosRef = useRef(new THREE.Vector3(...world.spawnPosition));
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const cinematicActiveRef = useRef(false);
  const gsapTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const cinLookAtRef = useRef(new THREE.Vector3(...world.spawnPosition));

  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const introActive = useUniverseStore((s) => s.introActive);
  const activePlayback = useUniverseStore((s) => s.activePlayback);
  const pauseMenuOpen = useUniverseStore((s) => s.pauseMenuOpen);
  const playerResetCounter = useUniverseStore((s) => s.playerResetCounter);
  const teleportTarget = useUniverseStore((s) => s.teleportTarget);
  const reducedMotion = useUniverseStore((s) => s.preferences.reducedMotion);
  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);

  // Reset player position when world changes or user triggers Reset Position
  useEffect(() => {
    playerPosRef.current.set(...world.spawnPosition);
    yawRef.current = world.spawnYaw;
    pitchRef.current = 0.22;
    physics?.setPlayerPosition(world.spawnPosition);
  }, [world, playerResetCounter, physics]);

  // Handle accessible fast-travel / waypoint teleport
  useEffect(() => {
    if (!teleportTarget) return;
    playerPosRef.current.set(teleportTarget[0], teleportTarget[1] + 0.5, teleportTarget[2]);
    physics?.setPlayerPosition([teleportTarget[0], teleportTarget[1] + 0.5, teleportTarget[2]]);
    useUniverseStore.getState().clearTeleportTarget();
  }, [teleportTarget, physics]);

  // Sync unlocked zones into physics barriers
  useEffect(() => {
    if (!physics || !progress) return;
    for (const zoneId of progress.unlockedZoneIds) {
      physics.unlockZoneBarrier(zoneId);
    }
  }, [physics, progress]);

  // Keyboard and pointer look handlers
  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      audioEngine.unlockFromGesture();

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          sharedPlayerInput.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          sharedPlayerInput.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          sharedPlayerInput.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          sharedPlayerInput.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          sharedPlayerInput.sprint = true;
          break;
        case 'Space':
          sharedPlayerInput.jump = true;
          break;
        case 'KeyC': {
          const st = useUniverseStore.getState();
          st.setCameraMode(st.cameraMode === 'third-person' ? 'first-person' : 'third-person');
          break;
        }
        case 'KeyH':
          useUniverseStore.getState().toggleHudCollapsed();
          break;
        case 'Escape': {
          const st = useUniverseStore.getState();
          if (st.introActive) {
            st.setIntroActive(false);
          } else if (st.activePlayback) {
            st.stopNarrativePlayback();
          } else {
            st.setPauseMenuOpen(!st.pauseMenuOpen);
          }
          break;
        }
        case 'KeyE': {
          const st = useUniverseStore.getState();
          if (st.nearbyNodeId && !st.activePlayback && !st.introActive) {
            const node = world.storyNodes.find((n) => n.id === st.nearbyNodeId);
            if (node) {
              audioEngine.playNarrativeCue(node.audioMood, 0);
              st.triggerStoryNode(node);
            }
          }
          break;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          sharedPlayerInput.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          sharedPlayerInput.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          sharedPlayerInput.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          sharedPlayerInput.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          sharedPlayerInput.sprint = false;
          break;
        case 'Space':
          sharedPlayerInput.jump = false;
          break;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      audioEngine.unlockFromGesture();
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      sharedPlayerInput.lookDeltaX += dx;
      sharedPlayerInput.lookDeltaY += dy;
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      sharedPlayerInput.forward = false;
      sharedPlayerInput.backward = false;
      sharedPlayerInput.left = false;
      sharedPlayerInput.right = false;
      sharedPlayerInput.sprint = false;
      sharedPlayerInput.jump = false;
    };
  }, [gl, world]);

  // GSAP Directed Cinematic Shot Transitions (Intro or Narrative Sequence)
  useEffect(() => {
    const activeShot = introActive ? world.introShot : activePlayback?.shot ?? null;

    if (!activeShot) {
      cinematicActiveRef.current = false;
      if (gsapTimelineRef.current) {
        gsapTimelineRef.current.kill();
        gsapTimelineRef.current = null;
      }
      if (camera instanceof THREE.PerspectiveCamera && camera.fov !== 52) {
        camera.fov = 52;
        camera.updateProjectionMatrix();
      }
      return;
    }

    cinematicActiveRef.current = true;
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.kill();
    }

    const persp = camera as THREE.PerspectiveCamera;
    const duration = reducedMotion ? 0.25 : activeShot.durationSec;

    cinLookAtRef.current.copy(playerPosRef.current).add(new THREE.Vector3(0, 1.4, 0));

    const tl = gsap.timeline({
      onComplete: () => {
        if (introActive) {
          useUniverseStore.getState().setIntroActive(false);
        }
      },
    });

    tl.to(
      persp.position,
      {
        x: activeShot.cameraPosition[0],
        y: activeShot.cameraPosition[1],
        z: activeShot.cameraPosition[2],
        duration: Math.min(2.6, duration * 0.6),
        ease: 'power2.inOut',
      },
      0,
    );

    tl.to(
      cinLookAtRef.current,
      {
        x: activeShot.lookAt[0],
        y: activeShot.lookAt[1],
        z: activeShot.lookAt[2],
        duration: Math.min(2.4, duration * 0.55),
        ease: 'power2.out',
      },
      0,
    );

    if (activeShot.fov && persp.isPerspectiveCamera) {
      tl.to(
        persp,
        {
          fov: activeShot.fov,
          duration: Math.min(2.0, duration * 0.5),
          ease: 'power2.out',
          onUpdate: () => persp.updateProjectionMatrix(),
        },
        0,
      );
    }

    // Hold cinematic composition cleanly before releasing intro
    tl.to({}, { duration: Math.max(1.2, duration * 0.4) });

    gsapTimelineRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [introActive, activePlayback, world.introShot, camera, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (cinematicActiveRef.current) {
      const shake = !reducedMotion ? (activePlayback?.shot.shakeIntensity ?? 0) : 0;
      if (shake > 0) {
        const t = state.clock.elapsedTime * 18;
        camera.position.x += Math.sin(t) * shake;
        camera.position.y += Math.cos(t * 1.3) * shake * 0.7;
      }
      camera.lookAt(cinLookAtRef.current);
      return;
    }

    if (pauseMenuOpen) return;

    // Apply pointer/touch look deltas
    if (sharedPlayerInput.lookDeltaX !== 0 || sharedPlayerInput.lookDeltaY !== 0) {
      yawRef.current -= sharedPlayerInput.lookDeltaX * 0.0045;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + sharedPlayerInput.lookDeltaY * 0.0038,
        -0.35,
        0.92,
      );
      sharedPlayerInput.lookDeltaX = 0;
      sharedPlayerInput.lookDeltaY = 0;
    }

    // Compute camera-relative ground movement vector
    const fwdAxis =
      (sharedPlayerInput.forward ? 1 : 0) -
      (sharedPlayerInput.backward ? 1 : 0) -
      sharedPlayerInput.joyY;
    const strafeAxis =
      (sharedPlayerInput.right ? 1 : 0) -
      (sharedPlayerInput.left ? 1 : 0) +
      sharedPlayerInput.joyX;

    _forward.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    _right.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    _moveDir.set(0, 0, 0).addScaledVector(_forward, fwdAxis).addScaledVector(_right, strafeAxis);

    const isMoving = _moveDir.lengthSq() > 0.01;
    const speed = sharedPlayerInput.sprint ? 9.5 : 5.4;

    if (isMoving) {
      _moveDir.normalize().multiplyScalar(speed);
      audioEngine.playFootstep(sharedPlayerInput.sprint);
    }

    if (physics) {
      const stepped = physics.stepPlayer(dt, _moveDir.x, _moveDir.z, sharedPlayerInput.jump);
      playerPosRef.current.set(stepped.x, stepped.y, stepped.z);
    } else {
      playerPosRef.current.x = THREE.MathUtils.clamp(
        playerPosRef.current.x + _moveDir.x * dt,
        -44,
        44,
      );
      playerPosRef.current.z = THREE.MathUtils.clamp(
        playerPosRef.current.z + _moveDir.z * dt,
        -44,
        44,
      );
    }
    sharedPlayerInput.jump = false;

    // Update avatar group in 3rd-person mode
    if (playerMeshRef.current) {
      playerMeshRef.current.visible = cameraMode === 'third-person';
      playerMeshRef.current.position.set(
        playerPosRef.current.x,
        playerPosRef.current.y - 0.9,
        playerPosRef.current.z,
      );
      if (isMoving) {
        const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
        playerMeshRef.current.rotation.y = targetAngle;
      }
    }

    // Smooth camera damping
    const dampLambda = reducedMotion ? 24 : 9.5;
    if (cameraMode === 'first-person') {
      _desiredCamPos.set(
        playerPosRef.current.x,
        playerPosRef.current.y + 0.65,
        playerPosRef.current.z,
      );
      _lookTarget.set(
        playerPosRef.current.x - Math.sin(yawRef.current) * 6,
        playerPosRef.current.y + 0.65 - Math.sin(pitchRef.current) * 4,
        playerPosRef.current.z - Math.cos(yawRef.current) * 6,
      );
    } else {
      const dist = 5.8;
      const horiz = Math.cos(pitchRef.current) * dist;
      const vert = Math.sin(pitchRef.current) * dist + 1.85;
      _desiredCamPos.set(
        playerPosRef.current.x + Math.sin(yawRef.current) * horiz,
        Math.max(0.8, playerPosRef.current.y + vert),
        playerPosRef.current.z + Math.cos(yawRef.current) * horiz,
      );
      _lookTarget.set(
        playerPosRef.current.x,
        playerPosRef.current.y + 0.85,
        playerPosRef.current.z,
      );
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, dampLambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, dampLambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, dampLambda, dt);
    _camTarget.x = THREE.MathUtils.damp(_camTarget.x, _lookTarget.x, dampLambda + 2, dt);
    _camTarget.y = THREE.MathUtils.damp(_camTarget.y, _lookTarget.y, dampLambda + 2, dt);
    _camTarget.z = THREE.MathUtils.damp(_camTarget.z, _lookTarget.z, dampLambda + 2, dt);
    camera.lookAt(_camTarget);

    // Proximity check for interactive StoryNodes (only update Zustand when ID changes)
    const unlockedZones = new Set(useUniverseStore.getState().progressByWorld[world.id]?.unlockedZoneIds || []);
    let nearestId: string | null = null;
    let nearestDistSq = Infinity;

    for (const node of world.storyNodes) {
      if (node.requiredZoneId && !unlockedZones.has(node.requiredZoneId)) continue;
      const dx = playerPosRef.current.x - node.position[0];
      const dz = playerPosRef.current.z - node.position[2];
      const dSq = dx * dx + dz * dz;
      if (dSq <= node.interactionRadius * node.interactionRadius && dSq < nearestDistSq) {
        nearestDistSq = dSq;
        nearestId = node.id;
      }
    }

    if (useUniverseStore.getState().nearbyNodeId !== nearestId) {
      useUniverseStore.getState().setNearbyNodeId(nearestId);
    }
  });

  // Composite multi-part Explorer silhouette (grounded at bottom-center)
  return (
    <group ref={playerMeshRef} position={[world.spawnPosition[0], world.spawnPosition[1] - 0.9, world.spawnPosition[2]]}>
      {/* Boots / Lower Coat */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.24, 0.9, 12]} />
        <meshStandardMaterial color="#1E232B" roughness={0.82} metalness={0.05} />
      </mesh>
      {/* Explorer Field Jacket Torso */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.2, 0.56, 12]} />
        <meshStandardMaterial color="#4A4236" roughness={0.78} metalness={0.08} />
      </mesh>
      {/* Field Pack + Brass Trim */}
      <mesh position={[0, 1.15, -0.18]} castShadow>
        <boxGeometry args={[0.28, 0.36, 0.14]} />
        <meshStandardMaterial color="#302A22" roughness={0.85} metalness={0.12} />
      </mesh>
      <mesh position={[0, 1.24, -0.25]}>
        <boxGeometry args={[0.14, 0.04, 0.02]} />
        <meshStandardMaterial color="#D49B4B" roughness={0.3} metalness={0.85} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.15, 14, 12]} />
        <meshStandardMaterial color="#C8B19A" roughness={0.65} metalness={0.05} />
      </mesh>
    </group>
  );
}
