"use client";

import { useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/content/site";

// Four photos in a 2×2 collage that fills a card's visual slot. One at a time
// grows to fill the whole slot, holds, and shrinks back into its cell; then the
// next one does. Each tile opens the full-screen viewer (data-open, Gallery).
// Runs only while on screen; hover pauses it; reduced motion keeps the grid still.
const REST = 1500; // ms all four small
const HOLD = 3000; // ms one photo big
const GAP = 4; // px between cells

export function PhotoCollage({ items }: { items: GalleryItem[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [big, setBig] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null); // the one shrinking back stays on top
  const [run, setRun] = useState(false);
  const [hold, setHold] = useState(false);
  const next = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!run || hold) return;
    const id = setTimeout(
      () => {
        if (big === null) {
          setBig(next.current);
          next.current = (next.current + 1) % items.length;
        } else {
          setLast(big);
          setBig(null);
        }
      },
      big === null ? REST : HOLD,
    );
    return () => clearTimeout(id);
  }, [run, hold, big, items.length]);

  const cell = (i: number): React.CSSProperties => {
    if (big === i) return { left: 0, top: 0, width: "100%", height: "100%" };
    const c = i % 2, r = Math.floor(i / 2) % 2;
    const half = `calc(50% - ${GAP / 2}px)`;
    const far = `calc(50% + ${GAP / 2}px)`;
    return { left: c ? far : 0, top: r ? far : 0, width: half, height: half };
  };

  return (
    <div
      ref={box}
      className="absolute inset-0"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
    >
      {items.slice(0, 4).map((it, i) => (
        <button
          key={it.src}
          type="button"
          data-open={i}
          aria-label={`Open photo: ${it.caption}`}
          style={{ ...cell(i), zIndex: big === i ? 3 : last === i ? 2 : 1 }}
          className={`absolute overflow-hidden bg-bg-2 transition-[left,top,width,height,border-radius,opacity] duration-[900ms] ease-glide ${
            big === i ? "rounded-2xl" : "rounded-xl"
          } ${big !== null && big !== i ? "opacity-70" : "opacity-100"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
          <img
            src={it.thumb}
            srcSet={it.thumbSet}
            sizes="(min-width: 1152px) 680px, (min-width: 768px) 56vw, 92vw"
            alt={it.alt}
            width={it.width}
            height={it.height}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: it.position }}
            className="h-full w-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
