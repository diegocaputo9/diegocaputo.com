"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Pauses the CSS animations of every top-level section that is off screen
// (the blueprint sketches, flow diagrams and status lamps loop forever).
// A section gets data-offscreen while it is more than half a screen away;
// globals.css pauses everything inside it. They pick up where they left off.
export function PauseOffscreen() {
  const path = usePathname();
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
      },
      { rootMargin: "50% 0px" },
    );
    document.querySelectorAll("main > *, main ~ footer").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
