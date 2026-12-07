"use client";

import { Cube, PencilRuler, Printer, Ruler, TestTube, Wrench } from "@phosphor-icons/react";
import type { GalleryItem } from "@/content/site";
import { Gallery } from "./Gallery";

const icons = [Ruler, PencilRuler, TestTube, Cube, Printer, Wrench];

// One project as a row of steps (measure → … → fit). A step with a
// photo shows it (and opens the viewer); one without shows a drawn tile.
// Phones: a sideways-scrolling row.
export function PrintSteps({ steps, title }: { steps: { label: string; detail: string; photo?: GalleryItem }[]; title?: string }) {
  const photos = steps.flatMap((s) => (s.photo ? [s.photo] : []));
  return (
    <Gallery items={photos} label={title ?? "3D printing project"}>
      <ol className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0 md:pb-0">
        {steps.map((s, i) => {
          const Icon = icons[i % icons.length];
          const open = s.photo ? photos.indexOf(s.photo) : -1;
          return (
            <li key={s.label} className="w-[44%] shrink-0 snap-start md:w-auto">
              {s.photo ? (
                <button
                  type="button"
                  data-open={open}
                  aria-label={`Open photo: ${s.photo.caption}`}
                  className="group/step block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                  <img
                    src={s.photo.thumb}
                    srcSet={s.photo.thumbSet}
                    sizes="(min-width: 768px) 200px, 44vw"
                    alt={s.photo.alt}
                    width={s.photo.width}
                    height={s.photo.height}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: s.photo.position }}
                    className="h-full w-full object-cover transition-transform duration-700 ease-glide group-hover/step:scale-[1.04]"
                  />
                </button>
              ) : (
                <div className="tile-grid relative grid aspect-[4/3] w-full place-items-center rounded-2xl border border-line bg-gradient-to-br from-zinc-100/80 to-zinc-200/40 dark:from-zinc-800/50 dark:to-zinc-900/30">
                  <Icon size={34} weight="thin" className="text-ink-3" />
                </div>
              )}
              <p className="mt-2.5 flex items-baseline gap-2 px-0.5">
                <span className="font-mono text-[11px] text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[14px] font-semibold tracking-tight text-ink">{s.label}</span>
              </p>
              <p className="px-0.5 text-[13px] leading-snug text-ink-3">{s.detail}</p>
            </li>
          );
        })}
      </ol>
    </Gallery>
  );
}
