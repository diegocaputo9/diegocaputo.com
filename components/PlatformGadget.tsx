"use client";

import { darkQuery } from "./theme";

import { useEffect, useRef, useState } from "react";

// The Tiger Motors platform paper's gadget, beside its research row: a slowly
// spinning 3D cloud of points that flows from one shape of the lab to the
// next: the lab floor with its U-shaped cell and conveyor, a workstation,
// the LEGO car the line builds, and the AS/RS rack. Plain canvas with a tiny
// perspective projection; no 3D library. It only runs while on screen, and
// shows a still lab for reduced motion.
const N = 560;
const HOLD = 3800; // ms resting on a shape (still spinning)
const MORPH = 2800; // ms flowing to the next, slow and smooth
const SPIN = 20000; // ms per turn
const TILT = 0.55; // radians, looking down a little
const NAMES = ["The lab", "Workstation", "The LEGO car", "AS/RS"];

type P = [number, number, number];

// ---- shapes, as points spread evenly along their edges --------------------
type Seg = [P, P];
const box = (cx: number, cy: number, cz: number, w: number, h: number, d: number): Seg[] => {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const c: P[] = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  return e.map(([a, b]) => [c[a], c[b]]);
};
const ring = (cx: number, cy: number, cz: number, r: number, k = 14): Seg[] =>
  Array.from({ length: k }, (_, i) => {
    const a = (i / k) * Math.PI * 2, b = ((i + 1) / k) * Math.PI * 2;
    return [
      [cx + r * Math.cos(a), cy + r * Math.sin(a), cz],
      [cx + r * Math.cos(b), cy + r * Math.sin(b), cz],
    ] as Seg;
  });

const sample = (segs: Seg[]): P[] => {
  const len = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = len.reduce((s, l) => s + l, 0);
  const pts: P[] = [];
  for (let i = 0; i < N; i++) {
    // walk to the segment holding this fraction of the total length
    let d = ((i + 0.5) / N) * total;
    let j = 0;
    while (j < segs.length - 1 && d > len[j]) d -= len[j++];
    const f = len[j] ? d / len[j] : 0;
    const [a, b] = segs[j];
    pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
  }
  // center the shape on its own bounding box, so every shape sits in the middle of the circle
  for (const k of [0, 1, 2] as const) {
    const lo = Math.min(...pts.map((q) => q[k])), hi = Math.max(...pts.map((q) => q[k]));
    const mid = (lo + hi) / 2;
    for (const q of pts) q[k] -= mid;
  }
  // order around the vertical axis so each point flows to a nearby one
  return pts.sort((p, q) => Math.atan2(p[2], p[0]) - Math.atan2(q[2], q[0]) || p[1] - q[1]);
};

const line = (a: P, b: P): Seg[] => [[a, b]];
// a station frame on the line: two posts and a light bar across the top
const frame = (x: number, z: number, w = 0.2, y0 = -0.75, y1 = 0.45): Seg[] => [
  ...line([x - w, y0, z], [x - w, y1, z]),
  ...line([x + w, y0, z], [x + w, y1, z]),
  ...line([x - w, y1, z], [x + w, y1, z]),
];
const legs = (xs: number[], zs: number[], y0: number, y1: number): Seg[] =>
  xs.flatMap((x) => zs.flatMap((z) => line([x, y0, z], [x, y1, z])));

// The lab: an assembly line, with a conveyor, three stations behind it and
// cars riding on it.
const LAB = sample([
  ...box(0, -0.3, 0.05, 1.9, 0.1, 0.36), // conveyor bed
  ...legs([-0.85, 0.85], [-0.1, 0.2], -0.75, -0.35),
  ...frame(-0.6, -0.42),
  ...frame(0, -0.42),
  ...frame(0.6, -0.42),
  ...box(-0.6, -0.16, 0.05, 0.24, 0.17, 0.2), // cars on the line
  ...box(0, -0.16, 0.05, 0.24, 0.17, 0.2),
  ...box(0.6, -0.16, 0.05, 0.24, 0.17, 0.2),
]);
// A workstation: table, legs, an upright frame with a shelf and light bar,
// one part bin and a work tray.
const STATION = sample([
  ...box(0, 0, 0, 1.5, 0.06, 0.72), // table top
  ...legs([-0.7, 0.7], [-0.3, 0.3], -0.75, -0.03),
  ...line([-0.72, 0.03, -0.34], [-0.72, 0.85, -0.34]), // upright frame
  ...line([0.72, 0.03, -0.34], [0.72, 0.85, -0.34]),
  ...line([-0.72, 0.85, -0.34], [0.72, 0.85, -0.34]),
  ...line([-0.72, 0.5, -0.34], [0.72, 0.5, -0.34]), // shelf
  ...box(-0.35, 0.13, -0.12, 0.36, 0.2, 0.28), // part bin
  ...box(0.32, 0.06, 0.1, 0.46, 0.04, 0.32), // work tray
]);
// The LEGO car the line builds: a blocky body and cabin on four wheels.
const CAR = sample([
  ...box(0, -0.05, 0, 1.7, 0.3, 0.8), // body
  ...box(-0.12, 0.3, 0, 0.85, 0.4, 0.72), // cabin
  ...ring(-0.55, -0.24, 0.44, 0.21, 22), // wheels
  ...ring(0.55, -0.24, 0.44, 0.21, 22),
  ...ring(-0.55, -0.24, -0.44, 0.21, 22),
  ...ring(0.55, -0.24, -0.44, 0.21, 22),
  ...ring(-0.55, -0.24, 0.44, 0.08, 10), // hubs
  ...ring(0.55, -0.24, 0.44, 0.08, 10),
]);
// The AS/RS: a three-by-three storage rack, two totes stored, and the
// crane mast with its shuttle in front.
const RACK = sample([
  ...box(0.2, 0.05, -0.1, 1.3, 1.5, 0.42), // rack frame
  ...line([-0.03, -0.7, 0.11], [-0.03, 0.8, 0.11]), // uprights
  ...line([0.43, -0.7, 0.11], [0.43, 0.8, 0.11]),
  ...line([-0.45, -0.2, 0.11], [0.85, -0.2, 0.11]), // shelves
  ...line([-0.45, 0.3, 0.11], [0.85, 0.3, 0.11]),
  ...box(0.2, -0.38, -0.1, 0.32, 0.2, 0.3), // stored totes
  ...box(0.64, 0.42, -0.1, 0.32, 0.2, 0.3),
  ...line([-0.8, -0.75, 0.3], [-0.8, 0.85, 0.3]), // crane mast
  ...line([-0.68, -0.75, 0.3], [-0.68, 0.85, 0.3]),
  ...box(-0.74, 0.05, 0.3, 0.3, 0.14, 0.3), // shuttle
]);
const SHAPES = [LAB, STATION, CAR, RACK];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// a few points in the accent color, the rest in the text color
const accent = (i: number) => i % 9 === 0;

export function PlatformGadget({ className = "", window: win = false }: { className?: string; window?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState(0);

  useEffect(() => {
    const el = link.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dark = darkQuery();
    let ink = "", acc = "";
    const readColors = () => {
      const cs = getComputedStyle(el);
      ink = cs.getPropertyValue("--ink-2").trim() || "#3f3f46";
      acc = cs.getPropertyValue("--accent").trim() || "#3b5bdb";
    };
    readColors();
    dark.addEventListener("change", readColors);

    let size = 0, dpr = 1;
    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = cv.clientWidth;
      cv.width = Math.round(size * dpr);
      cv.height = Math.round(size * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    const pos: P[] = SHAPES[0].map((p) => [...p] as P);
    let shown = 0;
    const draw = (t: number) => {
      const step = HOLD + MORPH;
      const k = Math.floor(t / step);
      const f = t - k * step;
      const from = SHAPES[k % SHAPES.length];
      const to = SHAPES[(k + 1) % SHAPES.length];
      const m = f < HOLD ? 0 : ease((f - HOLD) / MORPH);
      // a gentle swirl while flowing, zero at both ends
      const swirl = Math.sin(Math.PI * m) * 0.35;
      for (let i = 0; i < N; i++) {
        const a = from[i], b = to[i];
        const x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m, z = a[2] + (b[2] - a[2]) * m;
        const s = swirl * (0.6 + 0.4 * Math.sin(i * 1.7));
        pos[i][0] = x * Math.cos(s) - z * Math.sin(s);
        pos[i][1] = y + Math.sin(i * 2.3 + m * 6) * 0.06 * Math.sin(Math.PI * m);
        pos[i][2] = x * Math.sin(s) + z * Math.cos(s);
      }
      const nm = (m > 0.5 ? k + 1 : k) % SHAPES.length;
      if (nm !== shown) {
        shown = nm;
        setName(nm);
      }

      const rot = (t / SPIN) * Math.PI * 2;
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(TILT), st = Math.sin(TILT);
      const W = size * dpr, half = W / 2, scale = W * 0.36;
      ctx.clearRect(0, 0, W, W);
      for (let i = 0; i < N; i++) {
        const [x, y, z] = pos[i];
        // spin around the vertical axis, then tilt toward the viewer
        const x1 = x * cr - z * sr, z1 = x * sr + z * cr;
        const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        const p = 3 / (3 + z2); // perspective
        const depth = (1 - z2) / 2; // ~0 far .. 1 near
        ctx.globalAlpha = 0.25 + 0.6 * Math.max(0, Math.min(1, depth));
        ctx.fillStyle = accent(i) ? acc : ink;
        const r = (accent(i) ? 1 : 0.68) * dpr * p * Math.max(1, size / 80);
        ctx.beginPath();
        ctx.arc(half + x1 * scale * p, half - y2 * scale * p, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0, t0 = 0;
    if (reduced) {
      draw(HOLD / 2);
      return () => {
        ro.disconnect();
        dark.removeEventListener("change", readColors);
      };
    }
    const frame = (now: number) => {
      if (!t0) t0 = now;
      draw(now - t0);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    draw(0);
    const io = new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.2 });
    io.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
      dark.removeEventListener("change", readColors);
      stop();
    };
  }, []);

  return (
    <a
      ref={link}
      href="https://tigermotorslean.com"
      target="_blank"
      rel="noreferrer"
      aria-label="Visit the Tiger Motors Lean Education Center at tigermotorslean.com"
      className={`group/gadget relative z-10 flex flex-col items-center gap-1.5 rounded-panel px-2 py-1.5 text-ink-2 transition-[color,scale] duration-300 ease-glide hover:text-ink active:scale-[0.97] ${className}`}
    >
      <span
        className={`grid place-items-center overflow-hidden border border-line bg-bg/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)] backdrop-blur-sm transition-[border-color,box-shadow,scale] duration-300 ease-glide group-hover/gadget:border-accent/50 group-hover/gadget:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_12%,transparent)] ${win ? "h-[136px] w-[208px] rounded-panel" : "h-14 w-14 rounded-full group-hover/gadget:scale-105 md:h-[72px] md:w-[72px]"}`}
      >
        <canvas ref={canvas} aria-hidden className={win ? "h-[124px] w-[124px]" : "h-full w-full"} />
      </span>
      <span className={`grid whitespace-nowrap font-mono ${win ? "w-[208px] text-[12px]" : "w-[124px] text-[11px]"} text-ink-3 transition-colors group-hover/gadget:text-accent`}>
        {NAMES.map((l, i) => (
          <span
            key={l}
            aria-hidden={i !== name}
            className={`text-center transition-[opacity,filter,translate] duration-700 ease-glide [grid-area:1/1] ${
              i === name ? "translate-y-0 opacity-100 blur-0" : "translate-y-1 opacity-0 blur-[3px]"
            }`}
          >
            {l}
          </span>
        ))}
      </span>
    </a>
  );
}
