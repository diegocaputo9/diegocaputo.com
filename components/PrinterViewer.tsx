"use client";

import { useEffect, useRef, useState } from "react";
import type { PrinterHandle, PrintTick } from "./printer/scene";

// The animated 3D printer for "Outside the lab": a three.js timelapse that
// prints a few engineering parts in turn. three.js loads only when the viewer
// comes near the screen, and the scene renders only while it is on screen.
// The readout (part, layer, material) is written straight to the DOM.
export function PrinterViewer() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const part = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "error">("idle");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let handle: PrinterHandle | null = null;
    let disposed = false;
    let visible = false;
    const onTick = (t: PrintTick) => {
      if (part.current) part.current.textContent = `${t.name} · ${t.material}`;
      if (layer.current) layer.current.textContent = t.done ? "Done" : `Layer ${t.layer}/${t.layers}`;
      if (bar.current) bar.current.style.transform = `scaleX(${t.layer / t.layers})`;
    };
    const load = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        load.disconnect();
        try {
          const { createPrinter } = await import("./printer/scene");
          if (disposed || !canvas.current) return;
          const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3b5bdb";
          handle = createPrinter(canvas.current, {
            accent,
            reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            onTick,
          });
          handle.setActive(visible);
          setStatus("ready");
        } catch {
          setStatus("error");
        }
      },
      { rootMargin: "400px 0px" },
    );
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      handle?.setActive(visible);
    });
    load.observe(el);
    seen.observe(el);
    return () => {
      disposed = true;
      load.disconnect();
      seen.disconnect();
      handle?.dispose();
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-zinc-100/80 to-zinc-200/50 dark:from-zinc-800/50 dark:to-zinc-950/40"
    >
      <div aria-hidden className="map-grid absolute inset-0 opacity-60" />
      <canvas
        ref={canvas}
        role="img"
        aria-label="Animated 3D printer printing engineering parts layer by layer: a spur gear, a honeycomb mount and a bearing block"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
      />
      {/* print readout, like the printer's own screen */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-xl bg-black/55 px-3 py-2 font-mono text-[11px] leading-tight text-white backdrop-blur-md md:left-4 md:top-4 md:text-[12px]">
        <span ref={part} className="block text-white/90">Spur gear · PETG</span>
        <span className="mt-1 flex items-center gap-2 text-white/70">
          <span ref={layer}>Layer 1/42</span>
          <span className="relative block h-1 w-16 overflow-hidden rounded-full bg-white/20">
            <span ref={bar} style={{ transform: "scaleX(0)" }} className="absolute inset-0 origin-left rounded-full bg-white/90 transition-transform duration-300" />
          </span>
        </span>
      </div>
      <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[11px] text-white/85 backdrop-blur-sm md:bottom-4 md:right-4">
        Timelapse
      </span>
    </div>
  );
}
