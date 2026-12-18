import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, Presentation } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Gears } from "@/components/Blueprint";
import { BackHome } from "@/components/BackHome";
import { CycleIcon } from "@/components/CycleIcon";
import { Footer } from "@/components/Footer";
import { FrameworkButton } from "@/components/FrameworkButton";
import { PlatformGadget } from "@/components/PlatformGadget";
import { ReviewGadget } from "@/components/ReviewGadget";
import { Gallery } from "@/components/Gallery";
import { GlassCard } from "@/components/GlassCard";
import { Nav } from "@/components/Nav";
import { academicProfiles } from "@/components/profiles";
import { Reveal } from "@/components/Reveal";
import { papers, presentations, reports, researchIntro } from "@/content/research";
import { site } from "@/content/site";

const GADGET = "!absolute right-6 top-6 hidden md:right-10 md:top-9 xl:flex";

// Search result text: what the research is about, then why the page is worth a click.
const researchDescription =
  "Diego Caputo's PhD research at Auburn on how Lean manufacturing training is designed, delivered and evaluated, with three papers and a training platform.";

export const metadata: Metadata = {
  title: `Lean Manufacturing Training Research, ${site.name}`,
  description: researchDescription,
  alternates: { canonical: "/research/" },
  openGraph: {
    title: `Lean Manufacturing Training Research, ${site.name}`,
    description: researchDescription,
    url: `${site.url}/research/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

// schema.org: each work-in-progress paper as a ScholarlyArticle by Diego.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": papers.map((p) => ({
    "@type": "ScholarlyArticle",
    headline: p.title,
    author: p.authors.replace(/ et al\.$/, "").split(", ").map((name) => ({ "@type": "Person", name })),
    about: p.keywords,
    description: p.summary,
    url: `${site.url}/research/#${p.slug}`,
    creativeWorkStatus: p.status,
  })),
};

export default function ResearchPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate outline-none">
        <Gears className="absolute right-[4%] top-28 -z-10 hidden w-[210px] lg:block" />

        <header className="mx-auto max-w-page px-5 pb-10 pt-32 md:px-8 md:pt-40">
          <div className="rise">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} />
              {site.name}
            </Link>
            <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl md:text-6xl">Lean manufacturing training research</h1>
            <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-2">{researchIntro.dissertation}</p>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-ink-3">{researchIntro.thread}</p>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-ink-3">{researchIntro.context}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {academicProfiles.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-frame"
                  >
                    <Icon size={16} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="mx-auto flex max-w-page flex-col gap-6 px-5 md:px-8">
          {papers.map((p, i) => (
            <Reveal key={p.slug} delay={i === 0 ? 0.1 : 0}>
              <article id={p.slug} className="scroll-mt-28">
                <GlassCard tilt={0} className="relative rounded-card p-6 md:p-10">
                  {/* the same gadget as on the home page, in the card's empty top-right corner */}
                  {p.slug === "ci-opex" ? (
                    <FrameworkButton window className={GADGET} />
                  ) : p.slug === "lean-training-review" ? (
                    <ReviewGadget window className={GADGET} />
                  ) : p.slug === "tiger-motors-platform" ? (
                    <PlatformGadget window className={GADGET} />
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-ctl bg-ink px-3 py-1 text-[12px] font-medium text-bg">{p.venue}</span>
                    <span className="rounded-ctl bg-ink/[0.05] px-3 py-1 text-[12px] text-ink-2 dark:bg-white/[0.06]">
                      {p.status}
                    </span>
                    <span className="rounded-ctl border border-line px-3 py-1 text-[12px] text-ink-2">{p.type}</span>
                    <span className="font-mono text-[12px] text-ink-3">{p.year}</span>
                  </div>
                  <h2 className="mt-5 max-w-[40ch] text-2xl font-semibold leading-snug tracking-tight text-ink md:text-[28px]">
                    <Link href={p.page} className="transition-colors hover:text-accent">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-[14px] text-ink-3">{p.authors}</p>
                  {/* the paper's full page: methods, numbers, figures */}
                  <Link href={p.page} className="btn btn-sm btn-frame mt-6 inline-flex">
                    {p.slug === "ci-opex" ? "Explore the paper and its framework" : "Explore the full paper"}
                    <ArrowRight size={14} />
                  </Link>
                  {p.pdf && (
                    <a href={p.pdf} data-pdf-title={p.short} className="btn btn-sm btn-line mt-6 ml-3 inline-flex">
                      <FileText size={15} />
                      Read the full paper (PDF)
                    </a>
                  )}

                  <div className="mt-8 grid gap-10 border-t border-line pt-8 lg:grid-cols-[1fr_220px]">
                    {/* Structured description: Purpose / Design / Findings / Implications */}
                    <dl className="grid gap-x-10 gap-y-7 md:grid-cols-2">
                      {p.sections.map((sec) => (
                        <div key={sec.label}>
                          <dt className="text-[14px] font-semibold tracking-tight text-ink">{sec.label}</dt>
                          <dd className="mt-2 text-[15px] leading-relaxed text-ink-2">{sec.text}</dd>
                        </div>
                      ))}
                    </dl>
                    <aside>
                      <h3 className="text-[13px] font-medium text-ink">Keywords</h3>
                      <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-2.5">
                        {p.keywords.map((k) => (
                          <li key={k} className="bracket text-[13px] text-ink-2">
                            {k}
                          </li>
                        ))}
                      </ul>
                      {p.slug === "ci-opex" && (
                        <Link
                          href="/research/opex-framework/"
                          className="group/cycle mt-6 flex items-center gap-2 text-[14px] font-medium text-ink hover:text-accent"
                        >
                          <CycleIcon size={22} className="text-ink-3" />
                          Walk through the framework
                        </Link>
                      )}
                      {p.link && (
                        <a
                          href={p.link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink hover:text-accent"
                        >
                          {p.link.label}
                          <ArrowUpRight
                            size={14}
                            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        </a>
                      )}
                    </aside>
                  </div>
                </GlassCard>
              </article>
            </Reveal>
          ))}
        </div>

        <section className="mx-auto max-w-page px-5 pt-24 md:px-8">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Reports</h2>
            <ul className="mt-8">
              {reports.map((r) => (
                <li
                  key={r.slug}
                  id={r.slug}
                  className="flex scroll-mt-28 gap-4 border-t border-line py-6 last:border-b"
                >
                  <FileText size={22} className="mt-0.5 shrink-0 text-ink-3" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[12px] text-ink-3">
                      {r.series} · {r.date}
                    </p>
                    <p className="mt-1 text-[16px] font-medium text-ink">{r.title}</p>
                    <p className="mt-1 text-[14px] text-ink-3">{r.authors}</p>
                    <p className="mt-3 max-w-[70ch] text-[14px] leading-relaxed text-ink-2">{r.summary}</p>
                    <p className="mt-2 max-w-[70ch] text-[13px] leading-relaxed text-ink-3">{r.funding}</p>
                    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                      <a
                        href={r.pdf}
                        data-pdf-title={`${r.series}: ${r.title}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-ink-3 hover:text-accent"
                      >
                        Read the report (PDF)
                        <ArrowUpRight size={12} />
                      </a>
                      <a
                        href={r.source}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-ink-3 hover:text-accent"
                      >
                        Official copy at eng.auburn.edu
                        <ArrowUpRight size={12} />
                      </a>
                    </p>
                  </div>
                  <a
                    href={r.pdf}
                    data-pdf-title={`${r.series}: ${r.title}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group hidden shrink-0 sm:block"
                    aria-label={`Open the report (PDF): ${r.title}`}
                  >
                    <span className="block w-[200px] overflow-hidden rounded-xl border border-line bg-white md:w-[240px]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized responsive webp */}
                      <img
                        src={r.image}
                        srcSet={r.imageSet}
                        sizes="240px"
                        alt={r.alt}
                        width={480}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.03]"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section className="mx-auto max-w-page px-5 py-24 md:px-8">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Presentations</h2>
            <ul className="mt-8">
              {presentations.map((pr) => (
                <li key={pr.title} className="flex gap-4 border-t border-line py-6 last:border-b">
                  <Presentation size={22} className="mt-0.5 shrink-0 text-ink-3" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[12px] text-ink-3">{pr.year}</p>
                    <p className="mt-1 text-[16px] font-medium text-ink">{pr.title}</p>
                    <p className="mt-1 max-w-[70ch] text-[14px] text-ink-2">
                      {pr.venue}.{pr.note ? ` ${pr.note}` : ""}
                    </p>
                    {pr.poster && (
                      <a
                        href={pr.poster.href}
                        data-pdf-title={`Poster: ${pr.title}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-[13px] text-ink-3 hover:text-accent sm:hidden"
                      >
                        View poster (PDF)
                        <ArrowUpRight size={12} />
                      </a>
                    )}
                    {/* phones and tablets: the presenting photo under the text */}
                    {pr.photo && (
                      <Gallery items={[pr.photo]} label={pr.photo.caption}>
                        <button type="button" data-open={0} aria-label={`Open photo: ${pr.photo.caption}`} className="group/ph mt-4 block w-full overflow-hidden rounded-xl border border-line lg:hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                          <img
                            src={pr.photo.thumb}
                            srcSet={pr.photo.thumbSet}
                            sizes="(min-width: 768px) 400px, 92vw"
                            alt={pr.photo.alt}
                            width={pr.photo.width}
                            height={pr.photo.height}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-glide group-hover/ph:scale-[1.03]"
                          />
                        </button>
                      </Gallery>
                    )}
                  </div>
                  {/* computers: the presenting photo beside the poster thumbnail, same height */}
                  {pr.photo && (
                    <Gallery items={[pr.photo]} label={pr.photo.caption}>
                      <button type="button" data-open={0} aria-label={`Open photo: ${pr.photo.caption}`} className="group/ph hidden shrink-0 self-start text-left lg:block">
                        <span className="block h-[180px] w-[400px] overflow-hidden rounded-xl border border-line">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                          <img
                            src={pr.photo.thumb}
                            srcSet={pr.photo.thumbSet}
                            sizes="(min-width: 768px) 400px, 92vw"
                            alt={pr.photo.alt}
                            width={pr.photo.width}
                            height={pr.photo.height}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-glide group-hover/ph:scale-[1.03]"
                          />
                        </span>
                        <span className="mt-2 block text-[13px] text-ink-3 transition-colors group-hover/ph:text-accent">{pr.photo.short ?? "Presenting the poster"}</span>
                      </button>
                    </Gallery>
                  )}
                  {pr.poster && (
                    <a
                      href={pr.poster.href}
                        data-pdf-title={`Poster: ${pr.title}`}
                      target="_blank"
                      rel="noreferrer"
                      className="group hidden shrink-0 sm:block"
                      aria-label={`Open the poster (PDF): ${pr.title}`}
                    >
                      <span className="block w-[200px] overflow-hidden rounded-xl border border-line bg-white md:w-[240px]">
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized responsive webp */}
                        <img
                          src={pr.poster.image}
                          srcSet={pr.poster.imageSet}
                          sizes="240px"
                          alt={pr.poster.alt}
                          width={480}
                          height={360}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="mt-2 flex items-center gap-1 text-[13px] text-ink-3 transition-colors group-hover:text-accent">
                        View poster (PDF)
                        <ArrowUpRight size={12} />
                      </span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
        <BackHome fallback="/#research" />
      </main>
      <Footer />
    </>
  );
}
