"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/site";
import { GermanyRoute } from "./GermanyRoute";
import { PressLightbox } from "./PressLightbox";

type Img = NonNullable<Project["image"]>;

const PHOTO_MS = 6000; // the clipping stays this long; the map plays its whole route

// The newspaper clipping and the Germany route map share one slot and slide
// between each other: clipping → map (plays through) → clipping → …
export function PressSlider({ image, articleHref }: { image: Img; articleHref?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const [seen, setSeen] = useState(false); // in view
  const [hold, setHold] = useState(false); // pointer over the clipping
  const [manual, setManual] = useState(false); // visitor picked a slide: stop auto-advancing
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, []);

  // clipping → map after a while (the map hands back by itself when its route ends)
  useEffect(() => {
    if (slide !== 0 || !seen || hold || manual || still) return;
    const id = setTimeout(() => setSlide(1), PHOTO_MS);
    return () => clearTimeout(id);
  }, [slide, seen, hold, manual, still]);

  const go = (i: number) => {
    setManual(true);
    setSlide(i);
  };

  return (
    <div ref={box} className="relative">
      <div className="relative overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-[900ms] ease-glide motion-reduce:duration-0"
          style={{ transform: `translateX(${slide * -100}%)` }}
        >
          <div
            className="w-full shrink-0"
            inert={slide !== 0}
            onPointerEnter={() => setHold(true)}
            onPointerLeave={() => setHold(false)}
          >
            <PressLightbox image={image} articleHref={articleHref} />
          </div>
          <div className="w-full shrink-0" inert={slide !== 1}>
            <GermanyRoute
              active={slide === 1 && seen}
              onDone={() => {
                if (!manual) setTimeout(() => setSlide(0), 1200);
              }}
            />
          </div>
        </div>
        <div
          role="tablist"
          aria-label="Clipping or route map"
          className="absolute right-2 top-2 flex rounded-full bg-black/30 px-1 backdrop-blur-md"
        >
          {["Newspaper clipping", "Route map"].map((label, i) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={slide === i}
              aria-label={label}
              onClick={() => go(i)}
              className="grid h-5 w-6 place-items-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-glide ${
                  slide === i ? "w-4 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 grid px-1 pr-24 text-[12px] leading-snug text-ink-3">
        {[image.credit, "Germany 2026: two weeks, five partner companies in Lower Franconia"].map((c, i) => (
          <span
            key={c}
            aria-hidden={slide !== i}
            className={`[grid-area:1/1] transition-opacity duration-500 ${slide === i ? "opacity-100" : "opacity-0"}`}
          >
            {c}
          </span>
        ))}
      </p>
    </div>
  );
}
