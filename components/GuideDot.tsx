"use client";

import { useEffect, useRef } from "react";
import { zoomScale } from "./zoomScale";

// One accent dot that reads the home page with the visitor. It follows an
// authored route: every element marked data-dot="kind", plus each section
// title, in reading order. Each stop owns a stretch of scrolling: once it
// rises past the gate line (upper middle of the screen) the dot springs on its
// own to the next one and takes its shape there, but never before the stop
// has been lit for a moment. If the next stop is still below the screen, the
// dot waits at the lower edge and rides in with it, so it is never lost.
// Hovering a speaking photo pulls it onto the photo's expand button.
// Off for reduced motion; never takes clicks; aria-hidden.
//
// Per stop: data-dot-enter="0.6" (take over once at 60% of the screen),
// data-dot-gate="0.5" (let go at 50%), data-dot-scroll="0.1" (let go after
// scrolling a tenth of a screen), data-dot-dwell="1000" (stay lit at least 1 s),
// data-dot-light (turn accent and stay).
//
// Kinds:
//   period    the full stop after a section title
//   cap       a dot at the end of a thin rule
//   ring      outlines the element (buttons, timeline nodes, email)
//   square    a small rounded square around an icon (the lesson's +, a photo's expand button)
//   spot      a small dot at the element's centre
//   vline     a vertical line down the element's left edge (a group of rows)
//   rule      a line along the element's bottom edge
//   underline under the first line of the element's text
//   tint      melts into the element and turns it accent (it stays accent)
//   cover     lays over the element in accent
//   follow    a ring that keeps tracking a moving element

type Kind = "period" | "cap" | "ring" | "square" | "spot" | "vline" | "rule" | "underline" | "tint" | "cover" | "follow";
type Shape = { x: number; y: number; w: number; h: number; r: number; fill: number; op: number };
// enter: the stop takes over once its y rises to this fraction of the screen
// gate: the stop lets go once its y rises to this fraction (instead of GATE)
// scroll: the stop lets go after this much scrolling (fraction of the screen)
// dwell: ms the stop stays lit at least (instead of DWELL)
type Stop = { el: HTMLElement; kind: Kind; y: number; enter?: number; gate?: number; scroll?: number; dwell?: number };

const DOT = 10;
const GATE = 0.44; // a stop counts as read once it scrolls above this line (just above the middle)
const LIGHT_ENTER = 0.76; // stops that change colour take over this low, so the change is seen
const BAND = 0.24; // every stop owns at least this much scrolling (fraction of the screen)
const END_BAND = 0.14; // ...squeezed to this near the page end, so the last stops still get a turn
const DWELL = 650; // ms a stop stays lit before the dot moves on, however fast the scroll
const DWELL_FAST = 320; // ...shortened while the dot is two or more stops behind, so it keeps up
const LEAVE = 0.03; // a stop is let go, whatever else, before it leaves the top of the screen
const VIEW_TOP = 0.06; // the dot never waits outside this band of the screen
const VIEW_BOTTOM = 0.86;
const DOCK = 26; // px from its stop at which the dot starts taking the stop's shape
const IDLE = 15000; // ms with no scrolling, keys, clicks or pointer movement before the dot plays
const PLAY_FOR = 120000; // ...and it settles back after this long, so an open tab stays quiet

function step(p: { v: number; x: number }, to: number, k: number, c: number, dt: number) {
  p.v += (k * (to - p.x) - c * p.v) * dt;
  p.x += p.v * dt;
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const num = (v?: string) => (v ? parseFloat(v) : undefined);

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
    const lights = kind === "tint" || el.hasAttribute("data-dot-light");
    stops.push({
      el,
      kind,
      y,
      enter: num(el.dataset.dotEnter) ?? (lights ? LIGHT_ENTER : undefined),
      gate: num(el.dataset.dotGate),
      scroll: num(el.dataset.dotScroll),
      dwell: num(el.dataset.dotDwell),
    });
  });
  stops.sort((a, b) => a.y - b.y);
  // stops side by side (Education, Honors) still get visited one after the other
  for (let i = 1; i < stops.length; i++) if (stops[i].y < stops[i - 1].y + 60) stops[i].y = stops[i - 1].y + 60;
  return stops;
}

// The scroll position (viewport top, page units) at which each stop hands over
// to the next. Starts from the gate line, then: authored enter/gate overrides,
// a minimum band of scrolling per stop, never holding a stop after it has left
// the screen, and squeezing the last stops into the scrolling that is left.
function handovers(route: Stop[], vh: number, maxP: number): number[] {
  const n = route.length;
  const T = route.map((s) => (s.scroll !== undefined ? s.scroll * vh : s.y - (s.gate ?? GATE) * vh));
  const set = route.map((s) => s.scroll !== undefined || s.gate !== undefined);
  for (let i = 1; i < n; i++)
    if (route[i].enter !== undefined) {
      const e = route[i].y - route[i].enter! * vh;
      // a stop's own gate still holds if it comes first
      T[i - 1] = route[i - 1].gate !== undefined ? Math.min(T[i - 1], e) : e;
      set[i - 1] = true;
    }
  T[0] = Math.max(T[0], vh * 0.04);
  // authored handovers are kept as written; the rest get at least a band each
  for (let i = 1; i < n; i++) if (!set[i]) T[i] = Math.max(T[i], T[i - 1] + BAND * vh);
  for (let i = 0; i < n; i++) T[i] = Math.min(T[i], route[i].y - LEAVE * vh);
  T[n - 1] = Infinity;
  for (let i = n - 2; i >= 0; i--) T[i] = Math.min(T[i], i === n - 2 ? maxP - vh * 0.03 : T[i + 1] - END_BAND * vh);
  for (let i = 1; i < n; i++) T[i] = Math.max(T[i], T[i - 1]);
  return T;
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
    let here: HTMLElement | null = null;
    let follow = false;
    let square = false;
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

    // the stop the scroll position asks for
    const wanted = (): number => {
      const z = zoomScale(document.body);
      const o = host.getBoundingClientRect();
      const vh = window.innerHeight / z;
      const P = -o.top / z;
      const left = (document.documentElement.scrollHeight - window.innerHeight - window.scrollY) / z;
      if (left <= 4) return route.length - 1;
      const T = handovers(route, vh, P + left);
      const i = T.findIndex((t) => t > P);
      return i < 0 ? route.length - 1 : i;
    };

    // the stop the dot belongs to. Going down it moves one stop at a time and
    // only after the current one has been lit for DWELL ms (or has left the
    // screen), so a quick flick still shows every stop; a long jump (the nav,
    // a fling) skips straight there. Going back up it follows at once.
    let cur = -1;
    let dockedAt = 0;
    const active = (now: number): Stop | null => {
      if (!route.length) return null;
      const want = wanted();
      if (cur < 0 || cur >= route.length || want <= cur || want - cur > 3) cur = want;
      else {
        const s = route[cur];
        const z = zoomScale(document.body);
        const o = host.getBoundingClientRect();
        const gone = s.y < (window.innerHeight * LEAVE - o.top) / z;
        if (gone || (dockedOn === s && now - dockedAt >= (want - cur > 1 ? DWELL_FAST : (s.dwell ?? DWELL)))) cur++;
      }
      return route[cur];
    };
    const pending = () => route.length > 0 && wanted() !== cur;

    // where the dot should be now, and whether it has docked on its stop
    const target = (now: number): { s: Shape; stop: Stop | null; docked: boolean; waiting?: boolean } | null => {
      if (playing) return play(now);
      if (hover) {
        // the photo's square has scrolled off: carry on along the route
        const b = hover.getBoundingClientRect();
        if (b.top > window.innerHeight * VIEW_TOP && b.bottom < window.innerHeight * VIEW_BOTTOM)
          return { s: measure(hover, "square"), stop: null, docked: false };
      }
      const stop = active(now);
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
      if (near && dockedOn !== stop) {
        dockedOn = stop;
        dockedAt = now;
      }
      return { s: near ? m : dotAt(m.x, m.y), stop, docked: near };
    };

    // Idle play. After IDLE ms with nobody touching the page the dot leaves
    // its stop and drifts around the screen on a slow looping current, now
    // and then flying to something on screen (a title, a link, a photo, a
    // stop) and tracing it: a ring round a button, a line under a title, a
    // frame round a picture. Only elements already in view are measured, a
    // few dozen rects once per visit, so it costs about as much as scrolling.
    // Any input sends it straight back to its stop.
    let playing = false;
    let playStart = 0;
    let visit: { el: HTMLElement; kind: Kind; until: number; stop?: Stop } | null = null;
    let nextVisit = 0;
    let lastVisited: HTMLElement | null = null;
    const pickVisit = (now: number) => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const seen = new Set<HTMLElement>();
      const pool: { el: HTMLElement; kind: Kind; stop?: Stop }[] = [];
      const inView = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return b.width > 4 && b.height > 4 && b.top > vh * 0.08 && b.bottom < vh * 0.92 && b.left > 0 && b.right < vw;
      };
      for (const s of route)
        if (s.kind !== "tint" && !seen.has(s.el) && inView(s.el)) {
          seen.add(s.el);
          pool.push({ el: s.el, kind: s.kind, stop: s });
        }
      document.querySelectorAll<HTMLElement>("main h2, main h3, main a, main button, main img, main video, main canvas").forEach((el) => {
        if (seen.has(el) || pool.length > 40 || !inView(el)) return;
        seen.add(el);
        const b = el.getBoundingClientRect();
        const tag = el.tagName;
        const kind: Kind = tag === "H2" || tag === "H3" ? "underline" : b.width > vw * 0.7 ? "rule" : "ring";
        pool.push({ el, kind });
      });
      const options = pool.filter((p) => p.el !== lastVisited);
      if (!options.length) return null;
      const p = options[Math.floor(Math.random() * options.length)];
      lastVisited = p.el;
      return { ...p, until: now + 1700 + Math.random() * 900 };
    };
    const play = (now: number): { s: Shape; stop: Stop | null; docked: boolean } => {
      const z = zoomScale(document.body);
      const o = host.getBoundingClientRect();
      const W = window.innerWidth / z, H = window.innerHeight / z;
      const L = -o.left / z, T = -o.top / z;
      if (visit && now > visit.until) {
        visit = null;
        nextVisit = now + 2200 + Math.random() * 2200;
      }
      if (!visit && now > nextVisit) visit = pickVisit(now);
      if (visit) {
        const m = measure(visit.el, visit.kind);
        const near = Math.hypot(m.x - px.x, m.y - py.x) < DOCK * 2;
        if (near && (visit.stop?.kind === "tint" || visit.el.hasAttribute("data-dot-light"))) light(visit.el);
        return { s: near ? m : dotAt(m.x, m.y), stop: null, docked: false };
      }
      // the current: two slow, out-of-step loops, so the path never repeats
      const t = (now - playStart) / 1000;
      const x = L + W * (0.5 + 0.34 * Math.sin(t * 0.47) * Math.cos(t * 0.19) + 0.08 * Math.sin(t * 1.3));
      const y = T + H * (0.5 + 0.28 * Math.sin(t * 0.61 + 1.1) + 0.07 * Math.cos(t * 1.7));
      return { s: dotAt(x, y), stop: null, docked: false };
    };
    let idleTimer = 0;
    const startPlay = () => {
      if (document.hidden) return;
      playing = true;
      playStart = performance.now();
      nextVisit = playStart + 2500;
      visit = null;
      dockedOn = null;
      wake();
    };
    // any input: back to the stop, and play again after IDLE more ms
    // (rearm false: playtime is over, rest until someone comes back)
    const active_ = (rearm: unknown = true) => {
      clearTimeout(idleTimer);
      if (playing) {
        playing = false;
        visit = null;
        dockedOn = null;
        wake();
      }
      if (rearm !== false) idleTimer = window.setTimeout(startPlay, IDLE);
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
      const t = target(now);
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
        const lights = t.stop && (t.stop.kind === "tint" || t.stop.el.hasAttribute("data-dot-light"));
        if (lights && !t.waiting && Math.hypot(s.x - px.x, s.y - py.x) < 90) light(t.stop!.el);
        // the element the dot sits on knows it (the photo shows its expand button)
        const on = t.docked ? t.stop!.el : null;
        if (on !== here) {
          here?.classList.remove("guide-on");
          on?.classList.add("guide-on");
          here = on;
        }
        follow = t.docked && t.stop?.kind === "follow";
        square = hover !== null || t.stop?.kind === "square";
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
      node.style.setProperty("--ring-w", follow ? "3px" : square ? "2.5px" : "1.5px");
      const moving =
        follow ||
        Math.abs(px.v) + Math.abs(py.v) + Math.abs(sw.v) + Math.abs(sh.v) + Math.abs(sf.v) + Math.abs(so.v) > 0.3 ||
        (t && Math.hypot(t.s.x - px.x, t.s.y - py.x) > 0.3) ||
        (!hover && pending()) ||
        playing;
      if (playing && now - playStart > PLAY_FOR) active_(false);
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
    if (process.env.NODE_ENV !== "production")
      (window as unknown as { __guide: unknown }).__guide = () => ({ cur, want: wanted(), route, here, T: () => { const z = zoomScale(document.body); const vh = window.innerHeight / z; return { z, vh, T: handovers(route, vh, (document.documentElement.scrollHeight - window.innerHeight - window.scrollY - host.getBoundingClientRect().top) / z) }; } });
    window.addEventListener("scroll", wake, { passive: true });
    const inputs = ["scroll", "wheel", "keydown", "pointerdown", "pointermove", "touchstart"] as const;
    inputs.forEach((e) => window.addEventListener(e, active_ as EventListener, { passive: true }));
    document.addEventListener("visibilitychange", active_ as EventListener);
    active_();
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
      here?.classList.remove("guide-on");
      window.removeEventListener("scroll", wake);
      inputs.forEach((e) => window.removeEventListener(e, active_ as EventListener));
      document.removeEventListener("visibilitychange", active_ as EventListener);
      clearTimeout(idleTimer);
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
