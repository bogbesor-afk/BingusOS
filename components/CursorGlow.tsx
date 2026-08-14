"use client";

import { useEffect } from "react";

// Writes the live cursor position straight to CSS custom properties on
// mousemove, rAF-throttled so it never fires more than once per frame, then
// renders the .cursor-blob element that reads those properties via
// transform: translate(). Deliberately not React state - a re-render per
// mousemove would be very wasteful for something this purely visual.
export default function CursorGlow() {
  useEffect(() => {
    let frame: number | null = null;
    let lastX = 0;
    let lastY = 0;

    function apply() {
      document.documentElement.style.setProperty("--cursor-x", `${lastX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${lastY}px`);
      frame = null;
    }

    function handleMove(e: MouseEvent) {
      lastX = e.clientX;
      lastY = e.clientY;
      if (frame === null) {
        frame = requestAnimationFrame(apply);
      }
    }

    window.addEventListener("mousemove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="cursor-blob" aria-hidden="true" />;
}
