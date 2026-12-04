import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSoftParticleTexture } from '@/src/engine/assets/proceduralTextures';
import type { QualityTier, WeatherEffect } from '@/src/types/world';

interface EnvironmentalEffectsProps {
  weather: WeatherEffect;
  qualityTier: QualityTier;
  reducedMotion: boolean;
}

export function EnvironmentalEffects({
  weather,
  qualityTier,
  reducedMotion,
}: EnvironmentalEffectsProps) {
  const particleTex = useMemo(() => createSoftParticleTexture(), []);
  const pointsRef = useRef<THREE.Points>(null);
  const rainRef = useRef<THREE.LineSegments>(null);

  const multiplier = qualityTier === 'HIGH' ? 1 : qualityTier === 'BALANCED' ? 0.65 : 0.35;
  const pointCount = Math.floor(240 * multiplier);
  const rainCount = Math.floor(420 * multiplier);

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 68;
      pos[i * 3 + 1] = 0.6 + Math.random() * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 68;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [pointCount]);

  const rainGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 64;
      const y = Math.random() * 24;
      const z = (Math.random() - 0.5) * 64;
      pos[i * 6] = x;
      pos[i * 6 + 1] = y;
      pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x - 0.08;
      pos[i * 6 + 4] = y - 0.75;
      pos[i * 6 + 5] = z;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [rainCount]);

  useEffect(() => {
    return () => {
      particleTex.dispose();
      particleGeo.dispose();
      rainGeo.dispose();
    };
  }, [particleTex, particleGeo, rainGeo]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    if (weather === 'rain' && rainRef.current) {
      const attr = rainRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const fallSpeed = 24 * dt;
      for (let i = 0; i < rainCount; i++) {
        const idx = i * 6;
        arr[idx + 1] -= fallSpeed;
        arr[idx + 4] -= fallSpeed;
        arr[idx] -= 1.2 * dt;
        arr[idx + 3] -= 1.2 * dt;
        if (arr[idx + 1] < 0) {
          const rx = (Math.random() - 0.5) * 64;
          const rz = (Math.random() - 0.5) * 64;
          arr[idx] = rx;
          arr[idx + 1] = 22 + Math.random() * 4;
          arr[idx + 2] = rz;
          arr[idx + 3] = rx - 0.08;
          arr[idx + 4] = arr[idx + 1] - 0.75;
          arr[idx + 5] = rz;
        }
      }
      attr.needsUpdate = true;
      return;
    }

    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const isWindy = weather === 'exoplanet-dust';
      const vx = isWindy ? 2.4 * dt : 0.25 * dt;
      const vy = weather === 'mist-leaves' ? -0.35 * dt : 0.14 * dt;

      for (let i = 0; i < pointCount; i++) {
        const idx = i * 3;
        arr[idx] += vx;
        arr[idx + 1] += vy;
        if (arr[idx] > 34) arr[idx] = -34;
        if (arr[idx + 1] > 15) arr[idx + 1] = 0.5;
        if (arr[idx + 1] < 0.4) arr[idx + 1] = 14;
      }
      attr.needsUpdate = true;
    }
  });

  if (weather === 'rain') {
    return (
      <lineSegments ref={rainRef} geometry={rainGeo} frustumCulled={false}>
        <lineBasicMaterial color="#9BB2C9" transparent opacity={0.38} depthWrite={false} />
      </lineSegments>
    );
  }

  const pointColor =
    weather === 'dust'
      ? '#E8C58E'
      : weather === 'mist-leaves'
        ? '#B7D4B4'
        : weather === 'exoplanet-dust'
          ? '#D6A478'
          : '#D4B596';

  return (
    <points ref={pointsRef} geometry={particleGeo} frustumCulled={false}>
      <pointsMaterial
        map={particleTex}
        color={pointColor}
        size={weather === 'fog-embers' ? 0.22 : 0.18}
        transparent
        opacity={0.45}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
