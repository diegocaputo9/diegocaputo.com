import {
  ArrowDown,
  FileText,
  GithubLogo,
  LinkedinLogo,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { AssemblyLine, RobotArm } from "./Blueprint";
import { Credentials } from "./Credentials";
import { GlassCard } from "./GlassCard";
import { HeroCrosshair } from "./HeroCrosshair";
import { HeroTitle, typingTimes } from "./HeroTitle";
import { Portrait } from "./Portrait";
import { academicProfiles } from "./profiles";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const social =
  "grid h-10 w-10 place-items-center rounded-ctl text-ink-2 transition-[color,background-color,scale] hover:bg-ink/[0.06] hover:text-ink active:scale-[0.97]";

// First screen: one statement, two actions, and the portrait standing on the
// shop-floor line. Everything else (credentials, focus areas) sits below it.
export function Hero() {
  // when the typed statement finishes; the rest of the intro is timed from it
  const tEnd = typingTimes(site.headline).end;
  return (
    <section id="top" className="relative isolate overflow-clip" style={{ "--t-end": `${tEnd}ms` } as CSSProperties}>
      <HeroCrosshair />

      <div className="relative mx-auto grid max-w-page items-end max-sm:min-h-[calc(100svh+12px)] max-sm:content-start gap-x-12 gap-y-5 px-5 pt-[76px] sm:gap-y-10 sm:pt-[104px] md:px-8 lg:min-h-[min(720px,calc(calc(100*var(--dvh))-245px))] lg:grid-cols-[1.25fr_0.75fr] lg:pt-[92px]">
        {/* the statement */}
        <div className="sm:pb-4 lg:self-center lg:pb-16">
          <div className="rise" style={d(60)}>
            <HeroTitle
              text={site.headline}
              className="max-w-[17ch] text-[36px] font-semibold min-[400px]:text-[40px] leading-[1.03] tracking-[-0.04em] text-ink sm:text-6xl lg:text-[68px] xl:text-[78px]"
            />
          </div>
          <div className="rise" style={d(160)}>
            <p className="mt-4 flex items-start gap-3.5 text-[15px] leading-snug text-ink-3 sm:mt-7">
              <span
                aria-hidden
                data-dot="cap"
                data-dot-scroll="0.07"
                data-dot-dwell="1000"
                className="intro-rule mt-[10px] h-px w-9 shrink-0 bg-ink-3/70"
              />
              <span className="intro-name">
                <span className="font-semibold text-ink">{site.name}</span>
                <span className="block sm:inline">
                  <span className="hidden sm:inline">, </span>
                  {site.title}, {site.org}
                </span>
              </span>
            </p>
          </div>
          <div className="rise" style={d(260)}>
            <div className="intro-cta mt-5 flex flex-wrap items-center gap-x-3 gap-y-3 sm:mt-10">
              <a
                href="#work"
                className="btn btn-primary"
                style={{ "--nudge": "0 2px" } as CSSProperties}
              >
                <span className="btn-label">View work</span>
                <span className="btn-cell">
                  <ArrowDown size={16} weight="bold" />
                </span>
              </a>
              <a href="#contact" className="btn btn-frame">
                Get in touch
              </a>
              {/* quiet text link: opens in the in-page PDF viewer, so visitors stay on the site */}
              {site.links.resume && (
                <a
                  href={site.links.resume}
                  data-pdf-title="Diego Caputo, Résumé"
                  className="group hidden h-12 items-center gap-1.5 px-2 text-[15px] sm:inline-flex font-medium text-ink-2 transition-colors hover:text-ink"
                >
                  <FileText
                    size={17}
                    className="text-ink-3 transition-colors group-hover:text-accent"
                  />
                  <span data-dot="underline" data-dot-gate="0.3" data-dot-dwell="1150" className="underline decoration-ink-3/40 decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-accent">
                    Résumé
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* profile card with the robot cell drawn behind it; a cut-out portrait takes
            this place once site.portrait is set */}
        {site.portrait ? (
          <div className="rise relative mx-auto w-full max-w-[340px] lg:mr-0 lg:max-w-[420px]" style={d(360)}>
            <RobotArm caption={false} className="absolute -right-[20%] top-[5%] -z-10 w-[74%]" />
            <Portrait />
          </div>
        ) : (
          <div className="rise intro-card relative mx-auto w-full max-w-sm pb-10 lg:mr-0 lg:max-w-[400px] lg:self-center lg:pb-16 xl:max-w-[440px]" style={d(360)}>
            <GlassCard className="rounded-card p-5 sm:p-7">
              <div className="flex items-center gap-5">
                {/* the frame keeps the corners and shadow steady while the photo is revealed inside it */}
                <span className="intro-frame block aspect-[4/5] w-[150px] shrink-0 overflow-hidden rounded-panel [-webkit-mask-image:-webkit-radial-gradient(white,black)] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_8px_24px_rgb(24_24_27/0.14)] sm:w-[168px]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                  <img
                    src="/headshot-600.webp"
                    srcSet="/headshot-400.webp 400w, /headshot-600.webp 600w"
                    sizes="168px"
                    alt={`Portrait of ${site.name}`}
                    width={600}
                    height={600}
                    fetchPriority="high"
                    className="intro-photo h-full w-full object-cover object-[50%_15%]"
                  />
                </span>
                <div>
                  <p className="intro-in font-display text-[36px] font-[800] uppercase leading-[0.84] tracking-[-0.005em] text-ink [font-variation-settings:'opsz'_72] sm:text-[54px]" style={d(1250)}>
                    {site.name.split(" ")[0]}{" "}
                    <span className="block text-accent">{site.name.split(" ").slice(1).join(" ")}</span>
                  </p>
                  <p className="intro-in mt-2.5 text-sm text-ink-2" style={d(1330)}>{site.role}</p>
                  <p className="intro-in mt-3 flex items-center gap-1.5 text-sm text-ink-2" style={d(1410)}>
                    <MapPin size={16} className="text-ink-3" />
                    {site.location}
                  </p>
                  {/* phones: the résumé link lives in the card, under the location */}
                  {site.links.resume && (
                    <a
                      href={site.links.resume}
                      data-pdf-title="Diego Caputo, Résumé"
                      className="intro-in group mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-ink sm:hidden"
                      style={d(1490)}
                    >
                      <FileText size={16} className="text-ink-3 transition-colors group-hover:text-accent" />
                      <span className="underline decoration-ink-3/40 decoration-1 underline-offset-[5px]">Résumé</span>
                    </a>
                  )}
                </div>
              </div>

              {/* the focus areas; left out on phones so the whole card fits on the first screen */}
              <ul className="mt-5 hidden flex-wrap gap-x-2 gap-y-2.5 border-t border-line pt-5 sm:flex">
                {site.focus.map((f, i) => (
                  <li key={f} className="intro-in bracket text-[13px] text-ink-2" style={d(1500 + i * 70)}>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="-mx-1.5 mt-4 flex gap-1 max-sm:border-t max-sm:border-line max-sm:pt-3 sm:mt-5">
                <a href={site.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={`intro-pop ${social}`} style={d(1700)}>
                  <LinkedinLogo size={20} />
                </a>
                <a href={site.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className={`intro-pop ${social}`} style={d(1760)}>
                  <GithubLogo size={20} />
                </a>
                {academicProfiles.map(({ label, href, Icon }, i) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className={`intro-pop ${social}`} style={d(1820 + i * 60)}>
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* robot cell: stands at the right edge of the screen, partly behind the profile card */}
        <RobotArm caption={false} className="intro-sketch absolute right-[max(10px,calc(calc(50*var(--vw))-908px))] top-[64px] -z-10 hidden w-[230px] lg:block" />

        {/* shop floor: the assembly line runs along the hero's base line, behind everything */}
        <AssemblyLine className="intro-sketch sketch-fade-top absolute bottom-0 left-[22%] -z-20 hidden w-[min(760px,calc(66*var(--vw)))] lg:block" />
      </div>

      {/* base line of the first screen, then the credentials as a title-block strip */}
      <div className="intro-strip mx-auto max-w-page px-5 md:px-8">
        <div aria-hidden className="sheet-rule" />
        <div className="rise intro-credits pb-10 pt-5 md:pb-10" style={d(460)}>
          <Credentials wide />
        </div>
      </div>
    </section>
  );
}
