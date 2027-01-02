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
//   side      a small dot just left of the element (the news dates)
//   disc      a round ring around a round thing (a badge)
//   sweep     walks through the element's [data-dot-item] children one by one:
//             data-dot-sweep="light" becomes each item and turns it accent,
//             data-dot-sweep="underline" underlines each, alternating direction

type Kind = "period" | "cap" | "ring" | "square" | "spot" | "vline" | "rule" | "underline" | "tint" | "cover" | "follow" | "disc" | "sweep" | "side";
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
const SEEN = 0.96; // a waiting dot is pulled onto its stop as soon as the stop shows above this line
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

const SWEEP_STEP = 420; // ms per item of a sweep
const sweepItems = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>("[data-dot-item]")].filter((i) => i.getBoundingClientRect().width > 0);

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
    const y = kind === "vline" || kind === "sweep" ? top + Math.min(h / 2, 160) : kind === "rule" ? top + h : top + h / 2;
    const lights = kind === "tint" || el.hasAttribute("data-dot-light");
    stops.push({
      el,
      kind,
      y,
      enter: num(el.dataset.dotEnter) ?? (lights ? LIGHT_ENTER : undefined),
      gate: num(el.dataset.dotGate),
      scroll: num(el.dataset.dotScroll),
      // a sweep holds until it has walked through all its items
      dwell: kind === "sweep" ? Math.max(num(el.dataset.dotDwell) ?? 0, sweepItems(el).length * SWEEP_STEP + 400) : num(el.dataset.dotDwell),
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
    // Layout reads are cached for the length of one frame: the zoom factor and
    // the layer's position are read once per tick instead of dozens of times,
    // and each element's font size and corner radius once per route build.
    // Every read forces the browser to bring layout up to date, which is what
    // made the dot stutter on phones.
    let inTick = false;
    let frameZ = 0;
    let frameO: DOMRect | null = null;
    const Z = () => (inTick ? frameZ || (frameZ = zoomScale(document.body)) : zoomScale(document.body));
    const O = () => (inTick ? frameO ?? (frameO = host.getBoundingClientRect()) : host.getBoundingClientRect());
    let styles = new WeakMap<HTMLElement, { fs: number; br: number }>();
    const styleOf = (el: HTMLElement) => {
      let v = styles.get(el);
      if (!v) {
        const cs = getComputedStyle(el);
        v = { fs: parseFloat(cs.fontSize) || 16, br: parseFloat(cs.borderTopLeftRadius) || 8 };
        styles.set(el, v);
      }
      return v;
    };
    // last values written, so unchanged sizes are not written again
    let wW = -1, wH = -1, wR = -1, wFill = "", wRing = "", wRingW = "", wPos = "";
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
    // another component can borrow the dot (the Germany route map): it then
    // becomes that element, riding along exactly once it has arrived
    let taken: Element | null = null;
    let locked = false;
    let spinning = false;
    const spin = { x: 0, v: 0 };
    const px = { x: 0, v: 0 }, py = { x: 0, v: 0 };
    const sw = { x: DOT, v: 0 }, sh = { x: DOT, v: 0 }, sr = { x: DOT / 2, v: 0 }, sf = { x: 1, v: 0 }, so = { x: 1, v: 0 };

    const measure = (el: HTMLElement, kind: Kind): Shape => {
      const z = Z();
      const o = O();
      const b = el.getBoundingClientRect();
      const X = (v: number) => (v - o.left) / z;
      const Y = (v: number) => (v - o.top) / z;
      const W = b.width / z, H = b.height / z;
      const cx = X(b.left) + W / 2, cy = Y(b.top) + H / 2;
      const { fs, br } = styleOf(el);
      const radius = (pad: number) => Math.min(H / 2 + pad, br + pad);
      switch (kind) {
        case "period": {
          const c = lastCharRect(el) ?? b;
          const d = Math.min(12, Math.max(6, fs * 0.17));
          return { x: X(c.right) + d * 0.5 + fs * 0.06, y: Y(c.bottom) - fs * 0.27, w: d, h: d, r: d / 2, fill: 1, op: 1 };
        }
        case "side":
          return { x: X(b.left) - 9, y: cy, w: 6, h: 6, r: 3, fill: 1, op: 1 };
        case "cap":
          return { x: X(b.right) + 7, y: cy, w: 7, h: 7, r: 3.5, fill: 1, op: 1 };
        case "ring":
        case "follow":
          return { x: cx, y: cy, w: W + 10, h: H + 10, r: radius(5), fill: 0, op: 1 };
        case "disc": {
          const d = Math.max(W, H) + 10;
          return { x: cx, y: cy, w: d, h: d, r: d / 2, fill: 0, op: 1 };
        }
        case "sweep":
          return { x: cx, y: cy, w: DOT, h: DOT, r: DOT / 2, fill: 1, op: 1 };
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
      const z = Z();
      const o = O();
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
    let wasWaiting = false;
    let magnetUntil = 0;
    const active = (now: number): Stop | null => {
      if (!route.length) return null;
      const want = wanted();
      if (cur < 0 || cur >= route.length || want <= cur || want - cur > 3) cur = want;
      else {
        const s = route[cur];
        const z = Z();
        const o = O();
        const gone = s.y < (window.innerHeight * LEAVE - o.top) / z;
        if (gone || (dockedOn === s && now - dockedAt >= (want - cur > 1 ? DWELL_FAST : (s.dwell ?? DWELL)))) {
          // leaving a data-dot-snap stop: the next one pulls the dot like a magnet
          if (s.el.hasAttribute("data-dot-snap")) magnetUntil = now + 650;
          cur++;
        }
      }
      return route[cur];
    };
    const pending = () => route.length > 0 && wanted() !== cur;

    // where the dot should be now, and whether it has docked on its stop
    const target = (now: number): { s: Shape; stop: Stop | null; docked: boolean; waiting?: boolean; lock?: boolean } | null => {
      if (taken) {
        const z = Z();
        const o = O();
        const b = taken.getBoundingClientRect();
        const x = (b.left + b.width / 2 - o.left) / z, y = (b.top + b.height / 2 - o.top) / z;
        if (!locked && Math.hypot(x - px.x, y - py.x) < 4) locked = true;
        return { s: dotAt(x, y), stop: null, docked: false, lock: locked };
      }
      if (playing) return play(now);
      if (hover) {
        // the photo's square has scrolled off: carry on along the route
        const b = hover.getBoundingClientRect();
        if (b.top > window.innerHeight * VIEW_TOP && b.bottom < window.innerHeight * VIEW_BOTTOM)
          return { s: measure(hover, "square"), stop: null, docked: false };
      }
      const stop = active(now);
      if (!stop) return null;
      const z = Z();
      const o = O();
      const top = (window.innerHeight * VIEW_TOP - o.top) / z;
      const bottom = (window.innerHeight * VIEW_BOTTOM - o.top) / z;
      const m = measure(stop.el, stop.kind);
      const seen = (window.innerHeight * SEEN - o.top) / z;
      // the next stop is still off screen: wait at the edge as a plain dot
      // data-dot-glide: a long leg that is easy to lose (3D model -> thermal):
      // the dot travels big and at its normal pace, no magnet snap
      const glide = stop.el.hasAttribute("data-dot-glide");
      const travel = (x: number, y: number): Shape => (glide ? { ...dotAt(x, y), w: DOT * 1.8, h: DOT * 1.8, r: DOT * 0.9 } : dotAt(x, y));
      if (m.y > seen || m.y + m.h / 2 < top) {
        dockedOn = null;
        wasWaiting = true;
        return { s: travel(m.x, clamp(m.y, top, bottom)), stop, docked: false, waiting: true };
      }
      // it just came into view: a magnet snaps the dot onto it, wherever the
      // scrolling stopped (big gaps such as Lab standard work -> Research)
      if (wasWaiting) {
        wasWaiting = false;
        if (!glide) magnetUntil = now + 650;
      }
      if (stop.kind === "sweep") return sweep(stop, now);
      // once docked it stays docked (the elastic overshoot must not undo the shape)
      const near = dockedOn === stop || Math.hypot(m.x - px.x, m.y - py.x) < DOCK;
      if (near && dockedOn !== stop) {
        dockedOn = stop;
        dockedAt = now;
      }
      return { s: near ? m : travel(m.x, m.y), stop, docked: near };
    };

    // Idle play. After IDLE ms with nobody touching the page the dot wakes up
    // like something curious. It wanders on a slow current that speeds up and
    // stops, breathing as it goes; now and then it picks something on screen,
    // creeps up beside it, stops to look, then deals with it: reads a title
    // word by word and underlines it, nudges a button (which gives a little),
    // pokes the AI star (it spins), opens the box, circles a photo, rings a
    // link. Only elements already in view are measured, a few dozen rects per
    // visit, so it costs about as much as scrolling. Any input sends it home.
    type Act = "read" | "nudge" | "orbit" | "trace";
    type Visit = { el: HTMLElement; act: Act; kind: Kind; t0: number; side: number; dx: number; dy: number; hit?: boolean; stop?: Stop };
    let playing = false;
    let playStart = 0;
    let visit: Visit | null = null;
    let nextVisit = 0;
    let lastVisited: HTMLElement | null = null;
    let drift = 0; // the current's own clock: it runs at a changing pace
    let driftLast = 0;
    // while the dot visits something, that thing (and the card around it)
    // shows its hover look: .guide-hover matches the hover: variant (globals.css)
    let hovered: HTMLElement[] = [];
    let hoverFor: HTMLElement | null = null;
    const hoverOn = (el: HTMLElement | null) => {
      hovered.forEach((h) => h.classList.remove("guide-hover"));
      hovered = [];
      if (!el) return void (hoverFor = null);
      const set = new Set<HTMLElement>([el]);
      const g = el.closest<HTMLElement>(".group, [class*='group/']");
      if (g && g.contains(el)) set.add(g);
      set.forEach((h) => h.classList.add("guide-hover"));
      hovered = [...set];
    };
    // is the spot beside rect b (towards x, y) free of text, images and controls?
    const clear = (b: DOMRect, x: number, y: number) => {
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const gap = x ? 22 : 16;
      const pts = x
        ? [[x < 0 ? b.left - gap : b.right + gap, cy]].flatMap(([X, Y]) => [[X, Y], [X - 6 * x, Y], [X + 6 * x, Y]])
        : [[cx, y < 0 ? b.top - gap : b.bottom + gap]].flatMap(([X, Y]) => [[X, Y], [X - 8, Y], [X + 8, Y], [X, Y - 6 * y]]);
      return pts.every(([X, Y]) => {
        if (X < 8 || Y < 8 || X > window.innerWidth - 8 || Y > window.innerHeight - 8) return false;
        const hit = document.elementFromPoint(X, Y);
        if (!hit || hit === document.body || hit === document.documentElement) return true;
        if (hit.closest("a, button, img, svg, video, canvas, input, label")) return false;
        // a text node of its own under the point?
        for (const n of hit.childNodes) {
          if (n.nodeType !== 3 || !n.textContent?.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          for (const q of r.getClientRects()) if (X >= q.left - 4 && X <= q.right + 4 && Y >= q.top - 4 && Y <= q.bottom + 4) return false;
        }
        return true;
      });
    };
    const HOVERS = "main .group, main .btn, main .bracket, main .thermal-marker, main [class*='hover:']";
    const pickVisit = (now: number): Visit | null => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const seen = new Set<HTMLElement>();
      const pool: { el: HTMLElement; act: Act; kind: Kind; w: number; stop?: Stop }[] = [];
      const inView = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return b.width > 4 && b.height > 4 && b.top > vh * 0.1 && b.bottom < vh * 0.9 && b.left > 24 && b.right < vw - 24;
      };
      const add = (el: HTMLElement, act: Act, kind: Kind, w: number, stop?: Stop) => {
        if (seen.has(el) || el === lastVisited || !inView(el)) return;
        seen.add(el);
        pool.push({ el, act, kind, w, stop });
      };
      // favourites first: things that answer back
      document.querySelectorAll<HTMLElement>(".ai-spark, [data-dot-light]").forEach((el) => add(el, "nudge", "square", 5));
      document.querySelectorAll<HTMLElement>("main h2, main h3").forEach((el) => add(el, "read", "underline", 3));
      document.querySelectorAll<HTMLElement>("main a, main button").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.width < vw * 0.5 && b.height < 120) add(el, Math.random() < 0.6 ? "nudge" : "trace", "ring", 2);
      });
      // anything that answers a hover: buttons, cards, markers
      document.querySelectorAll<HTMLElement>(HOVERS).forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.width < vw * 0.5 && b.height < 160) add(el, Math.random() < 0.5 ? "nudge" : "trace", "ring", 3);
        else if (b.height < vh * 0.6) add(el, "orbit", "ring", 1.5);
      });
      document.querySelectorAll<HTMLElement>("main img, main video, main canvas").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.width > 120 && b.width < vw * 0.75) add(el, "orbit", "ring", 2);
      });
      for (const s of route) if (s.kind !== "tint" && pool.length < 48) add(s.el, "trace", s.kind, 1, s);
      if (!pool.length) return null;
      let r = Math.random() * pool.reduce((n, p) => n + p.w, 0);
      const p = pool.find((q) => (r -= q.w) <= 0) ?? pool[0];
      lastVisited = p.el;
      const b = p.el.getBoundingClientRect();
      const nx = px.x, cx = (b.left + b.width / 2 - O().left) / Z();
      const side = nx < cx ? -1 : 1;
      // which side to sit on: the first one with nothing readable there, so
      // the dot never parks on the text next to a chip or button. Small things
      // are tried from above and below first, then the near side, then the far one.
      const sides: [number, number][] = p.act === "read" ? [[side, 0]] : [[0, -1], [0, 1], [side, 0], [-side, 0]];
      const [dx, dy] = sides.find(([x, y]) => clear(b, x, y)) ?? sides[0];
      return { el: p.el, act: p.act, kind: p.kind, stop: p.stop, t0: now, side, dx, dy };
    };
    const breath = (now: number, k = 1) => DOT * (1 + 0.14 * k * Math.sin(now / 420));
    const at = (x: number, y: number, d: number): Shape => ({ x, y, w: d, h: d, r: d / 2, fill: 1, op: 1 });
    const play = (now: number): { s: Shape; stop: Stop | null; docked: boolean } => {
      const z = Z();
      const o = O();
      const W = window.innerWidth / z, H = window.innerHeight / z;
      const L = -o.left / z, T = -o.top / z;
      if (!visit && now > nextVisit) visit = pickVisit(now);
      if (visit) {
        const v = visit;
        const b = v.el.getBoundingClientRect();
        const bx = (b.left - o.left) / z, by = (b.top - o.top) / z, bw = b.width / z, bh = b.height / z;
        // creep up beside it, on the side picked as free (left, right, above or below)
        const peekX = v.dx < 0 ? bx - 22 : v.dx > 0 ? bx + bw + 22 : bx + bw / 2;
        const peekY = v.act === "read" ? by + bh * 0.55 : v.dy < 0 ? by - 16 : v.dy > 0 ? by + bh + 16 : by + bh / 2;
        const e = now - v.t0;
        const APPROACH = 1500, LOOK = 900;
        const done = () => {
          hoverOn(null);
          visit = null;
          nextVisit = now + 1800 + Math.random() * 2400;
        };
        // arriving beside it counts as pointing at it
        if (e > APPROACH * 0.85 && hoverFor !== v.el) {
          hoverFor = v.el;
          hoverOn(v.el.closest<HTMLElement>("a, button") ?? v.el.closest<HTMLElement>(".group, [class*='hover:']") ?? v.el);
        }
        if (e < APPROACH) return { s: at(peekX, peekY, breath(now)), stop: null, docked: false };
        if (e < APPROACH + LOOK) {
          // stops and looks: tiny glances, a held breath
          const g = Math.sin((e - APPROACH) / 120) * 3 * Math.sin(((e - APPROACH) / LOOK) * Math.PI);
          return { s: at(peekX + g, peekY - Math.abs(g) * 0.5, DOT * 1.15), stop: null, docked: false };
        }
        const a = e - APPROACH - LOOK;
        switch (v.act) {
          case "read": {
            // hop along the words, then lay a line under the whole title
            const range = document.createRange();
            range.selectNodeContents(v.el);
            const first = range.getClientRects()[0] ?? b;
            const x0 = (first.left - o.left) / z, fw = first.width / z, base = (first.bottom - o.top) / z + 3;
            const RUN = Math.min(2200, 500 + fw * 4);
            if (a < RUN) {
              const p = a / RUN;
              const words = Math.max(2, ((v.el.textContent ?? "").trim().match(/\s+/g)?.length ?? 0) + 1);
              const hop = Math.abs(Math.sin(p * words * Math.PI)) * 12;
              return { s: at(x0 + fw * p, base - 4 - hop, DOT * 0.8), stop: null, docked: false };
            }
            if (a > RUN + 1300) done();
            return { s: measure(v.el, "underline"), stop: null, docked: false };
          }
          case "nudge": {
            // a little run-up, a bump (the element gives), a proud hop back
            const contactX = v.dx < 0 ? bx - 4 : v.dx > 0 ? bx + bw + 4 : peekX;
            const contactY = v.dy < 0 ? by - 4 : v.dy > 0 ? by + bh + 4 : peekY;
            if (a < 260) return { s: at(peekX + v.dx * 8, peekY + v.dy * 8, DOT * 0.9), stop: null, docked: false };
            if (a < 420) {
              if (!v.hit) {
                v.hit = true;
                v.el.animate(
                  [{ transform: "translate(0,0)" }, { transform: `translate(${-v.dx * 5}px, ${-v.dy * 3}px) rotate(${-(v.dx || v.side) * 2}deg)` }, { transform: "translate(0,0)" }],
                  { duration: 520, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", composite: "add" },
                );
                v.el.dispatchEvent(new CustomEvent("guide-poke"));
                if (v.el.hasAttribute("data-dot-light")) light(v.el);
              }
              return { s: at(contactX, contactY, DOT * 0.85), stop: null, docked: false };
            }
            // the proud hop back goes away from the element, never across it
            const hop = 16 * Math.sin(((a - 420) / 680) * Math.PI);
            const backX = peekX + v.dx * 10, backY = peekY + v.dy * 10;
            if (a < 1100) return { s: at(backX + (v.dy ? v.side * hop * 0.5 : 0), v.dy ? backY + v.dy * hop * 0.4 : backY - hop, breath(now)), stop: null, docked: false };
            if (v.kind === "square" && a < 2300) return { s: measure(v.el, "square"), stop: null, docked: false };
            done();
            return { s: at(backX, backY, breath(now)), stop: null, docked: false };
          }
          case "orbit": {
            // once and a bit round the photo, hugging its frame
            const LAPS = 1.25, RUN = 2600;
            if (a > RUN) done();
            const ang = (v.side < 0 ? Math.PI : 0) - Math.min(1, a / RUN) * LAPS * Math.PI * 2 * v.side;
            const rx = bw / 2 + 16, ry = Math.min(bh / 2 + 16, H * 0.4);
            // a rounded-rectangle path: squash the circle towards the frame
            const c = Math.cos(ang), sn = Math.sin(ang);
            const k = 0.25;
            const ex = Math.sign(c) * Math.pow(Math.abs(c), k), ey = Math.sign(sn) * Math.pow(Math.abs(sn), k);
            return { s: at(bx + bw / 2 + rx * ex, by + bh / 2 + ry * ey, DOT * 0.9), stop: null, docked: false };
          }
          case "trace": {
            if (a > 1600) done();
            return { s: measure(v.el, v.kind), stop: null, docked: false };
          }
        }
      }
      // the current: two slow, out-of-step loops, at a pace that comes and goes
      const t = (now - playStart) / 1000;
      const pace = Math.max(0, Math.sin(t * 0.43)) * 0.9 + 0.1;
      drift += pace * Math.min(0.05, Math.max(0, (now - driftLast) / 1000));
      driftLast = now;
      const d = drift;
      const x = L + W * (0.5 + 0.34 * Math.sin(d * 0.47) * Math.cos(d * 0.19) + 0.08 * Math.sin(d * 1.3));
      const y = T + H * (0.5 + 0.28 * Math.sin(d * 0.61 + 1.1) + 0.07 * Math.cos(d * 1.7));
      return { s: at(x, y, breath(now, 1.3)), stop: null, docked: false };
    };
    let idleTimer = 0;
    const startPlay = () => {
      if (document.hidden) return;
      playing = true;
      playStart = performance.now();
      driftLast = playStart;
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
        hoverOn(null);
        visit = null;
        dockedOn = null;
        wake();
      }
      if (rearm !== false) idleTimer = window.setTimeout(startPlay, IDLE);
    };

    // a sweep: arrive on the first item, then walk through the rest
    const sweep = (stop: Stop, now: number): { s: Shape; stop: Stop; docked: boolean } => {
      const items = sweepItems(stop.el);
      if (!items.length) return { s: measure(stop.el, "spot"), stop, docked: false };
      const mode = stop.el.dataset.dotSweep ?? "light";
      const z = Z();
      const o = O();
      const box = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return { x: (b.left - o.left) / z, y: (b.top - o.top) / z, w: b.width / z, h: b.height / z };
      };
      const first = box(items[0]);
      if (dockedOn !== stop) {
        // aim and arrival use the same point (an underline starts at the item's left edge)
        const ax = first.x + (mode === "underline" ? 0 : first.w / 2);
        if (Math.hypot(ax - px.x, first.y + first.h / 2 - py.x) < DOCK) {
          dockedOn = stop;
          dockedAt = now;
        } else return { s: dotAt(ax, first.y + first.h / 2), stop, docked: false };
      }
      const e = now - dockedAt;
      const k = Math.min(items.length - 1, Math.floor(e / SWEEP_STEP));
      const p = Math.min(1, (e - k * SWEEP_STEP) / (SWEEP_STEP * 0.8));
      const b = box(items[k]);
      if (mode === "underline") {
        // subtle: a short line that runs under each date, left to right, then right to left
        const w = Math.max(6, b.w * p);
        const x = k % 2 === 0 ? b.x + w / 2 : b.x + b.w - w / 2;
        return { s: { x, y: b.y + b.h + 3, w, h: 2, r: 1, fill: 1, op: 1 }, stop, docked: true };
      }
      // light: become each item and leave it accent
      for (let i = 0; i <= k; i++) light(items[i]);
      return { s: { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w + 6, h: b.h + 6, r: (b.h + 6) / 2, fill: 0, op: 1 }, stop, docked: true };
    };

    // a tint stop the dot has touched stays accent
    const light = (el: HTMLElement) => {
      if (lit.has(el)) return;
      lit.add(el);
      el.classList.add("guide-lit");
      el.dispatchEvent(new CustomEvent("guide-lit", { detail: true }));
    };

    const tick = (now: number) => {
      inTick = true;
      frameZ = 0;
      frameO = null;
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
          const z = Z();
          const o = O();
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
        const magnet = now < magnetUntil;
        if (t.lock) {
          px.x = s.x; py.x = s.y; px.v = py.v = 0;
        } else {
          step(px, s.x, magnet ? 260 : 95, magnet ? 21 : 14, dt);
          step(py, s.y, magnet ? 320 : 120, magnet ? 23 : 15.5, dt);
        }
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
          here?.dispatchEvent(new CustomEvent("guide-leave"));
          on?.classList.add("guide-on");
          here = on;
        }
        follow = t.docked && t.stop?.kind === "follow";
        spinning = t.docked && !!t.stop?.el.hasAttribute("data-dot-spin");
        square = hover !== null || t.stop?.kind === "square";
      }
      // a data-dot-spin stop (the box): the square keeps turning while it is
      // docked, right up to the jump, then eases back to square on the way
      if (spinning) {
        spin.v += (3.4 - spin.v) * Math.min(1, dt * 3);
        spin.x += spin.v * dt;
      } else if (spin.x) {
        const rest = Math.round(spin.x / (Math.PI / 2)) * (Math.PI / 2);
        spin.v += (60 * (rest - spin.x) - 12 * spin.v) * dt;
        spin.x += spin.v * dt;
        if (Math.abs(spin.v) < 0.01 && Math.abs(rest - spin.x) < 0.002) spin.x = spin.v = 0;
      }
      const speed = Math.hypot(px.v, py.v);
      const round = Math.abs(sw.x - sh.x) < 2 ? 1 : 0;
      const stretch = round ? Math.min(0.5, speed / 3000) : 0;
      const ang = Math.atan2(py.v, px.v);
      const w = Math.max(1, sw.x), h = Math.max(1, sh.x);
      // Waiting at the screen edge for a stop that is still below it: the dot
      // is pinned to the screen (position: fixed), so it stays perfectly still
      // while the page scrolls under it. Everywhere else it lives in page
      // coordinates, so it scrolls with the page natively. Either way the
      // browser moves it during scrolling, not a script frame that may lag.
      const pinned = !!t?.waiting && !taken;
      const pos = pinned ? "fixed" : "absolute";
      if (pos !== wPos) node.style.position = wPos = pos;
      const z = pinned ? Z() : 1;
      const ox = pinned ? O().left / z : 0, oy = pinned ? O().top / z : 0;
      const r = clamp(sr.x, 0, Math.min(w, h) / 2);
      const q = (v: number) => Math.round(v * 10) / 10;
      if (q(w) !== wW) node.style.width = `${(wW = q(w))}px`;
      if (q(h) !== wH) node.style.height = `${(wH = q(h))}px`;
      if (q(r) !== wR) node.style.borderRadius = `${(wR = q(r))}px`;
      node.style.transform = `translate3d(${px.x + ox - w / 2}px, ${py.x + oy - h / 2}px, 0) rotate(${(stretch ? ang : 0) + spin.x}rad) scale(${1 + stretch}, ${1 - stretch * 0.45})`;
      if (shown) node.style.opacity = String(clamp(so.x));
      const f = clamp(sf.x);
      const fill = `${Math.round(f * 100)}%`, ring = `${Math.round((1 - f) * 100)}%`, ringW = follow ? "4px" : square ? "2.5px" : "1.5px";
      if (fill !== wFill) node.style.setProperty("--fill", (wFill = fill));
      if (ring !== wRing) node.style.setProperty("--ring", (wRing = ring));
      if (ringW !== wRingW) node.style.setProperty("--ring-w", (wRingW = ringW));
      const moving =
        taken !== null ||
        follow ||
        spinning ||
        spin.x !== 0 ||
        Math.abs(px.v) + Math.abs(py.v) + Math.abs(sw.v) + Math.abs(sh.v) + Math.abs(sf.v) + Math.abs(so.v) > 0.3 ||
        (t && Math.hypot(t.s.x - px.x, t.s.y - py.x) > 0.3) ||
        (!hover && pending()) ||
        (dockedOn?.kind === "sweep" && now - dockedAt < sweepItems(dockedOn.el).length * SWEEP_STEP + 200) ||
        playing;
      if (playing && now - playStart > PLAY_FOR) active_(false);
      raf = moving ? requestAnimationFrame(tick) : 0;
      inTick = false;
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
        styles = new WeakMap();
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

    const take = (e: Event) => {
      taken = (e as CustomEvent<Element>).detail;
      locked = false;
      active_(); // the map is moving: no idle play meanwhile
      wake();
    };
    const release = (e: Event) => {
      if ((e as CustomEvent<Element>).detail !== taken) return;
      taken = null;
      locked = false;
      current = null;
      wake();
    };
    window.addEventListener("guide-take", take);
    window.addEventListener("guide-release", release);
    document.documentElement.setAttribute("data-guide-live", "");

    route = buildRoute(host);
    wake();
    if (process.env.NODE_ENV !== "production")
      (window as unknown as { __guide: unknown }).__guide = () => ({ cur, want: wanted(), route, here, T: () => { const z = Z(); const vh = window.innerHeight / z; return { z, vh, T: handovers(route, vh, (document.documentElement.scrollHeight - window.innerHeight - window.scrollY - O().top) / z) }; } });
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
      hoverOn(null);
      here?.classList.remove("guide-on");
      window.removeEventListener("scroll", wake);
      inputs.forEach((e) => window.removeEventListener(e, active_ as EventListener));
      document.removeEventListener("visibilitychange", active_ as EventListener);
      clearTimeout(idleTimer);
      window.removeEventListener("resize", rebuild);
      window.removeEventListener("guide-take", take);
      window.removeEventListener("guide-release", release);
      document.documentElement.removeAttribute("data-guide-live");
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
