import { InstagramLogo, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import { outside } from "@/content/site";
import { ControlChart } from "./Blueprint";
import { Gallery } from "./Gallery";
import { PhoneText } from "./PhoneText";
import { Places } from "./Places";
import { PrinterViewer } from "./PrinterViewer";
import { PrintSteps } from "./PrintSteps";
import { Reveal } from "./Reveal";
import { TerrainViewer } from "./TerrainViewer";
import { ThermalCompare } from "./ThermalCompare";
import { findings } from "./thermal/photo";

// keyword chips: computers only (phones keep the page short)
function Tags({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-x-2 gap-y-2.5 max-md:hidden">
      {items.map((t) => (
        <li key={t} className="bracket text-[13px] text-ink-2">
          {t}
        </li>
      ))}
    </ul>
  );
}

// Personal section: drone photogrammetry, thermal inspection, Auburn Flyers cycling,
// Gaussian splatting and 3D printing.
export function Outside({ bare }: { bare?: boolean } = {}) {
  const p = outside.photogrammetry;
  const sp = outside.splat;
  const t = outside.thermal;
  const b = outside.brand;
  const c = outside.cycling;
  const pr = outside.printing;
  return (
    <section id="outside" className={`relative isolate mx-auto max-w-page px-5 md:px-8 ${bare ? "pb-12 pt-10 md:pb-16" : "py-12 md:py-16"}`}>
      {/* on its own page the shared PageHeader carries the title and lede */}
      {!bare && <div aria-hidden className="sheet-rule mb-8 md:mb-10" />}
      <Reveal className="grid items-end gap-8 lg:grid-cols-[1fr_auto] lg:gap-14">
        {bare ? (
          <div className="max-lg:hidden" />
        ) : (
          <div>
            <h2 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">Outside the lab</h2>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2"><PhoneText short={outside.ledeShort}>{outside.lede}</PhoneText></p>
          </div>
        )}
        <div className="glass flex w-fit items-center gap-4 rounded-3xl p-3 pr-4 lg:w-[360px]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, small pre-sized logo */}
          <img
            src={b.logo}
            alt={`${b.name} logo`}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-xl shadow-[0_4px_14px_rgb(0_0_0/0.18)]"
          />
          <div>
            <p className="text-[16px] font-semibold tracking-tight text-ink">{b.name}</p>
            <p className="text-[13px] font-medium text-ink-3">
              {outside.title}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { href: b.instagram.href, label: b.instagram.handle, Icon: InstagramLogo, aria: `${b.name} on Instagram` },
                { href: b.youtube.href, label: b.youtube.label, Icon: YoutubeLogo, aria: `${b.name} on YouTube` },
              ].map(({ href, label, Icon, aria }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={aria}
                  className="inline-flex h-8 items-center gap-1.5 rounded-ctl bg-ink/[0.05] px-3 text-[13px] text-ink-2 transition-colors hover:bg-ink/[0.09] hover:text-ink dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                >
                  <Icon size={15} />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* photogrammetry: text on top, the 3D map as a full-width band */}
      {/* same two columns as above: text left, keywords right under the DDrone card */}
      <div className="mt-8 md:mt-9">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-14">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-ink">{p.title}</h3>
            <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-2"><PhoneText short={p.short}>{p.text}</PhoneText></p>
          </div>
          <div className="lg:w-[360px] [&>ul]:mt-0">
            <Tags items={p.tags} />
            <p className="text-[13px] text-ink-3 md:mt-4">
              <span className="sm:hidden">Drag sideways to rotate, pinch to zoom, tap to read the elevation.</span>
              <span className="hidden sm:inline">
                Drag to rotate. Pinch, or hold Ctrl and scroll, to zoom. Hover to read the elevation.
              </span>
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="mt-6">
          <TerrainViewer wide />
        </Reveal>
      </div>

      <div className="relative mt-14 grid items-center gap-10 md:mt-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
        <ControlChart className="pointer-events-none absolute -top-20 right-0 -z-10 hidden w-[190px] lg:block" />
        <Reveal className="lg:order-2">
          <h3 className="text-2xl font-semibold tracking-tight text-ink">{t.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2"><PhoneText short={t.short}>{t.text}</PhoneText></p>
          <ol className="mt-6 space-y-3 max-md:hidden">
            {findings.map((f) => (
              <li key={f.n} data-finding={f.n} className="finding flex items-center gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-[12px] text-bg">
                  {f.n}
                </span>
                <p className="text-[14px] leading-snug text-ink-2">
                  <span className="font-medium text-ink">{f.title}.</span> {f.detail}
                </p>
              </li>
            ))}
          </ol>
          <Tags items={t.tags} />
        </Reveal>
        <Reveal delay={0.08} className="lg:order-1">
          <ThermalCompare />
        </Reveal>
      </div>

      <div className="mt-14 grid items-center gap-10 md:mt-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal>
          <h3 className="text-2xl font-semibold tracking-tight text-ink">{c.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2"><PhoneText short={c.short}>{c.text}</PhoneText></p>
          <ul data-dot="sweep" data-dot-sweep="light" className="mt-6 space-y-3 max-md:hidden">
            {c.roles.map((r) => (
              <li key={r.title} className="flex gap-3">
                <span aria-hidden data-dot-item className="guide-tint guide-rm-accent mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-current text-ink-3" />
                <p className="text-[14px] leading-snug text-ink-2">
                  <span className="font-medium text-ink">{r.title}.</span> {r.detail}
                </p>
              </li>
            ))}
          </ul>
          <Tags items={c.tags} />
        </Reveal>
        <Reveal delay={0.08}>
          {/* team logo pinned to the main photo's corner; lifts and tilts on hover, like the belt badge. */}
          <div className="group relative">
            <Gallery items={c.photos} label="Auburn Flyers cycling" variant="mosaic" />
            {/* the glow is its own copy behind the logo, clipped away where the logo
                overlaps the photo, so only the part over the page background glows (dark mode) */}
            <span
              aria-hidden
              className="pointer-events-none absolute -left-3.5 -top-5 z-10 hidden h-[64px] w-[64px] [--ox:14px] [--oy:20px] [clip-path:polygon(-30px_-30px,calc(100%+30px)_-30px,calc(100%+30px)_var(--oy),var(--ox)_var(--oy),var(--ox)_calc(100%+30px),-30px_calc(100%+30px))] md:-left-5 md:h-[80px] md:w-[80px] md:[--ox:20px] dark:block"
            >
              {/* the clip (outer span) stays put at the photo's corner; only this inner part
                  lifts and tilts with the logo, so the glow follows it all the way round */}
              <span className="block h-full w-full transition-transform duration-500 ease-glide group-hover:-translate-y-1 group-hover:rotate-[-8deg]">
                {/* eslint-disable-next-line @next/next/no-img-element -- glow copy of the logo */}
                <img src="/outside/auburn-flyers.webp" alt="" width={240} height={240} className="h-full w-full [filter:brightness(0)_invert(1)_drop-shadow(0_0_1px_rgb(255_255_255/0.5))_drop-shadow(0_0_6px_rgb(255_255_255/0.22))] opacity-70" />
              </span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
            <img
              src="/outside/auburn-flyers.webp"
              alt="Auburn Flyers cycling team logo"
              width={240}
              height={240}
              loading="lazy"
              className="pointer-events-none absolute -left-3.5 -top-5 z-10 h-[64px] w-[64px] [filter:drop-shadow(0_6px_16px_rgb(0_0_0/0.25))] transition-transform duration-500 ease-glide group-hover:-translate-y-1 group-hover:rotate-[-8deg] md:-left-5 md:h-[80px] md:w-[80px]"
            />
          </div>
          <p className="mt-3 text-[13px] text-ink-3">Open any photo to see the full set.</p>
        </Reveal>
      </div>

      {/* Gaussian splatting: text beside the rebuilt room, the pipeline as steps */}
      <div className="mt-14 grid items-center gap-10 md:mt-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal>
          <h3 className="text-2xl font-semibold tracking-tight text-ink">{sp.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2"><PhoneText short={sp.short}>{sp.text}</PhoneText></p>
          <ol className="mt-6 space-y-2 max-md:hidden">
            {sp.steps.map((st, i) => (
              <li key={st} className="flex gap-3 text-[14px] text-ink-2">
                <span className="font-mono text-[12px] leading-[1.7] text-accent">{i + 1}</span>
                {st}
              </li>
            ))}
          </ol>
          <Tags items={sp.tags} />
        </Reveal>
        <Reveal delay={0.08}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized */}
            <img
              src={sp.photo.src}
              srcSet={sp.photo.srcSet}
              sizes="(min-width: 1024px) 55vw, 100vw"
              width={sp.photo.width}
              height={sp.photo.height}
              alt={sp.photo.alt}
              loading="lazy"
              className="block h-auto w-full rounded-2xl border border-line"
            />
            <figcaption className="mt-3 text-[13px] text-ink-3">{sp.photo.caption}</figcaption>
          </figure>
        </Reveal>
      </div>

      {/* 3D printing: the printer at work beside the text, then the five steps */}
      <div className="mt-14 md:mt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <Reveal className="lg:order-2">
            <h3 className="text-2xl font-semibold tracking-tight text-ink">{pr.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2"><PhoneText short={pr.short}>{pr.text}</PhoneText></p>
          </Reveal>
          <Reveal delay={0.08} className="lg:order-1">
            <PrinterViewer />
          </Reveal>
        </div>
        <Reveal delay={0.06} className="mt-10">
          <p className="mb-4 text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">{pr.project}</p>
          <PrintSteps steps={pr.steps} title={pr.project} />
        </Reveal>
      </div>

      {/* a fun fact to close on: every place so far, on a globe */}
      <div id="places" className="mt-16 scroll-mt-24 md:mt-24">
        <Places />
      </div>
    </section>
  );
}
