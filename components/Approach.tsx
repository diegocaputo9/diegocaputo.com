import {
  ArrowRight,
  ArrowUpRight,
  Bank,
  Car,
  CellTower,
  ForkKnife,
  GraduationCap,
  Lightning,
  TreeEvergreen,
  WashingMachine,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { approach, industries } from "@/content/site";
import { PhoneText } from "./PhoneText";
import { Reveal } from "./Reveal";

// How he works: his positioning as a headline, four numbered steps (each with the
// tools he uses and one result as a big number); on phones each step is just
// its number, title and one line. withIndustries adds the industries grid. Square, ruled grid; no glass. Every figure
// is a quiet link to where it is documented (no underline; an arrow on hover).
const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});
export function Approach({ withIndustries = false }: { withIndustries?: boolean }) {
  return (
    <section id="approach" aria-labelledby="approach-title" className="relative isolate mx-auto max-w-page px-5 pb-16 pt-14 md:px-8 md:pb-20 md:pt-16">
      <Reveal>
        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
          {approach.label}
        </p>
        <h2 id="approach-title" className="mt-4 max-w-[30ch] text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[40px] xl:text-[46px]">
          <PhoneText short={approach.headlineShort}>{approach.headline}</PhoneText>
        </h2>
      </Reveal>

      {/* the four steps */}
      <ol data-dot="sweep" data-dot-sweep="underline" className="mt-10 grid border-l border-t border-line sm:grid-cols-2 md:mt-14 xl:grid-cols-4">
        {approach.steps.map((s, i) => (
          <Reveal
            as="li"
            key={s.title}
            delay={i * 0.06}
            className="flex flex-col border-b border-r border-line px-4 py-3.5 sm:p-5 md:p-6"
          >
            <h3 className="flex items-baseline gap-3 text-[18px] font-semibold tracking-tight text-ink sm:text-xl">
              <span data-dot-item className="num w-9 shrink-0 text-[30px] leading-none text-accent sm:w-auto sm:text-[34px]" aria-hidden>0{i + 1}</span>
              {s.title}
            </h3>
            {/* phones: one line under the title; wider screens: the full text, tools and proof */}
            <p className="ml-12 mt-0.5 text-[14px] leading-snug text-ink-2 sm:hidden">{s.short}</p>
            <p className="mt-2 hidden text-[15px] leading-relaxed text-ink-2 sm:block">
              <StepText text={s.text} phrase={s.link?.text} href={s.link?.href} />
            </p>
            <ul className="mt-4 hidden flex-wrap gap-x-2 gap-y-2 sm:flex">
              {s.tools.map((t) => (
                <li key={t} className="border border-line px-2 py-1 font-mono text-[12px] uppercase tracking-[0.04em] text-ink-2">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto hidden pt-7 sm:block">
            <a href={s.proof.href} {...ext(s.proof.href)} className="group/proof proof-bar block border-t border-line pt-4 sm:pt-5">
              <p className="flex items-baseline gap-2">
                <span className="num text-[44px] text-ink sm:text-[56px]">{s.proof.value}</span>
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{s.proof.unit}</span>
              </p>
              <p className="mt-2 text-[13px] leading-snug text-ink-3 transition-colors group-hover/proof:text-ink-2">
                {s.proof.label}
                <ArrowUpRight size={12} aria-hidden className="ml-1 inline align-[-1px] opacity-0 transition-opacity group-hover/proof:opacity-100" />
              </p>
            </a>
            </div>
          </Reveal>
        ))}
      </ol>

      {withIndustries && <IndustriesGrid className="mt-16 md:mt-20" />}
    </section>
  );
}


// One thin line icon per industry (Phosphor, light weight), keyed by `icon` in content/site.ts.
const INDUSTRY_ICONS: Record<string, Icon> = {
  car: Car,
  appliance: WashingMachine,
  food: ForkKnife,
  forest: TreeEvergreen,
  electrical: Lightning,
  telecom: CellTower,
  bank: Bank,
  education: GraduationCap,
};

// The industries he has worked in, one figure each: under How I work on
// /operations, and at the top of the Experience page as a map of the roles.
export function IndustriesGrid({ className = "" }: { className?: string }) {
  return (
    <div id="industries" className={`scroll-mt-28 ${className}`}>
        <Reveal>
          <p data-dot="underline" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
            Industries I&apos;ve worked in
          </p>
        </Reveal>
        <ul data-dot="sweep" data-dot-sweep="underline" className="mt-5 grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
          {industries.map((ind, i) => (
            <Reveal as="li" key={ind.name} delay={(i % 4) * 0.05} className="proof-bar border-b border-r border-line">
              <a href={ind.href} {...ext(ind.href)} className="group/ind relative flex h-full flex-col px-3.5 py-3 transition-colors hover:bg-ink/[0.03] sm:p-5 md:p-6">
              <ArrowUpRight size={14} aria-hidden className="absolute right-3 top-3 text-ink-3 opacity-0 transition-opacity group-hover/ind:opacity-100 sm:right-4 sm:top-4" />
              {(() => {
                const I = INDUSTRY_ICONS[ind.icon];
                return I ? <I size={26} weight="light" aria-hidden className="mb-2.5 text-ink-2 transition-colors group-hover/ind:text-accent sm:mb-3.5 sm:size-8" /> : null;
              })()}
              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-2">{ind.name}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2 sm:mt-5">
                <span data-dot-item className="num text-[34px] text-ink sm:text-[44px] md:text-[52px]">{ind.value}</span>
                {ind.unit && <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{ind.unit}</span>}
              </p>
              {/* phones: just the industry and its figure */}
              <p className="mt-3 hidden text-[14px] leading-snug text-ink-2 sm:block">{ind.text}</p>
              </a>
            </Reveal>
          ))}
        </ul>
    </div>
  );
}

// A step's text, with one phrase (if any) linked to the example it names.
function StepText({ text, phrase, href }: { text: string; phrase?: string; href?: string }) {
  const at = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || !href || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <a href={href} className="text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent">
        {phrase}
      </a>
      {text.slice(at + phrase.length)}
    </>
  );
}

// Home page: How I work as one ruled strip under the work doors. Each step is its
// number, title and one line; the full section (tools, proof figures, industries)
// lives on /operations, linked from the strip.
export function ApproachStrip() {
  return (
    <section id="approach" aria-labelledby="approach-title" className="mx-auto max-w-page px-5 pb-4 pt-10 md:px-8 md:pt-12">
      <Reveal className="border-l border-t border-line">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-r border-line px-5 py-3.5 md:px-8">
          <h2 id="approach-title" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
            {approach.label}
          </h2>
          <a href="/operations/#approach" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-ink">
            <span className="underline decoration-line underline-offset-4 transition-colors group-hover:decoration-accent">See the method</span>
            <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <ol data-dot="sweep" data-dot-sweep="underline" className="grid sm:grid-cols-2 xl:grid-cols-4">
          {approach.steps.map((s, i) => (
            <li key={s.title} className="border-b border-r border-line px-5 py-4 md:px-8 md:py-5">
              <p className="flex items-baseline gap-3">
                <span data-dot-item className="num text-[28px] leading-none text-accent">0{i + 1}</span>
                <span className="text-[17px] font-semibold tracking-tight text-ink">{s.title}</span>
                {i < approach.steps.length - 1 && (
                  <ArrowRight size={14} aria-hidden className="ml-auto hidden self-center text-ink-3 xl:block" />
                )}
              </p>
              <p className="mt-1.5 text-[14px] leading-snug text-ink-2">
                <StepText text={s.short} phrase={s.link?.short} href={s.link?.href} />
              </p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
