import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { StoryNode } from '@/src/types/world';

interface StoryNodeBeaconProps {
  node: StoryNode;
  isCompleted: boolean;
  isLocked: boolean;
  accentColor: string;
}

export function StoryNodeBeacon({
  node,
  isCompleted,
  isLocked,
  accentColor,
}: StoryNodeBeaconProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useUniverseStore((s) => s.preferences.reducedMotion);

  useFrame((state, delta) => {
    if (!ringRef.current || reducedMotion || isLocked) return;
    ringRef.current.rotation.y += delta * 0.65;
    ringRef.current.position.y = 1.55 + Math.sin(state.clock.elapsedTime * 1.8) * 0.07;
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (isLocked) return;
    audioEngine.unlockFromGesture();
    audioEngine.playNarrativeCue(node.audioMood, 0);
    useUniverseStore.getState().triggerStoryNode(node);
  };

  return (
    <group position={node.position}>
      {/* Grounded stone/bronze instrument plinth */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.62, 0.72, 0.24, 16]} />
        <meshStandardMaterial color="#252830" roughness={0.82} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow onClick={handleClick}>
        <cylinderGeometry args={[0.18, 0.26, 0.82, 12]} />
        <meshStandardMaterial color="#3B3F4A" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Interactive metallic astrolabe ring */}
      <mesh ref={ringRef} position={[0, 1.55, 0]} onClick={handleClick}>
        <torusGeometry args={[0.32, 0.03, 10, 28]} />
        <meshStandardMaterial
          color={isLocked ? '#4B505C' : isCompleted ? '#6E9A7A' : accentColor}
          emissive={isLocked ? '#000000' : isCompleted ? '#2B4A33' : accentColor}
          emissiveIntensity={isLocked ? 0 : isCompleted ? 0.35 : 0.7}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>

      {!isLocked && (
        <pointLight
          position={[0, 1.65, 0]}
          color={isCompleted ? '#78A87A' : accentColor}
          intensity={isCompleted ? 0.9 : 2.1}
          distance={7}
          decay={2}
        />
      )}
    </group>
  );
}
