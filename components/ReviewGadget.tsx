"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// The literature review's gadget, beside its research row. A small loop in
// four scenes, with numbers from the paper (ASEE 2027, v10):
//   1. a funnel: records rain in, most are screened out, a few pass
//      (9,048 records -> 104 studies)
//   2. two bars grow: physical games 35%, learning factories 27%
//   3. the seven wastes: share of the 104 studies in which each is present
//      (Table 3), the three biggest called out in turn
//   4. the count of included studies, and an invitation to read on
// It only runs while on screen, and stays on a still frame for reduced motion.
const LOOP = 15600;
const SCENES = [0, 4000, 7600, 12800]; // start of each scene, ms
const CAPTIONS = [
  "9,048 records",
  "104 studies",
  "Games 35%",
  "Factories 27%",
  "Waiting 95%",
  "Transport 94%",
  "Overprocessing 65%",
  "7 wastes coded",
  "Click to explore",
];
const DOTS = 22;
const FALL = 1300; // ms for one dot to fall through the funnel
// the whole timeline plays this many times slower than the numbers above
const SLOW = 1.5;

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
// present in n of 104 studies: waiting, transportation, overprocessing,
// defects, inventory, overproduction, motion
const WASTES = [99, 98, 68, 16, 12, 12, 9];
const W_BAR = 2;
const W_GAP = 0.55;
const W_X0 = -(WASTES.length * W_BAR + (WASTES.length - 1) * W_GAP) / 2;
const W_MAX = 15.5; // height for all 104

export function ReviewGadget({ className = "", window: win = false }: { className?: string; window?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const funnel = useRef<SVGGElement>(null);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const bars = useRef<SVGGElement>(null);
  const barRects = useRef<(SVGRectElement | null)[]>([]);
  const wastes = useRef<SVGGElement>(null);
  const wasteRects = useRef<(SVGRectElement | null)[]>([]);
  const count = useRef<SVGGElement>(null);
  const [caption, setCaption] = useState(0);

  useEffect(() => {
    const el = link.current;
    if (!el || !funnel.current || !bars.current || !wastes.current || !count.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t0 = 0;
    let shown = 0;

    const draw = (t: number) => {
      // scene 1: the funnel
      // the funnel fades back in while the count fades out, so the loop has no gap
      const a1 = Math.max(sceneAlpha(t, SCENES[0] - 450, SCENES[1]), clamp((t - (LOOP - 450)) / 450));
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

      // scene 3: the seven wastes, biggest first; the called-out one is lit
      const a3 = sceneAlpha(t, SCENES[2], SCENES[3]);
      wastes.current!.style.opacity = a3.toFixed(3);
      const w = t - SCENES[2];
      const focus = w < 1500 ? 0 : w < 2700 ? 1 : w < 3900 ? 2 : -1; // -1: all lit
      wasteRects.current.forEach((r, i) => {
        if (!r) return;
        const grow = ease(clamp((w - 150 - i * 90) / 800));
        const h = (WASTES[i] / 104) * W_MAX * grow;
        r.setAttribute("y", (BAR_BASE - h).toFixed(2));
        r.setAttribute("height", h.toFixed(2));
        r.style.opacity = focus === -1 || focus === i ? "1" : "0.3";
      });

      // scene 4: the count
      const a4 = sceneAlpha(t, SCENES[3], LOOP - 50);
      count.current!.style.opacity = a4.toFixed(3);

      // caption follows the scenes
      const c =
        t < SCENES[0] + 2000
          ? 0
          : t < SCENES[1]
            ? 1
            : t < SCENES[1] + 1800
              ? 2
              : t < SCENES[2]
                ? 3
                : t < SCENES[3]
                  ? 4 + (focus === -1 ? 3 : focus)
                  : 8;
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
      draw(((now - t0) / SLOW) % LOOP);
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
      href="/research/lean-training-review/"
      aria-label="Read the systematic review: 9,048 records screened down to 104 studies"
      className={`group/gadget relative z-10 flex flex-col items-center gap-1.5 rounded-panel px-2 py-1.5 text-ink-2 transition-[color,scale] duration-300 ease-glide hover:text-ink active:scale-[0.97] ${className}`}
    >
      <span
        className={`grid place-items-center overflow-hidden border border-line bg-bg/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)] backdrop-blur-sm transition-[border-color,box-shadow,scale] duration-300 ease-glide group-hover/gadget:border-accent/50 group-hover/gadget:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_12%,transparent)] ${win ? "h-[136px] w-[208px] rounded-panel" : "h-14 w-14 rounded-full group-hover/gadget:scale-105 md:h-[72px] md:w-[72px]"}`}
      >
        <svg aria-hidden viewBox="-12 -12 24 24" className={win ? "h-[118px] w-[118px]" : "h-[42px] w-[42px] md:h-[54px] md:w-[54px]"}>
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
                className="fill-accent transition-opacity duration-700"
              />
            ))}
          </g>
          {/* scene 3: the seven wastes */}
          <g ref={wastes} style={{ opacity: 0 }}>
            <line x1={-9.5} x2={9.5} y1={BAR_BASE + 0.5} y2={BAR_BASE + 0.5} stroke="currentColor" strokeWidth={0.8} opacity={0.4} />
            {WASTES.map((n, i) => (
              <rect
                key={i}
                ref={(r) => {
                  wasteRects.current[i] = r;
                }}
                x={W_X0 + i * (W_BAR + W_GAP)}
                y={BAR_BASE}
                width={W_BAR}
                height={0}
                rx={0.6}
                className="fill-accent transition-opacity duration-700"
              />
            ))}
          </g>
          {/* scene 4: the count */}
          <g ref={count} style={{ opacity: 0 }}>
            {/* placed on alphabetic baselines from the glyphs' measured ink (Geist Mono:
                digits rise 0.726 em, "studies" 0.711 em) so the pair sits centered */}
            <text
              x={0}
              y={1.05}
              textAnchor="middle"
              className="fill-accent font-mono"
              style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: "-0.04em" }}
            >
              104
            </text>
            <text x={0} y={5.1} textAnchor="middle" className="fill-current font-mono" style={{ fontSize: 3.2 }} opacity={0.7}>
              studies
            </text>
          </g>
        </svg>
      </span>
      <span className={`grid whitespace-nowrap font-mono ${win ? "w-[208px] text-[12px]" : "w-[124px] text-[11px]"} text-ink-3 transition-colors group-hover/gadget:text-accent`}>
        {CAPTIONS.map((l, i) => (
          <span
            key={l}
            aria-hidden={i !== caption}
            className={`text-center transition-[opacity,filter,translate] duration-700 ease-glide [grid-area:1/1] ${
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
