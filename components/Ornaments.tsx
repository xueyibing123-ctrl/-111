import React, { useLayoutEffect, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getConePoint, getRandomSpherePoint } from '../utils/geometry';

// Extend JSX IntrinsicElements for R3F components to fix type errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      instancedMesh: any;
      sphereGeometry: any;
      boxGeometry: any;
      meshStandardMaterial: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        instancedMesh: any;
        sphereGeometry: any;
        boxGeometry: any;
        meshStandardMaterial: any;
      }
    }
  }
}

const SPHERE_COUNT = 150;
const BOX_COUNT = 80;

const tempObj = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

// Helper to generate data for instances
const generateData = (count: number, chaosRadius: number, scaleRange: [number, number]) => {
  return new Array(count).fill(0).map(() => {
    const chaos = getRandomSpherePoint(chaosRadius);
    const target = getConePoint(11, 5.2, -5); 
    const scale = scaleRange[0] + Math.random() * (scaleRange[1] - scaleRange[0]);
    // Palette: Gold, Red, Green
    const r = Math.random();
    let color = '#FFD700';
    if (r < 0.33) color = '#8B0000';
    else if (r < 0.66) color = '#0f4d0f';

    return { chaos, target, scale, color, speed: 0.5 + Math.random() };
  });
};

export const Ornaments: React.FC = () => {
  const sphereRef = useRef<THREE.InstancedMesh>(null);
  const boxRef = useRef<THREE.InstancedMesh>(null);
  
  const sphereData = useMemo(() => generateData(SPHERE_COUNT, 20, [0.2, 0.4]), []);
  const boxData = useMemo(() => generateData(BOX_COUNT, 20, [0.3, 0.5]), []);

  // Initialization layout effect
  useLayoutEffect(() => {
    if (sphereRef.current) {
      sphereData.forEach((d, i) => {
        tempObj.position.copy(d.target);
        tempObj.scale.setScalar(d.scale);
        tempObj.updateMatrix();
        sphereRef.current!.setMatrixAt(i, tempObj.matrix);
        sphereRef.current!.setColorAt(i, new THREE.Color(d.color));
      });
      sphereRef.current.instanceMatrix.needsUpdate = true;
    }
    
    if (boxRef.current) {
      boxData.forEach((d, i) => {
        tempObj.position.copy(d.target);
        tempObj.scale.setScalar(d.scale);
        tempObj.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        tempObj.updateMatrix();
        boxRef.current!.setMatrixAt(i, tempObj.matrix);
        boxRef.current!.setColorAt(i, new THREE.Color(d.color));
      });
      boxRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [sphereData, boxData]);

  // Animation Loop
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const progress = useStore.getState().progress; // Transient update
    const localProgress = THREE.MathUtils.smoothstep(progress, 0, 1);

    // Update Spheres
    if (sphereRef.current) {
        sphereData.forEach((d, i) => {
            tempVec3.lerpVectors(d.chaos, d.target, localProgress);
            
            if (progress < 0.95) {
                tempVec3.y += Math.sin(time * d.speed + i) * 0.1 * (1 - localProgress);
                tempVec3.x += Math.cos(time * d.speed * 0.5 + i) * 0.1 * (1 - localProgress);
                tempObj.rotation.x = time * d.speed;
                tempObj.rotation.y = time * d.speed * 0.5;
            } else {
                tempObj.rotation.set(0,0,0);
            }
            
            tempObj.position.copy(tempVec3);
            tempObj.scale.setScalar(d.scale);
            tempObj.updateMatrix();
            sphereRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        sphereRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Boxes (Gifts)
    if (boxRef.current) {
        boxData.forEach((d, i) => {
            tempVec3.lerpVectors(d.chaos, d.target, localProgress);

            if (progress < 0.95) {
                tempVec3.y += Math.sin(time * d.speed + i * 2) * 0.1 * (1 - localProgress);
                tempObj.rotation.x = time * d.speed;
                tempObj.rotation.y = time * d.speed;
            } else {
                // Keep random rotation for boxes so they look like tumbled gifts
                // Or align them? Let's keep them slightly tumbled but stable
                tempObj.rotation.set(d.chaos.x, d.chaos.y, 0); // static random-ish
            }

            tempObj.position.copy(tempVec3);
            tempObj.scale.setScalar(d.scale);
            tempObj.updateMatrix();
            boxRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        boxRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
        {/* Baubles */}
        <instancedMesh ref={sphereRef} args={[undefined, undefined, SPHERE_COUNT]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial 
                metalness={1} 
                roughness={0.1} 
                envMapIntensity={1.5}
            />
        </instancedMesh>
        
        {/* Gift Boxes */}
        <instancedMesh ref={boxRef} args={[undefined, undefined, BOX_COUNT]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial 
                metalness={0.6} 
                roughness={0.2} 
                envMapIntensity={1.2}
            />
        </instancedMesh>
    </group>
  );
};