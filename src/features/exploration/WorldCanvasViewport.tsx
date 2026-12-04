import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { SceneController } from '@/src/engine/camera/SceneController';
import { detectWebGLCapabilities } from '@/src/engine/core/webglDetect';
import { AtmosphericSky } from '@/src/engine/environment/AtmosphericSky';
import { EnvironmentalEffects } from '@/src/engine/environment/EnvironmentalEffects';
import {
  ensureRapierInitialized,
  WorldPhysicsSimulation,
} from '@/src/engine/physics/PhysicsWorld';
import { ExplorationHud } from '@/src/features/exploration/ExplorationHud';
import { StoryboardExplorerFallback } from '@/src/features/exploration/StoryboardExplorerFallback';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

const LostCivilizationWorld = lazy(
  () => import('@/src/worlds/lost-civilization/LostCivilizationWorld'),
);
const LastCityWorld = lazy(() => import('@/src/worlds/last-city/LastCityWorld'));
const ForbiddenForestWorld = lazy(
  () => import('@/src/worlds/forbidden-forest/ForbiddenForestWorld'),
);
const BeyondEarthWorld = lazy(() => import('@/src/worlds/beyond-earth/BeyondEarthWorld'));
const HauntedEstateWorld = lazy(() => import('@/src/worlds/haunted-estate/HauntedEstateWorld'));

interface WorldCanvasViewportProps {
  world: WorldDefinition;
}

export function WorldCanvasViewport({ world }: WorldCanvasViewportProps) {
  const preferences = useUniverseStore((s) => s.preferences);
  const storyboardFallbackMode = useUniverseStore((s) => s.storyboardFallbackMode);
  const [physics, setPhysics] = useState<WorldPhysicsSimulation | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const webglReport = useMemo(() => detectWebGLCapabilities(), []);

  useEffect(() => {
    let active = true;
    let sim: WorldPhysicsSimulation | null = null;

    ensureRapierInitialized().then(() => {
      if (!active) return;
      sim = new WorldPhysicsSimulation(world.spawnPosition);
      setPhysics(sim);
    });

    return () => {
      active = false;
      setPhysics(null);
      sim?.dispose();
    };
  }, [world.id, world.spawnPosition]);

  useEffect(() => {
    audioEngine.applySettings(preferences);
    return () => {
      audioEngine.stopAmbient();
    };
  }, [preferences]);

  if (!webglReport.webgl2Supported || contextLost) {
    return <StoryboardExplorerFallback world={world} reason="no-webgl" />;
  }

  if (storyboardFallbackMode) {
    return <StoryboardExplorerFallback world={world} reason="user-choice" />;
  }

  const dpr: [number, number] = webglReport.isSoftwareGl
    ? [1, 1]
    : preferences.qualityTier === 'HIGH'
      ? [1, 2]
      : preferences.qualityTier === 'BALANCED'
        ? [1, 1.5]
        : [1, 1];

  const shadowMapSize = preferences.qualityTier === 'HIGH' ? 2048 : 1024;
  const sunPosition: [number, number, number] =
    world.id === 'last-city'
      ? [22, 34, 24]
      : world.id === 'haunted-estate'
        ? [-18, 28, 28]
        : [30, 42, 22];

  const renderWorldScene = () => {
    switch (world.id) {
      case 'lost-civilization':
        return <LostCivilizationWorld world={world} physics={physics} />;
      case 'last-city':
        return <LastCityWorld world={world} physics={physics} />;
      case 'forbidden-forest':
        return <ForbiddenForestWorld world={world} physics={physics} />;
      case 'beyond-earth':
        return <BeyondEarthWorld world={world} physics={physics} />;
      case 'haunted-estate':
        return <HauntedEstateWorld world={world} physics={physics} />;
      default:
        // Custom worlds created via Admin Studio reuse the atmospheric highland ruins stage
        return <LostCivilizationWorld world={world} physics={physics} />;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#090A0D] overflow-hidden select-none"
      onPointerDown={() => {
        audioEngine.unlockFromGesture();
        audioEngine.startWorldAmbient(world.id);
      }}
    >
      <Canvas
        dpr={dpr}
        shadows={!webglReport.isSoftwareGl && preferences.qualityTier !== 'LOW'}
        camera={{ fov: 52, near: 0.2, far: 280, position: world.introShot.cameraPosition }}
        gl={{
          antialias: !webglReport.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <AtmosphericSky
          skyTopColor={world.skyTopColor}
          skyBottomColor={world.skyBottomColor}
          fogColor={world.fogColor}
          fogDensity={world.id === 'beyond-earth' ? 0.011 : 0.017}
          sunPosition={sunPosition}
          sunColor={world.id === 'haunted-estate' ? '#9AB4D6' : '#FFE3BC'}
          sunIntensity={world.id === 'haunted-estate' || world.id === 'last-city' ? 1.55 : 2.35}
          isSoftwareGl={webglReport.isSoftwareGl}
          shadowMapSize={shadowMapSize}
        />

        <EnvironmentalEffects
          weather={world.weather}
          qualityTier={preferences.qualityTier}
          reducedMotion={preferences.reducedMotion}
        />

        <SceneController world={world} physics={physics} />

        <Suspense fallback={null}>{renderWorldScene()}</Suspense>
      </Canvas>

      <ExplorationHud world={world} />
    </div>
  );
}
