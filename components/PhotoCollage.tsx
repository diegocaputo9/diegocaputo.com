"use client";

import { useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/content/site";

// Photos in pages of four (2×2) that fill a card's visual slot. On the shown
// page one photo at a time grows to fill the slot, holds, and shrinks back into
// its cell; then the next one does. After the page's last photo the collage
// scrolls down to the next four (empty cells show as blank tiles), and after
// the last page it scrolls back up to the first. Each photo opens the
// full-screen viewer (data-open, Gallery). Runs only while on screen; hover
// pauses it; reduced motion keeps the first page still.
const REST = 2600; // ms all four small
const HOLD = 5200; // ms one photo big
const MORPH = 1100; // ms grow / shrink
const SCROLL = 1300; // ms to the next page
const GAP = 4; // px between cells

type Step = { page: number; big: number | null }; // big: cell 0-3 on that page

export function PhotoCollage({ items }: { items: GalleryItem[] }) {
  const box = useRef<HTMLDivElement>(null);
  const pages = Math.max(1, Math.ceil(items.length / 4));
  const [step, setStep] = useState<Step>({ page: 0, big: null });
  const [last, setLast] = useState<number | null>(null); // the cell shrinking back stays on top
  const [run, setRun] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the cell that grows next on this page (after `after`), or null when the page is done
  const nextCell = (page: number, after: number) => {
    for (let c = after + 1; c < 4; c++) if (items[page * 4 + c]) return c;
    return null;
  };
  const [done, setDone] = useState(-1); // last cell shown big on the current page

  useEffect(() => {
    if (!run || hold) return;
    const { page, big } = step;
    const id = setTimeout(
      () => {
        if (big !== null) {
          // shrink back
          setLast(big);
          setDone(big);
          setStep({ page, big: null });
          return;
        }
        const c = nextCell(page, done);
        if (c !== null) return setStep({ page, big: c });
        // page done: scroll to the next one (or back to the first)
        if (pages > 1) {
          setLast(null);
          setStep({ page: (page + 1) % pages, big: null });
        }
        setDone(-1);
      },
      big !== null ? HOLD : REST,
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nextCell reads items only
  }, [run, hold, step, done, pages]);

  const cell = (c: number, big: boolean): React.CSSProperties => {
    if (big) return { left: 0, top: 0, width: "100%", height: "100%" };
    const half = `calc(50% - ${GAP / 2}px)`;
    const far = `calc(50% + ${GAP / 2}px)`;
    return { left: c % 2 ? far : 0, top: c > 1 ? far : 0, width: half, height: half };
  };

  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
    >
      {Array.from({ length: pages }, (_, p) => {
        const here = p === step.page;
        return (
          <div
            key={p}
            aria-hidden={!here}
            inert={!here}
            className="absolute inset-0 ease-glide"
            style={{
              transform: `translateY(calc(${p - step.page} * (100% + ${GAP}px)))`,
              transitionProperty: "transform",
              transitionDuration: `${SCROLL}ms`,
            }}
          >
            {[0, 1, 2, 3].map((c) => {
              const i = p * 4 + c;
              const it = items[i];
              const big = here && step.big === c;
              if (!it)
                return (
                  <span
                    key={c}
                    aria-hidden
                    style={cell(c, false)}
                    className="tile-grid absolute rounded-xl bg-gradient-to-br from-zinc-100/80 to-zinc-200/40 dark:from-zinc-800/50 dark:to-zinc-900/30"
                  />
                );
              return (
                <button
                  key={c}
                  type="button"
                  data-open={i}
                  aria-label={`Open photo: ${it.caption}`}
                  style={{
                    ...cell(c, big),
                    zIndex: big ? 3 : here && last === c ? 2 : 1,
                    transitionDuration: `${MORPH}ms`,
                  }}
                  className={`absolute overflow-hidden bg-bg-2 transition-[left,top,width,height,border-radius,opacity] ease-glide ${
                    big ? "rounded-2xl" : "rounded-xl"
                  } ${here && step.big !== null && !big ? "opacity-70" : "opacity-100"}`}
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
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
