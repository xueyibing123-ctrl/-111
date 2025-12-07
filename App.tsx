import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/Scene';
import { Overlay } from './components/Overlay';
import { GestureController, PhysicsSystem } from './components/GestureController';

const App: React.FC = () => {
  return (
    <div className="w-full h-screen relative bg-black">
      <GestureController />
      
      <Canvas 
        dpr={[1, 2]} 
        shadows
        gl={{ antialias: false, toneMappingExposure: 1.5 }}
      >
        <PhysicsSystem />
        <Scene />
      </Canvas>
      
      <Overlay />
    </div>
  );
};

export default App;