import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createStoneMasonryTextures,
  createWetAsphaltTextures,
} from '@/src/engine/assets/proceduralTextures';
import { StoryNodeBeacon } from '@/src/engine/core/StoryNodeBeacon';
import type { WorldPhysicsSimulation } from '@/src/engine/physics/PhysicsWorld';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface WorldSceneProps {
  world: WorldDefinition;
  physics: WorldPhysicsSimulation | null;
}

const TOWER_SPECS: Array<{ pos: [number, number]; size: [number, number, number]; tint: string }> = [
  { pos: [-19, -8], size: [12, 34, 14], tint: '#232832' },
  { pos: [-21, 12], size: [13, 28, 12], tint: '#1F242D' },
  { pos: [-19, 30], size: [12, 24, 13], tint: '#272C37' },
  { pos: [19, -10], size: [13, 38, 15], tint: '#20252E' },
  { pos: [21, 12], size: [12, 26, 12], tint: '#262B35' },
  { pos: [19, 30], size: [13, 22, 13], tint: '#1D2129' },
  { pos: [-12, -32], size: [14, 42, 12], tint: '#1B2028' },
  { pos: [12, -32], size: [14, 36, 12], tint: '#222732' },
  { pos: [0, -40], size: [18, 48, 12], tint: '#181C24' },
];

export default function LastCityWorld({ world, physics }: WorldSceneProps) {
  const { gl } = useThree();
  const anisotropy = gl.capabilities.getMaxAnisotropy();

  const asphaltTex = useMemo(() => createWetAsphaltTextures(12, 18, anisotropy), [anisotropy]);
  const concreteTex = useMemo(() => createStoneMasonryTextures(4, 8, anisotropy), [anisotropy]);

  const hazardLightRef = useRef<THREE.PointLight>(null);
  const carDoorRef = useRef<THREE.Group>(null);
  const relayShutterRef = useRef<THREE.Mesh>(null);
  const streetLightsRef = useRef<THREE.InstancedMesh>(null);

  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const completedSet = useMemo(() => new Set(progress?.completedEventIds || []), [progress]);
  const unlockedZones = useMemo(() => new Set(progress?.unlockedZoneIds || []), [progress]);

  const vehicleOpened = completedSet.has('city-vehicle');
  const relayUnlocked = unlockedZones.has('relay-shelter');
  const skybridgeUnlocked = unlockedZones.has('skybridge-terrace');

  useEffect(() => {
    return () => {
      asphaltTex.dispose();
      concreteTex.dispose();
    };
  }, [asphaltTex, concreteTex]);

  useEffect(() => {
    if (!physics) return;
    // Towers & street sidewalks
    TOWER_SPECS.forEach((t) => {
      physics.addStaticBox([t.pos[0], t.size[1] / 2, t.pos[1]], [t.size[0] / 2, t.size[1] / 2, t.size[2] / 2]);
    });
    // Abandoned vehicle collider
    physics.addStaticBox([-4.5, 0.85, 14], [1.2, 0.85, 2.4]);
    // Elevated skybridge ramp steps
    physics.addStaticBox([-14, 2.8, -11], [4.5, 2.8, 4.5]);
    if (!relayUnlocked) {
      physics.addStaticBox([12.5, 2, 1], [1.5, 2, 3.2], 'relay-shelter');
    }
  }, [physics, relayUnlocked]);

  useEffect(() => {
    if (!streetLightsRef.current) return;
    const dummy = new THREE.Object3D();
    const positions: [number, number][] = [
      [-9.5, 26], [-9.5, 14], [-9.5, 2], [-9.5, -10], [-9.5, -22],
      [9.5, 26], [9.5, 14], [9.5, 2], [9.5, -10], [9.5, -22],
    ];
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 3.6, z);
      dummy.updateMatrix();
      streetLightsRef.current!.setMatrixAt(i, dummy.matrix);
    });
    streetLightsRef.current.instanceMatrix.needsUpdate = true;
    streetLightsRef.current.computeBoundingSphere();
  }, []);

  useFrame((state, delta) => {
    // Flickering distant hazard lamp on the abandoned vehicle
    if (hazardLightRef.current) {
      const t = state.clock.elapsedTime;
      const pulse = Math.sin(t * 6.5) > 0.15 ? 3.2 : 0.4;
      hazardLightRef.current.intensity = pulse;
    }
    // Open driver door smoothly when vehicle story node triggered
    if (carDoorRef.current) {
      const targetAngle = vehicleOpened ? -0.95 : 0;
      carDoorRef.current.rotation.y = THREE.MathUtils.damp(carDoorRef.current.rotation.y, targetAngle, 4.5, delta);
    }
    // Lift shelter relay shutter when unlocked
    if (relayShutterRef.current) {
      const targetY = relayUnlocked ? 4.4 : 1.7;
      relayShutterRef.current.position.y = THREE.MathUtils.damp(relayShutterRef.current.position.y, targetY, 3.8, delta);
    }
  });

  return (
    <group>
      {/* Wet Rain-Slicked Asphalt Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={asphaltTex.map}
          roughnessMap={asphaltTex.roughnessMap}
          roughness={0.35}
          metalness={0.22}
        />
      </mesh>

      {/* Raised Concrete Sidewalks */}
      {[-11.5, 11.5].map((sx) => (
        <mesh key={sx} position={[sx, 0.14, 0]} receiveShadow>
          <boxGeometry args={[5.5, 0.28, 92]} />
          <meshStandardMaterial map={concreteTex.map} color="#343942" roughness={0.76} />
        </mesh>
      ))}

      {/* Brutalist Skyscrapers with Selective Architectural Window Bands */}
      {TOWER_SPECS.map((t, idx) => (
        <group key={idx} position={[t.pos[0], 0, t.pos[1]]}>
          <mesh position={[0, t.size[1] / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={t.size} />
            <meshStandardMaterial
              map={concreteTex.map}
              color={t.tint}
              roughness={0.68}
              metalness={0.22}
            />
          </mesh>
          {/* Selective vertical architectural light slit */}
          <mesh position={[t.pos[0] < 0 ? t.size[0] / 2 + 0.05 : -t.size[0] / 2 - 0.05, t.size[1] * 0.42, 0]}>
            <boxGeometry args={[0.08, t.size[1] * 0.52, 0.45]} />
            <meshStandardMaterial
              color="#D49B4B"
              emissive="#D49B4B"
              emissiveIntensity={idx % 2 === 0 ? 0.55 : 0.18}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Elevated Skybridges */}
      <mesh position={[0, 17, -14]} castShadow receiveShadow>
        <boxGeometry args={[28, 2.8, 3.6]} />
        <meshStandardMaterial color="#252B34" roughness={0.6} metalness={0.38} />
      </mesh>
      <mesh position={[0, 23, -28]} castShadow receiveShadow>
        <boxGeometry args={[24, 2.4, 3.2]} />
        <meshStandardMaterial color="#1F242D" roughness={0.65} metalness={0.35} />
      </mesh>

      {/* Abandoned Sleek Transit Sedan (Multi-part Composite Vehicle) */}
      <group position={[-4.5, 0, 14]} rotation={[0, 0.24, 0]}>
        {/* Lower Chassis */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.52, 4.4]} />
          <meshStandardMaterial color="#282E38" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Cabin Glass Canopy */}
        <mesh position={[0, 0.98, -0.15]} castShadow>
          <boxGeometry args={[1.65, 0.46, 2.25]} />
          <meshStandardMaterial color="#0F141B" roughness={0.1} metalness={0.85} />
        </mesh>
        {/* Driver Door (pivots open when inspected) */}
        <group ref={carDoorRef} position={[0.98, 0.55, 0.65]}>
          <mesh position={[0, 0, -0.55]} castShadow>
            <boxGeometry args={[0.08, 0.5, 1.1]} />
            <meshStandardMaterial color="#323946" roughness={0.26} metalness={0.82} />
          </mesh>
        </group>
        {/* 4 Wheels */}
        {[
          [-0.95, 0.34, 1.35],
          [0.95, 0.34, 1.35],
          [-0.95, 0.34, -1.35],
          [0.95, 0.34, -1.35],
        ].map(([wx, wy, wz], wi) => (
          <mesh key={wi} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.24, 18]} />
            <meshStandardMaterial color="#14161A" roughness={0.85} metalness={0.15} />
          </mesh>
        ))}
        {/* Amber Hazard Tail Light & Flickering Point Light */}
        <mesh position={[-0.7, 0.62, 2.22]}>
          <boxGeometry args={[0.35, 0.1, 0.05]} />
          <meshStandardMaterial color="#E09A48" emissive="#E09A48" emissiveIntensity={1.6} />
        </mesh>
        <pointLight
          ref={hazardLightRef}
          position={[-0.7, 0.8, 2.5]}
          color="#E09A48"
          intensity={2.8}
          distance={12}
          decay={2}
        />
      </group>

      {/* Substation Relay Shelter Alcove & Security Shutter */}
      <group position={[13.5, 0, 1]}>
        <mesh position={[0, 2.1, -2.5]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 4.2, 0.4]} />
          <meshStandardMaterial color="#2C323B" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.1, 2.5]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 4.2, 0.4]} />
          <meshStandardMaterial color="#2C323B" roughness={0.75} />
        </mesh>
        <mesh position={[0, 4.2, 0]} castShadow>
          <boxGeometry args={[4.6, 0.4, 5.4]} />
          <meshStandardMaterial color="#242931" roughness={0.7} />
        </mesh>
        {/* Console Terminal inside room */}
        <mesh position={[0.4, 0.75, 0]} castShadow>
          <boxGeometry args={[0.9, 1.5, 1.4]} />
          <meshStandardMaterial color="#1D232C" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Sliding Shutter */}
        <mesh ref={relayShutterRef} position={[-2.0, 1.7, 0]} castShadow>
          <boxGeometry args={[0.2, 3.4, 4.6]} />
          <meshStandardMaterial color="#3A404B" roughness={0.45} metalness={0.68} />
        </mesh>
      </group>

      {/* Rooftop Skybridge Overlook Platform */}
      <group position={[-14, 0, -11]}>
        <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.5, 5.6, 8.5]} />
          <meshStandardMaterial map={concreteTex.map} color="#282E38" roughness={0.75} />
        </mesh>
        <mesh position={[5.8, 1.4, 5.5]} rotation={[-0.42, 0, 0]} receiveShadow>
          <boxGeometry args={[3.2, 0.3, 8.5]} />
          <meshStandardMaterial color="#373D47" roughness={0.65} metalness={0.3} />
        </mesh>
        {skybridgeUnlocked && (
          <pointLight position={[0, 8, 0]} color="#9BBCE0" intensity={4} distance={20} />
        )}
      </group>

      {/* Instanced Avenue Streetlight Poles */}
      <instancedMesh ref={streetLightsRef} args={[undefined, undefined, 10]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 7.2, 8]} />
        <meshStandardMaterial color="#232830" roughness={0.45} metalness={0.72} />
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
