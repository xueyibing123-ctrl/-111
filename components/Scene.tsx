import React, { useRef } from 'react';
import { PerspectiveCamera, Environment, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { Polaroids } from './Polaroids';
import { Star } from './Star';
import { useStore } from '../store';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Extend JSX IntrinsicElements for R3F components to fix type errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      spotLight: any;
      pointLight: any;
      group: any;
      mesh: any;
      planeGeometry: any;
      meshStandardMaterial: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        ambientLight: any;
        spotLight: any;
        pointLight: any;
        group: any;
        mesh: any;
        planeGeometry: any;
        meshStandardMaterial: any;
      }
    }
  }
}

export const Scene: React.FC = () => {
  const handState = useStore((state) => state.handState);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  // Parallax effect based on "Hand" position
  useFrame((state) => {
    if (cameraRef.current) {
        const targetX = handState.position.x * 5; // Move range
        const targetY = 4 + handState.position.y * 2;
        
        // Smooth camera movement
        cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, targetX, 0.05);
        cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, 0.05);
        cameraRef.current.lookAt(0, 3, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera 
        ref={cameraRef} 
        makeDefault 
        position={[0, 4, 20]} 
        fov={50} 
      />
      
      <Environment preset="lobby" />
      
      {/* Cinematic Lighting */}
      <ambientLight intensity={0.2} color="#046307" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={2} 
        color="#FFD700" 
        castShadow 
      />
      <pointLight position={[-10, 5, 10]} intensity={1} color="#ffffff" />

      {/* 3D Content */}
      <group position={[0, 0, 0]}>
        <Star />
        <Foliage />
        <Ornaments />
        <Polaroids />
        {/* Floor Reflection */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, 0]}>
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial 
                color="#000000" 
                roughness={0} 
                metalness={0.8} 
            />
        </mesh>
      </group>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.5} 
            radius={0.4}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};