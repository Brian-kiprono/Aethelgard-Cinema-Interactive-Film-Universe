import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createForestFloorTextures,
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

export default function LostCivilizationWorld({ world, physics }: WorldSceneProps) {
  const { gl } = useThree();
  const anisotropy = gl.capabilities.getMaxAnisotropy();

  const stoneTex = useMemo(() => createStoneMasonryTextures(8, 8, anisotropy), [anisotropy]);
  const groundTex = useMemo(() => createForestFloorTextures(14, 14, anisotropy), [anisotropy]);

  const waterMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sealRef = useRef<THREE.Mesh>(null);
  const astrolabeRingRef = useRef<THREE.Mesh>(null);
  const trunksRef = useRef<THREE.InstancedMesh>(null);
  const canopiesRef = useRef<THREE.InstancedMesh>(null);
  const ridgesRef = useRef<THREE.InstancedMesh>(null);

  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const completedSet = useMemo(
    () => new Set(progress?.completedEventIds || []),
    [progress],
  );
  const unlockedZones = useMemo(
    () => new Set(progress?.unlockedZoneIds || []),
    [progress],
  );
  const sanctumUnlocked = unlockedZones.has('inner-sanctum');
  const astrolabeAligned = completedSet.has('solara-astrolabe');

  useEffect(() => {
    return () => {
      stoneTex.dispose();
      groundTex.dispose();
    };
  }, [stoneTex, groundTex]);

  // Register architectural physics colliders
  useEffect(() => {
    if (!physics) return;
    // Ziggurat side flanks leaving stepped central stair clear
    physics.addStaticBox([-10, 4, -14], [5.5, 4, 9]);
    physics.addStaticBox([10, 4, -14], [5.5, 4, 9]);
    physics.addStaticBox([0, 4, -22], [16, 5, 2]);
    // Outer monolith plinths
    physics.addStaticBox([-7.5, 2, 10], [1.2, 2, 1.2]);
    physics.addStaticBox([7.5, 2, 10], [1.2, 2, 1.2]);

    if (!sanctumUnlocked) {
      physics.addStaticBox([0, 2.5, -5.5], [4.5, 2.5, 0.8], 'inner-sanctum');
    }
  }, [physics, sanctumUnlocked]);

  // Populate instanced jungle trees and distant valley mountain cliffs
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunksRef.current && canopiesRef.current) {
      const treeCoords: [number, number, number][] = [
        [-22, 0, 22], [-27, 0, 14], [-24, 0, 4], [-29, 0, -6], [-23, 0, -18],
        [21, 0, 24], [26, 0, 15], [24, 0, 2], [28, 0, -9], [22, 0, -21],
        [-16, 0, 28], [17, 0, 29], [-32, 0, 24], [32, 0, 20], [-19, 0, -28],
        [18, 0, -29], [-34, 0, -16], [34, 0, -18], [-15, 0, -10], [15, 0, -10],
        [-28, 0, 30], [29, 0, 31], [0, 0, -34], [-10, 0, -33], [11, 0, -33],
      ];

      treeCoords.forEach(([x, y, z], i) => {
        const s = 0.85 + ((i * 17) % 30) / 100;
        dummy.position.set(x, y + 3.2 * s, z);
        dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunksRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y + 6.4 * s, z);
        dummy.scale.set(s * 1.25, s * 0.9, s * 1.25);
        dummy.updateMatrix();
        canopiesRef.current!.setMatrixAt(i, dummy.matrix);
        color.setHSL(0.28 + ((i % 5) - 2) * 0.015, 0.36, 0.22 + (i % 3) * 0.03);
        canopiesRef.current!.setColorAt(i, color);
      });
      trunksRef.current.instanceMatrix.needsUpdate = true;
      canopiesRef.current.instanceMatrix.needsUpdate = true;
      if (canopiesRef.current.instanceColor) canopiesRef.current.instanceColor.needsUpdate = true;
      trunksRef.current.computeBoundingSphere();
      canopiesRef.current.computeBoundingSphere();
    }

    if (ridgesRef.current) {
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        const dist = 54 + (i % 3) * 6;
        const h = 14 + (i % 4) * 5;
        dummy.position.set(Math.cos(angle) * dist, h * 0.45, Math.sin(angle) * dist);
        dummy.rotation.set(0, angle + 0.4, 0);
        dummy.scale.set(16 + (i % 3) * 4, h, 10);
        dummy.updateMatrix();
        ridgesRef.current.setMatrixAt(i, dummy.matrix);
      }
      ridgesRef.current.instanceMatrix.needsUpdate = true;
      ridgesRef.current.computeBoundingSphere();
    }
  }, []);

  useFrame((state, delta) => {
    if (sealRef.current) {
      const targetY = sanctumUnlocked ? -3.4 : 2.2;
      sealRef.current.position.y = THREE.MathUtils.damp(sealRef.current.position.y, targetY, 3.2, delta);
    }
    if (astrolabeRingRef.current) {
      astrolabeRingRef.current.rotation.y += delta * (astrolabeAligned ? 0.9 : 0.15);
    }
    if (waterMatRef.current) {
      waterMatRef.current.roughness = 0.09 + Math.sin(state.clock.elapsedTime * 1.5) * 0.02;
    }
  });

  return (
    <group>
      {/* Valley Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={groundTex.map}
          roughnessMap={groundTex.roughnessMap}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Stone Causeway Slabs */}
      {[-2, 4, 10, 16, 22, 28].map((zPos, i) => (
        <mesh key={zPos} position={[(i % 2 === 0 ? 0.15 : -0.15), 0.06, zPos]} receiveShadow>
          <boxGeometry args={[5.2, 0.12, 4.6]} />
          <meshStandardMaterial
            map={stoneTex.map}
            roughnessMap={stoneTex.roughnessMap}
            color="#8D8574"
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>
      ))}

      {/* Sunken Courtyard Reflecting Pool */}
      <mesh position={[7.5, 0.04, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.5, 11]} />
        <meshStandardMaterial
          ref={waterMatRef}
          color="#2A464B"
          roughness={0.1}
          metalness={0.35}
        />
      </mesh>
      <mesh position={[7.5, 0.18, 4]} receiveShadow>
        <boxGeometry args={[8.1, 0.25, 11.6]} />
        <meshStandardMaterial map={stoneTex.map} color="#6E6658" roughness={0.88} />
      </mesh>

      {/* Stepped Limestone Ziggurat Temple (Composite multi-tier architecture) */}
      <group position={[0, 0, -14]}>
        {[0, 1, 2, 3].map((tier) => {
          const w = 24 - tier * 3.8;
          const d = 18 - tier * 3.2;
          const y = tier * 1.45 + 0.72;
          return (
            <mesh key={tier} position={[0, y, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 1.45, d]} />
              <meshStandardMaterial
                map={stoneTex.map}
                roughnessMap={stoneTex.roughnessMap}
                color="#877E6C"
                roughness={0.88}
                metalness={0.04}
              />
            </mesh>
          );
        })}

        {/* Central Ascent Steps */}
        {Array.from({ length: 12 }).map((_, sIdx) => (
          <mesh
            key={sIdx}
            position={[0, 0.22 + sIdx * 0.42, 10.2 - sIdx * 0.65]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[5.6, 0.42, 0.8]} />
            <meshStandardMaterial map={stoneTex.map} color="#968C78" roughness={0.85} />
          </mesh>
        ))}

        {/* Portico Pillars & Lintel */}
        {[-3.2, 3.2].map((px) => (
          <mesh key={px} position={[px, 7.6, 1.8]} castShadow receiveShadow>
            <boxGeometry args={[1.25, 3.8, 1.25]} />
            <meshStandardMaterial map={stoneTex.map} color="#797060" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 9.75, 1.8]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 1.1, 2.2]} />
          <meshStandardMaterial map={stoneTex.map} color="#6E6657" roughness={0.87} />
        </mesh>
      </group>

      {/* Unlockable Basalt Sanctum Gate */}
      <mesh ref={sealRef} position={[0, 2.2, -5.5]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 4.4, 0.9]} />
        <meshStandardMaterial color="#36383D" roughness={0.78} metalness={0.22} />
      </mesh>

      {/* Flanking Carved Obelisks */}
      {[-7.5, 7.5].map((ox) => (
        <group key={ox} position={[ox, 0, 10]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.7, 2.1]} />
            <meshStandardMaterial map={stoneTex.map} color="#6B6456" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.48, 0.76, 3.8, 4]} />
            <meshStandardMaterial map={stoneTex.map} color="#7A7263" roughness={0.82} />
          </mesh>
          <mesh position={[0, 4.7, 0]} castShadow>
            <coneGeometry args={[0.5, 0.75, 4]} />
            <meshStandardMaterial color="#C89B54" roughness={0.35} metalness={0.78} />
          </mesh>
        </group>
      ))}

      {/* West Observatory Astrolabe Monument */}
      <group position={[-11, 0, 2]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.5, 2.9, 0.9, 12]} />
          <meshStandardMaterial map={stoneTex.map} color="#787061" roughness={0.86} />
        </mesh>
        <mesh ref={astrolabeRingRef} position={[0, 2.3, 0]} castShadow>
          <torusGeometry args={[1.15, 0.08, 12, 36]} />
          <meshStandardMaterial color="#C9944B" roughness={0.28} metalness={0.88} />
        </mesh>
      </group>

      {/* Instanced Forest Canopy & Valley Mountain Perimeter */}
      <instancedMesh ref={trunksRef} args={[undefined, undefined, 25]} castShadow>
        <cylinderGeometry args={[0.32, 0.55, 6.4, 8]} />
        <meshStandardMaterial color="#423326" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={canopiesRef} args={[undefined, undefined, 25]} castShadow receiveShadow>
        <dodecahedronGeometry args={[2.6, 1]} />
        <meshStandardMaterial roughness={0.85} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={ridgesRef} args={[undefined, undefined, 24]}>
        <coneGeometry args={[1, 1, 5]} />
        <meshStandardMaterial color="#373F3A" roughness={0.95} />
      </instancedMesh>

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
