"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// Fixed page backdrop: faded engineering grid + slow-drifting grey blobs.
// The blobs give the glass surfaces something to refract.
//
// The grid and its "+" marks drift up at 6% of the scroll speed, a subtle
// parallax that makes them read as a sheet far behind the page. Only the
// pattern moves (a GPU transform, wrapped every 224px = one "+" tile, which
// is four grid squares, so the wrap is invisible); the edge fade stays put.
const RATE = 0.06;
const TILE = 224;

export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    // touch screens: the grid holds still (see globals.css), one less thing to redraw per frame
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce), (hover: none) and (pointer: coarse)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      el.style.setProperty("--grid-shift", `${-((window.scrollY * RATE) % TILE)}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    // Solid page color on purpose: iOS 26 Safari tints the status bar (around
    // the notch) from fixed elements at the top edge, and a transparent one
    // comes out black. Same color as the body, so nothing else changes.
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      <div className="blob blob-drift-1 left-[-calc(10*var(--vw))] top-[-calc(12*var(--vh))] h-[calc(55*var(--vh))] w-[calc(55*var(--vh))] bg-[var(--blob-a)]" style={{ "--blob": "var(--blob-a)" } as CSSProperties} />
      <div className="blob blob-drift-2 right-[-calc(8*var(--vw))] top-[calc(18*var(--vh))] h-[calc(48*var(--vh))] w-[calc(48*var(--vh))] bg-[var(--blob-c)]" style={{ "--blob": "var(--blob-c)" } as CSSProperties} />
      <div className="blob blob-drift-3 bottom-[-calc(20*var(--vh))] left-[calc(30*var(--vw))] h-[calc(60*var(--vh))] w-[calc(60*var(--vh))] bg-[var(--blob-b)]" style={{ "--blob": "var(--blob-b)" } as CSSProperties} />
      <div className="backdrop-fade absolute inset-0">
        <div className="grid-backdrop backdrop-scroll" />
        <div className="plus-backdrop backdrop-scroll" />
      </div>
    </div>
  );
}
