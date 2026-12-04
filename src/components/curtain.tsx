"use client";

import { useEffect, useState } from "react";

export function Curtain() {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem("gravity-curtain")) {
        setPlaying(true);
        sessionStorage.setItem("gravity-curtain", "1");
      }
    } catch { setPlaying(true); }
    const replay = () => setPlaying(true);
    window.addEventListener("gravity:curtain", replay);
    return () => window.removeEventListener("gravity:curtain", replay);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timeout = setTimeout(() => setPlaying(false), 3000);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setPlaying(false); };
    window.addEventListener("keydown", escape);
    return () => { clearTimeout(timeout); window.removeEventListener("keydown", escape); };
  }, [playing]);
  if (!playing) return null;
  return <div className="curtain-intro" aria-label="Animasi pembuka bioskop">
    <div className="curtain-panel curtain-left" aria-hidden="true"/><div className="curtain-panel curtain-right" aria-hidden="true"/>
    <div className="curtain-wordmark" aria-hidden="true"><span>GRAVITY</span><small>THE SHOW IS ABOUT TO BEGIN</small></div>
    <button className="skip-intro" onClick={() => setPlaying(false)}>Lewati intro ↗</button>
  </div>;
}

export function ReplayCurtain() {
  return <button className="text-link" onClick={() => window.dispatchEvent(new Event("gravity:curtain"))}>Buka tirai lagi ↗</button>;
}
