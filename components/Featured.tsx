import { ArrowRight, ArrowUpRight, Check } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { featured } from "@/content/site";
import { GlassCard } from "./GlassCard";
import { LiveCount } from "./LiveCount";
import { LoopVideo } from "./LoopVideo";
import { PhoneText } from "./PhoneText";
import { Reveal } from "./Reveal";
import { workItems } from "./WorkList";

// phoneCompact: hide the bullet list on phones (home page).
// asH1: on /work/ the section title is the page heading; intro adds a short paragraph under it
// allLink: a quiet link under the card to /work/, every project one after another
export function Featured({ title = "Selected work", phoneCompact, asH1, intro, allLink }: { title?: string; phoneCompact?: boolean; asH1?: boolean; intro?: string; allLink?: boolean }) {
  const H = asH1 ? "h1" : "h2";
  return (
    <section id="work" className="relative mx-auto max-w-page px-5 pt-14 md:px-8 md:pt-16">
      {/* edge drawing in the side margin (wide screens) */}
      {/* drafting rule: draws across as the section scrolls in */}
      <div aria-hidden className="sheet-rule mb-8 md:mb-10" />
      <Reveal>
        {/* guide dot: holds on this title a little longer than the default band */}
        <H data-dot-gate="0.385" data-dot-dwell="750" className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">{title}</H>
        {intro && <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink-2">{intro}</p>}
      </Reveal>

      <Reveal delay={0.08} className="mt-12">
        <GlassCard tilt={1.5} className="group rounded-4xl p-3 md:p-4">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
            <div className="flex flex-col justify-center gap-5 lg:gap-6">
              <a
              href={featured.href}
              target="_blank"
              rel="noreferrer"
              className="relative block overflow-hidden rounded-panel border md:rounded-2xl border-line bg-[#0b1120]"
            >
              {/* the site's hero, recorded as one exact 28 s cycle so it loops without a seam */}
              <LoopVideo
                src={featured.video}
                still={featured.image}
                stillSet={featured.imageSet}
                sizes="(min-width: 1152px) 600px, (min-width: 1024px) 52vw, 92vw"
                alt="Tiger Motors Lean Education Center homepage with an isometric drawing of the assembly lab, cars moving down the line"
                width={1456}
                height={680}
                className="aspect-[1456/680] w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.02]"
              />
              </a>
              {/* platform numbers; the first ticks up like a live counter */}
              <dl className="grid grid-cols-3">
                {featured.stats.map((st, i) => (
                  <div key={st.label} className={`text-center ${i ? "border-l border-line" : ""}`}>
                    <dt className="sr-only">{st.label}</dt>
                    <dd>
                      <p className="num relative inline-flex items-center justify-center text-[40px] text-ink md:text-[52px]">
                        {st.live ? <LiveCount value={st.value} /> : st.value}
                        {st.live && <span aria-hidden className="live-dot absolute -right-3.5 top-1/2 -translate-y-1/2" />}
                      </p>
                      <p className="mt-2 font-mono text-[12px] uppercase leading-snug tracking-[0.06em] text-ink-3">{st.label}</p>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col justify-center px-3 pb-4 lg:px-0 lg:pb-0 lg:pr-6">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[14px] font-medium text-ink-2">
                <span>
                  {featured.kind}
                  <span aria-hidden className="mx-1.5 text-ink-3">·</span>
                  <span className="font-semibold text-ink">{featured.role}</span>
                </span>
                <span className="rounded-ctl bg-accent/10 px-2.5 py-1 font-mono text-[12px] leading-none text-accent">
                  {featured.grant}
                </span>
              </p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink md:text-3xl">{featured.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                <PhoneText short={featured.short} off={!phoneCompact}>{featured.summary}</PhoneText>
              </p>
              <ul className={`mt-5 space-y-2.5 ${phoneCompact ? "max-md:hidden" : ""}`}>
                {featured.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-[14px] leading-snug text-ink-2">
                    <Check size={16} weight="bold" className="mt-0.5 shrink-0 text-accent" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className={`mt-7 flex gap-3 ${phoneCompact ? "max-md:mt-5 max-md:flex-nowrap" : ""} flex-wrap`}>
                <Link
                  href="/work/tiger-motors/"
                  className="btn btn-sm btn-primary w-fit"
                >
                  <span className="btn-label whitespace-nowrap">
                    <PhoneText short="Case study" off={!phoneCompact}>Read the case study</PhoneText>
                  </span>
                  <span className="btn-cell">
                    <ArrowRight size={15} weight="bold" />
                  </span>
                </Link>
                <a
                  href={featured.href}
                  target="_blank"
                  rel="noreferrer"
                  data-dot="ring"
                  style={{ "--nudge": "2px -2px" } as React.CSSProperties}
                  className="btn btn-sm btn-frame w-fit"
                >
                  <span className="whitespace-nowrap"><PhoneText short="Visit site" off={!phoneCompact}>Visit the site</PhoneText></span>
                  <ArrowUpRight size={15} weight="bold" />
                </a>
              </div>
            </div>
          </div>
        </GlassCard>
      </Reveal>
      {allLink && (
        <Link
          href="/work/"
          className="group mt-5 inline-flex items-center gap-1.5 px-1 text-[14px] font-medium text-ink-3 transition-colors hover:text-ink"
        >
          <span className="underline decoration-ink-3/40 decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-accent">
            All selected work ({workItems.length + 1})
          </span>
          <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </section>
  );
}
