import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getRandomSpherePoint } from '../utils/geometry';

// Extend JSX IntrinsicElements for R3F
declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      extrudeGeometry: any;
      meshStandardMaterial: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        mesh: any;
        extrudeGeometry: any;
        meshStandardMaterial: any;
      }
    }
  }
}

const createStarShape = (outerRadius: number, innerRadius: number) => {
  const shape = new THREE.Shape();
  const points = 5;
  // Start at top point
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 === 0) ? outerRadius : innerRadius;
    const a = (i / (points * 2)) * Math.PI * 2;
    // Rotate -Math.PI/2 to point upwards initially, but geometry logic might vary. 
    // Standard sin/cos with Math.PI/2 makes it point up.
    const x = Math.cos(a + Math.PI / 2) * r;
    const y = Math.sin(a + Math.PI / 2) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
};

export const Star: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Physics Data
  const { chaosPos, targetPos } = useMemo(() => {
    // Target: Top of the tree.
    // Based on Foliage: height 12, offset -5. Top is approx y=7.
    // Let's put the star slightly higher at y=7.5 or 8.
    const target = new THREE.Vector3(0, 7.8, 0);
    
    // Chaos: Random point high up
    const chaos = getRandomSpherePoint(10);
    chaos.y += 10; // Keep it high
    
    return { chaosPos: chaos, targetPos: target };
  }, []);

  const starShape = useMemo(() => createStarShape(1.2, 0.6), []);
  
  const extrudeSettings = useMemo(() => ({
    depth: 0.4,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 2
  }), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    
    const time = state.clock.elapsedTime;
    const progress = useStore.getState().progress; // Transient update
    
    // Interpolate Position
    const localProgress = THREE.MathUtils.smoothstep(progress, 0, 1);
    
    meshRef.current.position.lerpVectors(chaosPos, targetPos, localProgress);
    
    // Rotation
    // In chaos: tumble. In Formed: slow spin.
    if (progress < 0.9) {
        meshRef.current.rotation.x = time * 0.5;
        meshRef.current.rotation.y = time * 0.8;
        meshRef.current.rotation.z = time * 0.3;
    } else {
        // Upright rotation
        meshRef.current.rotation.x = 0;
        meshRef.current.rotation.z = 0;
        meshRef.current.rotation.y = time * 0.5;
    }
    
    // Pulsing Glow Scale
    const scale = 1 + Math.sin(time * 2) * 0.05;
    meshRef.current.scale.setScalar(scale);
  });

  return (
    <mesh ref={meshRef}>
      <extrudeGeometry args={[starShape, extrudeSettings]} />
      <meshStandardMaterial 
        color="#FFD700" 
        emissive="#FFD700"
        emissiveIntensity={0.8}
        metalness={1}
        roughness={0.1}
      />
    </mesh>
  );
};