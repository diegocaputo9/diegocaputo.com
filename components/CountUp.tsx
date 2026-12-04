"use client";

import { useEffect, useRef, useState } from "react";

// Counts every number inside `value` up from 0 when it scrolls into view
// ("60-80" counts both ends, "170→230" both sides). The server renders the
// final value, so search engines, no-JS and reduced-motion visitors see it as is.
//
// guide: a "from→to" value waits for the guide dot instead, then counts the
// second number up from the first (170 → 230) while the dot underlines it.
export function CountUp({ value, duration = 1400, guide = false }: { value: string; duration?: number; guide?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (guide) {
      const nums = value.match(/\d+/g)?.map(Number) ?? [];
      if (nums.length < 2) return;
      const [from, to] = [nums[0], nums[nums.length - 1]];
      const at = (n: number) => value.replace(/\d+(?!.*\d)/, String(n));
      let raf = requestAnimationFrame(() => setText(at(from)));
      let started = false;
      const run = () => {
        if (started) return;
        started = true;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / duration);
          setText(at(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      el.addEventListener("guide-lit", run, { once: true });
      // no dot reached it (fast jump past): count anyway once it has been on screen a while
      let fallback = 0;
      const io = new IntersectionObserver(([e]) => {
        clearTimeout(fallback);
        if (e.isIntersecting) fallback = window.setTimeout(run, 6000);
      });
      io.observe(el);
      return () => {
        el.removeEventListener("guide-lit", run);
        io.disconnect();
        clearTimeout(fallback);
        cancelAnimationFrame(raf);
      };
    }
    const parts = value.split(/(\d+)/); // odd indexes are the numbers
    const render = (p: number) =>
      parts.map((s, i) => (i % 2 ? String(Math.round(Number(s) * p)) : s)).join("");

    // Only start from zero if it's still below the fold; otherwise leave it.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setText(render(0));

    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / duration);
          setText(render(1 - Math.pow(1 - t, 3))); // ease-out
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration, guide]);

  return (
    <span
      ref={ref}
      className={`tabular-nums ${guide ? "guide-tint" : ""}`}
      {...(guide ? { "data-dot": "underline", "data-dot-light": "", "data-dot-dwell": "1700" } : {})}
    >
      {text}
    </span>
  );
}
