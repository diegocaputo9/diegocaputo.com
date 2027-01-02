"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Pauses the CSS animations of every top-level section that is off screen
// (the blueprint sketches, flow diagrams and status lamps loop forever).
// A section gets data-offscreen while it is more than half a screen away;
// globals.css pauses everything inside it. They pick up where they left off.
//
// Finer pass for the loops: a tall section is rarely all the way off screen,
// so every infinite animation is also paused on its own while its drawing
// (the nearest svg, or the element itself) is out of view. Once paused or
// played here, an animation follows only this pass (the CSS rule above no
// longer applies to it), which covers both directions.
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

    if (!document.getAnimations) return () => io.disconnect();
    const byRoot = new Map<Element, Set<Animation>>();
    const seen = new WeakSet<Animation>();
    const visible = new WeakMap<Element, boolean>();
    const fine = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          visible.set(e.target, e.isIntersecting);
          for (const a of byRoot.get(e.target) ?? []) {
            if (e.isIntersecting) a.play();
            else a.pause();
          }
        }
      },
      { rootMargin: "200px 0px" },
    );
    const scan = () => {
      for (const a of document.getAnimations()) {
        if (seen.has(a) || !(a.effect instanceof KeyframeEffect)) continue;
        if (a.effect.getTiming().iterations !== Infinity) continue;
        const t = a.effect.target;
        // the fixed backdrop is always on screen; leave it to the section rule
        if (!t || !t.closest("main, footer")) continue;
        seen.add(a);
        const root = t.closest("svg") ?? t;
        let set = byRoot.get(root);
        if (!set) {
          set = new Set();
          byRoot.set(root, set);
          fine.observe(root);
        } else if (visible.get(root) === false) a.pause();
        set.add(a);
      }
    };
    // drawings start looping as they are revealed: look again for a few
    // seconds after the page opens, and whenever scrolling stops
    scan();
    const early = window.setInterval(scan, 1500);
    const stopEarly = window.setTimeout(() => window.clearInterval(early), 12000);
    let idle = 0;
    const onScroll = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(scan, 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      fine.disconnect();
      window.clearInterval(early);
      window.clearTimeout(stopEarly);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
    };
  }, [path]);
  return null;
}
