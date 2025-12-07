import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { AppState } from '../types';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

// --- Types for MediaPipe ---
interface Landmark {
  x: number;
  y: number;
  z: number;
}

export const GestureController: React.FC = () => {
  const { setHandState, setAppState } = useStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastVideoTime = useRef(-1);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);

  // --- Mouse & Touch Interaction ---
  useEffect(() => {
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let clientX, clientY;
      if ('touches' in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      }

      // Map screen coordinates to -1 to 1
      const x = (clientX / window.innerWidth) * 2 - 1;
      const y = -(clientY / window.innerHeight) * 2 + 1; // Invert Y for 3D feel
      
      setHandState({ position: { x, y } });
    };

    const handlePointerDown = () => {
       // Pressing down acts like "Closing Hand" -> Form Tree
       setHandState({ isOpen: false });
       setAppState(AppState.FORMED);
    };

    const handlePointerUp = () => {
       // Releasing acts like "Opening Hand" -> Unleash Chaos
       setHandState({ isOpen: true });
       setAppState(AppState.CHAOS);
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mouseup', handlePointerUp);
    
    // Passive false to allow scroll blocking if needed, but here we just want coords
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchend', handlePointerUp);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mouseup', handlePointerUp);
      
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [setHandState, setAppState]);

  // --- MediaPipe Initialization ---
  useEffect(() => {
    const initVision = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );
        
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        setLoading(false);
        startWebcam();
      } catch (err) {
        console.error("Failed to load vision tasks", err);
        setError("Camera/AI Init Failed");
        setLoading(false);
      }
    };

    initVision();

    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const startWebcam = async () => {
    if (!videoRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', predictWebcam);
    } catch (err) {
      console.error("Webcam denied", err);
      setError("Camera Access Denied");
    }
  };

  const predictWebcam = () => {
    const video = videoRef.current;
    const landmarker = handLandmarkerRef.current;
    
    if (video && landmarker) {
       let startTimeMs = performance.now();
       if (video.currentTime !== lastVideoTime.current) {
          lastVideoTime.current = video.currentTime;
          const result = landmarker.detectForVideo(video, startTimeMs);
          
          if (result.landmarks && result.landmarks.length > 0) {
             processLandmarks(result.landmarks[0]);
          }
       }
    }
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processLandmarks = (landmarks: Landmark[]) => {
      const wrist = landmarks[0];
      const rawX = wrist.x; 
      const rawY = wrist.y;
      
      // Mix MediaPipe input with mouse input logic
      const x = (1 - rawX) * 2 - 1; 
      const y = -(rawY * 2 - 1); 
      
      setHandState({ position: { x, y } });

      const isFingerExtended = (tipIdx: number, pipIdx: number) => {
          const dTip = Math.hypot(landmarks[tipIdx].x - wrist.x, landmarks[tipIdx].y - wrist.y);
          const dPip = Math.hypot(landmarks[pipIdx].x - wrist.x, landmarks[pipIdx].y - wrist.y);
          return dTip > dPip;
      };

      const indexOpen = isFingerExtended(8, 6);
      const middleOpen = isFingerExtended(12, 10);
      const ringOpen = isFingerExtended(16, 14);
      const pinkyOpen = isFingerExtended(20, 18);
      
      const openCount = [indexOpen, middleOpen, ringOpen, pinkyOpen].filter(Boolean).length;
      const isHandOpen = openCount >= 3;
      
      setHandState({ isOpen: isHandOpen });
      setAppState(isHandOpen ? AppState.CHAOS : AppState.FORMED);
  };

  return (
    <div className="absolute bottom-4 right-4 z-50 flex flex-col items-center">
        {/* Luxury Frame for Webcam */}
        <div className={`
            relative w-32 h-24 md:w-48 md:h-36 
            border-4 border-[#FFD700] rounded-lg 
            overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.6)]
            bg-black transition-opacity duration-1000
            ${loading ? 'opacity-0' : 'opacity-100'}
        `}>
             <video 
                ref={videoRef} 
                className="w-full h-full object-cover transform -scale-x-100" 
                autoPlay 
                playsInline 
                muted
             />
             <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[rgba(255,215,0,0.1)] to-transparent pointer-events-none"></div>
        </div>
        
        {/* Status Text */}
        <div className="mt-2 text-[#FFD700] font-luxury text-xs tracking-widest uppercase text-shadow-gold">
            {error ? error : loading ? "Summoning Vision..." : "Active"}
        </div>
        {!error && !loading && (
             <div className="text-[10px] text-green-100 opacity-60 font-body italic text-center">
                Hand Open / Release: Unleash <br/> Closed / Press: Form Tree
             </div>
        )}
    </div>
  );
};

export const PhysicsSystem: React.FC = () => {
    const setProgress = useStore((state) => state.setProgress);
    const isOpen = useStore((state) => state.handState.isOpen);
    
    useFrame(() => {
        const currentProgress = useStore.getState().progress;
        // Target progress: 1 if Closed (Formed), 0 if Open (Chaos)
        const target = isOpen ? 0 : 1;
        
        const speed = 0.05;
        const newProgress = THREE.MathUtils.lerp(currentProgress, target, speed);
        
        if (Math.abs(newProgress - target) > 0.0001) {
            setProgress(newProgress);
        }
    });

    return null;
};