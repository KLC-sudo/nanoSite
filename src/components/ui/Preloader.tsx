"use client";

import { useEffect } from "react";

export function Preloader() {
  useEffect(() => {
    const el = document.getElementById("preloader");
    if (!el) return;
    const timer = setTimeout(() => {
      el.classList.add("fade-out");
      setTimeout(() => {
        el.style.display = "none";
      }, 800);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div id="preloader">
      <div className="text-center">
        <div className="droplet-pre mx-auto mb-4" />
        <p className="text-glow-400 text-sm font-medium tracking-widest uppercase ts-medium">
          NanoShield
        </p>
      </div>
    </div>
  );
}
