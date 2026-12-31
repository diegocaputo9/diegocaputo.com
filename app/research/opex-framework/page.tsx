import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { BackButton, BackTo } from "@/components/BackTo";
import { CycleIcon } from "@/components/CycleIcon";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { OpexWalkthrough } from "@/components/OpexWalkthrough";
import { papers } from "@/content/research";
import { site } from "@/content/site";

const paper = papers.find((p) => p.slug === "ci-opex")!;
const description =
  "A scroll-through of the five-phase, culture-first framework for a continuous improvement-driven OpEx program, built from 22 systematic reviews and industry.";

export const metadata: Metadata = {
  title: `The CI-driven OpEx framework, in five phases, ${site.name}`,
  description,
  alternates: { canonical: "/research/opex-framework/" },
  openGraph: {
    title: "The CI-driven OpEx framework, in five phases",
    description,
    url: `${site.url}/research/opex-framework/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function OpexFrameworkPage() {
  return (
    <>
      <BreadcrumbLd items={[["Research", "/research/"], ["CI-driven OpEx framework", "/research/opex-framework/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate outline-none">
        <header className="mx-auto max-w-page px-5 pb-6 pt-32 md:px-8 md:pt-40">
          <BackTo fallback={{ href: "/research/#ci-opex", label: "Research" }} />
          <p className="mt-8 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-ink-3">
            <CycleIcon size={18} className="text-ink-3" />
            {paper.venue} · {paper.status}
          </p>
          <h1 className="mt-4 max-w-[18ch] text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl md:text-6xl">
            Building a CI-driven OpEx program, in five phases
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-2">
            What 22 systematic reviews say about continuous improvement, what plant leaders actually prioritize, and the culture-first cycle that comes out of putting the two side by side. Scroll to walk through it.
          </p>
          <p className="mt-3 text-[14px] text-ink-3">{paper.authors}</p>
          {paper.pdf && (
            <a href={paper.pdf} data-pdf-title={paper.short} className="btn btn-sm btn-frame mt-6 inline-flex">
              Read the full paper (PDF)
            </a>
          )}
        </header>

        <OpexWalkthrough />

        <section className="mx-auto max-w-page px-5 pb-10 pt-16 md:px-8">
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
            The phases build on the systematic approach in ICAMS Technical Report 24-01 (initiation, planning, execution, improvement, sustainment), reordered around what practitioners put first: culture at the start, and sustainment as a designed capability.
          </p>
          <Link
            href="/research/#ci-opex"
            className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink hover:text-accent"
          >
            Read about the paper
            <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </section>
        <BackButton fallback="/research/" />
      </main>
      <Footer />
    </>
  );
}
