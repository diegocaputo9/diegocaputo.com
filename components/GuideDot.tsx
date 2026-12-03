"use client";

import { useEffect, useRef } from "react";
import { zoomScale } from "./zoomScale";

// One accent dot that reads the home page with the visitor. It follows an
// authored route: every element marked data-dot="kind", plus each section
// title, in reading order. The dot sits on the next stop ahead of the reader;
// once that stop scrolls past the gate line, the dot springs on its own to
// the next one and takes its shape there. If the next stop is still below the
// screen, the dot waits at the lower edge and rides in with it, so it is never
// lost. Hovering a speaking photo pulls it onto the photo's expand button.
// Off for reduced motion; never takes clicks; aria-hidden.
//
// Kinds:
//   period    the full stop after a section title
//   cap       a dot at the end of a thin rule
//   ring      outlines the element (buttons, timeline nodes, email)
//   square    a small rounded square around an icon (the lesson's +)
//   spot      a small dot at the element's centre
//   vline     a vertical line down the element's left edge (a group of rows)
//   rule      a line along the element's bottom edge
//   underline under the first line of the element's text
//   tint      melts into the element and turns it accent (it stays accent)
//   cover     lays over the element in accent
//   follow    a ring that keeps tracking a moving element

type Kind = "period" | "cap" | "ring" | "square" | "spot" | "vline" | "rule" | "underline" | "tint" | "cover" | "follow";
type Shape = { x: number; y: number; w: number; h: number; r: number; fill: number; op: number };
type Stop = { el: HTMLElement; kind: Kind; y: number };

const DOT = 10;
const GATE = 0.16; // a stop counts as read once it scrolls above this line
const GATE_END = 0.62; // ...lowered over the last screen, where stops can never reach the top
const VIEW_TOP = 0.06; // the dot never waits outside this band of the screen
const VIEW_BOTTOM = 0.86;
const DOCK = 26; // px from its stop at which the dot starts taking the stop's shape

function step(p: { v: number; x: number }, to: number, k: number, c: number, dt: number) {
  p.v += (k * (to - p.x) - c * p.v) * dt;
  p.x += p.v * dt;
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function lastCharRect(el: HTMLElement): DOMRect | null {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let last: Text | null = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if ((n as Text).data.trim()) last = n as Text;
  if (!last) return null;
  const text = last.data.replace(/\s+$/, "");
  const range = document.createRange();
  range.setStart(last, Math.max(0, text.length - 1));
  range.setEnd(last, text.length);
  const rects = range.getClientRects();
  return rects.length ? rects[rects.length - 1] : null;
}

function buildRoute(host: HTMLElement): Stop[] {
  const z = zoomScale(document.body);
  const o = host.getBoundingClientRect();
  const seen = new Set<HTMLElement>();
  const stops: Stop[] = [];
  document.querySelectorAll<HTMLElement>("[data-dot], main h2").forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    const b = el.getBoundingClientRect();
    if (b.width < 2 || (b.height < 1 && !el.dataset.dot)) return; // hidden at this width
    const kind = (el.dataset.dot as Kind) || "period";
    const top = (b.top - o.top) / z;
    const h = b.height / z;
    const y = kind === "vline" ? top + Math.min(h / 2, 160) : kind === "rule" ? top + h : top + h / 2;
    stops.push({ el, kind, y });
  });
  stops.sort((a, b) => a.y - b.y);
  // stops side by side (Education, Honors) still get visited one after the other
  for (let i = 1; i < stops.length; i++) if (stops[i].y < stops[i - 1].y + 60) stops[i].y = stops[i - 1].y + 60;
  return stops;
}

export function GuideDot() {
  const layer = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = layer.current;
    const node = dot.current;
    if (!host || !node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let route: Stop[] = [];
    let raf = 0;
    let last = performance.now();
    let shown = false;
    let hover: HTMLElement | null = null;
    const lit = new Set<HTMLElement>();
    let current: Stop | null = null;
    let dockedOn: Stop | null = null;
    let follow = false;
    const px = { x: 0, v: 0 }, py = { x: 0, v: 0 };
    const sw = { x: DOT, v: 0 }, sh = { x: DOT, v: 0 }, sr = { x: DOT / 2, v: 0 }, sf = { x: 1, v: 0 }, so = { x: 1, v: 0 };

    const measure = (el: HTMLElement, kind: Kind): Shape => {
      const z = zoomScale(document.body);
      const o = host.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const X = (v: number) => (v - o.left) / z;
      const Y = (v: number) => (v - o.top) / z;
      const W = b.width / z, H = b.height / z;
      const cx = X(b.left) + W / 2, cy = Y(b.top) + H / 2;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize) || 16;
      const radius = (pad: number) => Math.min(H / 2 + pad, (parseFloat(cs.borderTopLeftRadius) || 8) + pad);
      switch (kind) {
        case "period": {
          const c = lastCharRect(el) ?? b;
          const d = Math.min(12, Math.max(6, fs * 0.17));
          return { x: X(c.right) + d * 0.5 + fs * 0.06, y: Y(c.bottom) - fs * 0.27, w: d, h: d, r: d / 2, fill: 1, op: 1 };
        }
        case "cap":
          return { x: X(b.right) + 7, y: cy, w: 7, h: 7, r: 3.5, fill: 1, op: 1 };
        case "ring":
        case "follow":
          return { x: cx, y: cy, w: W + 10, h: H + 10, r: radius(5), fill: 0, op: 1 };
        case "square": {
          const d = Math.max(W, H) + 12;
          return { x: cx, y: cy, w: d, h: d, r: 7, fill: 0, op: 1 };
        }
        case "spot":
          return { x: cx, y: cy, w: 8, h: 8, r: 4, fill: 1, op: 1 };
        case "vline":
          return { x: X(b.left) - 14, y: cy, w: 2, h: H, r: 1, fill: 1, op: 1 };
        case "rule":
          return { x: cx, y: Y(b.bottom), w: W, h: 2, r: 1, fill: 1, op: 1 };
        case "underline": {
          const range = document.createRange();
          range.selectNodeContents(el);
          const first = range.getClientRects()[0] ?? b;
          return { x: X(first.left) + first.width / z / 2, y: Y(first.bottom) + 3, w: first.width / z, h: 2, r: 1, fill: 1, op: 1 };
        }
        case "tint":
          return { x: cx, y: cy, w: 4, h: 4, r: 2, fill: 1, op: 0 };
        case "cover":
          return { x: cx, y: cy, w: W, h: H, r: Math.min(H / 2, radius(0)), fill: 1, op: 1 };
      }
    };

    const dotAt = (x: number, y: number): Shape => ({ x, y, w: DOT, h: DOT, r: DOT / 2, fill: 1, op: 1 });

    // the stop the dot belongs to: the first one not yet scrolled past the gate
    const active = (): Stop | null => {
      if (!route.length) return null;
      const z = zoomScale(document.body);
      const o = host.getBoundingClientRect();
      // the gate slides down from the top over the first bit of scrolling, so
      // the hero's stops are visited on the way rather than skipped at load
      const vh = window.innerHeight;
      const ramp = clamp(window.scrollY / (vh * 0.3));
      // near the bottom the last stops can't scroll up to the gate, so the
      // gate comes down to meet them and the dot moves on without waiting
      const maxScroll = document.documentElement.scrollHeight - vh;
      const tail = clamp((window.scrollY - (maxScroll - vh * 1.1)) / (vh * 0.8));
      const gate = (vh * (GATE + (GATE_END - GATE) * tail) * ramp - o.top) / z;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) return route[route.length - 1];
      return route.find((s) => s.y >= gate) ?? route[route.length - 1];
    };

    // where the dot should be now, and whether it has docked on its stop
    const target = (): { s: Shape; stop: Stop | null; docked: boolean; waiting?: boolean } | null => {
      if (hover) return { s: measure(hover, "square"), stop: null, docked: false };
      const stop = active();
      if (!stop) return null;
      const z = zoomScale(document.body);
      const o = host.getBoundingClientRect();
      const top = (window.innerHeight * VIEW_TOP - o.top) / z;
      const bottom = (window.innerHeight * VIEW_BOTTOM - o.top) / z;
      const m = measure(stop.el, stop.kind);
      // the next stop is still off screen: wait at the edge as a plain dot
      if (m.y - m.h / 2 > bottom || m.y + m.h / 2 < top) {
        dockedOn = null;
        return { s: dotAt(m.x, clamp(m.y, top, bottom)), stop, docked: false, waiting: true };
      }
      // once docked it stays docked (the elastic overshoot must not undo the shape)
      const near = dockedOn === stop || Math.hypot(m.x - px.x, m.y - py.x) < DOCK;
      if (near) dockedOn = stop;
      return { s: near ? m : dotAt(m.x, m.y), stop, docked: near };
    };

    // a tint stop the dot has touched stays accent
    const light = (el: HTMLElement) => {
      if (lit.has(el)) return;
      lit.add(el);
      el.classList.add("guide-lit");
      el.dispatchEvent(new CustomEvent("guide-lit", { detail: true }));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const t = target();
      if (t) {
        const s = t.s;
        if (!shown) {
          px.x = s.x; py.x = s.y; sw.x = s.w; sh.x = s.h; sr.x = s.r; sf.x = s.fill; so.x = s.op;
          shown = true;
        }
        // a long jump (fast scroll, a click on the nav): enter from the
        // screen edge instead of crossing half the page
        if (t.stop !== current) {
          current = t.stop;
          const z = zoomScale(document.body);
          const o = host.getBoundingClientRect();
          const vh = window.innerHeight / z;
          const top = -o.top / z;
          if (py.x < top - vh * 0.2 || py.x > top + vh * 1.2) {
            py.x = py.x < top ? top - 20 : top + vh + 20;
            py.v = 0;
            px.v = 0;
          }
        }
        // position: slightly under-damped, so each jump lands with a soft
        // elastic settle; x a touch softer than y, so the travel curves
        step(px, s.x, 95, 14, dt);
        step(py, s.y, 120, 15.5, dt);
        step(sw, s.w, 300, 26, dt);
        step(sh, s.h, 300, 26, dt);
        step(sr, s.r, 300, 30, dt);
        step(sf, s.fill, 240, 30, dt);
        step(so, s.op, 200, 28, dt);
        // a tint lights as the dot arrives, so a quick scroll still leaves it lit
        if (t.stop?.kind === "tint" && !t.waiting && Math.hypot(s.x - px.x, s.y - py.x) < 90) light(t.stop.el);
        follow = t.docked && t.stop?.kind === "follow";
      }
      const speed = Math.hypot(px.v, py.v);
      const round = Math.abs(sw.x - sh.x) < 2 ? 1 : 0;
      const stretch = round ? Math.min(0.5, speed / 3000) : 0;
      const ang = Math.atan2(py.v, px.v);
      const w = Math.max(1, sw.x), h = Math.max(1, sh.x);
      node.style.width = `${w}px`;
      node.style.height = `${h}px`;
      node.style.borderRadius = `${clamp(sr.x, 0, Math.min(w, h) / 2)}px`;
      node.style.transform = `translate3d(${px.x - w / 2}px, ${py.x - h / 2}px, 0) rotate(${stretch ? ang : 0}rad) scale(${1 + stretch}, ${1 - stretch * 0.45})`;
      if (shown) node.style.opacity = String(clamp(so.x));
      const f = clamp(sf.x);
      node.style.setProperty("--fill", `${Math.round(f * 100)}%`);
      node.style.setProperty("--ring", `${Math.round((1 - f) * 100)}%`);
      node.style.setProperty("--ring-w", follow ? "3px" : "1.5px");
      const moving =
        follow ||
        Math.abs(px.v) + Math.abs(py.v) + Math.abs(sw.v) + Math.abs(sh.v) + Math.abs(sf.v) + Math.abs(so.v) > 0.3 ||
        (t && Math.hypot(t.s.x - px.x, t.s.y - py.x) > 0.3);
      raf = moving ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    let timer = 0;
    const rebuild = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        route = buildRoute(host);
        wake();
      }, 120);
    };

    // pointing at a box with a data-dot-hover child pulls the dot onto that child
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = (e.target as Element | null)?.closest<HTMLElement>("[data-dot-hover-box]");
      const next = box?.querySelector<HTMLElement>("[data-dot-hover]") ?? null;
      if (next !== hover) {
        hover = next;
        wake();
      }
    };

    route = buildRoute(host);
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", rebuild);
    document.addEventListener("pointerover", over, { passive: true });
    const ro = new ResizeObserver(rebuild);
    ro.observe(document.body);
    const t1 = setTimeout(rebuild, 700);
    const t2 = setTimeout(rebuild, 2500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      lit.forEach((el) => el.classList.remove("guide-lit"));
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", rebuild);
      document.removeEventListener("pointerover", over);
      ro.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div ref={layer} aria-hidden className="guide-layer">
      <span ref={dot} className="guide-dot" />
    </div>
  );
}
