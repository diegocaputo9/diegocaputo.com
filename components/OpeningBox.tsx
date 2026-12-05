"use client";

import { useEffect, useRef, useState } from "react";

// The senior design tile's box (drawn like Phosphor's thin Package). When the
// guide dot reaches it, it turns accent and its two top flaps swing open
// outward like a cardboard box. The flaps are real 3D hinges projected to the
// same isometric view as the box, sprung so they overshoot a touch and settle.
// The guide dot announces arrival with a "guide-lit" event (GuideDot.tsx).

// top face: back-left hinge (32,80)-(128,32), front-right hinge (224,80)-(128,128)
const BACK = { a: [32, 80], b: [128, 32], dir: [48, 24] }; // dir: from hinge to the seam
const FRONT = { a: [224, 80], b: [128, 128], dir: [-48, -24] };
const RISE = 53.5; // screen length of a vertical edge as long as half the top's depth
const OPEN = (112 * Math.PI) / 180;

function flap(f: typeof FRONT, t: number) {
  const vx = Math.cos(t) * f.dir[0];
  const vy = Math.cos(t) * f.dir[1] - Math.sin(t) * RISE;
  const [ax, ay] = f.a, [bx, by] = f.b;
  return `M${ax} ${ay}L${bx} ${by}L${bx + vx} ${by + vy}L${ax + vx} ${ay + vy}Z`;
}

export function OpeningBox({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const [angles, setAngles] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const open = () => {
      // two springs; the back flap follows the front one by a beat
      const s = [{ x: 0, v: 0 }, { x: 0, v: 0 }];
      const start = performance.now();
      let last = start;
      const tick = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        s.forEach((p, i) => {
          if (now - start < 120 + i * 140) return;
          p.v += (110 * (OPEN - p.x) - 11 * p.v) * dt;
          p.x += p.v * dt;
        });
        setAngles([s[0].x, s[1].x]);
        const still = s.every((p) => Math.abs(p.v) < 0.01 && Math.abs(OPEN - p.x) < 0.002);
        raf = still ? 0 : requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    el.addEventListener("guide-lit", open, { once: true });
    return () => {
      el.removeEventListener("guide-lit", open);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <span ref={wrap} data-dot="square" data-dot-spin data-dot-light data-dot-enter="0.88" data-dot-gate="0.34" data-dot-dwell="1300" className={`guide-tint block text-ink-3 ${className}`}>
      <svg
        viewBox="0 0 256 256"
        width={38}
        height={38}
        fill="none"
        stroke="currentColor"
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="overflow-visible"
      >
        {/* sides and front edge */}
        <path d="M32 80v96l96 48 96-48V80M128 128v96" />
        {/* the rim of the opening */}
        <path d="M32 80l96 48 96-48-96-48z" />
        {/* the two flaps; closed they meet along the seam across the top */}
        <path d={flap(BACK, angles[1])} />
        <path d={flap(FRONT, angles[0])} />
      </svg>
    </span>
  );
}
