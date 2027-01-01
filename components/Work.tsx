import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  ClipboardText,
  FilePdf,
  Factory,
  GlobeHemisphereEast,
  Package,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { anchorId, projects, type Project } from "@/content/site";
import { Gallery } from "./Gallery";
import { GlassCard } from "./GlassCard";
import { PhoneText } from "./PhoneText";
import { PressSlider } from "./PressSlider";
import { Reveal } from "./Reveal";
import { LoopVideo } from "./LoopVideo";
import { OpeningBox } from "./OpeningBox";
import { PhotoCollage } from "./PhotoCollage";
import { RunSheets } from "./RunSheets";
import { SawmillFlow } from "./SawmillFlow";

// Bento rhythm: 7/5, 5/7, 6/6 on a 12-col grid.
const spans = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7", "md:col-span-6", "md:col-span-6"];

const icon = {
  germany: GlobeHemisphereEast,
  plant: Factory,
  ai: Brain,
  asrs: Package, // drawn by OpeningBox, which the guide dot opens
  standard: ClipboardText,
  app: UsersThree,
};

// Each tile gets its own drafting texture so the bento never reads as identical cards.
const texture: Record<Project["visual"], string> = {
  germany: "bg-[repeating-radial-gradient(circle_at_85%_120%,var(--grid)_0_1px,transparent_1px_22px)]",
  plant: "bg-[repeating-linear-gradient(90deg,var(--grid)_0_1px,transparent_1px_64px)]",
  ai: "tile-grid",
  asrs: "bg-[repeating-linear-gradient(0deg,var(--grid)_0_1px,transparent_1px_18px),repeating-linear-gradient(90deg,var(--grid)_0_1px,transparent_1px_54px)]",
  standard: "bg-[repeating-linear-gradient(0deg,var(--grid)_0_1px,transparent_1px_14px)]",
  app: "bg-[repeating-linear-gradient(135deg,var(--grid)_0_1px,transparent_1px_16px)]",
};

// Projects marked stack share the grid cell of the project before them.
function cells(track?: Project["track"]) {
  const out: Project[][] = [];
  for (const p of projects) {
    if (track && p.track !== track) continue;
    if (p.stack && out.length) out[out.length - 1].push(p);
    else out.push([p]);
  }
  return out;
}

// One project card. compact: it shares a cell with another card, so on wider
// screens the picture sits beside the text instead of above it.
function Card({ p, dot, phoneKeep, compact }: { p: Project; dot: boolean; phoneKeep?: string[]; compact?: boolean }) {
  const Icon = icon[p.visual];
  return (
    <GlassCard
      tilt={2.5}
      bare={compact} // no h-full wrapper: the two cards in a shared cell split its height
      className={`group flex flex-col rounded-card p-3 ${compact ? "relative md:min-h-0 md:flex-1 md:flex-row md:gap-1" : "h-full"} ${compact && phoneKeep && !phoneKeep.includes(p.title) ? "max-md:hidden" : ""}`}
    >
      {/* link target for other sections (e.g. the industries grid): /work/#<title> */}
      <span id={anchorId(p.title)} aria-hidden className="pointer-events-none absolute left-0 top-0 h-0 w-0 scroll-mt-28" />
      {dot && <span aria-hidden data-dot="spot" className="pointer-events-none absolute left-[21px] top-[21px] h-0.5 w-0.5" />}
      {p.image ? (
        <figure className="relative">
          <PressSlider image={p.image} articleHref={p.press?.href} />
          {p.badge && (
            // eslint-disable-next-line @next/next/no-img-element -- small static badge
            <img
              src={p.badge.src}
              alt={p.badge.alt}
              width={192}
              height={192}
              loading="lazy"
              data-dot="disc"
              data-dot-snap
              data-dot-dwell="1100"
              className="pointer-events-none absolute -bottom-6 right-4 h-[72px] w-[72px] drop-shadow-[0_6px_16px_rgb(0_0_0/0.22)] transition-transform duration-500 ease-glide group-hover:-translate-y-1 group-hover:rotate-[-4deg] md:h-[84px] md:w-[84px] [&.guide-on]:-translate-y-1 [&.guide-on]:rotate-[-4deg]"
            />
          )}
        </figure>
      ) : p.photo ? (
        <figure className={compact ? "flex flex-col md:w-[46%] md:shrink-0" : undefined}>
          <Gallery
            variant="hero"
            fill={compact}
            label={p.photo.caption}
            items={[p.photo, ...(p.photoMore ?? [])]}
            dotSweep={p.title === "ChapterCore"}
            badge={compact ? p.year : undefined}
          />
          <figcaption className={`mt-2 px-1 text-[12px] leading-snug text-ink-3 ${compact ? "md:hidden" : ""}`}>{p.photo.credit}</figcaption>
        </figure>
      ) : p.video ? (
        <figure>
          <div className="relative overflow-hidden rounded-2xl border border-line bg-bg-2">
            <LoopVideo
              src={p.video.src}
              still={p.video.poster}
              alt={p.video.label}
              width={960}
              height={600}
              className="block aspect-[16/10] w-full object-cover"
            />
            <span className="absolute right-3 top-2.5 rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[12px] text-white backdrop-blur-sm">
              {p.year}
            </span>
          </div>
          <figcaption className="mt-2 px-1 text-[12px] leading-snug text-ink-3">{p.video.credit}</figcaption>
        </figure>
      ) : p.visual === "standard" ? (
        <div className={compact ? "flex md:w-[46%] md:shrink-0" : "contents"}>
          <RunSheets year={p.year} compact={compact} />
        </div>
      ) : (
        <div
          className={`relative ${p.collage ? (compact ? "aspect-[4/3] md:aspect-auto md:w-[56%] md:shrink-0" : "aspect-[4/3] w-full flex-none") : "min-h-28 flex-1"} overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-100/80 to-zinc-200/40 dark:from-zinc-800/50 dark:to-zinc-900/30 ${texture[p.visual]}`}
        >
          {p.collage && (
            <Gallery items={p.collage} label={`${p.title}: photos`}>
              <PhotoCollage items={p.collage} />
            </Gallery>
          )}
          {p.visual === "asrs" ? (
            // the box sits on a small glass chip over the photos
            <span className={`pointer-events-none absolute z-10 ${p.collage ? "bottom-3 left-3 rounded-xl bg-white/75 p-1 shadow-[0_2px_10px_rgb(0_0_0/0.18)] backdrop-blur-md dark:bg-zinc-900/60" : "bottom-4 left-4"}`}>
              <OpeningBox className="transition-transform duration-500 ease-glide group-hover:-translate-y-1" />
            </span>
          ) : (
            <Icon
              size={38}
              weight="thin"
              className="absolute bottom-4 left-4 text-ink-3 transition-transform duration-500 ease-glide group-hover:-translate-y-1"
            />
          )}
          <span className={`absolute z-10 font-mono text-[12px] ${p.collage ? "right-3 top-2.5 rounded-md bg-black/45 px-1.5 py-0.5 text-white backdrop-blur-sm" : "right-4 top-3 text-ink-3"}`}>{p.year}</span>
        </div>
      )}
      <div className={`px-3 pb-3 pt-5 ${compact ? "md:flex md:flex-col md:justify-center md:pl-4 md:pt-3" : p.kpis ? "@container/text flex flex-1 flex-col" : ""}`}>
        {/* with figures: text on the left, figures in the free space (beside it on wide cards, below otherwise) */}
        <div className={p.kpis ? "flex flex-1 flex-col @[40rem]/text:flex-row @[40rem]/text:gap-8" : "contents"}>
        <div className={p.kpis ? "@[40rem]/text:max-w-[52ch] @[40rem]/text:shrink-0" : "contents"}>
        <p className="text-[14px] font-semibold tracking-tight text-ink-2">{p.kind}</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">{p.title}</h3>
        <p className={`mt-2 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 ${compact ? "md:text-[14px] md:leading-snug" : ""}`}>
          {/* projects with their own page keep the card short and link to it */}
          {p.caseStudy ? p.short ?? p.summary : <PhoneText short={p.short} off={!phoneKeep}>{p.summary}</PhoneText>}
        </p>
        {p.caseStudy && (
          <Link
            href={p.caseStudy}
            className="group/case mt-4 inline-flex items-center gap-2 self-start border border-ink px-3.5 py-1.5 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-bg"
          >
            See the project
            <ArrowRight size={15} aria-hidden className="transition-transform group-hover/case:translate-x-0.5" />
          </Link>
        )}
        </div>
        {p.kpis && (
          // Takes no height of its own: it only fills blank space the card already
          // has (beside the text on wide cards, below it otherwise). Figures size to
          // that space and drop out when it's too small (globals.css: .kpi-zone).
          <div className="relative min-h-0 min-w-0 flex-1">
            <dl
              className="kpi-zone absolute inset-0 flex items-center justify-evenly"
              style={{ "--count": p.kpis.length } as React.CSSProperties}
            >
              {p.kpis.map((k) => {
                // ordinals ("1st") set the number big and the suffix small, like print
                const ord = k.value.match(/^(\d+)(st|nd|rd|th)$/);
                const len = ord ? ord[1].length + 0.8 : k.value.length;
                return (
                <div key={k.unit} className="kpi-item" style={{ "--len": len } as React.CSSProperties}>
                  <dt className="sr-only">{k.unit}</dt>
                  <dd>
                    <p className="kpi-num num text-accent">
                      {ord ? (
                        <>
                          {ord[1]}
                          <span className="kpi-ord">{ord[2]}</span>
                        </>
                      ) : (
                        k.value
                      )}
                    </p>
                    <p className="mx-auto mt-2 max-w-[16ch] font-mono text-[12px] uppercase leading-tight tracking-[0.06em] text-accent">{k.unit}</p>
                  </dd>
                </div>
                );
              })}
            </dl>
          </div>
        )}
        </div>
        {p.report && (
          <a
            href={p.report.href}
            className="group/report mt-3 inline-flex items-center gap-2 self-start rounded-ctl text-[14px] font-medium text-ink transition-[color,scale] duration-200 ease-glide hover:text-accent active:scale-[0.97]"
          >
            <FilePdf size={18} className="shrink-0 text-ink-3 transition-colors group-hover/report:text-accent" />
            {p.report.label}
            <span className="font-normal text-ink-3">· {p.report.meta}</span>
          </a>
        )}
        {p.press && (
          <a
            href={p.press.href}
            target="_blank"
            rel="noreferrer"
            hrefLang="de"
            className={`group/press mt-5 flex ${phoneKeep ? "max-md:mt-3 max-md:items-center" : ""} items-start gap-3 rounded-2xl transition-[color,background-color,border-color,scale] duration-200 ease-glide active:scale-[0.97] md:border md:border-line md:p-3.5 md:hover:border-accent/40 md:hover:bg-accent/[0.04]`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">
                In the press · {p.press.outlet} · {p.press.date}
              </span>
              <span lang="de" className={`mt-1 block text-[14px] font-medium leading-snug text-ink ${phoneKeep ? "max-md:hidden" : ""}`}>
                {p.press.title}
              </span>
              <span className={`mt-1 block text-[13px] text-ink-3 ${phoneKeep ? "max-md:hidden" : ""}`}>Article in German</span>
            </span>
            <ArrowUpRight
              size={17}
              weight="bold"
              className="mt-0.5 shrink-0 text-ink-3 transition-[transform,color] duration-300 group-hover/press:-translate-y-0.5 group-hover/press:translate-x-0.5 group-hover/press:text-accent"
            />
          </a>
        )}
        {p.gallery && p.visual === "plant" ? (
          <SawmillFlow label={p.gallery.label} caption={p.gallery.items[0].short ?? p.gallery.items[0].caption} />
        ) : p.gallery && (
          <div className={phoneKeep ? "max-md:hidden" : ""}>
            <Gallery variant={p.gallery.wide ? "wide" : "strip"} label={p.gallery.label} items={p.gallery.items} phoneMax={phoneKeep ? 2 : undefined} />
          </div>
        )}
      </div>
    </GlassCard>
  );
}

// phoneKeep: on phones show only these projects (by title) and link to /work/ for the rest.
// phoneOrder: on phones these titles come first, in this order.
// track: only the projects of one page (/ai or /operations).
export function Work({ phoneKeep, phoneOrder, track }: { phoneKeep?: string[]; phoneOrder?: string[]; track?: Project["track"] }) {
  return (
    <section className="mx-auto max-w-page px-5 pb-4 pt-5 md:px-8 md:pb-6">
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {cells(track).map((cell, i, all) => {
          // an odd card out at the end fills its row instead of leaving half of it empty
          const span = i === all.length - 1 && i % 2 === 0 ? "md:col-span-12" : spans[i];
          const titles = cell.map((p) => p.title);
          const order = phoneOrder ? Math.min(...titles.map((t) => (phoneOrder.includes(t) ? phoneOrder.indexOf(t) : 9))) : -1;
          const shared = cell.length > 1;
          return (
            <Reveal
              as="li"
              key={titles[0]}
              delay={(i % 2) * 0.03}
              className={`${span} ${shared ? "flex flex-col gap-5" : ""} ${phoneKeep && !titles.some((t) => phoneKeep.includes(t)) ? "max-md:hidden" : ""} ${phoneOrder ? (["max-md:order-1", "max-md:order-2", "max-md:order-3"][order] ?? "max-md:order-4") : ""}`}
            >
              {cell.map((p, k) => (
                <Card key={p.title} p={p} dot={i % 2 === 0 && k === 0} phoneKeep={phoneKeep} compact={shared} />
              ))}
            </Reveal>
          );
        })}
      </ul>
      {phoneKeep && (
        <Link
          href="/work/"
          className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-2 transition-colors hover:text-accent md:hidden"
        >
          All projects ({projects.length + 1})
          <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </section>
  );
}
