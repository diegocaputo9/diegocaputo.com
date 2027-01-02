"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowCounterClockwise, Minus, Plus } from "@phosphor-icons/react";
import type { GeoGeometryObjects, GeoProjection } from "d3-geo";
import places from "@/content/places.json";
import { isDark } from "./theme";
import { Reveal } from "./Reveal";
import { zoomScale } from "./zoomScale";

// "Places I've been": a sentence of place names and a globe that answers it.
// Hover or tap a name and the globe turns to it; drag the globe to spin it
// (a flick keeps it turning), pinch or trackpad-pinch to zoom about the fingers,
// tap a colored place on it to pick it. At full size a one-finger vertical drag
// still scrolls the page; zoomed in, one finger moves the map any way. The "right now" chip flies to where
// Diego is today (content/places.json, `now`).
//
// The globe is a canvas drawn with d3-geo's orthographic projection. Its
// outlines (public/outside/globe.json, built by scripts/build-globe.mjs) and
// d3-geo itself load only when the block comes near the screen.

type Geo = {
  land: GeoGeometryObjects;
  borders: GeoGeometryObjects;
  stateBorders: GeoGeometryObjects;
  countries: Record<string, GeoGeometryObjects | null>; // null: too small to outline
  states: Record<string, GeoGeometryObjects | null>;
  views: Record<string, [number, number, number]>; // where to look: lon, lat, zoom
  dots: Record<string, [number, number]>; // tiny places get a dot ("us-11" for D.C.)
};
// k: map scale; lens: how much the globe's circle has grown past its box
// (pinch and + make the globe itself bigger, over the page around it; picking
// a place zooms the map inside the circle and keeps the circle at its size)
type View = { lon: number; lat: number; k: number; lens: number };

const C = places.countries;
// globe.json keeps one address and browsers cache it for 10 minutes, so its URL
// carries a fingerprint of places.json: new places fetch a fresh copy at once.
const GLOBE_URL = `/outside/globe.json?v=${[...JSON.stringify(places)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)}`;
const S = places.states;
const US = C.length; // index of the "US states" group
const NOW = -2; // index used while showing the right-now location
const HOME: View = { lon: -40, lat: 14, k: 1, lens: 1 };
// D.C. is counted apart from the states
const DC = S.list.some((s) => s.fips === "11");
const nStates = S.list.length - (DC ? 1 : 0);
const statesLabel = `${nStates} US state${nStates === 1 ? "" : "s"}${DC ? " plus D.C." : ""}`;

// each country's view comes with the outlines (scripts/build-globe.mjs works it out)
let views: Geo["views"] = {};
const viewOf = (i: number): View => {
  if (i === NOW) return { lon: places.now.lon, lat: places.now.lat, k: 4.2, lens: 1 };
  const v = i === US ? S.view : views[C[i]?.id];
  return v ? { lon: v[0], lat: v[1], k: v[2], lens: 1 } : HOME;
};
const colorOf = (i: number) => (i === US ? S.color : C[i].color);
const captionOf = (i: number) =>
  i === NOW
    ? `${places.now.city}, right now`
    : i === US
      ? statesLabel // the names are on the map, and in the canvas's label
      : i >= 0
        ? C[i].short
        : "Places I’ve been";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const clampLat = (l: number) => Math.max(-75, Math.min(75, l));
const clampK = (k: number) => Math.min(12, Math.max(1, k));
type Pt = { x: number; y: number };

export function Places() {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null); // the globe's place in the layout
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState(-1); // hovered name
  const [pick, setPick] = useState(-1); // chosen place
  const [ready, setReady] = useState(false);
  const active = hot !== -1 ? hot : pick;

  // everything the draw loop reads lives in one ref, so the loop never restarts
  const st = useRef({
    view: { ...HOME },
    fly: null as null | { from: View; to: View; t0: number; ms: number },
    drag: null as null | { x: number; y: number; view: View; moved: boolean; id: number; trail: { t: number; lon: number; lat: number }[] },
    pinch: null as null | { d0: number; k0: number; l0: number; at: [number, number] | null },
    spin: null as null | { lon: number; lat: number }, // flick momentum, degrees per ms
    last: 0,
    maxLens: 1, // the circle grows at most this much (set from the screen size)
    kick: null as null | (() => void), // restarts the draw loop after it went to sleep
    idleAt: 0,
    active: -1,
    pick: -1,
    dirty: true,
    onScreen: false,
    reduce: false,
    spinning: false, // the idle spin is turning the globe
  });

  const flyTo = (to: View) => {
    const s = st.current;
    const from = { ...s.view };
    // go the short way round
    to = { ...to, lon: from.lon + wrap180(to.lon - from.lon) };
    if (s.reduce) {
      s.view = to;
      s.fly = null;
      s.dirty = true;
      return;
    }
    const far = Math.hypot(to.lon - from.lon, to.lat - from.lat) + Math.abs(Math.log(to.k / from.k)) * 40;
    s.fly = { from, to, t0: -1, ms: Math.min(1700, 700 + far * 6) };
    s.kick?.();
  };

  // on phones the names sit above the globe: bring it into view to watch it turn
  const show = () => {
    const el = canvas.current;
    if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top >= 64 && r.bottom <= window.innerHeight) return;
    el.scrollIntoView({ block: "center", behavior: st.current.reduce ? "auto" : "smooth" });
  };
  const choose = (i: number, fromText = false) => {
    if (fromText) show();
    const next = pick === i ? -1 : i;
    setPick(next);
    st.current.pick = next;
    st.current.spin = null;
    flyTo(next === -1 ? HOME : viewOf(next));
  };

  // the + and − buttons: zoom about the point at the center, from wherever the
  // globe is heading if it's still moving, so quick taps add up
  const zoomBy = (f: number) => {
    const s = st.current;
    const base = s.fly ? s.fly.to : s.view;
    const k = Math.min(12, Math.max(1, base.k * f));
    flyTo({ ...base, k, lens: Math.min(k, s.maxLens, Math.max(1, base.lens * f)) });
  };
  const reset = () => {
    setPick(-1);
    st.current.pick = -1;
    flyTo(HOME);
  };

  // hovering a name turns the globe to it; leaving goes back to the chosen place
  const over = (i: number) => {
    setHot(i);
    flyTo(viewOf(i));
  };
  const out = (i: number) => {
    setHot((h) => (h === i ? -1 : h));
    const p = st.current.pick;
    flyTo(p === -1 ? { ...HOME, lon: st.current.view.lon } : viewOf(p));
  };

  useEffect(() => {
    st.current.active = active;
    st.current.dirty = true;
    st.current.kick?.();
  }, [active]);

  useEffect(() => {
    const el = canvas.current;
    const wrapEl = box.current;
    const frameEl = frame.current;
    if (!el || !wrapEl || !frameEl) return;
    const s = st.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let geo: Geo | null = null;
    let d3: typeof import("d3-geo") | null = null;
    let proj: GeoProjection | null = null;
    let raf = 0;
    let gone = false;
    let w = 0; // canvas size (CSS px)
    let h = 0;
    let bw = 0; // the layout box the globe sits in
    let big = false; // canvas grown past the box, so the globe can spread over the page
    let maxR = 0;
    let dpr = 1;
    let z = 1; // page zoom (large monitors)
    let colors = palette();
    // the map is drawn only when the view changes (a full redraw is costly);
    // between redraws only a small patch around the "right now" pin is
    // restored (from `patch`) and its pulse drawn again
    const patch = document.createElement("canvas");
    const PATCH = 22; // half size, CSS px: the pulse ring reaches 18 px
    let pinAt: [number, number] | null = null;
    let pulseAt = 0;
    let spinAt = 0; // last idle-spin step
    let rough = false; // last render used the coarse detail kept for motion

    function palette() {
      const dark = isDark();
      return dark
        ? { sea: "#18181c", sea2: "#0f0f12", land: "rgb(255 255 255 / 0.13)", border: "rgb(255 255 255 / 0.09)", grid: "rgb(255 255 255 / 0.05)", rim: "rgb(255 255 255 / 0.14)", ink: "#f4f4f5", spec: "rgb(255 255 255 / 0.10)" }
        : { sea: "#ffffff", sea2: "#ececef", land: "rgb(24 24 27 / 0.13)", border: "rgb(255 255 255 / 0.9)", grid: "rgb(24 24 27 / 0.05)", rim: "rgb(24 24 27 / 0.12)", ink: "#18181b", spec: "rgb(255 255 255 / 0.75)" };
    }

    const size = () => {
      // drawing and pointer math run in screen px; CSS sizes divide out the
      // page zoom used on large monitors
      z = zoomScale(frameEl);
      bw = frameEl.getBoundingClientRect().width;
      const R = (bw / 2) * 0.92;
      // the grown globe tops out a little short of the screen, leaving room to scroll
      maxR = Math.max(R, 0.42 * Math.max(window.innerWidth, window.innerHeight));
      s.maxLens = maxR / R;
      s.view.lens = Math.min(s.view.lens, s.maxLens);
      const side = big ? Math.ceil(2 * maxR + 48) : bw;
      w = h = side;
      el.style.width = el.style.height = `${side / z}px`;
      el.style.left = el.style.top = `calc(50% - ${side / 2 / z}px)`;
      // a big canvas is a lot of pixels: keep it lighter
      dpr = Math.min(big ? 1.5 : 2, window.devicePixelRatio || 1);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      patch.width = patch.height = Math.ceil(2 * PATCH * dpr);
      if (!big) el.style.clipPath = "";
      s.dirty = true;
    };
    // switch the canvas between its box and the big size as the globe grows or shrinks
    const mode = () => {
      const want = s.view.lens > 1.005 || (!!s.fly && s.fly.to.lens > 1.005);
      if (want !== big) {
        big = want;
        size();
      }
    };

    const radius = () => (bw / 2) * 0.92;
    // the circle actually seen: grows with the lens, never past the map's own sphere
    const seen = (v: View) => Math.min(radius() * Math.min(v.lens, v.k), maxR);
    const aim = (v: View) => proj!.scale(radius() * v.k).translate([w / 2, h / 2]).rotate([-v.lon, -v.lat]);
    // the place under a point on the canvas, or null off the globe
    const under = (p: Pt): [number, number] | null => {
      if (!proj || !d3) return null;
      aim(s.view);
      if (Math.hypot(p.x - w / 2, p.y - h / 2) > seen(s.view)) return null;
      const ll = proj.invert?.([p.x, p.y]) ?? null;
      return ll && d3.geoDistance(ll, [s.view.lon, s.view.lat]) < Math.PI / 2 ? ll : null;
    };
    // set the zoom, keeping the place `at` under the screen point c (the fingers)
    const zoomAt = (k: number, lens: number, at: [number, number] | null, c: Pt) => {
      const kk = clampK(k);
      s.view = { ...s.view, k: kk, lens: Math.max(1, Math.min(lens, kk, s.maxLens)) };
      mode(); // may resize the canvas, so the point is measured after
      const r0 = el.getBoundingClientRect();
      const p = { x: c.x - r0.left, y: c.y - r0.top };
      if (at && proj) {
        for (let n = 0; n < 3; n++) {
          aim(s.view);
          const ll = proj.invert?.([p.x, p.y]);
          if (!ll) break;
          s.view = { ...s.view, lon: s.view.lon + wrap180(at[0] - ll[0]), lat: clampLat(s.view.lat + (at[1] - ll[1])) };
        }
      }
      s.dirty = true;
      start();
    };
    // full size: a vertical drag scrolls the page; zoomed in, the map takes every drag
    let touchMode = "";
    const setTouch = () => {
      const m = s.view.k > 1.05 || (s.fly && s.fly.to.k > 1.05) ? "none" : "pan-y";
      if (m !== touchMode) el.style.touchAction = touchMode = m;
    };

    const render = () => {
      if (!geo || !d3 || !proj) return;
      mode();
      setTouch();
      const ctx = el.getContext("2d")!;
      // in motion the eye can't tell fewer points along the coastlines; at rest, full detail
      const moving = !!(s.fly || s.spin || s.drag || s.pinch || s.spinning);
      proj.precision(moving ? 2 : 0.4);
      rough = moving;
      const R = radius();
      const v = s.view;
      aim(v);
      const path = d3.geoPath(proj, ctx);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // zoomed in, the globe stays the same circle and the map grows inside it,
      // like a lens; r is the circle actually seen
      const r = seen(v);
      // grown: only the globe takes touches, the page around it stays usable
      if (big) el.style.clipPath = `circle(${Math.round((r + 22) / z)}px at 50% 50%)`;
      if (big) {
        // a soft shadow: the globe floats over the page
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.shadowColor = "rgb(0 0 0 / 0.16)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = colors.sea;
        ctx.fill();
        ctx.restore();
      }
      const lens = () => {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      };
      ctx.save();
      lens();
      ctx.clip();

      // the sphere, lit from the top left
      const g = ctx.createRadialGradient(w / 2 - r * 0.35, h / 2 - r * 0.4, r * 0.05, w / 2, h / 2, r);
      g.addColorStop(0, colors.sea);
      g.addColorStop(1, colors.sea2);
      ctx.beginPath();
      path({ type: "Sphere" });
      ctx.fillStyle = g;
      ctx.fill();

      ctx.beginPath();
      path(d3.geoGraticule10());
      ctx.strokeStyle = colors.grid;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      path(geo.land);
      ctx.fillStyle = colors.land;
      ctx.fill();

      ctx.beginPath();
      path(geo.borders);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // the visited places; the active one stands out, the rest step back
      const a = s.active;
      const fillPlace = (shape: GeoGeometryObjects | null, i: number) => {
        if (!shape) return;
        ctx.beginPath();
        path(shape);
        ctx.globalAlpha = a === -1 || a === NOW ? 0.85 : a === i ? 1 : 0.35;
        ctx.fillStyle = colorOf(i);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (a === i) {
          ctx.strokeStyle = colors.ink;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      };
      S.list.forEach((st2) => fillPlace(geo!.states[st2.fips], US));
      ctx.beginPath();
      path(geo.stateBorders);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 0.5;
      ctx.stroke();
      C.forEach((c, i) => fillPlace(geo!.countries[c.id], i));

      // tiny places (Vatican City, Luxembourg, D.C.): a colored dot with a light ring
      for (const [key, at] of Object.entries(geo.dots)) {
        const i = key.startsWith("us-") ? US : C.findIndex((c) => c.id === key);
        if (i < 0 || d3.geoDistance(at, [v.lon, v.lat]) > Math.PI / 2 - 0.02) continue;
        const p = proj(at);
        if (!p) continue;
        ctx.globalAlpha = a === -1 || a === NOW ? 0.9 : a === i ? 1 : 0.4;
        ctx.beginPath();
        ctx.arc(p[0], p[1], a === i ? 4 : 3, 0, Math.PI * 2);
        ctx.fillStyle = colorOf(i);
        ctx.fill();
        ctx.strokeStyle = a === i ? colors.ink : colors.sea;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // right now: a pin (drawn each frame in draw()), only on the near side of the globe
      const here: [number, number] = [places.now.lon, places.now.lat];
      const hp = d3.geoDistance(here, [v.lon, v.lat]) < Math.PI / 2 - 0.05 ? proj(here) : null;
      pinAt = hp ? [hp[0], hp[1]] : null;

      // specular highlight and rim: a glass ball rather than a flat disc
      const sp = ctx.createRadialGradient(w / 2 - r * 0.45, h / 2 - r * 0.55, 0, w / 2 - r * 0.45, h / 2 - r * 0.55, r * 0.7);
      sp.addColorStop(0, colors.spec);
      sp.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.restore();
      lens();
      ctx.fillStyle = sp;
      ctx.fill();
      ctx.strokeStyle = colors.rim;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (pinAt) {
        const sx = Math.round((pinAt[0] - PATCH) * dpr);
        const sy = Math.round((pinAt[1] - PATCH) * dpr);
        const pc = patch.getContext("2d")!;
        pc.clearRect(0, 0, patch.width, patch.height);
        pc.drawImage(el, sx, sy, patch.width, patch.height, 0, 0, patch.width, patch.height);
      }
    };

    // the pin with its pulse, over the patch of map it covers
    const draw = (now: number, pulsing: boolean) => {
      if (!pinAt) return;
      const ctx = el.getContext("2d")!;
      const [x, y] = pinAt;
      const sx = Math.round((x - PATCH) * dpr);
      const sy = Math.round((y - PATCH) * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(sx, sy, patch.width, patch.height);
      ctx.drawImage(patch, sx, sy);
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, patch.width, patch.height);
      ctx.clip();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = pulsing ? (now % 2200) / 2200 : 0.35;
      ctx.beginPath();
      ctx.arc(x, y, 4 + t * 14, 0, Math.PI * 2);
      ctx.strokeStyle = `rgb(34 160 107 / ${0.55 * (1 - t)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#22a06b";
      ctx.fill();
      ctx.strokeStyle = colors.sea;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      raf = 0;
      if (gone) return;
      const dt = Math.min(50, s.last ? now - s.last : 16);
      s.last = now;
      if (s.spin && !s.drag && !s.pinch && !s.fly) {
        s.view = { ...s.view, lon: s.view.lon + s.spin.lon * dt, lat: clampLat(s.view.lat + s.spin.lat * dt) };
        const f = Math.pow(0.94, dt / 16);
        s.spin = { lon: s.spin.lon * f, lat: s.spin.lat * f };
        if (Math.hypot(s.spin.lon, s.spin.lat) < 0.002) {
          s.spin = null;
          s.idleAt = now;
        }
        s.dirty = true;
      } else if (s.fly) {
        if (s.fly.t0 < 0) s.fly.t0 = now; // stamped here, on the first frame of the trip
        const t = Math.min(1, (now - s.fly.t0) / s.fly.ms);
        const e = ease(t);
        const { from, to } = s.fly;
        // zoom out a little in the middle of a long trip, like a plane climbing
        const lift = Math.sin(Math.PI * e) * Math.min(0.5, Math.abs(to.lon - from.lon) / 260);
        s.view = {
          lon: from.lon + (to.lon - from.lon) * e,
          lat: from.lat + (to.lat - from.lat) * e,
          k: Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e) * (1 - lift),
          lens: Math.exp(Math.log(from.lens) + (Math.log(to.lens) - Math.log(from.lens)) * e),
        };
        if (t >= 1) {
          s.fly = null;
          s.idleAt = now;
        }
        s.dirty = true;
      }
      // left alone: a slow spin and the pin's pulse for 15 seconds, the pulse at 30
      // frames a second (the map itself 20), then everything holds still until the next touch
      const quiet = now - s.idleAt;
      const awake = !s.reduce && quiet < 17500;
      const spinning = (s.spinning = awake && !s.fly && !s.spin && !s.drag && !s.pinch && s.active === -1 && s.pick === -1 && s.view.k < 1.05 && quiet > 2500);
      const slowFrame = now - pulseAt >= 33;
      // the idle spin redraws the map 20 times a second: steps under a pixel
      if (spinning && now - spinAt >= 50) {
        s.view.lon += 0.0036 * Math.min(100, spinAt ? now - spinAt : 50);
        spinAt = now;
        s.dirty = true;
      } else if (!spinning) spinAt = 0;
      const moving = !!(s.fly || s.spin || s.drag || s.pinch);
      // motion over: one sharp redraw
      if (rough && !moving && !spinning) s.dirty = true;
      if (s.dirty) {
        render();
        s.dirty = false;
        draw(now, awake);
        pulseAt = now;
      } else if (awake && pinAt && slowFrame) {
        draw(now, true);
        pulseAt = now;
      } else if (!awake && pinAt && pulseAt && now - pulseAt > 40) {
        draw(now, false); // settle the pulse once
        pulseAt = 0;
      }
      if (s.onScreen && (moving || awake)) raf = requestAnimationFrame(tick);
      else s.last = 0;
    };
    const start = () => {
      if (!raf && s.onScreen && geo) raf = requestAnimationFrame(tick);
    };
    s.kick = () => {
      s.idleAt = performance.now();
      s.dirty = true;
      start();
    };

    let loading = false;
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const [mod, data] = await Promise.all([import("d3-geo"), fetch(GLOBE_URL).then((r) => r.json())]);
        if (gone) return;
        d3 = mod;
        geo = data;
        views = data.views;
        proj = d3.geoOrthographic().clipAngle(90).precision(0.4);
        size();
        setReady(true);
        start();
      } catch {
        loading = false;
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        s.onScreen = e.isIntersecting;
        // scrolled well away: the grown globe goes back into its box
        if (!e.isIntersecting && s.view.lens > 1) {
          s.view = { ...s.view, lens: 1 };
          s.fly = null;
          mode();
        }
        if (e.isIntersecting) {
          s.idleAt = performance.now(); // coming into view wakes the spin
          s.dirty = true;
          load();
          start();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(wrapEl);

    const ro = new ResizeObserver(() => {
      size();
      start();
    });
    ro.observe(frameEl);

    const mo = new MutationObserver(() => {
      colors = palette();
      s.dirty = true;
      start();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // one finger drags to spin, two pinch to zoom; a tap (no real movement)
    // picks the place under it
    const fingers = new Map<number, Pt>();
    const local = (e: PointerEvent | WheelEvent): Pt => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const pair = () => {
      const [a, b] = [...fingers.values()];
      return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
    };
    const grab = (id: number, p: Pt, moved: boolean) => {
      s.drag = { x: p.x, y: p.y, view: { ...s.view }, moved, id, trail: [] };
    };
    const client = (e: PointerEvent | WheelEvent): Pt => ({ x: e.clientX, y: e.clientY });
    const down = (e: PointerEvent) => {
      if (!geo) return;
      fingers.set(e.pointerId, client(e));
      el.setPointerCapture(e.pointerId);
      s.idleAt = performance.now();
      start();
      s.fly = null;
      s.spin = null;
      if (fingers.size === 2) {
        const { mid, d } = pair();
        s.drag = null;
        const r0 = el.getBoundingClientRect();
        s.pinch = { d0: d, k0: s.view.k, l0: s.view.lens, at: under({ x: mid.x - r0.left, y: mid.y - r0.top }) };
      } else if (fingers.size === 1) {
        grab(e.pointerId, client(e), false);
        el.style.cursor = "grabbing";
      }
    };
    const move = (e: PointerEvent) => {
      if (!fingers.has(e.pointerId)) return;
      const p = client(e);
      fingers.set(e.pointerId, p);
      if (s.pinch && fingers.size >= 2) {
        const { mid, d } = pair();
        const f = d / s.pinch.d0;
        zoomAt(s.pinch.k0 * f, s.pinch.l0 * f, s.pinch.at, mid);
        return;
      }
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      if (Math.hypot(dx, dy) > 4) d.moved = true;
      if (!d.moved) return;
      const deg = 180 / Math.PI / (radius() * d.view.k);
      s.view = { ...d.view, lon: d.view.lon - dx * deg, lat: clampLat(d.view.lat + dy * deg) };
      d.trail.push({ t: e.timeStamp, lon: s.view.lon, lat: s.view.lat });
      while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > 90) d.trail.shift();
      s.dirty = true;
      start();
    };
    const up = (e: PointerEvent) => {
      if (!fingers.has(e.pointerId)) return;
      fingers.delete(e.pointerId);
      s.idleAt = performance.now();
      if (s.pinch) {
        // pinch over: a finger still down carries on as a drag, never a tap
        if (fingers.size < 2) s.pinch = null;
        const [id, p] = [...fingers.entries()][0] ?? [];
        if (id !== undefined && p) grab(id, p, true);
        else s.drag = null;
        return;
      }
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      s.drag = null;
      el.style.cursor = "";
      if (d.moved) {
        // a flick keeps the globe turning, slowing down
        const a = d.trail[0];
        const b = d.trail[d.trail.length - 1];
        const ms = b && a ? b.t - a.t : 0;
        if (!s.reduce && e.type === "pointerup" && ms > 10 && e.timeStamp - b.t < 60) {
          const v = { lon: (b.lon - a.lon) / ms, lat: (b.lat - a.lat) / ms };
          if (Math.hypot(v.lon, v.lat) > 0.02) {
            s.spin = v;
            start();
          }
        }
        return;
      }
      // the browser took the touch (a page scroll): not a tap
      if (e.type === "pointercancel" || !proj || !d3 || !geo) return;
      const pt = local(e);
      const ll = under(pt);
      if (!ll) return;
      const inside = (g: GeoGeometryObjects | null) => !!g && d3!.geoContains(g, ll);
      // a dot counts when the tap lands within 14 px of it (a fingertip)
      const nearDot = Object.entries(geo.dots).find(([, at]) => {
        const q = proj!(at);
        return q && Math.hypot(q[0] - pt.x, q[1] - pt.y) < 14;
      })?.[0];
      const dot = nearDot ? (nearDot.startsWith("us-") ? US : C.findIndex((c) => c.id === nearDot)) : -1;
      const hit = C.findIndex((c) => inside(geo!.countries[c.id]));
      const hitUS = S.list.some((x) => inside(geo!.states[x.fips]));
      const i = dot >= 0 ? dot : hit >= 0 ? hit : hitUS ? US : -1;
      if (i >= 0) el.dispatchEvent(new CustomEvent("place-pick", { detail: i }));
    };
    // Safari zooms the page on a two-finger gesture unless told not to
    const noPageZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const noGesture = (e: Event) => e.preventDefault();
    // trackpad pinch arrives as ctrl + wheel; a plain wheel still scrolls the page
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey || !geo) return;
      e.preventDefault();
      s.fly = null;
      s.spin = null;
      const f = Math.exp(-e.deltaY * 0.01);
      zoomAt(s.view.k * f, s.view.lens * f, under(local(e)), client(e));
      s.idleAt = performance.now();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("touchstart", noPageZoom, { passive: false });
    el.addEventListener("touchmove", noPageZoom, { passive: false });
    el.addEventListener("gesturestart", noGesture);
    el.addEventListener("wheel", wheel, { passive: false });

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("touchstart", noPageZoom);
      el.removeEventListener("touchmove", noPageZoom);
      el.removeEventListener("gesturestart", noGesture);
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  // taps on the globe arrive as an event, so the picker always sees fresh state
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const on = (e: Event) => choose((e as CustomEvent<number>).detail);
    el.addEventListener("place-pick", on);
    return () => el.removeEventListener("place-pick", on);
  });

  const name = (i: number, label: string) => (
    <button
      type="button"
      aria-pressed={pick === i}
      onClick={() => choose(i, true)}
      // mouse only: a tap on a phone also fires enter, and leave never comes
      onPointerEnter={(e) => e.pointerType === "mouse" && over(i)}
      onPointerLeave={(e) => e.pointerType === "mouse" && out(i)}
      onFocus={() => over(i)}
      onBlur={() => out(i)}
      style={{ "--here": colorOf(i) } as CSSProperties}
      className="place-name"
    >
      {label}
    </button>
  );

  return (
    <div ref={box} className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-14">
      <Reveal>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="text-2xl font-semibold tracking-tight text-ink">Places I’ve been</h3>
          <p className="font-mono text-[12.5px] text-ink-3">
            {C.length} countries · {nStates} US states{DC ? " + D.C." : ""}
          </p>
        </div>
        <p className="mt-4 max-w-[40ch] text-[19px] leading-[1.8] tracking-[-0.01em] text-ink-2 [text-wrap:pretty] sm:text-[22px]">
          So far I’ve been to{" "}
          {C.map((c, i) => (
            <span key={c.id}>
              <span className="whitespace-nowrap">
                {name(i, c.name)}
                {i < C.length - 1 ? "," : ""}
              </span>{" "}
            </span>
          ))}
          and <span className="whitespace-nowrap">{name(US, statesLabel)}{statesLabel.endsWith(".") ? "" : "."}</span>
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            aria-pressed={pick === NOW}
            onClick={() => choose(NOW, true)}
            aria-label={`Right now: ${places.now.city}, ${places.now.country}. Show it on the globe`}
            className="glass group inline-flex items-center gap-3 rounded-full py-2 pl-3.5 pr-4 text-left transition-[scale] active:scale-[0.97]"
          >
            <span aria-hidden className="now-dot" />
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold text-ink">{places.now.city}</span>
              <span className="block text-[12px] text-ink-3">Right now</span>
            </span>
          </button>
          <p className="text-[13px] text-ink-3">
            <span className="lg:hidden">Tap a place. Drag the globe to spin it, pinch to zoom in.</span>
            <span className="hidden lg:inline">Point at a place to find it. Drag the globe to spin it, pinch or use + and − to zoom.</span>
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <figure className="relative mx-auto w-full max-w-[560px]">
          <div ref={frame} className="relative aspect-square w-full">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`A globe with the places Diego has been colored in: ${C.map((c) => c.short).join(", ")} and ${S.list.map((s) => s.name).join(", ")} in the United States. A green pin marks ${places.now.city}, where he is right now.`}
            className={`absolute left-0 top-0 h-full w-full max-w-none cursor-grab touch-pan-y transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          />
          {/* map controls, in the corner the round globe leaves empty */}
          {/* .glass sets position: relative, so an outer box does the placing */}
          <div className={`absolute bottom-1 right-1 z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <div className="glass flex flex-col gap-0.5 rounded-[14px] p-1">
            {(
              [
                ["Zoom in", Plus, 1.6],
                ["Zoom out", Minus, 1 / 1.6],
                ["Reset the globe", ArrowCounterClockwise, 0],
              ] as const
            ).map(([label, Icon, f]) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                title={label}
                onClick={() => (f ? zoomBy(f) : reset())}
                className="grid h-9 w-9 place-items-center rounded-[10px] text-ink-2 transition-[color,background-color,scale] hover:bg-ink/[0.06] hover:text-ink active:scale-[0.94] dark:hover:bg-white/[0.08]"
              >
                <Icon size={16} weight="bold" />
              </button>
            ))}
          </div>
          </div>
          </div>
          <figcaption aria-live="polite" className="mx-auto mt-2 max-w-[52ch] text-center font-mono text-[12px] leading-relaxed text-ink-3 [text-wrap:balance]">
            {captionOf(active)}
          </figcaption>
        </figure>
      </Reveal>
    </div>
  );
}
