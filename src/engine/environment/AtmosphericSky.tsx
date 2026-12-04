import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface AtmosphericSkyProps {
  skyTopColor: string;
  skyBottomColor: string;
  fogColor: string;
  fogDensity?: number;
  sunPosition?: [number, number, number];
  sunColor?: string;
  sunIntensity?: number;
  hemiSkyColor?: string;
  hemiGroundColor?: string;
  hemiIntensity?: number;
  isSoftwareGl: boolean;
  shadowMapSize?: number;
}

export function AtmosphericSky({
  skyTopColor,
  skyBottomColor,
  fogColor,
  fogDensity = 0.016,
  sunPosition = [32, 42, 24],
  sunColor = '#FFE2B8',
  sunIntensity = 2.4,
  hemiSkyColor = '#8BA7C4',
  hemiGroundColor = '#3A3228',
  hemiIntensity = 0.75,
  isSoftwareGl,
  shadowMapSize = 1024,
}: AtmosphericSkyProps) {
  const { gl, scene } = useThree();

  // Populate studio environment reflection map via RoomEnvironment on all devices
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envTex = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;
    room.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  // Horizon-matched atmospheric fog
  useEffect(() => {
    scene.fog = new THREE.FogExp2(fogColor, fogDensity);
    scene.background = new THREE.Color(fogColor);
    return () => {
      scene.fog = null;
    };
  }, [scene, fogColor, fogDensity]);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(skyTopColor) },
        uBottom: { value: new THREE.Color(skyBottomColor) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.08, 0.62, h);
          vec3 col = mix(uBottom, uTop, t);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [skyTopColor, skyBottomColor]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  return (
    <>
      <mesh material={skyMaterial} scale={[220, 220, 220]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      <hemisphereLight args={[hemiSkyColor, hemiGroundColor, hemiIntensity]} />

      <directionalLight
        position={sunPosition}
        color={sunColor}
        intensity={sunIntensity}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Cool rim light for architectural & terrain edge separation */}
      <directionalLight
        position={[-sunPosition[0] * 0.8, 18, -sunPosition[2] * 0.8]}
        color="#7FA4C9"
        intensity={0.55}
      />
    </>
  );
}
