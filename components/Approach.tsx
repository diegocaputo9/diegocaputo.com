import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { approach, industries } from "@/content/site";
import { PhoneText } from "./PhoneText";
import { Reveal } from "./Reveal";

// How he works: his positioning as a headline, four numbered steps (each with the
// tools he uses and one result as a big number), then the industries he has
// worked in, each with one figure. Square, ruled grid; no glass. Every figure
// is a quiet link to where it is documented (no underline; an arrow on hover).
const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});
export function Approach() {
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
            className="flex flex-col border-b border-r border-line p-4 sm:p-5 md:p-6"
          >
            <h3 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight text-ink">
              <span data-dot-item className="num text-[34px] leading-none text-accent" aria-hidden>0{i + 1}</span>
              {s.title}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.text}</p>
            <ul className="mt-4 hidden flex-wrap gap-x-2 gap-y-2 sm:flex">
              {s.tools.map((t) => (
                <li key={t} className="border border-line px-2 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-2">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-4 sm:pt-7">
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

      {/* industries */}
      <Reveal className="mt-16 md:mt-20">
        <p data-dot="underline" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
          Industries I&apos;ve worked in
        </p>
      </Reveal>
      <ul data-dot="sweep" data-dot-sweep="underline" className="mt-5 grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
        {industries.map((ind, i) => (
          <Reveal as="li" key={ind.name} delay={(i % 4) * 0.05} className="proof-bar border-b border-r border-line">
            <a href={ind.href} {...ext(ind.href)} className="group/ind relative flex h-full flex-col p-3.5 transition-colors hover:bg-ink/[0.03] sm:p-5 md:p-6">
            <ArrowUpRight size={14} aria-hidden className="absolute right-3 top-3 text-ink-3 opacity-0 transition-opacity group-hover/ind:opacity-100 sm:right-4 sm:top-4" />
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-2 sm:text-[11px]">{ind.name}</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2 sm:mt-5">
              <span data-dot-item className="num text-[34px] text-ink sm:text-[44px] md:text-[52px]">{ind.value}</span>
              {ind.unit && <span className="font-mono text-[10px] sm:text-[12px] uppercase tracking-[0.06em] text-accent">{ind.unit}</span>}
            </p>
            <p className="mt-2 text-[12.5px] leading-snug text-ink-2 sm:mt-3 sm:text-[14px]">{ind.text}</p>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
