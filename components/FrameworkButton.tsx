"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// The research row's way into the CI/OpEx framework walkthrough. A glowing
// accent dot hops round the five-phase ring, node to node, stretching as it
// travels and settling on each phase; the caption underneath morphs through
// a few words. It only runs while the button is on screen.
const R = 8;
const HOP = 800; // ms travelling between two phases
const REST = 1100; // ms resting on a phase
const LABELS = ["Framework", "5 phases", "Click to explore"];

const node = (i: number) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { x: +(R * Math.cos(a)).toFixed(2), y: +(R * Math.sin(a)).toFixed(2) };
};
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function FrameworkButton({ className = "", window: win = false }: { className?: string; window?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const glow = useRef<SVGEllipseElement>(null);
  const nodes = useRef<(SVGCircleElement | null)[]>([]);
  const [label, setLabel] = useState(0);

  useEffect(() => {
    const el = link.current;
    const g = glow.current;
    if (!el || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let t0 = 0;
    let shown = 0; // label index last set
    const frame = (now: number) => {
      if (!t0) t0 = now;
      const e = now - t0;
      const cycle = HOP + REST;
      const k = Math.floor(e / cycle); // hops done
      const f = e - k * cycle;
      const p = f < REST ? 0 : ease((f - REST) / HOP); // 0 resting, 0..1 travelling
      // along the ring, not across it
      const a = ((-90 + (k + p) * 72) * Math.PI) / 180;
      const x = R * Math.cos(a), y = R * Math.sin(a);
      // stretch with speed: a capsule mid-hop, a round dot at rest
      const v = f < REST ? 0 : Math.sin(Math.PI * ((f - REST) / HOP));
      g.setAttribute("cx", x.toFixed(2));
      g.setAttribute("cy", y.toFixed(2));
      g.setAttribute("rx", (2.6 + 2.4 * v).toFixed(2));
      g.setAttribute("ry", (2.6 - 0.9 * v).toFixed(2));
      g.setAttribute("transform", `rotate(${(((a * 180) / Math.PI + 90) % 360).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`);
      // the phase it rests on lights up, and fades as the dot leaves
      const at = k % 5;
      nodes.current.forEach((n, i) => {
        if (!n) return;
        const lit = i === at ? 1 - p : i === (k + 1) % 5 ? p : 0;
        n.style.opacity = String(0.55 + 0.45 * lit);
        n.setAttribute("r", (1.7 + 0.5 * lit).toFixed(2));
      });
      // a new word every two phases
      const w = Math.floor(k / 2) % LABELS.length;
      if (w !== shown) {
        shown = w;
        setLabel(w);
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.2 });
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, []);

  return (
    <Link
      ref={link}
      href="/research/opex-framework/"
      aria-label="Walk through the five-phase framework"
      className={`group/cycle relative z-10 flex flex-col items-center gap-1.5 rounded-panel px-2 py-1.5 text-ink-2 transition-[color,scale] duration-300 ease-glide hover:text-ink active:scale-[0.97] ${className}`}
    >
      <span
        className={`grid place-items-center overflow-hidden border border-line bg-bg/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)] backdrop-blur-sm transition-[border-color,box-shadow,scale] duration-300 ease-glide group-hover/cycle:border-accent/50 group-hover/cycle:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_12%,transparent)] ${win ? "h-[136px] w-[208px] rounded-panel" : "h-14 w-14 rounded-full group-hover/cycle:scale-105 md:h-[72px] md:w-[72px]"}`}
      >
        <svg aria-hidden viewBox="-12 -12 24 24" className={win ? "h-[96px] w-[96px] overflow-visible" : "h-[38px] w-[38px] overflow-visible md:h-12 md:w-12"}>
          <circle r={R} fill="none" stroke="currentColor" strokeWidth={1.1} opacity={0.4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              ref={(n) => {
                nodes.current[i] = n;
              }}
              cx={node(i).x}
              cy={node(i).y}
              r={1.7}
              className="fill-current"
              style={{ opacity: 0.55 }}
            />
          ))}
          <ellipse
            ref={glow}
            cx={node(0).x}
            cy={node(0).y}
            rx={2.6}
            ry={2.6}
            className="fill-accent drop-shadow-[0_0_2.5px_var(--accent)]"
          />
        </svg>
      </span>
      <span className={`grid whitespace-nowrap font-mono ${win ? "w-[208px] text-[12px]" : "w-[124px] text-[11px]"} text-ink-3 transition-colors group-hover/cycle:text-accent`}>
        {LABELS.map((l, i) => (
          <span
            key={l}
            aria-hidden={i !== label}
            className={`text-center transition-[opacity,filter,translate] duration-700 ease-glide [grid-area:1/1] ${
              i === label ? "translate-y-0 opacity-100 blur-0" : "translate-y-1 opacity-0 blur-[3px]"
            }`}
          >
            {l}
          </span>
        ))}
      </span>
    </Link>
  );
}
