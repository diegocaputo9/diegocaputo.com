"use client";

import { useEffect, useRef, useState } from "react";

// Vision AOI thumbnail: six real inspections of kit 30709, step 1, replayed as a
// live camera feed. Frames are the app's own aligned photos (4 px per mm, cropped
// at x 290, y 262, 560 x 315 px); boxes are the step's piece rectangles from
// kits/30709/kit.json; verdicts, failed pieces and times are from
// data/inspection_log.csv (Dec 17 2026, inspections 13 to 19).

const W = 560;
const H = 315;
const X0 = 290;
const Y0 = 262;

// rect_mm x 4 px/mm, minus the crop origin. side: where the label sits.
const PIECES = [
  { name: "Gray 1", mm: [97.75, 87.94, 16.41, 15.56], side: "top" },
  { name: "Gray 2", mm: [98.0, 112.0, 16.75, 15.7], side: "bottom" },
  { name: "Gray 3", mm: [157.5, 87.17, 15.81, 14.83], side: "top-end" },
  { name: "Gray 4", mm: [157.75, 110.75, 17.0, 15.64], side: "bottom-end" },
  { name: "Black 1", mm: [175.01, 109.95, 9.25, 16.7], side: "right" },
  { name: "Black 2", mm: [175.02, 84.75, 8.15, 16.65], side: "right" },
].map((p) => {
  const [x, y, w, h] = p.mm.map((v) => v * 4);
  return { ...p, x: x - X0, y: y - Y0, w, h };
});

// inspection id, ms, failed piece indexes (from the log)
const FRAMES = [
  { id: "000019", ms: 140, fail: [] as number[] },
  { id: "000017", ms: 188, fail: [0] },
  { id: "000013", ms: 157, fail: [] },
  { id: "000018", ms: 178, fail: [4, 5] },
  { id: "000016", ms: 166, fail: [] },
  { id: "000015", ms: 156, fail: [2] },
];

const SCAN_MS = 360; // per piece
const HOLD_MS = 1700; // verdict on screen
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function VisionFeed({ className = "" }: { className?: string }) {
  const [frame, setFrame] = useState(0);
  const [step, setStep] = useState(PIECES.length); // pieces checked so far; all = verdict shown
  const [still, setStill] = useState(true); // reduced motion or not on screen yet
  const box = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);

  // run only while visible, and never for reduced motion
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setStill(!e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the inspection loop: scan each piece, show the verdict, cut to the next build
  useEffect(() => {
    if (still) return;
    const t = setTimeout(
      () => {
        if (step < PIECES.length) setStep(step + 1);
        else {
          setFrame((f) => (f + 1) % FRAMES.length);
          setStep(0);
        }
      },
      step < PIECES.length ? (step === 0 ? 520 : SCAN_MS) : HOLD_MS,
    );
    return () => clearTimeout(t);
  }, [still, step]);

  // running timecode, written straight to the DOM (no re-render per frame)
  useEffect(() => {
    if (still) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const s = (now - t0) / 1000;
      const f = Math.floor((s % 1) * 30);
      const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
      if (clock.current) clock.current.textContent = `00:${two(s / 60)}:${two(s % 60)}:${two(f)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  const F = FRAMES[frame];
  const done = step >= PIECES.length;
  const ok = PIECES.length - F.fail.length;
  const pass = F.fail.length === 0;

  return (
    <div
      ref={box}
      role="img"
      aria-label="Vision AOI replaying six real inspections of a Lego build: each piece is boxed and marked OK or NG, then the build passes or fails"
      className={`vision-feed relative aspect-[16/9] overflow-hidden bg-[#e9eaec] font-mono text-white ${className}`}
    >
      {/* the camera image and its boxes drift together, like a handheld phone */}
      <div className={`absolute inset-0 ${still ? "" : "vf-drift"}`}>
        {FRAMES.map((f, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- six small static frames
          <img
            key={f.id}
            src={`/work/vision-aoi/feed/${f.id}.webp`}
            alt=""
            width={W * 2}
            height={H * 2}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: i === frame ? 1 : 0 }}
          />
        ))}
        {/* capture flash + scan line when a new build arrives */}
        {!still && step === 0 && <div key={`flash-${frame}`} className="vf-flash absolute inset-0 bg-white" />}
        {!still && step === 0 && <div key={`scan-${frame}`} className="vf-scan absolute inset-x-0 h-[2px] bg-[#38bdf8]/80" />}

        {PIECES.map((p, i) => {
          const checked = i < step;
          const active = i === step && !done;
          if (!checked && !active) return null;
          const bad = F.fail.includes(i);
          const color = active ? "#38bdf8" : bad ? "#dc2626" : "#16a34a";
          const label = active ? `${p.name} …` : `${p.name} · ${bad ? "NG" : "OK"}`;
          const tag =
            ({
              top: { left: -2, bottom: "100%" },
              bottom: { left: -2, top: "100%" },
              "top-end": { right: -2, bottom: "100%" }, // ends at the box edge, clear of the black pieces
              "bottom-end": { right: -2, top: "100%" },
              right: { left: "100%", top: -2, marginLeft: 2 },
            })[p.side];
          return (
            <div
              key={`${frame}-${i}`}
              className={`absolute ${active ? "vf-lock" : "vf-pop"}`}
              style={{
                left: pct(p.x, W),
                top: pct(p.y, H),
                width: pct(p.w, W),
                height: pct(p.h, H),
                border: `2px ${active ? "dashed" : "solid"} ${color}`,
              }}
            >
              <span
                className="absolute whitespace-nowrap px-1 py-px text-[8px] font-semibold leading-tight tracking-[0.02em] sm:text-[10px]"
                style={{ ...tag, background: color }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* HUD: stays sharp, outside the drifting layer */}
      <div className="pointer-events-none absolute inset-0 text-[9px] uppercase tracking-[0.08em] sm:text-[11px]">
        <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 bg-black/55 px-1.5 py-0.5 sm:left-3 sm:top-3">
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full bg-red-500 ${still ? "" : "vf-blink"}`} />
          {still ? "Replay" : "Live"} · iPhone cam
        </span>
        <span ref={clock} className="absolute right-2.5 top-2.5 bg-black/55 px-1.5 py-0.5 tabular-nums sm:right-3 sm:top-3">
          00:00:00:00
        </span>
        <span className="absolute bottom-3 right-3 hidden bg-black/55 px-1.5 py-0.5 sm:block">30709 · Step 1</span>
        {done ? (
          <span
            key={`v-${frame}`}
            className="vf-pop absolute bottom-2.5 left-2.5 px-2 py-1 text-[11px] font-bold tracking-[0.06em] sm:bottom-3 sm:left-3 sm:text-[14px]"
            style={{ background: pass ? "#16a34a" : "#dc2626" }}
          >
            {pass ? "Pass" : "Fail"} {ok}/{PIECES.length}
            <span className="ml-2 font-normal opacity-85">{F.ms} ms</span>
          </span>
        ) : (
          <span className="absolute bottom-2.5 left-2.5 bg-black/55 px-1.5 py-0.5 sm:bottom-3 sm:left-3">
            Checking {Math.min(step + 1, PIECES.length)}/{PIECES.length}
          </span>
        )}
      </div>
    </div>
  );
}
