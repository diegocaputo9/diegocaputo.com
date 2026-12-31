"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowCounterClockwise, Minus, Plus } from "@phosphor-icons/react";
import type { GeoGeometryObjects, GeoProjection } from "d3-geo";
import places from "@/content/places.json";
import { isDark } from "./theme";
import { Reveal } from "./Reveal";

// "Places I've been": a sentence of place names and a globe that answers it.
// Hover or tap a name and the globe turns to it; drag the globe to spin it,
// tap a colored place on it to pick it. The "right now" chip flies to where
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
type View = { lon: number; lat: number; k: number };

const C = places.countries;
// globe.json keeps one address and browsers cache it for 10 minutes, so its URL
// carries a fingerprint of places.json: new places fetch a fresh copy at once.
const GLOBE_URL = `/outside/globe.json?v=${[...JSON.stringify(places)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)}`;
const S = places.states;
const US = C.length; // index of the "US states" group
const NOW = -2; // index used while showing the right-now location
const HOME: View = { lon: -40, lat: 14, k: 1 };
// D.C. is counted apart from the states
const DC = S.list.some((s) => s.fips === "11");
const nStates = S.list.length - (DC ? 1 : 0);
const statesLabel = `${nStates} US state${nStates === 1 ? "" : "s"}${DC ? " plus D.C." : ""}`;

// each country's view comes with the outlines (scripts/build-globe.mjs works it out)
let views: Geo["views"] = {};
const viewOf = (i: number): View => {
  if (i === NOW) return { lon: places.now.lon, lat: places.now.lat, k: 4.2 };
  const v = i === US ? S.view : views[C[i]?.id];
  return v ? { lon: v[0], lat: v[1], k: v[2] } : HOME;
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

export function Places() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState(-1); // hovered name
  const [pick, setPick] = useState(-1); // chosen place
  const [ready, setReady] = useState(false);
  const active = hot !== -1 ? hot : pick;

  // everything the draw loop reads lives in one ref, so the loop never restarts
  const st = useRef({
    view: { ...HOME },
    fly: null as null | { from: View; to: View; t0: number; ms: number },
    drag: null as null | { x: number; y: number; view: View; moved: boolean; id: number },
    idleAt: 0,
    active: -1,
    pick: -1,
    dirty: true,
    onScreen: false,
    reduce: false,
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
  };

  const choose = (i: number) => {
    const next = pick === i ? -1 : i;
    setPick(next);
    st.current.pick = next;
    flyTo(next === -1 ? HOME : viewOf(next));
  };

  // the + and − buttons: zoom about the point at the center, from wherever the
  // globe is heading if it's still moving, so quick taps add up
  const zoomBy = (f: number) => {
    const s = st.current;
    const base = s.fly ? s.fly.to : s.view;
    flyTo({ ...base, k: Math.min(12, Math.max(1, base.k * f)) });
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
  }, [active]);

  useEffect(() => {
    const el = canvas.current;
    const wrapEl = box.current;
    if (!el || !wrapEl) return;
    const s = st.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let geo: Geo | null = null;
    let d3: typeof import("d3-geo") | null = null;
    let proj: GeoProjection | null = null;
    let raf = 0;
    let gone = false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let colors = palette();

    function palette() {
      const dark = isDark();
      return dark
        ? { sea: "#18181c", sea2: "#0f0f12", land: "rgb(255 255 255 / 0.13)", border: "rgb(255 255 255 / 0.09)", grid: "rgb(255 255 255 / 0.05)", rim: "rgb(255 255 255 / 0.14)", ink: "#f4f4f5", spec: "rgb(255 255 255 / 0.10)" }
        : { sea: "#ffffff", sea2: "#ececef", land: "rgb(24 24 27 / 0.13)", border: "rgb(255 255 255 / 0.9)", grid: "rgb(24 24 27 / 0.05)", rim: "rgb(24 24 27 / 0.12)", ink: "#18181b", spec: "rgb(255 255 255 / 0.75)" };
    }

    const size = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      s.dirty = true;
    };

    const draw = (now: number) => {
      if (!geo || !d3 || !proj) return;
      const ctx = el.getContext("2d")!;
      const R = (Math.min(w, h) / 2) * 0.92;
      const v = s.view;
      proj.scale(R * v.k).translate([w / 2, h / 2]).rotate([-v.lon, -v.lat]);
      const path = d3.geoPath(proj, ctx);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // zoomed in, the globe stays the same circle and the map grows inside it,
      // like a lens; r is the circle actually seen
      const r = Math.min(R, R * v.k);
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

      // right now: a pin with a slow pulse, only on the near side of the globe
      const here: [number, number] = [places.now.lon, places.now.lat];
      if (d3.geoDistance(here, [v.lon, v.lat]) < Math.PI / 2 - 0.05) {
        const p = proj(here);
        if (p) {
          const t = s.reduce ? 0.35 : (now % 2200) / 2200;
          ctx.beginPath();
          ctx.arc(p[0], p[1], 4 + t * 14, 0, Math.PI * 2);
          ctx.strokeStyle = `rgb(34 160 107 / ${0.55 * (1 - t)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
          ctx.fillStyle = "#22a06b";
          ctx.fill();
          ctx.strokeStyle = colors.sea;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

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
    };

    const tick = (now: number) => {
      raf = 0;
      if (gone) return;
      if (s.fly) {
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
        };
        if (t >= 1) {
          s.fly = null;
          s.idleAt = now;
        }
        s.dirty = true;
      } else if (!s.drag && !s.reduce && s.active === -1 && s.pick === -1 && s.view.k < 1.05 && now - s.idleAt > 2500) {
        // idle: a slow spin
        s.view.lon += 0.06;
        s.dirty = true;
      }
      if (s.dirty || !s.reduce) {
        draw(now);
        s.dirty = false;
      }
      if (s.onScreen) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && s.onScreen && geo) raf = requestAnimationFrame(tick);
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
        if (e.isIntersecting) {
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
    ro.observe(el);

    const mo = new MutationObserver(() => {
      colors = palette();
      s.dirty = true;
      start();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // drag to spin; a tap (no real movement) picks the place under it
    const down = (e: PointerEvent) => {
      if (!geo) return;
      s.drag = { x: e.clientX, y: e.clientY, view: { ...s.view }, moved: false, id: e.pointerId };
      s.fly = null;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.hypot(dx, dy) > 4) d.moved = true;
      if (!d.moved) return;
      const deg = 180 / Math.PI / (((Math.min(w, h) / 2) * 0.92) * d.view.k);
      s.view = { ...d.view, lon: d.view.lon - dx * deg, lat: Math.max(-75, Math.min(75, d.view.lat + dy * deg)) };
      s.dirty = true;
      start();
    };
    const up = (e: PointerEvent) => {
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      s.drag = null;
      s.idleAt = performance.now();
      el.style.cursor = "";
      if (d.moved || !proj || !d3 || !geo) return;
      const r = el.getBoundingClientRect();
      const ll = proj.invert?.([e.clientX - r.left, e.clientY - r.top]);
      const R = (Math.min(w, h) / 2) * 0.92;
      if (Math.hypot(e.clientX - r.left - w / 2, e.clientY - r.top - h / 2) > Math.min(R, R * s.view.k)) return;
      if (!ll || d3.geoDistance(ll, [s.view.lon, s.view.lat]) > Math.PI / 2) return;
      const inside = (g: GeoGeometryObjects | null) => !!g && d3!.geoContains(g, ll);
      // a dot counts when the tap lands within 10 px of it
      const nearDot = Object.entries(geo.dots).find(([, at]) => {
        const p = proj!(at);
        return p && Math.hypot(p[0] - (e.clientX - r.left), p[1] - (e.clientY - r.top)) < 10;
      })?.[0];
      const dot = nearDot ? (nearDot.startsWith("us-") ? US : C.findIndex((c) => c.id === nearDot)) : -1;
      const hit = C.findIndex((c) => inside(geo!.countries[c.id]));
      const hitUS = S.list.some((x) => inside(geo!.states[x.fips]));
      const i = dot >= 0 ? dot : hit >= 0 ? hit : hitUS ? US : -1;
      if (i >= 0) el.dispatchEvent(new CustomEvent("place-pick", { detail: i }));
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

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
      onClick={() => choose(i)}
      onMouseEnter={() => over(i)}
      onMouseLeave={() => out(i)}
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
            onClick={() => choose(NOW)}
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
            <span className="sm:hidden">Tap a place, or drag the globe to spin it.</span>
            <span className="hidden sm:inline">Point at a place to find it. Drag the globe to spin it.</span>
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <figure className="relative mx-auto w-full max-w-[560px]">
          <div className="relative">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`A globe with the places Diego has been colored in: ${C.map((c) => c.short).join(", ")} and ${S.list.map((s) => s.name).join(", ")} in the United States. A green pin marks ${places.now.city}, where he is right now.`}
            className={`aspect-square w-full cursor-grab touch-pan-y transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          />
          {/* map controls, in the corner the round globe leaves empty */}
          {/* .glass sets position: relative, so an outer box does the placing */}
          <div className={`absolute bottom-1 right-1 transition-opacity duration-700 ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}>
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
