"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// The literature review's gadget, beside its research row. A small loop in
// three scenes, using only numbers stated in the paper's abstract:
//   1. a funnel: records rain in, most are screened out, a few pass
//      (9,048 records -> 104 studies)
//   2. two bars grow: hands-on games 35%, learning factories 27%
//   3. the count of included studies, and an invitation to read on
// It only runs while on screen, and stays on a still frame for reduced motion.
const LOOP = 10800;
const SCENES = [0, 4000, 7600]; // start of each scene, ms
const CAPTIONS = ["9,048 records", "104 studies", "Games 35%", "Factories 27%", "Click to explore"];
const DOTS = 22;
const FALL = 1300; // ms for one dot to fall through the funnel

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// a fixed pseudo-random spread so every visit looks the same
const seed = (i: number) => ((Math.sin(i * 91.7 + 3.1) * 43758.5453) % 1 + 1) % 1;

// 0..1 visibility of a scene, with a short crossfade at both ends
const sceneAlpha = (t: number, from: number, to: number, fade = 450) =>
  clamp(Math.min((t - from) / fade, (to - t) / fade));

const BAR_BASE = 7.5;
const BAR_MAX = 15; // height for 40%
const BARS = [
  { x: -6.2, pct: 35 },
  { x: 1.2, pct: 27 },
];

export function ReviewGadget({ className = "" }: { className?: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  const funnel = useRef<SVGGElement>(null);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const bars = useRef<SVGGElement>(null);
  const barRects = useRef<(SVGRectElement | null)[]>([]);
  const count = useRef<SVGGElement>(null);
  const [caption, setCaption] = useState(0);

  useEffect(() => {
    const el = link.current;
    if (!el || !funnel.current || !bars.current || !count.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t0 = 0;
    let shown = 0;

    const draw = (t: number) => {
      // scene 1: the funnel
      const a1 = sceneAlpha(t, SCENES[0] - 450, SCENES[1]);
      funnel.current!.style.opacity = a1.toFixed(3);
      dots.current.forEach((d, i) => {
        if (!d) return;
        const pass = i % 5 === 0; // about one in five makes it through
        const ph = ((t + seed(i) * FALL * 1.6) % (FALL * 1.6)) / FALL; // 0..1 falling, >1 waiting
        if (ph > 1) {
          d.style.opacity = "0";
          return;
        }
        const y = -11 + ph * 21;
        const x0 = (seed(i + 40) - 0.5) * 14;
        // above the funnel mouth they fall straight; inside it they are squeezed to the spout
        const squeeze = clamp((y + 6) / 7);
        const x = x0 * (1 - 0.88 * squeeze);
        const dead = !pass && y > -0.5; // screened out at the neck
        d.setAttribute("cx", x.toFixed(2));
        d.setAttribute("cy", y.toFixed(2));
        d.setAttribute("r", pass && y > 0.5 ? "1.05" : "0.65");
        d.style.fill = pass && y > -0.5 ? "var(--accent)" : "";
        d.style.opacity = dead ? String(clamp(1 - (y + 0.5) / 1.6) * 0.6) : pass ? "1" : "0.6";
      });

      // scene 2: the bars
      const a2 = sceneAlpha(t, SCENES[1], SCENES[2]);
      bars.current!.style.opacity = a2.toFixed(3);
      barRects.current.forEach((r, i) => {
        if (!r) return;
        const grow = ease(clamp((t - SCENES[1] - 200 - i * 250) / 900));
        const h = (BARS[i].pct / 40) * BAR_MAX * grow;
        r.setAttribute("y", (BAR_BASE - h).toFixed(2));
        r.setAttribute("height", h.toFixed(2));
        const lit = t < SCENES[1] + 1800 ? i === 0 : i === 1;
        r.style.opacity = lit ? "1" : "0.35";
      });

      // scene 3: the count
      const a3 = sceneAlpha(t, SCENES[2], LOOP - 50);
      count.current!.style.opacity = a3.toFixed(3);

      // caption follows the scenes
      const c =
        t < SCENES[0] + 2000 ? 0 : t < SCENES[1] ? 1 : t < SCENES[1] + 1800 ? 2 : t < SCENES[2] ? 3 : 4;
      if (c !== shown) {
        shown = c;
        setCaption(c);
      }
    };

    if (reduced) {
      draw(SCENES[1] + 1500); // the bars, a still frame
      return;
    }
    const frame = (now: number) => {
      if (!t0) t0 = now;
      draw((now - t0) % LOOP);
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
      href="/research/#lean-training-review"
      aria-label="Read the systematic review: 9,048 records screened down to 104 studies"
      className={`group/gadget relative z-10 flex flex-col items-center gap-1.5 rounded-panel px-2 py-1.5 text-ink-2 transition-[color,scale] duration-300 ease-glide hover:text-ink active:scale-[0.97] ${className}`}
    >
      <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-full border border-line bg-bg/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)] backdrop-blur-sm transition-[border-color,box-shadow,scale] duration-300 ease-glide group-hover/gadget:scale-105 group-hover/gadget:border-accent/50 group-hover/gadget:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_12%,transparent)] md:h-[72px] md:w-[72px]">
        <svg aria-hidden viewBox="-12 -12 24 24" className="h-[42px] w-[42px] md:h-[54px] md:w-[54px]">
          {/* scene 1: funnel */}
          <g ref={funnel}>
            <path
              d="M-8.5 -6 L8.5 -6 L1.6 1 L1.6 6 M-8.5 -6 L-1.6 1 L-1.6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth={0.9}
              strokeLinejoin="round"
              opacity={0.45}
            />
            {Array.from({ length: DOTS }, (_, i) => (
              <circle
                key={i}
                ref={(n) => {
                  dots.current[i] = n;
                }}
                cx={0}
                cy={-11}
                r={0.8}
                className="fill-current"
                style={{ opacity: 0 }}
              />
            ))}
          </g>
          {/* scene 2: two bars */}
          <g ref={bars} style={{ opacity: 0 }}>
            <line x1={-9} x2={9} y1={BAR_BASE + 0.5} y2={BAR_BASE + 0.5} stroke="currentColor" strokeWidth={0.8} opacity={0.4} />
            {BARS.map((b, i) => (
              <rect
                key={b.x}
                ref={(n) => {
                  barRects.current[i] = n;
                }}
                x={b.x}
                y={BAR_BASE}
                width={5}
                height={0}
                rx={1}
                className="fill-accent transition-opacity duration-500"
              />
            ))}
          </g>
          {/* scene 3: the count */}
          <g ref={count} style={{ opacity: 0 }}>
            <text
              x={0}
              y={1.2}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-accent font-mono"
              style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: "-0.04em" }}
            >
              104
            </text>
            <text x={0} y={7.6} textAnchor="middle" className="fill-current font-mono" style={{ fontSize: 3.2 }} opacity={0.7}>
              studies
            </text>
          </g>
        </svg>
      </span>
      <span className="grid w-[112px] whitespace-nowrap font-mono text-[11px] text-ink-3 transition-colors group-hover/gadget:text-accent">
        {CAPTIONS.map((l, i) => (
          <span
            key={l}
            aria-hidden={i !== caption}
            className={`text-center transition-[opacity,filter,translate] duration-500 ease-glide [grid-area:1/1] ${
              i === caption ? "translate-y-0 opacity-100 blur-0" : "translate-y-1 opacity-0 blur-[3px]"
            }`}
          >
            {l}
          </span>
        ))}
      </span>
    </Link>
  );
}
