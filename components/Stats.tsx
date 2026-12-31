import { stats } from "@/content/site";
import { CountUp } from "./CountUp";
import { Reveal } from "./Reveal";

export function Stats() {
  return (
    <section aria-label="At a glance" className="mx-auto w-full max-w-page px-5 md:px-8">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 border-y border-line py-10 md:grid-cols-4 md:gap-0 md:divide-x md:divide-line">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.05} className="proof-bar @container pt-5 md:px-8 md:first:pl-0">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              {/* fits its own cell: long figures ("170→230") shrink instead of running into the next one */}
              <p className="num text-[length:min(52px,var(--fit))] text-ink md:text-[length:min(68px,var(--fit))]" style={{ "--fit": `${Math.floor(190 / s.value.length)}cqw` } as React.CSSProperties}>
                <CountUp value={s.value} guide={s.value.includes("→")} />
              </p>
              <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{s.unit}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-2">{s.label}</p>
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
