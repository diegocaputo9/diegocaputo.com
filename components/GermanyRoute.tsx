"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { DE_H, DE_PATH, DE_W } from "./germany-outline";

// Germany 2026: the outline draws in, the camera moves in on the south of the
// country (outline and big cities stay in view), and a dot travels company to
// company. Points use the projection in germany-outline.ts. The five stops are
// spread 1.4x around their real centre (and the two Bad Neustadt plants pulled
// apart) so they read at this zoom: close to scale, not exact.
const STOPS = [
  { name: "PID", town: "Sand am Main", x: 308.9, y: 521, side: "r" },
  { name: "Schaeffler", town: "Schweinfurt", x: 278, y: 512.1, side: "l" },
  { name: "Siemens", town: "Bad Neustadt a. d. Saale", x: 272.5, y: 476, side: "l" },
  { name: "BSH Bosch", town: "Bad Neustadt a. d. Saale", x: 283.5, y: 472, side: "r" },
  { name: "Pax Bräu", town: "Oberelsbach", x: 267.9, y: 457.2, side: "r" },
] as const;

// context: big cities (real positions)
const CITIES: { name: string; x: number; y: number; left?: boolean }[] = [
  { name: "Berlin", x: 478.6, y: 258 },
  { name: "Hamburg", x: 263.7, y: 155 },
  { name: "Frankfurt", x: 181.2, y: 499, left: true },
  { name: "Stuttgart", x: 212.7, y: 632 },
  { name: "Nuremberg", x: 332.3, y: 565 },
  { name: "Munich", x: 363.7, y: 696 },
];

const A = 1280 / 513; // the slot's shape (same as the newspaper clipping)
const FULL = { cx: DE_W / 2, cy: DE_H / 2, h: DE_H * 1.06 };
// settled view: south-central Germany (phones get a closer one)
type View = { cx: number; cy: number; h: number };
const ZOOM_WIDE: View = { cx: 272, cy: 506, h: 232 };
const ZOOM_NARROW: View = { cx: 288, cy: 494, h: 152 };
const REGION = { x: 250, y: 440, w: 78, h: 100 };

// timeline, ms
const DRAW = 900;
const Z0 = 1000;
const Z1 = 2600;
const FIRST = 2800;
const SEG = 1900; // one stop to the next
const TRAVEL = 1000;
const arrive = (i: number) => FIRST + i * SEG;
export const ROUTE_MS = arrive(STOPS.length - 1) + 2200;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

// gentle arcs between stops, bending alternately left and right
const segs = STOPS.slice(1).map((s, i) => {
  const p = STOPS[i];
  const dx = s.x - p.x;
  const dy = s.y - p.y;
  const k = (i % 2 ? -1 : 1) * 0.22;
  return `M${p.x} ${p.y}Q${(p.x + s.x) / 2 - dy * k} ${(p.y + s.y) / 2 + dx * k} ${s.x} ${s.y}`;
});

function camera(t: number, ZOOM: View) {
  const e = ease(prog(t, Z0, Z1));
  const h = FULL.h * (ZOOM.h / FULL.h) ** e;
  const cx = FULL.cx + (ZOOM.cx - FULL.cx) * e;
  const cy = FULL.cy + (ZOOM.cy - FULL.cy) * e;
  const w = h * A;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

const settled = (z: View) => ({ w: z.h * A, h: z.h, x: z.cx - (z.h * A) / 2, y: z.cy - z.h / 2 });
const pct = (s: { x: number; y: number }, z: View) => {
  const v = settled(z);
  return { left: `${((s.x - v.x) / v.w) * 100}%`, top: `${((s.y - v.y) / v.h) * 100}%` };
};

export function GermanyRoute({ active, onDone }: { active: boolean; onDone?: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const region = useRef<SVGRectElement>(null);
  const routes = useRef<(SVGPathElement | null)[]>([]);
  const pins = useRef<(SVGGElement | null)[]>([]);
  const dot = useRef<SVGCircleElement>(null);
  const cities = useRef<(SVGGElement | null)[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ZOOM = wide ? ZOOM_WIDE : ZOOM_NARROW;
  const [stage, setStage] = useState(-2); // -2 country, -1 flying in, 0..4 stop reached
  const [done, setDone] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [run, setRun] = useState(0); // bump to replay
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!active) return;
    const el = svg.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = -3;
    let finished = false;
    const t0 = performance.now();
    // on the home page the site's accent dot (GuideDot) jumps in and becomes
    // the travelling dot: it waits on the first stop while the map zooms in
    const guided = !still && document.documentElement.hasAttribute("data-guide-live");
    const d0 = dot.current;
    if (guided && d0) window.dispatchEvent(new CustomEvent("guide-take", { detail: d0 }));

    const frame = (now: number) => {
      const t = still ? ROUTE_MS : now - t0;
      const cam = camera(t, ZOOM);
      el.setAttribute("viewBox", `${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
      const upx = cam.h / (el.clientHeight || 1); // map units per CSS pixel

      if (outline.current) {
        outline.current.style.strokeDashoffset = String(1 - ease(prog(t, 0, DRAW)));
        outline.current.style.strokeWidth = String(1.25 * upx);
      }
      if (region.current) region.current.style.strokeWidth = String(1.5 * upx);
      if (region.current) region.current.style.opacity = String(prog(t, 500, 900) * (1 - prog(t, Z0 + 600, Z1)));

      // cities ride along with the camera at a constant on-screen size
      cities.current.forEach((g, i) => {
        if (!g) return;
        g.setAttribute("transform", `translate(${CITIES[i].x} ${CITIES[i].y}) scale(${upx})`);
        g.style.opacity = String(prog(t, 400, 1000));
      });

      let st = t < Z0 ? -2 : -1;
      for (let i = 0; i < STOPS.length; i++) if (t >= arrive(i)) st = i;

      // route segments draw behind the travelling dot
      routes.current.forEach((r, i) => {
        if (!r) return;
        const p = ease(prog(t, arrive(i + 1) - TRAVEL, arrive(i + 1)));
        r.style.strokeDashoffset = String(1 - p);
        r.style.strokeWidth = String(2 * upx);
        r.style.opacity = p > 0 ? "1" : "0"; // round caps would show a dot before the leg starts
      });
      // pins pop in on arrival
      pins.current.forEach((g, i) => {
        if (!g) return;
        const p = prog(t, arrive(i), arrive(i) + 380);
        const s = p === 0 ? 0 : 1 + 0.35 * Math.sin(p * Math.PI) * (1 - p);
        g.setAttribute("transform", `translate(${STOPS[i].x} ${STOPS[i].y}) scale(${s * upx})`);
        const ring = g.lastElementChild as SVGCircleElement | null;
        if (ring) {
          const q = prog(t, arrive(i), arrive(i) + 900);
          ring.setAttribute("r", String(4 + 14 * q));
          ring.style.opacity = String(q === 0 || q === 1 ? 0 : 0.6 * (1 - q));
        }
      });
      // the travelling dot
      const d = dot.current;
      if (d) {
        let pos: { x: number; y: number } = STOPS[0];
        for (let i = 1; i < STOPS.length; i++) {
          const a = arrive(i) - TRAVEL;
          if (t >= a) {
            const r = routes.current[i - 1];
            const p = ease(prog(t, a, arrive(i)));
            pos = r ? r.getPointAtLength(p * r.getTotalLength()) : STOPS[i];
          }
        }
        d.setAttribute("cx", String(pos.x));
        d.setAttribute("cy", String(pos.y));
        d.setAttribute("r", String(5 * upx));
        d.style.opacity = guided ? "0" : String(prog(t, FIRST - 300, FIRST));
      }

      if (st !== last) {
        last = st;
        setStage(st);
      }
      if (t >= ROUTE_MS && !finished) {
        finished = true;
        setDone(true);
        if (!still) doneRef.current?.();
      }
      if (!still && !finished) raf = requestAnimationFrame(frame);
    };
    // state resets go through a frame too (no synchronous setState in the effect)
    raf = requestAnimationFrame((now) => {
      setDone(false);
      setFocus(null);
      frame(now);
    });
    return () => {
      cancelAnimationFrame(raf);
      if (guided && d0) window.dispatchEvent(new CustomEvent("guide-release", { detail: d0 }));
    };
  }, [active, run, ZOOM]);

  const status =
    stage === -2 ? "Germany" : stage === -1 ? "Lower Franconia, Bavaria" : `Stop ${stage + 1} of ${STOPS.length}`;

  return (
    <div ref={box} className="map-grid relative aspect-[1280/513] w-full overflow-hidden rounded-2xl border border-line bg-bg-2">
      <svg ref={svg} aria-hidden viewBox={`${FULL.cx - (FULL.h * A) / 2} ${FULL.cy - FULL.h / 2} ${FULL.h * A} ${FULL.h}`} className="absolute inset-0 h-full w-full">
        <path
          ref={outline}
          d={DE_PATH}
          pathLength={1}
          strokeDasharray="1 1"
          className="fill-ink/[0.035] stroke-ink-3 dark:fill-white/[0.04]"
          strokeWidth={0}
          strokeLinejoin="round"
        />
        <rect
          ref={region}
          {...REGION}
          rx={6}
          className="fill-accent/10 stroke-accent"
          strokeWidth={0}
          style={{ opacity: 0 }}
        />
        {CITIES.map((c, i) => (
          <g
            key={c.name}
            ref={(n) => {
              cities.current[i] = n;
            }}
            transform={`translate(${c.x} ${c.y}) scale(0)`}
            style={{ opacity: 0 }}
          >
            <circle r={2.5} className="fill-ink-3" />
            <text x={c.left ? -6 : 6} dy="0.35em" textAnchor={c.left ? "end" : "start"} className="fill-ink-3 font-mono text-[11px]">
              {c.name}
            </text>
          </g>
        ))}
        {segs.map((d, i) => (
          <path
            key={d}
            ref={(n) => {
              routes.current[i] = n;
            }}
            d={d}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1}
            className="fill-none stroke-accent"
            strokeWidth={0}
            strokeLinecap="round"
          />
        ))}
        {STOPS.map((s, i) => (
          <g
            key={s.name}
            ref={(n) => {
              pins.current[i] = n;
            }}
            transform={`translate(${s.x} ${s.y}) scale(0)`}
          >
            <circle r={4.5} className="fill-bg stroke-accent" strokeWidth={2} />
            <circle r={1.8} className="fill-accent" />
            <circle r={4} className="fill-none stroke-accent" strokeWidth={1.5} style={{ opacity: 0 }} />
          </g>
        ))}
        <circle ref={dot} r={0} cx={STOPS[0].x} cy={STOPS[0].y} className="fill-accent drop-shadow-[0_0_6px_var(--accent)]" style={{ opacity: 0 }} />
      </svg>

      {/* labels: positioned in the settled (zoomed) view, so plain HTML works */}
      {STOPS.map((s, i) => {
        const shown = active && stage >= i;
        const current = focus === null ? stage === i : focus === i;
        return (
          <button
            key={s.name}
            type="button"
            tabIndex={shown ? 0 : -1}
            onPointerEnter={() => setFocus(i)}
            onPointerLeave={() => setFocus(null)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(null)}
            style={pct(s, ZOOM)}
            className={`absolute -translate-y-1/2 whitespace-nowrap text-left transition-[opacity,translate,filter] duration-500 ease-glide ${
              s.side === "r" ? "pl-3.5" : "-translate-x-full pr-3.5 text-right"
            } ${shown ? (current ? "opacity-100 blur-0" : "pointer-events-auto opacity-0") : "pointer-events-none opacity-0 blur-[2px]"}`}
          >
            <span className={`block text-[12px] font-semibold leading-tight tracking-tight sm:text-[14px] ${current ? "text-ink" : "text-ink-2"}`}>
              {s.name}
            </span>
            <span
              className={`hidden font-mono text-[11px] leading-tight text-ink-3 transition-opacity duration-300 sm:block ${current ? "opacity-100" : "opacity-0"}`}
            >
              {s.town}
            </span>
          </button>
        );
      })}

      <div className="pointer-events-none absolute left-3 top-2.5 sm:left-4 sm:top-3.5">
        <p className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 sm:block">Germany 2026 · 5 companies</p>
        <p key={status} className="viewer-in text-[13px] font-medium text-ink sm:text-[15px]">
          {status}
        </p>
      </div>
      <p aria-hidden className="pointer-events-none absolute bottom-2.5 left-3 hidden font-mono text-[11px] text-ink-3 sm:bottom-3.5 sm:left-4 sm:block">
        N ↑
      </p>
      {done && (
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="viewer-in absolute bottom-1.5 left-1.5 flex h-8 items-center gap-1.5 rounded-ctl px-2.5 text-[12px] font-medium text-ink-2 transition-colors hover:text-accent sm:bottom-2 sm:left-10"
        >
          <ArrowCounterClockwise size={13} weight="bold" />
          Replay
        </button>
      )}
      <p className="sr-only">
        Route map of the Germany 2026 program: {STOPS.map((s) => `${s.name} in ${s.town}`).join(", ")}.
      </p>
    </div>
  );
}
