import { ArrowRight, ArrowUpRight, FilePdf } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { researchProof, papers, researchIntro, researchMaterials } from "@/content/research";
import { ValueStream } from "./Blueprint";
import { FrameworkButton } from "./FrameworkButton";
import { PlatformGadget } from "./PlatformGadget";
import { ReviewGadget } from "./ReviewGadget";
import { PhoneText } from "./PhoneText";
import { Reveal } from "./Reveal";

const GADGET = "max-md:absolute max-md:right-0 max-md:top-5 md:self-center md:justify-self-center";

export function ResearchSnippet() {
  return (
    <section id="research" className="relative isolate mx-auto max-w-page px-5 pb-12 pt-12 md:px-8 md:pb-16 md:pt-16">
      {/* drafting rule: draws across as the section scrolls in */}
      <div aria-hidden className="sheet-rule mb-8 md:mb-10" />
      {/* value stream map as a faded background behind the heading, fading toward the text */}
      <ValueStream className="sketch-fade-left absolute right-0 top-2 -z-10 hidden w-[520px] lg:block" />
      <Reveal>
        <h2 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">Research</h2>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-2">
          <PhoneText short="My dissertation: how Lean training is designed, delivered and evaluated, and how to build it with Lean.">{researchIntro.dissertation}</PhoneText>
        </p>
      </Reveal>

      {/* Papers as ledger rows: venue/status | title + summary | arrow */}
      <ol data-dot="vline" data-dot-enter="0.82" className="mt-8 md:mt-12">
        {papers.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={i * 0.06} className="border-t border-line last:border-b">
            {/* the whole row links to the paper; the cycle icon (CI/OpEx) opens the framework walkthrough */}
            <div className="group relative grid gap-3 py-5 transition-colors md:py-7 md:grid-cols-[220px_minmax(0,580px)_1fr_auto] md:gap-10">
              <div className="max-md:pr-28">
                <p className="font-mono text-[12px] text-ink-3">{p.year}</p>
                <p className="mt-1 text-[14px] font-medium leading-snug text-ink">{p.venue}</p>
                <p className="mt-1 text-[13px] text-ink-3">{p.status}</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                  <Link href={`/research/#${p.slug}`} className="after:absolute after:inset-0 after:content-['']">
                    {p.short}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-2 max-md:hidden">{p.summary}</p>
              </div>
              {/* each paper's gadget: the framework ring, the review's numbers, the platform in 3D */}
              {p.slug === "ci-opex" ? (
                <FrameworkButton className={GADGET} />
              ) : p.slug === "lean-training-review" ? (
                <ReviewGadget className={GADGET} />
              ) : p.slug === "tiger-motors-platform" ? (
                <PlatformGadget className={GADGET} />
              ) : (
                <span aria-hidden className="hidden md:block" />
              )}
              <ArrowUpRight
                size={20}
                className="hidden self-center text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink md:block"
              />
            </div>
          </Reveal>
        ))}
      </ol>

      {/* headline results as big numbers */}
      <dl className="mt-10 grid grid-cols-2 border-l border-t border-line md:mt-12 lg:grid-cols-4">
        {researchProof.map((r, i) => (
          <Reveal key={r.unit} delay={i * 0.05} className="proof-bar border-b border-r border-line p-5 md:p-6">
            <dt className="sr-only">{r.unit}</dt>
            <dd>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="num text-[40px] text-ink md:text-[56px]">{r.value}</span>
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{r.unit}</span>
              </p>
              <p className="mt-2 text-[13px] leading-snug text-ink-3">{r.label}</p>
            </dd>
          </Reveal>
        ))}
      </dl>

      {/* Posters and reports: smaller than the papers; each opens its PDF in the in-page viewer */}
      <Reveal delay={0.06} className="mt-12 hidden sm:block">
        <p data-dot="underline" data-dot-light className="guide-tint w-fit text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">Posters &amp; reports</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {researchMaterials.map((m) => (
            <li key={m.href}>
              <a
                href={m.href}
                data-pdf-title={`${m.kind}: ${m.title}`}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col rounded-panel border border-line p-2 transition-[color,background-color,border-color,scale] duration-200 ease-glide active:scale-[0.97] hover:border-accent/40 hover:bg-accent/[0.03]"
              >
                <span className="block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized responsive webp */}
                  <img
                    src={m.image}
                    srcSet={m.imageSet}
                    sizes="(min-width: 1152px) 340px, 30vw"
                    alt={m.alt}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-glide group-hover:scale-[1.03]"
                  />
                </span>
                {/* fixed 2-line title and meta so every card's lines sit at the same height */}
                <span className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
                  <span className="block text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">{m.kind}</span>
                  <span className="mt-1 line-clamp-2 min-h-[2.75em] text-[14px] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
                    {m.title}
                  </span>
                  <span className="mt-1 line-clamp-2 min-h-[2.75em] text-[13px] leading-snug text-ink-3">{m.meta}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] text-ink-3 transition-colors group-hover:text-accent">
                    <FilePdf size={14} />
                    Open PDF
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.1}>
        <Link
          href="/research/"
          data-dot="ring"
          data-dot-gate="0.45"
          className="btn btn-primary mt-10"
        >
          <span className="btn-label">Read about the research</span>
          <span className="btn-cell">
            <ArrowRight size={16} weight="bold" />
          </span>
        </Link>
      </Reveal>
    </section>
  );
}
