import React, { useEffect, useRef } from "react";

export default function DiceSpinner({ value, spinning }: { value: number; spinning: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (spinning && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  }, [spinning]);

  // Faces SVG para cada valor
  const faces = [
    null,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#18141A" /></svg>,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="16" cy="16" r="8" fill="#18141A" /><circle cx="48" cy="48" r="8" fill="#18141A" /></svg>,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="16" cy="16" r="8" fill="#18141A" /><circle cx="32" cy="32" r="8" fill="#18141A" /><circle cx="48" cy="48" r="8" fill="#18141A" /></svg>,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="16" cy="16" r="8" fill="#18141A" /><circle cx="48" cy="16" r="8" fill="#18141A" /><circle cx="16" cy="48" r="8" fill="#18141A" /><circle cx="48" cy="48" r="8" fill="#18141A" /></svg>,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="16" cy="16" r="8" fill="#18141A" /><circle cx="48" cy="16" r="8" fill="#18141A" /><circle cx="32" cy="32" r="8" fill="#18141A" /><circle cx="16" cy="48" r="8" fill="#18141A" /><circle cx="48" cy="48" r="8" fill="#18141A" /></svg>,
    <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="16" cy="16" r="8" fill="#18141A" /><circle cx="48" cy="16" r="8" fill="#18141A" /><circle cx="16" cy="32" r="8" fill="#18141A" /><circle cx="48" cy="32" r="8" fill="#18141A" /><circle cx="16" cy="48" r="8" fill="#18141A" /><circle cx="48" cy="48" r="8" fill="#18141A" /></svg>
  ];

  return (
    <div style={{
      width: 80,
      height: 80,
      perspective: 400,
      margin: "0 auto",
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <div
        style={{
          width: 64,
          height: 64,
          background: "linear-gradient(145deg, #fff 70%, #FFD700 100%)",
          borderRadius: 16,
          border: "4px solid #FFD700",
          boxShadow: "0 4px 24px #0007, 0 0 0 4px #FFD70055",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transformStyle: "preserve-3d",
          animation: spinning ? "dice-3d-spin 0.7s cubic-bezier(.68,-0.55,.27,1.55)" : "none",
        }}
      >
        {faces[value]}
      </div>
      <audio ref={audioRef} src="/dice-roll.mp3" preload="auto" />
      <style>{`
        @keyframes dice-3d-spin {
          0% { transform: rotateY(0deg) rotateX(0deg) scale(1); }
          40% { transform: rotateY(360deg) rotateX(180deg) scale(1.2); }
          100% { transform: rotateY(720deg) rotateX(360deg) scale(1); }
        }
      `}</style>
    </div>
  );
}
