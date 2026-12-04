import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createForestFloorTextures,
  createManorTimberTextures,
  createStoneMasonryTextures,
} from '@/src/engine/assets/proceduralTextures';
import { StoryNodeBeacon } from '@/src/engine/core/StoryNodeBeacon';
import type { WorldPhysicsSimulation } from '@/src/engine/physics/PhysicsWorld';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface WorldSceneProps {
  world: WorldDefinition;
  physics: WorldPhysicsSimulation | null;
}

export default function HauntedEstateWorld({ world, physics }: WorldSceneProps) {
  const { gl } = useThree();
  const anisotropy = gl.capabilities.getMaxAnisotropy();

  const stoneTex = useMemo(() => createStoneMasonryTextures(8, 6, anisotropy), [anisotropy]);
  const timberTex = useMemo(() => createManorTimberTextures(8, 8, anisotropy), [anisotropy]);
  const groundsTex = useMemo(() => createForestFloorTextures(14, 14, anisotropy), [anisotropy]);

  const leftGateRef = useRef<THREE.Group>(null);
  const rightGateRef = useRef<THREE.Group>(null);
  const pendulumRef = useRef<THREE.Mesh>(null);
  const hearthLightRef = useRef<THREE.PointLight>(null);

  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const completedSet = useMemo(() => new Set(progress?.completedEventIds || []), [progress]);
  const unlockedZones = useMemo(() => new Set(progress?.unlockedZoneIds || []), [progress]);
  const foyerUnlocked = unlockedZones.has('grand-foyer');
  const clockWound = completedSet.has('estate-clock');

  useEffect(() => {
    return () => {
      stoneTex.dispose();
      timberTex.dispose();
      groundsTex.dispose();
    };
  }, [stoneTex, timberTex, groundsTex]);

  useEffect(() => {
    if (!physics) return;
    // Outer stone manor side & rear walls (leaving front portal open when foyer unlocked)
    physics.addStaticBox([-12, 4.5, -2], [0.6, 4.5, 11]);
    physics.addStaticBox([12, 4.5, -2], [0.6, 4.5, 11]);
    physics.addStaticBox([0, 4.5, -13], [12.5, 4.5, 0.6]);
    physics.addStaticBox([-7.5, 4.5, 9], [4.5, 4.5, 0.6]);
    physics.addStaticBox([7.5, 4.5, 9], [4.5, 4.5, 0.6]);
    // Gate fence wings
    physics.addStaticBox([-12, 1.6, 19], [9.5, 1.6, 0.4]);
    physics.addStaticBox([12, 1.6, 19], [9.5, 1.6, 0.4]);

    if (!foyerUnlocked) {
      physics.addStaticBox([0, 2, 19], [2.6, 2, 0.5], 'grand-foyer');
    }
  }, [physics, foyerUnlocked]);

  useFrame((state, delta) => {
    const gateAngle = foyerUnlocked ? 1.25 : 0;
    if (leftGateRef.current) {
      leftGateRef.current.rotation.y = THREE.MathUtils.damp(leftGateRef.current.rotation.y, -gateAngle, 3.5, delta);
    }
    if (rightGateRef.current) {
      rightGateRef.current.rotation.y = THREE.MathUtils.damp(rightGateRef.current.rotation.y, gateAngle, 3.5, delta);
    }
    if (pendulumRef.current) {
      const targetRot = clockWound ? Math.sin(state.clock.elapsedTime * 2.2) * 0.14 : 0;
      pendulumRef.current.rotation.z = targetRot;
    }
    if (hearthLightRef.current) {
      hearthLightRef.current.intensity = 2.4 + Math.sin(state.clock.elapsedTime * 7.2) * 0.35;
    }
  });

  return (
    <group>
      {/* Overgrown Manor Grounds */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={groundsTex.map}
          roughnessMap={groundsTex.roughnessMap}
          color="#262D25"
          roughness={0.94}
        />
      </mesh>

      {/* Cobblestone Approach Walk */}
      <mesh position={[0, 0.04, 19]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 26]} />
        <meshStandardMaterial map={stoneTex.map} color="#4A4E55" roughness={0.85} />
      </mesh>

      {/* Wrought-Iron Entrance Gate & Stone Pillars */}
      {[-2.8, 2.8].map((px) => (
        <mesh key={px} position={[px, 1.8, 19]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 3.6, 0.9]} />
          <meshStandardMaterial map={stoneTex.map} color="#4D5158" roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[-12, 1.3, 19]} castShadow>
        <boxGeometry args={[17.5, 2.4, 0.2]} />
        <meshStandardMaterial color="#1A1D22" roughness={0.55} metalness={0.75} />
      </mesh>
      <mesh position={[12, 1.3, 19]} castShadow>
        <boxGeometry args={[17.5, 2.4, 0.2]} />
        <meshStandardMaterial color="#1A1D22" roughness={0.55} metalness={0.75} />
      </mesh>

      {/* Swingable Iron Gate Doors */}
      <group ref={leftGateRef} position={[-2.35, 0, 19]}>
        <mesh position={[1.15, 1.4, 0]} castShadow>
          <boxGeometry args={[2.25, 2.8, 0.14]} />
          <meshStandardMaterial color="#1E2228" roughness={0.48} metalness={0.8} />
        </mesh>
      </group>
      <group ref={rightGateRef} position={[2.35, 0, 19]}>
        <mesh position={[-1.15, 1.4, 0]} castShadow>
          <boxGeometry args={[2.25, 2.8, 0.14]} />
          <meshStandardMaterial color="#1E2228" roughness={0.48} metalness={0.8} />
        </mesh>
      </group>

      {/* Blackwood Manor Stone Structure & Multi-Room Interior */}
      <group position={[0, 0, -2]}>
        {/* Polished Aged Oak Floor */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[24, 0.24, 22]} />
          <meshStandardMaterial
            map={timberTex.map}
            roughnessMap={timberTex.roughnessMap}
            roughness={0.52}
            metalness={0.08}
          />
        </mesh>

        {/* Stone Exterior Walls */}
        <mesh position={[-12, 4.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 9.2, 22]} />
          <meshStandardMaterial map={stoneTex.map} color="#4A4E56" roughness={0.88} />
        </mesh>
        <mesh position={[12, 4.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 9.2, 22]} />
          <meshStandardMaterial map={stoneTex.map} color="#4A4E56" roughness={0.88} />
        </mesh>
        <mesh position={[0, 4.6, -11]} castShadow receiveShadow>
          <boxGeometry args={[24.6, 9.2, 0.7]} />
          <meshStandardMaterial map={stoneTex.map} color="#4A4E56" roughness={0.88} />
        </mesh>
        {/* Front Facade Flanking Entrance */}
        <mesh position={[-7.5, 4.6, 11]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 9.2, 0.7]} />
          <meshStandardMaterial map={stoneTex.map} color="#50545D" roughness={0.86} />
        </mesh>
        <mesh position={[7.5, 4.6, 11]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 9.2, 0.7]} />
          <meshStandardMaterial map={stoneTex.map} color="#50545D" roughness={0.86} />
        </mesh>
        <mesh position={[0, 7.2, 11]} castShadow receiveShadow>
          <boxGeometry args={[6.0, 4.0, 0.7]} />
          <meshStandardMaterial map={stoneTex.map} color="#50545D" roughness={0.86} />
        </mesh>

        {/* Pitched Slate Manor Roof */}
        <mesh position={[-6.2, 10.6, 0]} rotation={[0, 0, 0.35]} castShadow>
          <boxGeometry args={[13.5, 0.5, 23]} />
          <meshStandardMaterial color="#252830" roughness={0.78} />
        </mesh>
        <mesh position={[6.2, 10.6, 0]} rotation={[0, 0, -0.35]} castShadow>
          <boxGeometry args={[13.5, 0.5, 23]} />
          <meshStandardMaterial color="#252830" roughness={0.78} />
        </mesh>

        {/* Upper Library Gallery Floor & Balustrade */}
        <mesh position={[0, 4.2, -5.5]} receiveShadow castShadow>
          <boxGeometry args={[23, 0.35, 10.5]} />
          <meshStandardMaterial map={timberTex.map} color="#3D2B1F" roughness={0.6} />
        </mesh>
        {/* Accessible Grand Staircase */}
        {Array.from({ length: 10 }).map((_, idx) => (
          <mesh key={idx} position={[6.2, 0.35 + idx * 0.4, 4.5 - idx * 0.55]} receiveShadow castShadow>
            <boxGeometry args={[3.2, 0.35, 0.7]} />
            <meshStandardMaterial map={timberTex.map} color="#4A3324" roughness={0.62} />
          </mesh>
        ))}

        {/* Stone Hearth Fireplace & Warm Ember Light */}
        <group position={[8.5, 0.25, -2]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <boxGeometry args={[1.6, 2.8, 3.2]} />
            <meshStandardMaterial map={stoneTex.map} color="#3C3F46" roughness={0.88} />
          </mesh>
          <pointLight ref={hearthLightRef} position={[-1.1, 1.0, 0]} color="#D97B38" intensity={2.4} distance={14} />
        </group>

        {/* Grand Foyer Grandfather Pendulum Clock */}
        <group position={[-5, 0.24, 4]}>
          <mesh position={[0, 1.35, 0]} castShadow>
            <boxGeometry args={[0.95, 2.7, 0.65]} />
            <meshStandardMaterial map={timberTex.map} color="#2C1D14" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.2, 0.34]}>
            <circleGeometry args={[0.28, 20]} />
            <meshStandardMaterial color="#D6C49B" roughness={0.3} metalness={0.6} />
          </mesh>
          <mesh ref={pendulumRef} position={[0, 1.15, 0.35]}>
            <cylinderGeometry args={[0.02, 0.12, 0.9, 10]} />
            <meshStandardMaterial color="#D49B4B" roughness={0.25} metalness={0.88} />
          </mesh>
        </group>

        {/* Upper Library Architect Folio Desk & Solitary Reading Lamp */}
        <group position={[0, 4.38, -5]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.9, 1.2]} />
            <meshStandardMaterial map={timberTex.map} color="#382519" roughness={0.45} />
          </mesh>
          <mesh position={[0.7, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 0.35, 12]} />
            <meshStandardMaterial color="#C89347" roughness={0.28} metalness={0.8} />
          </mesh>
          <pointLight position={[0.7, 1.45, 0.2]} color="#FFBA6A" intensity={3.2} distance={14} />
        </group>
      </group>

      {/* Interactive Story Nodes */}
      {world.storyNodes.map((node) => (
        <StoryNodeBeacon
          key={node.id}
          node={node}
          isCompleted={completedSet.has(node.id)}
          isLocked={Boolean(node.requiredZoneId && !unlockedZones.has(node.requiredZoneId))}
          accentColor={world.accentColor}
        />
      ))}
    </group>
  );
}
