import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getConePoint, getRandomSpherePoint } from '../utils/geometry';

// Extend JSX IntrinsicElements for R3F components to fix type errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      shaderMaterial: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        points: any;
        bufferGeometry: any;
        bufferAttribute: any;
        shaderMaterial: any;
      }
    }
  }
}

// Custom Shader Material for the Foliage
const FoliageShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uColorHigh: { value: new THREE.Color('#0f4d0f') }, // Emerald Green
    uColorLow: { value: new THREE.Color('#011a01') },  // Darker Green
    uGold: { value: new THREE.Color('#FFD700') },      // Gold for sparkle
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aChaosPos;
    attribute vec3 aTargetPos;
    attribute float aRandom;
    
    varying float vRandom;
    varying vec3 vColor;
    
    // Cubic ease out function
    float easeOutCubic(float x) {
      return 1.0 - pow(1.0 - x, 3.0);
    }

    void main() {
      vRandom = aRandom;
      
      // Interpolate between chaos and target
      // We add some noise based on randomness to desynchronize particles
      float localProgress = smoothstep(0.0, 1.0, uProgress);
      
      // Lerp position
      vec3 pos = mix(aChaosPos, aTargetPos, localProgress);
      
      // Add a floating effect when in chaos mode (low progress)
      if (uProgress < 0.9) {
        float floatSpeed = 0.5;
        float floatAmp = 0.5 * (1.0 - uProgress);
        pos.y += sin(uTime * floatSpeed + aRandom * 10.0) * floatAmp;
        pos.x += cos(uTime * floatSpeed * 0.5 + aRandom * 10.0) * floatAmp;
      }
      
      // "Explosion" feel during transition
      // Push out slightly during middle of transition
      float expansion = sin(localProgress * 3.14159) * 2.0;
      pos += normalize(pos) * expansion * aRandom * 0.5;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      
      // Size attenuation
      gl_PointSize = (4.0 * aRandom + 2.0) * (20.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorHigh;
    uniform vec3 uColorLow;
    uniform vec3 uGold;
    varying float vRandom;
    
    void main() {
      // Circular particle
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;
      
      // Gradient color
      vec3 color = mix(uColorLow, uColorHigh, vRandom);
      
      // Occasional gold sparkle
      if (vRandom > 0.9) {
        color = mix(color, uGold, 0.8);
      }
      
      // Fake lighting
      float light = 1.0 - dist * 1.5;
      gl_FragColor = vec4(color * light, 1.0);
    }
  `
};

const COUNT = 15000;

export const Foliage: React.FC = () => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  // Optimization: Do not subscribe to store updates in the render body.
  // Instead, read state in useFrame.

  const { positions, chaosPositions, randoms } = useMemo(() => {
    const chaosArr = new Float32Array(COUNT * 3);
    const targetArr = new Float32Array(COUNT * 3);
    const randomArr = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const chaos = getRandomSpherePoint(15);
      const target = getConePoint(12, 5, -5); // Tree dimensions

      chaosArr[i * 3] = chaos.x;
      chaosArr[i * 3 + 1] = chaos.y;
      chaosArr[i * 3 + 2] = chaos.z;

      targetArr[i * 3] = target.x;
      targetArr[i * 3 + 1] = target.y;
      targetArr[i * 3 + 2] = target.z;

      randomArr[i] = Math.random();
    }

    return {
      positions: targetArr, // Initial buffer (will be overridden by shader)
      chaosPositions: chaosArr,
      randoms: randomArr,
    };
  }, []);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Read progress directly from store state to avoid re-rendering component
      shaderRef.current.uniforms.uProgress.value = useStore.getState().progress;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={COUNT}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={COUNT}
          array={positions} // Target is the 'normal' position
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={COUNT}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        args={[FoliageShaderMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};