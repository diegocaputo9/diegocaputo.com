"use client";

import { useEffect, useRef, useState } from "react";

// A platform figure that feels live: when it scrolls into view it ticks up the
// last few steps to its real value at an uneven pace, each step flashing green
// and fading back, then rests on the real number (it never goes past it).
// The server renders the real value, so no-JS and reduced motion see it as is.
export function LiveCount({ value, steps = 8 }: { value: number; steps?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already in view: leave it
    const from = Math.max(0, value - steps);
    let timer = 0;
    const raf = requestAnimationFrame(() => setN(from));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let k = from;
        const next = () => {
          k += 1;
          setN(k);
          setFlash((f) => f + 1);
          // quick at first, then the gaps stretch out like real sign-ups
          if (k < value) timer = window.setTimeout(next, 500 + (k - from) * 260 + Math.random() * 500);
        };
        timer = window.setTimeout(next, 700);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      clearTimeout(timer);
    };
  }, [value, steps]);

  return (
    <span ref={ref} className="relative inline-block tabular-nums">
      {/* keyed so each new value replays the green flash */}
      <span key={flash} className={flash ? "live-tick" : undefined}>
        {n}
      </span>
    </span>
  );
}
