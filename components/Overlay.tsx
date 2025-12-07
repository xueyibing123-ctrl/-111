import React, { useEffect, useRef, useState } from 'react';

// "We Wish You a Merry Christmas" by Kevin MacLeod (Public Domain / CC BY 3.0)
// Hosted on Wikimedia Commons which allows direct hotlinking for this purpose.
const MUSIC_URL = "https://upload.wikimedia.org/wikipedia/commons/4/49/We_Wish_You_a_Merry_Christmas_-_Kevin_MacLeod.ogg";

export const Overlay: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    // Function to try playing audio
    const attemptPlay = async () => {
      if (audioRef.current) {
        try {
          audioRef.current.volume = 0.5; 
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (err) {
          // Auto-play was prevented
          console.log("Autoplay blocked, waiting for interaction");
          setIsPlaying(false);
        }
      }
    };

    // Attempt immediately (works in some contexts like reloads if previously interacted)
    attemptPlay();

    // Unlock audio on first user interaction (click, touch, or key)
    const handleInteraction = () => {
      if (!hasInteracted && audioRef.current) {
        // If it's not playing, try to play it now that we have user intent
        if (audioRef.current.paused) {
          audioRef.current.play()
            .then(() => setIsPlaying(true))
            .catch((e) => console.error("Play failed even after interaction", e));
        }
        setHasInteracted(true);
      }
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [hasInteracted]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10 text-center">
      
      {/* Audio Element */}
      <audio ref={audioRef} src={MUSIC_URL} loop crossOrigin="anonymous" />

      {/* Music Toggle Button (Pointer events enabled) */}
      <div className="absolute top-8 right-8 pointer-events-auto z-50">
        <button 
          onClick={togglePlay}
          className="text-[#FFD700] hover:text-white transition-colors duration-300 focus:outline-none"
          title={isPlaying ? "Mute Music" : "Play Music"}
        >
          {isPlaying ? (
            // Volume Up Icon
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
            </svg>
          ) : (
            // Volume Mute Icon
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 opacity-60">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
            </svg>
          )}
        </button>
      </div>

      {/* Header */}
      <header className="flex flex-col items-center animate-fade-in-down mt-12 md:mt-0">
        <h1 className="font-luxury text-4xl md:text-6xl text-[#FFD700] drop-shadow-[0_0_10px_rgba(255,215,0,0.5)] tracking-widest uppercase mb-2 leading-tight">
          MERRY CHRISTMAS<br />
          <span className="text-3xl md:text-5xl">CHEN XIAO.</span>
        </h1>
        <div className="h-0.5 w-32 bg-[#FFD700] shadow-[0_0_10px_#FFD700] mt-2"></div>
        <p className="font-body text-[#e0f2e0] mt-4 text-lg italic tracking-wide opacity-80 max-w-lg">
          love u so much
        </p>
      </header>

      {/* Decorative Corners */}
      <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-[#FFD700] opacity-50"></div>
      <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-[#FFD700] opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-[#FFD700] opacity-50"></div>
      <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-[#FFD700] opacity-50"></div>

    </div>
  );
};