"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowsClockwise } from "@phosphor-icons/react";
import { opexFramework, opexThemes } from "@/content/research";

const { phases, evidence } = opexFramework;
const STEPS = phases.length + 2; // evidence, five phases, the loop closing
const R = 140;

// one step per screen: the ring holds still for most of it, then turns to the next phase
const settle = (s: number) => {
  const i = Math.floor(s);
  const f = s - i;
  const k = Math.min(1, Math.max(0, (f - 0.62) / 0.3));
  return i + k * k * (3 - 2 * k);
};

function Theme({ id }: { id: string }) {
  const t = opexThemes[id];
  return (
    <li className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="truncate text-ink-2">
          <span className="font-mono text-ink-3">{id}</span> {t.name}
        </span>
        <span className="font-mono text-ink-3">{t.score}/22</span>
      </div>
      <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-ink/[0.07] dark:bg-white/[0.08]">
        <motion.span
          className="block h-full origin-left rounded-full bg-accent"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: t.score / 22 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </span>
    </li>
  );
}

export function OpexWalkthrough() {
  const track = useRef<HTMLDivElement>(null);
  const wheel = useRef<SVGGElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const labels = useRef<(SVGGElement | null)[]>([]);
  const nodes = useRef<(SVGGElement | null)[]>([]);
  const glow = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const s = Math.min(STEPS - 1, Math.max(0, p * STEPS - 0.15));
    const st = Math.min(STEPS - 1, Math.floor(s + 0.23)); // flips as the ring turns (see settle)
    setStep(st);
    // ring position: 0 before Phase 1, 0..4 through the phases, 5 = back round to Phase 1
    const ph = Math.min(phases.length, Math.max(0, settle(s) - 1));
    const rot = -72 * ph;
    wheel.current?.setAttribute("transform", `rotate(${rot})`);
    labels.current.forEach((l, i) => {
      const a = ((-90 + i * 72) * Math.PI) / 180;
      const x = (R + 60) * Math.cos(a);
      const y = (R + 60) * Math.sin(a);
      l?.setAttribute("transform", `translate(${x} ${y}) rotate(${-rot})`);
    });
    nodes.current.forEach((n, i) => {
      const a = ((-90 + i * 72) * Math.PI) / 180;
      // a node is "lit" once the ring has reached it; the current one is biggest
      const d = Math.abs(ph - i);
      const near = Math.max(0, 1 - Math.min(d, Math.abs(ph - 5 - i)));
      const lit = ph >= i - 0.05 && s >= 0.85;
      n?.setAttribute("transform", `translate(${R * Math.cos(a)} ${R * Math.sin(a)}) rotate(${-rot}) scale(${1 + 0.45 * near})`);
      n?.classList.toggle("is-lit", lit);
    });
    if (arc.current) arc.current.style.strokeDashoffset = String(1 - Math.min(1, ph / phases.length));
    if (glow.current) glow.current.style.opacity = String(0.35 + 0.65 * Math.min(1, s / (STEPS - 1)));
  });

  const ph = step - 1; // current phase index, -1 before, 5 after
  const fade = still
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 28, filter: "blur(6px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -18, filter: "blur(6px)" },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div ref={track} style={{ height: `${STEPS * 100}svh` }} className="relative">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <div
          ref={glow}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[30%] -z-10 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent)_16%,transparent),transparent_65%)] opacity-35 md:left-[28%] md:top-1/2"
        />
        <div className="mx-auto grid w-full max-w-[1274px] items-center gap-4 px-5 pt-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12 md:px-8 md:pt-0 md:-translate-y-[3svh]">
          {/* the cycle */}
          <div className="relative mx-auto aspect-square w-[min(40svh,74vw)] md:w-[min(66svh,100%)]">
            <svg viewBox="-235 -235 470 470" aria-hidden className="h-full w-full overflow-visible">
              <circle r={R} fill="none" className="stroke-line" strokeWidth={1.5} />
              <circle r={R - 26} fill="none" className="stroke-line" strokeWidth={1} strokeDasharray="2 6" />
              <g ref={wheel}>
                <circle
                  ref={arc}
                  r={R}
                  fill="none"
                  className="stroke-accent"
                  strokeWidth={3}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1}
                  transform="rotate(-90)"
                />
                {phases.map((p, i) => (
                  <g
                    key={p.short}
                    ref={(n) => {
                      nodes.current[i] = n;
                    }}
                    className="opex-node"
                    transform={`translate(${+(R * Math.cos(((-90 + i * 72) * Math.PI) / 180)).toFixed(2)} ${+(R * Math.sin(((-90 + i * 72) * Math.PI) / 180)).toFixed(2)})`}
                  >
                    <circle r={15} className="opex-node-disc" strokeWidth={1.5} />
                    <text textAnchor="middle" dy="0.35em" className="opex-node-num font-mono text-[12px] font-medium">
                      {i + 1}
                    </text>
                  </g>
                ))}
                {phases.map((p, i) => (
                  <g
                    key={p.short}
                    ref={(n) => {
                      labels.current[i] = n;
                    }}
                    transform={`translate(${+((R + 60) * Math.cos(((-90 + i * 72) * Math.PI) / 180)).toFixed(2)} ${+((R + 60) * Math.sin(((-90 + i * 72) * Math.PI) / 180)).toFixed(2)})`}
                  >
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      className={`text-[17px] font-medium tracking-tight transition-[fill,opacity] duration-500 ${ph === i || (ph === 5 && i === 0) ? "fill-ink" : "fill-ink-3 opacity-70"}`}
                    >
                      {p.short}
                    </text>
                  </g>
                ))}
              </g>
              {/* the pointer: the phase in focus sits at the top */}
              <path d={`M0 ${-R - 24} l-6 -10 h12 z`} className="fill-accent" opacity={step >= 1 ? 1 : 0} />
            </svg>
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={step} {...fade} className="text-center">
                  {step === 0 ? (
                    <>
                      <p className="text-[34px] font-semibold leading-none tracking-[-0.04em] text-ink md:text-[52px]">22 + 11</p>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3 md:text-[12px]">reviews + voices</p>
                    </>
                  ) : step === STEPS - 1 ? (
                    <>
                      <ArrowsClockwise size={44} className="mx-auto text-accent md:h-14 md:w-14" />
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3 md:text-[12px]">and again</p>
                    </>
                  ) : (
                    <>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3 md:text-[12px]">Phase</p>
                      <p className="text-[56px] font-semibold leading-none tracking-[-0.05em] text-ink md:text-[96px]">0{step}</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* the words */}
          <div className="relative flex min-h-[46svh] flex-col justify-center md:min-h-[440px]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} {...fade}>
                {step === 0 ? (
                  <>
                    <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-accent">The evidence</p>
                    <h2 className="mt-3 max-w-[20ch] text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[40px]">
                      Papers talk about tools. Plants talk about the system.
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 md:text-[17px]">
                      The reviews focus on Lean, Six Sigma and DMAIC. The plant leaders kept coming back to culture, the right KPIs and keeping it going. Sustainment was central for practitioners, yet only 4 of the 22 reviews cover it.
                    </p>
                    <dl className="mt-6 grid max-w-[480px] grid-cols-3 gap-4 border-t border-line pt-5">
                      {evidence.map((e) => (
                        <div key={e.label}>
                          <dt className="sr-only">{e.label}</dt>
                          <dd>
                            <p className="font-mono text-[26px] font-medium leading-none text-ink">{e.value}</p>
                            <p className="mt-1.5 text-[12px] leading-snug text-ink-3">{e.label}</p>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : step === STEPS - 1 ? (
                  <>
                    <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-accent">The loop</p>
                    <h2 className="mt-3 max-w-[20ch] text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[40px]">
                      Phase 5 feeds back into Phase 1.
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 md:text-[17px]">
                      It is a cycle, not a checklist. Two signals run under every phase, the strongest in the whole roundtable: a people-first culture and sustainment designed on purpose.
                    </p>
                    <ul className="mt-6 grid max-w-[480px] gap-4 border-t border-line pt-5">
                      <Theme id="T1" />
                      <Theme id="T7" />
                    </ul>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-accent">
                      Phase {step} of {phases.length}
                    </p>
                    <h2 className="mt-3 max-w-[22ch] text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[40px]">
                      {phases[ph].title}
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 md:text-[17px]">{phases[ph].lead}</p>
                    <ul className="mt-5 max-w-[52ch] space-y-1.5">
                      {phases[ph].points.map((pt) => (
                        <li key={pt} className="relative pl-4 text-[14px] leading-relaxed text-ink-2 md:text-[15px]">
                          <span aria-hidden className="absolute left-0 top-[11px] h-px w-2 bg-accent" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 max-w-[480px] border-t border-line pt-4">
                      <p className="text-[12px] text-ink-3">What the roundtable said (weight out of 22)</p>
                      <ul className="mt-3 grid gap-3">
                        {phases[ph].themes.map((t) => (
                          <Theme key={t} id={t} />
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* progress: one tick per screen */}
        <ol aria-hidden className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 gap-1.5 md:flex">
          {Array.from({ length: STEPS }, (_, i) => (
            <li
              key={i}
              className={`h-1 rounded-full transition-[width,background-color] duration-500 ease-glide ${i === step ? "w-6 bg-accent" : i < step ? "w-2 bg-ink-3" : "w-2 bg-line"}`}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
