"use client";

import React, { useEffect, useRef, useState } from "react";

export default function CoffeeScrollCanvas({ play, onReady }: { play: boolean, onReady?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      setIsReady(true);
      onReady?.();
    };

    // If metadata is already loaded
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      video.addEventListener("loadedmetadata", handleLoadedMetadata);
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [onReady]);

  // Trigger play when the component is in view and ready
  useEffect(() => {
    if (play && isReady && videoRef.current) {
      videoRef.current.playbackRate = 1.5;
      videoRef.current.play().catch((err) => console.warn("Video playback interrupted:", err));
    }
  }, [play, isReady]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", backgroundColor: "#000000" }}>
      <video
        ref={videoRef}
        src="/coffeemp4.mp4"
        muted
        playsInline
        preload="auto"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: isReady ? 1 : 0,
          transition: "opacity 1s ease",
          transform: "scale(0.9)",
          maskImage: "radial-gradient(circle at center, black 40%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(circle at center, black 40%, transparent 85%)",
        }}
      />
      {/* Watermark Blur Overlay (Left Edge) */}
      <div 
        className="absolute top-0 left-0 w-24 md:w-32 h-full z-10 pointer-events-none"
        style={{
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          maskImage: "linear-gradient(to right, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, black 0%, transparent 100%)"
        }}
      />
    </div>
  );
}
