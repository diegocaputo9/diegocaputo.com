import { ArrowRight, ClipboardText } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { anchorId, projects, type Project } from "@/content/site";
import { caseStudy as visionAoi } from "@/content/cases/legoInspector";
import { GlassCard } from "./GlassCard";
import { Reveal } from "./Reveal";
import { VisionFeed } from "./VisionFeed";

// /work/: every project after the Tiger Motors card, one wide card each, in the
// same glass style. The whole card opens the project's own page: its case study
// when it has one, otherwise its section on /ai, /operations or /teaching.
// Vision AOI leads the list (its card plays the live inspection feed).

const trackPage: Record<Project["track"], { href: string; label: string }> = {
  ai: { href: "/ai/", label: "AI" },
  ops: { href: "/operations/", label: "Operations" },
  teach: { href: "/teaching/", label: "Teaching" },
};

type Item = { title: string; kind: string; year: string; text: string; href: string; where: string; img?: string; alt?: string; feed?: boolean };

const pic = (p: Project) =>
  p.photo ? { img: p.photo.thumb, alt: p.photo.alt }
  : p.video ? { img: p.video.poster, alt: p.video.label }
  : p.image ? { img: p.image.src, alt: p.image.alt }
  : p.collage?.length ? { img: p.collage[0].thumb, alt: p.collage[0].alt }
  : p.gallery?.items.length ? { img: p.gallery.items[0].thumb, alt: p.gallery.items[0].alt }
  : {};

export const workItems: Item[] = [
  {
    title: `${visionAoi.title}: ${visionAoi.subtitle.charAt(0).toLowerCase()}${visionAoi.subtitle.slice(1)}`,
    kind: "Computer vision",
    year: "2026",
    text: visionAoi.lede,
    href: "/ai/vision-aoi/",
    where: "Case study",
    feed: true, // the live inspection replay instead of a photo
  },
  ...projects.map((p) => ({
    title: p.title,
    kind: p.kind,
    year: p.year,
    text: p.caseStudy ? (p.short ?? p.summary) : p.summary,
    href: p.caseStudy ?? `${trackPage[p.track].href}#${anchorId(p.title)}`,
    where: p.caseStudy ? "Case study" : trackPage[p.track].label,
    ...pic(p),
  })),
];

export function WorkList() {
  return (
    <section aria-label="All projects" className="mx-auto max-w-page px-5 pb-6 pt-8 md:px-8 md:pt-10">
      <ul className="flex flex-col gap-6 md:gap-8">
        {workItems.map((w, i) => (
          <Reveal as="li" key={w.title} delay={0.04}>
            <GlassCard tilt={1.5} className="group rounded-4xl p-3 md:p-4">
              <Link href={w.href} className="grid items-center gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
                <div
                  className={`relative aspect-[16/9] overflow-hidden rounded-panel border border-line bg-[var(--grid)] md:rounded-2xl ${i % 2 ? "lg:order-2" : ""}`}
                >
                  {w.feed ? (
                    <VisionFeed className="h-full w-full" />
                  ) : w.img ? (
                    // eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP thumbs
                    <img
                      src={w.img}
                      alt={w.alt ?? ""}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-[repeating-linear-gradient(0deg,var(--grid)_0_1px,transparent_1px_14px)]">
                      <ClipboardText size={56} weight="thin" aria-hidden className="text-ink-3" />
                    </div>
                  )}
                </div>
                <div className={`px-3 pb-4 lg:px-0 lg:pb-0 ${i % 2 ? "lg:order-1 lg:pl-6" : "lg:pr-6"}`}>
                  <p className="text-[14px] font-medium text-ink-2">
                    {w.kind}
                    <span aria-hidden className="mx-1.5 text-ink-3">·</span>
                    <span className="font-mono text-[12px] text-ink-3">{w.year}</span>
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink md:text-[28px] md:leading-tight">{w.title}</h2>
                  <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-ink-2">{w.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink">
                    <span className="underline decoration-line underline-offset-4 transition-colors group-hover:decoration-accent">
                      {w.where === "Case study" ? "Read the case study" : `Open on ${w.where}`}
                    </span>
                    <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </GlassCard>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
