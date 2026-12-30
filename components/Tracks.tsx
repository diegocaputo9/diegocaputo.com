import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { legoInspector, tracks } from "@/content/site";
import { Reveal } from "./Reveal";

type Key = keyof typeof tracks;
const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});
const href = (k: Key) => ({ ai: "/ai/", ops: "/operations/", teach: "/teaching/" })[k];

// Home page: the three kinds of work as big doors into their pages. A giant word,
// one line, three results, and an arrow. Square, ruled, no glass.
export function TrackDoors() {
  return (
    <section aria-labelledby="doors-title" className="mx-auto max-w-page px-5 pb-6 pt-14 md:px-8 md:pt-16">
      <Reveal>
        <p id="doors-title" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
          What I work on
        </p>
      </Reveal>
      <ul className="mt-6 grid border-l border-t border-line md:mt-8 lg:grid-cols-3">
        {(Object.keys(tracks) as Key[]).map((k, i) => {
          const t = tracks[k];
          return (
            <Reveal as="li" key={k} delay={i * 0.06} className="border-b border-r border-line">
              <Link href={href(k)} className="group relative flex h-full flex-col p-5 transition-colors hover:bg-[var(--grid)] md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">0{i + 1} / {t.label}</p>
                  <ArrowRight size={22} aria-hidden className="text-ink-3 transition-all group-hover:translate-x-1 group-hover:text-accent" />
                </div>
                <p aria-hidden className="num mt-4 text-[96px] text-ink md:text-[120px] xl:text-[140px]">{t.word}</p>
                <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink md:text-2xl">{t.title}</h2>
                <p className="mb-6 mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{t.intro}</p>
                {/* mt-auto: the three doors line their results up at the bottom */}
                <dl className="mt-auto grid grid-cols-3 gap-4 border-t border-line pt-5">
                  {t.numbers.map((n) => (
                    <div key={n.label}>
                      <dt className="sr-only">{n.label}</dt>
                      <dd>
                        <span className="num block text-[30px] text-ink md:text-[40px]">{n.value}</span>
                        <span className="mt-1 block font-mono text-[12px] uppercase tracking-[0.05em] text-accent">{n.unit}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Link>
            </Reveal>
          );
        })}
      </ul>
      <Reveal>
        <LiveSites className="border-b border-l border-r border-line px-5 py-3.5 md:px-8" />
      </Reveal>
    </section>
  );
}

// "Live sites I built": one ruled row of working sites, under the doors on home and the /ai header.
export function LiveSites({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[14px] ${className}`}>
      <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">Live sites I built</span>
      {tracks.ai.sites.map((s) => (
        <span key={s.label} className="inline-flex items-baseline gap-1.5">
          {"href" in s && s.href ? (
            <a
              href={s.href}
              {...ext(s.href)}
              className="font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
            >
              {s.label}
              {s.href.startsWith("http") && <ArrowUpRight size={12} aria-hidden className="ml-0.5 inline align-[-1px] text-ink-3" />}
            </a>
          ) : (
            <span className="font-medium text-ink">{s.label}</span>
          )}
          <span className="text-[13px] text-ink-3">{s.note}</span>
        </span>
      ))}
    </p>
  );
}

// Page header for /ai and /operations: the giant word, the title as h1, the intro
// and three results, each a quiet link to where it is documented.
export function TrackHeader({ track }: { track: Key }) {
  const t = tracks[track];
  return (
    <header className="mx-auto max-w-page px-5 pt-10 md:px-8 md:pt-14">
      <Reveal>
        <p aria-hidden className="num text-[120px] text-ink md:text-[200px] xl:text-[240px]">{t.word}</p>
        <h1 className="mt-4 max-w-[24ch] text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[44px]">{t.title}</h1>
        <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">{t.intro}</p>
      </Reveal>
      <ul className="mt-10 grid border-l border-t border-line sm:grid-cols-3">
        {t.numbers.map((n, i) => (
          <Reveal as="li" key={n.label} delay={i * 0.05} className="border-b border-r border-line">
            <a href={n.href} {...ext(n.href)} className="group proof-bar block h-full p-5 md:p-6">
              <p className="flex items-baseline gap-2">
                <span className="num text-[48px] text-ink md:text-[60px]">{n.value}</span>
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{n.unit}</span>
              </p>
              <p className="mt-2 text-[13px] leading-snug text-ink-3 transition-colors group-hover:text-ink-2">
                {n.label}
                <ArrowUpRight size={12} aria-hidden className="ml-1 inline align-[-1px] opacity-0 transition-opacity group-hover:opacity-100" />
              </p>
            </a>
          </Reveal>
        ))}
      </ul>
      {track === "ai" && (
        <Reveal>
          <LiveSites className="border-b border-l border-r border-line px-5 py-3.5 md:px-6" />
        </Reveal>
      )}
    </header>
  );
}

// Lego Inspector: the AI page's lead project. Real screenshot of the step editor,
// four measured results, what it does, what it can't do yet.
export function LegoInspector() {
  const li = legoInspector;
  return (
    <section id="vision-aoi" aria-labelledby="li-title" className="mx-auto max-w-page scroll-mt-24 px-5 pt-16 md:px-8 md:pt-20">
      <Reveal>
        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
          {li.kind} · {li.year}
        </p>
        <h2 id="li-title" className="mt-3 text-[30px] font-semibold tracking-[-0.03em] text-ink md:text-[44px]">{li.title}</h2>
        <p className="mt-3 max-w-[68ch] text-[17px] leading-relaxed text-ink-2">{li.summary}</p>
        <Link
          href="/ai/vision-aoi/"
          className="group mt-5 inline-flex items-center gap-2 border border-ink px-4 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-bg"
        >
          See the project
          <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
      <Reveal className="mt-8 border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/lego-inspector/teach-step.webp"
          width={2880}
          height={1400}
          loading="lazy"
          alt="Vision AOI step editor: the start photo of a Lego Speed Champions chassis beside the golden photo with four gray wheel holders and two black wedge tiles added"
          className="block h-auto w-full"
        />
        <p className="border-t border-line px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.05em] text-ink-3">
          Teaching a step: start photo, golden photo, then the app finds the new pieces
        </p>
      </Reveal>
      <dl className="mt-8 grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
        {li.numbers.map((n) => (
          <div key={n.label} className="proof-bar border-b border-r border-line p-4 md:p-6">
            <dt className="sr-only">{n.unit}</dt>
            <dd>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="num text-[40px] text-ink md:text-[56px]">{n.value}</span>
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{n.unit}</span>
              </p>
              <p className="mt-2 text-[13px] leading-snug text-ink-3">{n.label}</p>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <figure className="border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/lego-inspector/result-fail.webp"
            width={726}
            height={672}
            loading="lazy"
            alt="A real FAIL result: four gray parts boxed green, two black wedge tiles boxed red with the reason, looks like the build before this step, piece missing or moved"
            className="block h-auto w-full"
          />
          <figcaption className="border-t border-line px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.05em] text-ink-3">
            A real result: 4 of 6 pieces OK, and why the other 2 failed
          </figcaption>
        </figure>
        <ul className="divide-y divide-line self-start border-y border-line">
          {li.points.map((p) => (
            <li key={p} className="py-3 text-[15px] leading-relaxed text-ink-2">{p}</li>
          ))}
        </ul>
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">Built with</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {li.stack.map((s) => (
              <li key={s} className="border border-line px-2 py-1 font-mono text-[12px] uppercase tracking-[0.04em] text-ink-2">{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">Limits, honestly</p>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{li.limits}</p>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-2">{li.next}</p>
        </div>
      </div>
    </section>
  );
}
