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

export default function ForbiddenForestWorld({ world, physics }: WorldSceneProps) {
  const { gl } = useThree();
  const anisotropy = gl.capabilities.getMaxAnisotropy();

  const floorTex = useMemo(() => createForestFloorTextures(14, 14, anisotropy), [anisotropy]);
  const rockTex = useMemo(() => createStoneMasonryTextures(4, 4, anisotropy), [anisotropy]);

  const riverMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const waterfallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const cavernGateRef = useRef<THREE.Mesh>(null);
  const trunksRef = useRef<THREE.InstancedMesh>(null);
  const boughsLowerRef = useRef<THREE.InstancedMesh>(null);
  const boughsUpperRef = useRef<THREE.InstancedMesh>(null);
  const bouldersRef = useRef<THREE.InstancedMesh>(null);

  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const completedSet = useMemo(() => new Set(progress?.completedEventIds || []), [progress]);
  const unlockedZones = useMemo(() => new Set(progress?.unlockedZoneIds || []), [progress]);
  const cavernUnlocked = unlockedZones.has('echo-cavern');

  useEffect(() => {
    return () => {
      floorTex.dispose();
      rockTex.dispose();
    };
  }, [floorTex, rockTex]);

  useEffect(() => {
    if (!physics) return;
    // Cliff gorge wall behind waterfall
    physics.addStaticBox([-6, 7, -24], [14, 7, 4]);
    physics.addStaticBox([16, 7, -24], [9, 7, 4]);
    if (!cavernUnlocked) {
      physics.addStaticBox([11, 2.5, -11], [2.8, 2.5, 1.0], 'echo-cavern');
    }
  }, [physics, cavernUnlocked]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunksRef.current && boughsLowerRef.current && boughsUpperRef.current) {
      const treePositions: [number, number][] = [];
      for (let i = 0; i < 36; i++) {
        const ring = i < 18 ? 16 : 27;
        const angle = (i / 18) * Math.PI * 2 + (i % 2) * 0.18;
        const rx = Math.cos(angle) * (ring + (i % 3) * 3.5);
        const rz = Math.sin(angle) * (ring + (i % 4) * 3.2);
        if (Math.abs(rx) < 4.5 && rz < 12 && rz > -20) continue; // Keep river corridor clear
        treePositions.push([rx, rz]);
      }

      treePositions.forEach(([x, z], idx) => {
        const s = 0.8 + ((idx * 19) % 45) / 100;
        dummy.position.set(x, 4.8 * s, z);
        dummy.rotation.set(((idx % 3) - 1) * 0.04, idx * 0.7, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunksRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 8.2 * s, z);
        dummy.scale.set(s * 1.35, s * 0.85, s * 1.35);
        dummy.updateMatrix();
        boughsLowerRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x + 0.3, 11.4 * s, z - 0.2);
        dummy.scale.set(s * 0.95, s * 0.85, s * 0.95);
        dummy.updateMatrix();
        boughsUpperRef.current!.setMatrixAt(idx, dummy.matrix);

        color.setHSL(0.32 + ((idx % 4) - 1.5) * 0.02, 0.34, 0.17 + (idx % 3) * 0.03);
        boughsLowerRef.current!.setColorAt(idx, color);
        boughsUpperRef.current!.setColorAt(idx, color);
      });

      trunksRef.current.count = treePositions.length;
      boughsLowerRef.current.count = treePositions.length;
      boughsUpperRef.current.count = treePositions.length;
      trunksRef.current.instanceMatrix.needsUpdate = true;
      boughsLowerRef.current.instanceMatrix.needsUpdate = true;
      boughsUpperRef.current.instanceMatrix.needsUpdate = true;
      if (boughsLowerRef.current.instanceColor) boughsLowerRef.current.instanceColor.needsUpdate = true;
      if (boughsUpperRef.current.instanceColor) boughsUpperRef.current.instanceColor.needsUpdate = true;
      trunksRef.current.computeBoundingSphere();
      boughsLowerRef.current.computeBoundingSphere();
      boughsUpperRef.current.computeBoundingSphere();
    }

    if (bouldersRef.current) {
      const boulderCoords: [number, number, number][] = [
        [-4.2, 0.5, 16], [4.5, 0.4, 12], [-3.8, 0.6, 2], [4.1, 0.5, -2],
        [-5.2, 0.8, -10], [5.4, 0.7, -12], [-9.5, 0.6, 4], [9.2, 0.6, 8],
        [-13, 0.9, -4], [14, 0.8, -6], [-6.5, 0.5, 22], [7.2, 0.5, 20],
      ];
      boulderCoords.forEach(([x, y, z], i) => {
        const s = 0.85 + (i % 4) * 0.25;
        dummy.position.set(x, y * s, z);
        dummy.rotation.set(i * 0.5, i * 1.1, i * 0.3);
        dummy.scale.set(s * 1.3, s * 0.75, s);
        dummy.updateMatrix();
        bouldersRef.current!.setMatrixAt(i, dummy.matrix);
      });
      bouldersRef.current.instanceMatrix.needsUpdate = true;
      bouldersRef.current.computeBoundingSphere();
    }
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (riverMatRef.current) {
      riverMatRef.current.roughness = 0.08 + Math.sin(t * 2.4) * 0.03;
    }
    if (waterfallMatRef.current) {
      waterfallMatRef.current.emissiveIntensity = 0.18 + Math.sin(t * 4.0) * 0.05;
    }
    if (cavernGateRef.current) {
      const targetY = cavernUnlocked ? -3.0 : 2.1;
      cavernGateRef.current.position.y = THREE.MathUtils.damp(cavernGateRef.current.position.y, targetY, 3.2, delta);
    }
  });

  return (
    <group>
      {/* Mossy Forest Basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={floorTex.map}
          roughnessMap={floorTex.roughnessMap}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Flowing Mountain River */}
      <mesh position={[0, 0.04, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.8, 56]} />
        <meshStandardMaterial
          ref={riverMatRef}
          color="#214645"
          roughness={0.09}
          metalness={0.42}
        />
      </mesh>

      {/* Gorge Cliffs & Cascading Waterfall */}
      <group position={[0, 0, -22]}>
        <mesh position={[-7, 6.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 13, 6]} />
          <meshStandardMaterial map={rockTex.map} color="#3E433D" roughness={0.9} />
        </mesh>
        <mesh position={[12, 6.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[16, 13, 6]} />
          <meshStandardMaterial map={rockTex.map} color="#3B413B" roughness={0.9} />
        </mesh>
        {/* Waterfall Curtain */}
        <mesh position={[1.5, 6.2, 2.8]}>
          <boxGeometry args={[3.4, 12.2, 0.35]} />
          <meshStandardMaterial
            ref={waterfallMatRef}
            color="#98C0C4"
            emissive="#476D70"
            emissiveIntensity={0.2}
            roughness={0.14}
            metalness={0.2}
            transparent
            opacity={0.82}
          />
        </mesh>
      </group>

      {/* Mossy Ruined Stone Archway (Western Bank) */}
      <group position={[-10, 0, 12]}>
        <mesh position={[-1.6, 1.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 3.8, 0.9]} />
          <meshStandardMaterial map={rockTex.map} color="#5D6457" roughness={0.88} />
        </mesh>
        <mesh position={[1.6, 1.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 3.8, 0.9]} />
          <meshStandardMaterial map={rockTex.map} color="#5D6457" roughness={0.88} />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.85, 1.1]} />
          <meshStandardMaterial map={rockTex.map} color="#4F584A" roughness={0.9} />
        </mesh>
      </group>

      {/* Volumetric Sunbeam Shafts */}
      {[-5, 2, 8].map((sx, idx) => (
        <mesh key={sx} position={[sx, 8, -4 + idx * 5]} rotation={[0.18, 0, -0.28]}>
          <coneGeometry args={[3.4, 18, 12, 1, true]} />
          <meshBasicMaterial
            color="#E8DFB8"
            transparent
            opacity={0.05}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Echo Cavern Sluice Gate & Luminescent Basin */}
      <mesh ref={cavernGateRef} position={[11, 2.1, -11]} castShadow>
        <boxGeometry args={[4.8, 4.2, 1.1]} />
        <meshStandardMaterial map={rockTex.map} color="#343B37" roughness={0.86} />
      </mesh>
      <mesh position={[13, 0.35, -15]} castShadow>
        <cylinderGeometry args={[1.4, 1.7, 0.7, 14]} />
        <meshStandardMaterial color="#3A473E" roughness={0.65} />
      </mesh>
      {cavernUnlocked && (
        <pointLight position={[13, 1.8, -15]} color="#88C999" intensity={3.2} distance={11} />
      )}

      {/* Instanced Ancient Cedar Trees & Basalt Boulders */}
      <instancedMesh ref={trunksRef} args={[undefined, undefined, 36]} castShadow>
        <cylinderGeometry args={[0.42, 0.78, 9.6, 8]} />
        <meshStandardMaterial color="#3B2E22" roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={boughsLowerRef} args={[undefined, undefined, 36]} castShadow receiveShadow>
        <dodecahedronGeometry args={[3.2, 1]} />
        <meshStandardMaterial roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={boughsUpperRef} args={[undefined, undefined, 36]} castShadow>
        <dodecahedronGeometry args={[2.3, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={bouldersRef} args={[undefined, undefined, 12]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial map={rockTex.map} color="#4B514B" roughness={0.88} />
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
