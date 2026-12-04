import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createExoplanetBasaltTextures } from '@/src/engine/assets/proceduralTextures';
import { StoryNodeBeacon } from '@/src/engine/core/StoryNodeBeacon';
import type { WorldPhysicsSimulation } from '@/src/engine/physics/PhysicsWorld';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface WorldSceneProps {
  world: WorldDefinition;
  physics: WorldPhysicsSimulation | null;
}

export default function BeyondEarthWorld({ world, physics }: WorldSceneProps) {
  const { gl } = useThree();
  const anisotropy = gl.capabilities.getMaxAnisotropy();
  const terrainTex = useMemo(() => createExoplanetBasaltTextures(14, 14, anisotropy), [anisotropy]);

  const dishRef = useRef<THREE.Group>(null);
  const drillRef = useRef<THREE.Mesh>(null);
  const spiresRef = useRef<THREE.InstancedMesh>(null);
  const rocksRef = useRef<THREE.InstancedMesh>(null);

  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const completedSet = useMemo(() => new Set(progress?.completedEventIds || []), [progress]);
  const unlockedZones = useMemo(() => new Set(progress?.unlockedZoneIds || []), [progress]);
  const habitatUnlocked = unlockedZones.has('habitat-airlock');
  const dishActive = completedSet.has('space-habitat');

  useEffect(() => {
    return () => {
      terrainTex.dispose();
    };
  }, [terrainTex]);

  useEffect(() => {
    if (!physics) return;
    // Rover collider
    physics.addStaticBox([-9, 1.1, 14], [1.6, 1.1, 2.2]);
    // Habitat modules
    physics.addStaticBox([0, 2.2, -16], [6.5, 2.2, 4.2]);
    // Drill rig
    physics.addStaticBox([12, 2.2, 4], [1.4, 2.2, 1.4]);
  }, [physics]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (spiresRef.current) {
      for (let i = 0; i < 28; i++) {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 30 + (i % 5) * 6;
        const h = 7 + (i % 4) * 5;
        dummy.position.set(Math.cos(angle) * dist, h * 0.45, Math.sin(angle) * dist);
        dummy.rotation.set(0.08 * ((i % 3) - 1), angle, 0.06);
        dummy.scale.set(2.2 + (i % 3), h, 2.0 + (i % 2));
        dummy.updateMatrix();
        spiresRef.current.setMatrixAt(i, dummy.matrix);
        color.setHSL(0.07, 0.25, 0.2 + (i % 3) * 0.04);
        spiresRef.current.setColorAt(i, color);
      }
      spiresRef.current.instanceMatrix.needsUpdate = true;
      if (spiresRef.current.instanceColor) spiresRef.current.instanceColor.needsUpdate = true;
      spiresRef.current.computeBoundingSphere();
    }

    if (rocksRef.current) {
      for (let i = 0; i < 32; i++) {
        const angle = (i * 2.399) % (Math.PI * 2);
        const dist = 8 + (i % 7) * 3.8;
        const s = 0.4 + (i % 4) * 0.22;
        dummy.position.set(Math.cos(angle) * dist, s * 0.45, Math.sin(angle) * dist);
        dummy.rotation.set(i * 0.7, i * 1.3, 0);
        dummy.scale.set(s * 1.4, s * 0.7, s);
        dummy.updateMatrix();
        rocksRef.current.setMatrixAt(i, dummy.matrix);
      }
      rocksRef.current.instanceMatrix.needsUpdate = true;
      rocksRef.current.computeBoundingSphere();
    }
  }, []);

  useFrame((_, delta) => {
    if (dishRef.current) {
      dishRef.current.rotation.y += delta * (dishActive ? 0.55 : 0.08);
    }
    if (drillRef.current && completedSet.has('space-drill')) {
      drillRef.current.rotation.y += delta * 4.5;
    }
  });

  return (
    <group>
      {/* Cratered Iron-Basalt Exoplanet Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          map={terrainTex.map}
          roughnessMap={terrainTex.roughnessMap}
          roughness={0.88}
          metalness={0.08}
        />
      </mesh>

      {/* Colossal Ringed Gas Giant on the Northern Horizon */}
      <group position={[18, 38, -110]} rotation={[0.25, 0.15, -0.32]}>
        <mesh>
          <sphereGeometry args={[28, 32, 24]} />
          <meshStandardMaterial color="#C8A984" roughness={0.75} metalness={0.05} />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0, 0]}>
          <ringGeometry args={[35, 56, 48]} />
          <meshStandardMaterial
            color="#BFA27D"
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
            roughness={0.8}
          />
        </mesh>
      </group>

      {/* Six-Wheeled Pressurized Exploration Rover (Composite 10-part vehicle) */}
      <group position={[-9, 0, 14]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 1.05, 3.4]} />
          <meshStandardMaterial color="#D8D4CC" roughness={0.38} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.32, 1.15]} castShadow>
          <boxGeometry args={[1.65, 0.55, 0.95]} />
          <meshStandardMaterial color="#18212A" roughness={0.12} metalness={0.85} />
        </mesh>
        <mesh position={[0, 1.72, -0.3]} castShadow>
          <boxGeometry args={[1.8, 0.12, 1.6]} />
          <meshStandardMaterial color="#1B2838" roughness={0.22} metalness={0.7} />
        </mesh>
        {/* 6 Articulated Rover Tires */}
        {[-1.15, 1.15].flatMap((wx) =>
          [-1.15, 0, 1.15].map((wz, idx) => (
            <mesh key={`${wx}_${idx}`} position={[wx, 0.42, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.34, 16]} />
              <meshStandardMaterial color="#25272B" roughness={0.86} metalness={0.2} />
            </mesh>
          )),
        )}
      </group>

      {/* Seismic Core Drill Rig */}
      <group position={[12, 0, 4]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.6, 1.9, 0.5, 8]} />
          <meshStandardMaterial color="#42464E" roughness={0.65} metalness={0.55} />
        </mesh>
        <mesh position={[-0.75, 1.8, 0]} rotation={[0, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 3.2, 8]} />
          <meshStandardMaterial color="#C88D48" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0.75, 1.8, 0]} rotation={[0, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 3.2, 8]} />
          <meshStandardMaterial color="#C88D48" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh ref={drillRef} position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.12, 2.9, 8]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.25} metalness={0.9} />
        </mesh>
      </group>

      {/* Modular Scientific Research Habitat (Outpost 04) */}
      <group position={[0, 0, -16]}>
        {/* Main Pressurized Cylinder Module */}
        <mesh position={[0, 1.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.9, 1.9, 9.5, 16]} />
          <meshStandardMaterial color="#DCD9D0" roughness={0.36} metalness={0.32} />
        </mesh>
        {/* Airlock Vestibule */}
        <mesh position={[0, 1.45, 2.7]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.9, 2.4]} />
          <meshStandardMaterial color="#383E48" roughness={0.52} metalness={0.62} />
        </mesh>
        {/* Airlock Beacon Strip */}
        <mesh position={[0, 2.55, 3.92]}>
          <boxGeometry args={[1.6, 0.15, 0.06]} />
          <meshStandardMaterial
            color={habitatUnlocked ? '#78A87A' : '#C98952'}
            emissive={habitatUnlocked ? '#78A87A' : '#C98952'}
            emissiveIntensity={1.1}
          />
        </mesh>
        {/* Solar Wings */}
        {[-6.2, 6.2].map((sx) => (
          <mesh key={sx} position={[sx, 2.4, -1.2]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[4.4, 0.08, 2.2]} />
            <meshStandardMaterial color="#182438" roughness={0.18} metalness={0.8} />
          </mesh>
        ))}
        {/* Rotating High-Gain Parabolic Dish */}
        <group ref={dishRef} position={[2.8, 3.9, 0]}>
          <mesh position={[0, 0.6, 0]} rotation={[0.6, 0, 0]}>
            <cylinderGeometry args={[1.35, 0.2, 0.55, 18]} />
            <meshStandardMaterial color="#E2DFD7" roughness={0.3} metalness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Instanced Silicate Spires & Basalt Boulders */}
      <instancedMesh ref={spiresRef} args={[undefined, undefined, 28]} castShadow receiveShadow>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial roughness={0.9} metalness={0.08} />
      </instancedMesh>
      <instancedMesh ref={rocksRef} args={[undefined, undefined, 32]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#4B3B31" roughness={0.92} />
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
