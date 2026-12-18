import { ArrowRight, ArrowUpRight, Certificate, GraduationCap, Medal } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { allCredentials, certificates, education, honors, leadership, manufacturingAcademy } from "@/content/site";
import { KanbanCard } from "./Blueprint";
import { LogoTile } from "./LogoTile";
import { CertLink } from "./CertLink";
import { CountUp } from "./CountUp";
import { GlassCard } from "./GlassCard";
import { NewsList } from "./NewsList";
import { PhoneText } from "./PhoneText";
import { Reveal, RevealItem } from "./Reveal";

export function Leadership() {
  const [lead, ...rest] = leadership;
  return (
    <section id="leadership" className="relative isolate mx-auto max-w-page px-5 py-12 md:px-8 md:py-16">
      {/* drafting rule: draws across as the section scrolls in */}
      <div aria-hidden className="sheet-rule mb-8 md:mb-10" />
      <KanbanCard className="absolute right-[2%] top-16 -z-10 hidden w-[200px] rotate-[4deg] xl:block" />
      <Reveal>
        <h2 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">Leadership & recognition</h2>
      </Reveal>

      {/* Leadership: one feature card + two quieter rows */}
      <div className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <GlassCard tilt={2} className="relative rounded-card p-7 md:p-9">
            {lead.logo && <LogoTile logo={lead.logo} max={[52, 30]} area={1000} className="absolute right-7 top-7 h-[44px] w-[64px] md:right-9 md:top-9" />}
            <p className="font-mono text-[12px] text-ink-3">{lead.period}</p>
            <h3 className={`mt-2 text-2xl font-semibold tracking-tight text-ink ${lead.logo ? "pr-[76px]" : ""}`}>{lead.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2"><PhoneText short={lead.short}>{lead.text}</PhoneText></p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                ["170→230", "members"],
                ["5→10", "officers"],
                ["$8k+", "raised"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <p data-dot={l === "raised" ? "tint" : undefined} data-dot-enter={l === "raised" ? "0.84" : undefined} className="guide-tint num text-[36px] text-ink md:text-[46px]">
                      <CountUp value={v} />
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-accent">{l}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </Reveal>
        <div className="flex flex-col">
          {rest.map((l, i) => (
            <Reveal key={l.title} delay={0.03 * (i + 1)} className="border-t border-line py-6 first:border-t-0 first:pt-2 lg:first:pt-6">
              <div className={l.logo ? "relative pr-[76px]" : undefined}>
                {l.logo && <LogoTile logo={l.logo} max={[52, 30]} area={1000} className="absolute right-0 top-0 h-[44px] w-[64px]" />}
                <p className="font-mono text-[12px] text-ink-3">{l.period}</p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">{l.title}</h3>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2"><PhoneText short={l.short}>{l.text}</PhoneText></p>
              {l.certificate && <CertLink {...l.certificate} className="mt-3" />}
            </Reveal>
          ))}
        </div>
      </div>

      {/* Education + honors side by side */}
      <div className="mx-auto mt-14 grid max-w-none gap-12 md:mt-20 md:grid-cols-2 md:gap-14">
        <Reveal>
          <h3 data-dot="underline" data-dot-enter="0.8" className="w-fit text-xl font-semibold tracking-tight text-ink">Education</h3>
          <ul className="mt-5">
            {education.map((e) => (
              <RevealItem key={e.degree} className="flex min-h-[82px] items-start gap-3 border-t border-line py-4">
                {e.level === 0 ? (
                  <span aria-hidden className="flex w-[22px] shrink-0 justify-center text-ink-3">
                    <Certificate size={21} weight="light" />
                  </span>
                ) : (
                  <DegreeMark level={e.level} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium text-ink">
                    {e.degree}
                    {e.honor && (
                      <>
                        {" · "}
                        <span data-dot="tint" className="guide-tint font-normal text-ink-2">
                          {e.honor}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-3">
                    {e.school}
                    {e.certificate && <CertLink {...e.certificate} title={`${e.degree}, ${e.school}`} />}
                  </p>
                </div>
                <p className="mt-1 shrink-0 font-mono text-[12px] text-ink-3">{e.year}</p>
              </RevealItem>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.06}>
          <h3 className="w-fit text-xl font-semibold tracking-tight text-ink">Honors</h3>
          <ul className="mt-5">
            {honors.map((h) => (
              <RevealItem key={h.title} className="flex min-h-[82px] items-start gap-3 border-t border-line py-4">
                <Medal size={18} className="mt-0.5 shrink-0 text-ink-3" />
                <div className="min-w-0 flex-1">
                  {h.href ? (
                    <a
                      href={h.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 text-[15px] font-medium text-ink hover:text-accent"
                    >
                      {h.title}
                      <ArrowUpRight size={13} className="text-ink-3 group-hover:text-accent" />
                    </a>
                  ) : (
                    <p className="text-[15px] font-medium text-ink">{h.title}</p>
                  )}
                  {h.years ? (
                    <p className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                      {h.years.map((y) => (
                        <a
                          key={y.label}
                          href={y.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${h.title} ${y.label} winners list`}
                          className="group/yr inline-flex items-center gap-0.5 font-mono text-[12px] text-ink-3 underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
                        >
                          {y.label}
                          <ArrowUpRight
                            size={11}
                            className="transition-transform duration-300 group-hover/yr:-translate-y-0.5 group-hover/yr:translate-x-0.5"
                          />
                        </a>
                      ))}
                    </p>
                  ) : (
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-ink-3">
                      {h.year}
                      {h.certificate && <CertLink {...h.certificate} title={h.title} className="font-sans" />}
                    </p>
                  )}
                </div>
                {h.logo && <LogoTile logo={h.logo} max={[52, 30]} area={1000} className="h-[44px] w-[64px] shrink-0" />}
              </RevealItem>
            ))}
          </ul>
          <Link
            href="/certificates/"
            className="group flex items-center gap-1.5 border-t border-line pt-4 text-[14px] text-ink-3 transition-colors hover:text-ink"
          >
            All certificates and training ({allCredentials.length + certificates.length + manufacturingAcademy.length - 1})
            <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>

      {/* In the news: two on phones, five on larger screens, with a quiet link to the full list */}
      <Reveal className="mx-auto mt-14 max-w-none md:mt-20">
        <h3 className="text-xl font-semibold tracking-tight text-ink">In the news</h3>
        <NewsList phoneLimit={2} limit={5} />
      </Reveal>
    </section>
  );
}

// Graduation cap with rank bars: one for a bachelor's, two for a master's,
// three for the doctorate, which is drawn in platinum. Outline only, like the
// other icons on the site.
function DegreeMark({ level }: { level: 1 | 2 | 3 }) {
  const plat = level === 3;
  return (
    <span
      aria-hidden
      data-dot={plat ? "tint" : undefined}
      className={`relative flex w-[22px] shrink-0 flex-col items-center gap-[3px] ${plat ? "guide-tint" : "text-ink-3"}`}
    >
      {plat && (
        <svg width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="platinum" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--plat-1)" }} />
              <stop offset="0.42" style={{ stopColor: "var(--plat-2)" }} />
              <stop offset="0.6" style={{ stopColor: "var(--plat-3)" }} />
              <stop offset="1" style={{ stopColor: "var(--plat-4)" }} />
            </linearGradient>
          </defs>
        </svg>
      )}
      <GraduationCap
        size={22}
        weight="light"
        style={plat ? { fill: "url(#platinum)" } : undefined}
        className={plat ? "drop-shadow-[0_1px_0_var(--plat-glow)]" : undefined}
      />
      {/* the guide dot turns the doctorate cap accent when it reaches it */}
      {plat && <GraduationCap size={22} weight="light" className="guide-glow absolute left-0 top-0 text-accent" />}
      {Array.from({ length: level }, (_, i) => (
        <span key={i} className={`h-[1.5px] w-3 rounded-full ${plat ? "platinum-bar" : "bg-current"}`} />
      ))}
    </span>
  );
}
