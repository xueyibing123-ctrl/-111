import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getConePoint, getRandomSpherePoint } from '../utils/geometry';

// Extend JSX IntrinsicElements for R3F components to fix type errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      instancedMesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        instancedMesh: any;
        boxGeometry: any;
        meshStandardMaterial: any;
      }
    }
  }
}

const PHOTO_COUNT = 15;
const tempObj = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

// Placeholder texture loader would be better, but we'll use random colored planes or simple textures
export const Polaroids: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const data = useMemo(() => {
    return new Array(PHOTO_COUNT).fill(0).map((_, i) => {
      const chaos = getRandomSpherePoint(18); 
      const target = getConePoint(10, 4.5, -4);
      return { chaos, target, id: i, rotationPhase: Math.random() * Math.PI };
    });
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const progress = useStore.getState().progress; // Transient update
    
    data.forEach((d, i) => {
      const localProgress = THREE.MathUtils.smoothstep(progress, 0, 1);
      
      tempVec3.lerpVectors(d.chaos, d.target, localProgress);
      
      // Floating animation
      if (progress < 0.99) {
          tempVec3.y += Math.sin(time + d.id) * 0.2 * (1 - localProgress);
      }
      
      tempObj.position.copy(tempVec3);
      
      // Look at camera or center? 
      // In chaos: random rotation. In Tree: face outwards approx
      if (progress > 0.8) {
        // Approximate "facing out" from center y axis
        const angle = Math.atan2(tempVec3.x, tempVec3.z);
        tempObj.rotation.set(0, angle, 0);
      } else {
        tempObj.rotation.set(
            time * 0.2 + d.rotationPhase, 
            time * 0.3 + d.rotationPhase, 
            0
        );
      }
      
      tempObj.scale.setScalar(1.5); // Photo size
      tempObj.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObj.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PHOTO_COUNT]}>
      <boxGeometry args={[1, 1.2, 0.05]} />
      <meshStandardMaterial color="#fffff0" roughness={0.8} />
    </instancedMesh>
  );
};