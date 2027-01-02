"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ArrowsOut, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import type { GalleryItem } from "@/content/site";
import { setDialogOrigin } from "./dialogOrigin";

// The image box is the photo's own shape, as large as fits the stage (a size
// container). max-width/max-height alone squash the box when the photo's shape
// differs from the screen's, and the loading thumbnail behind it then shows
// stretched at the sides (tall cycling photos on a wide screen).
function fit(it: GalleryItem): React.CSSProperties {
  return {
    width: `min(100cqw, calc(100cqh * ${it.width} / ${it.height}))`,
    height: "auto",
    aspectRatio: `${it.width} / ${it.height}`,
  };
}

// Full-size files, fetched and decoded once: the viewer opens only when the
// photo can paint at once, sharp and at its own shape (no stretched thumbnail
// first). Capped so a slow connection still opens the viewer.
const ready = new Map<string, Promise<void>>();
function preload(src: string): Promise<void> {
  let p = ready.get(src);
  if (!p) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    p = img.decode().catch(() => {});
    ready.set(src, p);
  }
  return p;
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Keep the page from scrolling behind the open viewer.
function lockScroll(on: boolean) {
  document.documentElement.style.overflow = on ? "hidden" : "";
}

// Photos and figures on a work card. "hero" is one large image that fills the
// card's visual slot; "strip" is a row of small thumbnails; "mosaic" is one
// tall photo beside two stacked ones, with a "+N" tile for the rest; "wide" is
// one figure at its own (wide) aspect ratio under a label, for charts and process
// maps that a square thumbnail would crop. Each opens a
// full-screen viewer; full-size files load only once the viewer opens.
// `children` replaces the built-in layouts with the caller's own markup: any
// element in it with data-open="<index>" opens that photo (e.g. the captioned
// photos in Teaching & speaking).
export function Gallery({
  items,
  label,
  variant = "strip",
  children,
  phoneMax,
  dotSweep,
  fill,
  badge,
}: {
  dotSweep?: boolean; // hero: the home page's guide dot walks the slide dots
  fill?: boolean; // hero: on wider screens fill the parent's height instead of a fixed 16:10 frame
  badge?: string; // hero: small label in the top-right corner (e.g. the year)
  items: GalleryItem[];
  label: string;
  variant?: "hero" | "strip" | "mosaic" | "wide";
  children?: ReactNode;
  phoneMax?: number; // strip: on phones show only the first N
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  // the photo being replaced: it fades out under the new one (see .viewer-out)
  const [prev, setPrev] = useState<GalleryItem | null>(null);
  const [zoom, setZoom] = useState<number | null>(null); // zoomed width in px, null = fit
  const stage = useRef<HTMLDivElement>(null);
  const many = items.length > 1;

  const opening = useRef(false);
  const warm = (i: number) => void preload(items[i].src);
  const open = async (i: number, trigger?: Element) => {
    if (opening.current || dialog.current?.open) return;
    opening.current = true;
    await Promise.race([preload(items[i].src), wait(1500)]);
    opening.current = false;
    // the photos either side load while this one is on screen
    if (items.length > 1) {
      warm((i + 1) % items.length);
      warm((i - 1 + items.length) % items.length);
    }
    setDialogOrigin(dialog.current, trigger);
    setPrev(null);
    setIndex(i);
    setZoom(null);
    dialog.current?.showModal();
    lockScroll(true);
  };
  const close = () => dialog.current?.close();
  const step = useCallback(
    (d: number) => {
      setZoom(null);
      setIndex((i) => {
        if (i === null) return i;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPrev(items[i]);
        const n = (i + d + items.length) % items.length;
        void preload(items[(n + d + items.length) % items.length].src);
        return n;
      });
    },
    [items.length],
  );

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => lockScroll(false);
    const onKey = (e: KeyboardEvent) => {
      if (!many) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
    };
  }, [many, step]);

  const current = index === null ? null : items[index];

  // Click to zoom in around the clicked point (full file resolution, at least 1.8x); click again to fit.
  const toggleZoom = (e: React.MouseEvent<HTMLImageElement>) => {
    if (zoom) return setZoom(null);
    const img = e.currentTarget;
    const r = img.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    setZoom(Math.round(Math.max(img.naturalWidth, r.width * 1.8)));
    requestAnimationFrame(() => {
      const el = stage.current;
      if (!el) return;
      el.scrollLeft = fx * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = fy * el.scrollHeight - el.clientHeight / 2;
    });
  };
  const btn =
    "grid h-10 w-10 place-items-center rounded-ctl bg-white/10 text-white backdrop-blur-md transition-[color,background-color,scale] hover:bg-white/20 active:scale-[0.97]";

  return (
    <>
      {children ? (
        <div
          className="contents"
          onPointerDown={(e) => {
            const el = (e.target as Element).closest("[data-open]");
            if (el) warm(Number(el.getAttribute("data-open")));
          }}
          onClick={(e) => {
            const el = (e.target as Element).closest("[data-open]");
            if (el) open(Number(el.getAttribute("data-open")), el);
          }}
        >
          {children}
        </div>
      ) : variant === "mosaic" ? (
        <div className="grid h-[380px] grid-cols-[0.85fr_1fr] grid-rows-2 gap-2.5 sm:h-[520px] sm:gap-3">
          {items.slice(0, 3).map((it, i) => {
            const rest = items.length - 3;
            return (
              <button
                key={it.src}
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                onPointerDown={() => warm(i)}
                aria-haspopup="dialog"
                aria-label={`Open photo: ${it.caption}`}
                className={`group/m relative block cursor-zoom-in transition-[scale] duration-200 ease-glide active:scale-[0.97] overflow-hidden rounded-panel border border-line bg-bg-2 ${
                  i === 0 ? "row-span-2" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                <img
                  src={it.thumb}
                  alt={it.alt}
                  width={it.width}
                  height={it.height}
                  loading="lazy"
                  decoding="async"
                  style={it.position ? { objectPosition: it.position } : undefined}
                  className="h-full w-full object-cover transition-transform duration-700 ease-glide group-hover/m:scale-[1.04]"
                />
                {i === 2 && rest > 0 && (
                  <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-ctl bg-black/55 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
                    <ArrowsOut size={13} weight="bold" />+{rest} photos
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : variant === "wide" ? (
        <div className="mt-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">{label}</p>
          <button
            type="button"
            onClick={(e) => open(0, e.currentTarget)}
            onPointerDown={() => warm(0)}
            aria-haspopup="dialog"
            aria-label={`Open: ${items[0].caption}`}
            className="group/wide relative mt-2.5 block w-full cursor-zoom-in transition-[scale] duration-200 ease-glide active:scale-[0.97] overflow-hidden rounded-xl border border-line"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, small pre-sized webp */}
            <img
              src={items[0].thumb}
              alt={items[0].alt}
              width={items[0].width}
              height={items[0].height}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full transition-transform duration-500 ease-glide group-hover/wide:scale-[1.02]"
            />
            <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-ctl bg-white/10 text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover/wide:opacity-100 group-focus-visible/wide:opacity-100">
              <ArrowsOut size={13} weight="bold" />
            </span>
          </button>
          {items[0].short && <p className="mt-1.5 text-[13px] leading-snug text-ink-3">{items[0].short}</p>}
        </div>
      ) : variant === "hero" ? (
        <HeroSlides items={items} onOpen={open} onWarm={warm} dotSweep={dotSweep} fill={fill} badge={badge} />
      ) : (
        <div className="mt-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">{label}</p>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {items.map((it, i) => (
              <li key={it.src} className={phoneMax !== undefined && i >= phoneMax ? "max-md:hidden" : undefined}>
                <button
                  type="button"
                  onClick={(e) => open(i, e.currentTarget)}
                  onPointerDown={() => warm(i)}
                  aria-haspopup="dialog"
                  aria-label={`Open: ${it.caption}`}
                  className="group/thumb block w-full cursor-zoom-in transition-[scale] duration-200 ease-glide active:scale-[0.97] text-left"
                >
                  <span className="block overflow-hidden rounded-xl border border-line bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element -- small static thumbnail */}
                    <img
                      src={it.thumb}
                      alt=""
                      width={360}
                      height={240}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 ease-glide group-hover/thumb:scale-[1.05]"
                    />
                  </span>
                  <span className="mt-1.5 block text-[13px] leading-snug text-ink-3 transition-colors group-hover/thumb:text-ink">
                    {it.short}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={label}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="press-dialog m-0 h-dvh max-h-none w-[calc(100*var(--vw))] max-w-none bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="min-w-0 truncate text-[13px] text-white/70">
              {many && index !== null && `${index + 1} / ${items.length} · `}
              {current?.caption}
            </p>
            <button type="button" onClick={close} aria-label="Close" autoFocus className={btn}>
              <X size={18} weight="bold" />
            </button>
          </div>
          <div
            ref={stage}
            className={`relative min-h-0 flex-1 ${zoom ? "overflow-auto" : `flex items-center justify-center px-4 pb-4 sm:px-16 ${many ? "max-sm:pb-20" : ""}`}`}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            {current && zoom && (
              // eslint-disable-next-line @next/next/no-img-element -- full-size file, fetched only when the viewer opens
              <img
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                decoding="async"
                onClick={toggleZoom}
                style={{
                  width: zoom,
                  maxWidth: "none",
                  height: "auto",
                }}
                className="mx-auto block cursor-zoom-out rounded-lg"
              />
            )}
            {current && !zoom && (
              // previous and current photo share one grid cell, so they overlap while crossfading
              <div
                className="grid h-full w-full grid-cols-[100%] grid-rows-[100%] place-items-center [container-type:size]"
                onClick={(e) => e.target === e.currentTarget && close()}
              >
                {prev && prev.src !== current.src && (
                  // eslint-disable-next-line @next/next/no-img-element -- outgoing photo, already loaded
                  <img
                    key={`out-${prev.src}`}
                    src={prev.src}
                    alt=""
                    aria-hidden
                    width={prev.width}
                    height={prev.height}
                    onAnimationEnd={() => setPrev(null)}
                    style={fit(prev)}
                    className="viewer-out pointer-events-none rounded-lg [grid-area:1/1]"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element -- full-size file, fetched only when the viewer opens */}
                <img
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  width={current.width}
                  height={current.height}
                  decoding="async"
                  onClick={toggleZoom}
                  // already decoded by open()/step(): it paints at once at its own shape
                  style={fit(current)}
                  className={`cursor-zoom-in rounded-lg [grid-area:1/1] ${prev ? "viewer-in" : ""}`}
                />
              </div>
            )}
            {many && !zoom && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous"
                  className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 max-sm:top-auto max-sm:bottom-6`}
                >
                  <CaretLeft size={18} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next"
                  className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 max-sm:top-auto max-sm:bottom-6`}
                >
                  <CaretRight size={18} weight="bold" />
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

// The "hero" slot: one photo, or several stacked in the same frame that
// crossfade every few seconds (paused off screen, still for reduced motion).
// Every photo shares the slot's 16:10 cover crop, so the card never changes
// size. Clicking opens the viewer at the photo on screen.
// fill: the frame takes its parent's height on wider screens (a card that
// shares a grid cell, picture beside text); phones keep the 16:10 frame.
function HeroSlides({ items, onOpen, onWarm, dotSweep, fill, badge }: { items: GalleryItem[]; onOpen: (i: number, trigger?: Element) => void; onWarm: (i: number) => void; dotSweep?: boolean; fill?: boolean; badge?: string }) {
  const [cur, setCur] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setCur((c) => (c + 1) % items.length), 4500);
    }, { threshold: 0.3 });
    if (btn.current) io.observe(btn.current);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [items.length]);
  const img = `aspect-[16/10] w-full object-cover group-hover:scale-[1.02] ${fill ? "md:aspect-auto" : ""}`;
  return (
    <button
      ref={btn}
      type="button"
      onClick={(e) => onOpen(cur, e.currentTarget)}
      onPointerDown={() => onWarm(cur)}
      aria-haspopup="dialog"
      aria-label={`Open photo: ${items[cur].caption}`}
      className={`group/photo relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-bg-2 transition-[scale] duration-200 ease-glide active:scale-[0.97] ${fill ? "md:min-h-[200px] md:flex-1" : ""}`}
    >
      {items.map((it, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized responsive webp
        <img
          key={it.src}
          src={it.thumb}
          srcSet={it.thumbSet}
          // fill: the slot is under half of a half-width card on wider screens
          sizes={fill ? "(min-width: 1152px) 270px, (min-width: 768px) 24vw, 92vw" : "(min-width: 1152px) 540px, (min-width: 768px) 48vw, 92vw"}
          alt={i === cur ? it.alt : ""}
          aria-hidden={i === cur ? undefined : true}
          width={it.width}
          height={it.height}
          loading="lazy"
          decoding="async"
          style={it.position ? { objectPosition: it.position } : undefined}
          className={`${img} ${i === 0 ? (fill ? "relative md:absolute md:inset-0 md:h-full" : "relative") : "absolute inset-0 h-full"} transition-[opacity,scale] duration-[1200ms] ease-in-out ${i === cur ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-ctl bg-black/55 px-3 py-1.5 text-[12px] font-medium text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100 max-md:opacity-100">
        <ArrowsOut size={14} weight="bold" />
        Full photo
      </span>
      {badge && (
        <span className="absolute right-3 top-2.5 rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[12px] text-white backdrop-blur-sm">{badge}</span>
      )}
      {items.length > 1 && (
        // the guide dot walks these on the home page and leaves them accent: "more photos here"
        <span aria-hidden data-dot={dotSweep ? "sweep" : undefined} data-dot-sweep="light" className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {items.map((it, i) => (
            <span key={it.src} data-dot-item={dotSweep ? "" : undefined} className={`guide-tint h-1.5 rounded-full bg-current text-white shadow-[0_0_4px_rgb(0_0_0/0.4)] transition-all duration-500 ${i === cur ? "w-4 opacity-100" : "w-1.5 opacity-60"}`} />
          ))}
        </span>
      )}
    </button>
  );
}
