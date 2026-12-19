import type { ReactNode } from "react";
import DE from "country-flag-icons/react/3x2/DE";
import ES from "country-flag-icons/react/3x2/ES";
import US from "country-flag-icons/react/3x2/US";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { anchorId, experience } from "@/content/site";
import { Gears } from "./Blueprint";
import { LogoTile } from "./LogoTile";
import { CertLink } from "./CertLink";
import { Reveal } from "./Reveal";
import { RoleDetails } from "./RoleDetails";

const flags = { DE, ES, US };

// phoneLimit: on phones show only the first N roles and link to /experience/ for the rest.
export function Experience({ phoneLimit, title = "Experience", asH1, intro, bare }: { phoneLimit?: number; title?: string; asH1?: boolean; intro?: ReactNode; bare?: boolean }) {
  return (
    <section
      id="experience"
      className={`relative isolate mx-auto max-w-page px-5 md:px-8 ${bare ? "pb-12 md:pb-20" : "py-12 md:py-20"}`}
    >
      {/* on its own page the shared PageHeader carries the title */}
      {!bare && (
        <>
          {/* drafting rule: draws across as the section scrolls in */}
          <div aria-hidden className="sheet-rule mb-8 md:mb-10" />
          <Gears className="absolute right-[3%] top-16 -z-10 hidden w-[200px] xl:block" />
          <Reveal>
            {asH1 ? (
              <h1 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">{title}</h1>
            ) : (
              <h2 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">{title}</h2>
            )}
          </Reveal>
        </>
      )}
      {intro}

      {/* Timeline: a drafting line with "+" nodes, period on the left */}
      <ol className="relative mt-14 md:ml-[150px]">
        <span
          aria-hidden
          className="absolute bottom-2 left-[5px] top-2 w-px bg-line md:left-[5px]"
        />
        {experience.map((r, i) => (
          <Reveal
            as="li"
            key={r.role + r.org}
            id={anchorId(r.role)}
            delay={Math.min(i, 4) * 0.04}
            className={`group/role relative scroll-mt-28 pb-10 pl-9 last:pb-0 ${phoneLimit !== undefined && i >= phoneLimit ? "max-md:hidden" : ""}`}
          >
            <RoleDetails title={r.role} details={r.details} log={r.log} trained={r.trained} phonePoints={phoneLimit !== undefined && r.details?.length ? r.points : undefined} dotEnter={i === 0 ? "0.82" : undefined}>
              <p className="font-mono text-[12px] text-ink-3 md:absolute md:-left-[150px] md:top-[3px] md:w-[130px] md:text-right">
                {r.period}
              </p>
              {r.logo && (
                <>
                  {/* employer logo: a column on the right on wide screens, centered on the role, a small tile by the title below that */}
                  <LogoTile logo={r.logo} max={[128, 88]} area={6400} className="absolute right-0 top-[calc(50%-20px)] h-[120px] w-[168px] -translate-y-1/2 group-last/role:top-1/2 max-lg:hidden" />
                  <LogoTile logo={r.logo} max={[44, 30]} area={800} className="absolute right-0 top-0 h-[44px] w-[56px] lg:hidden" />
                </>
              )}
              <h3 className={`mt-1 text-lg font-semibold tracking-tight text-ink md:mt-0 ${r.logo ? "max-lg:pr-16" : ""}`}>
                {r.role}
              </h3>
              <p className={`text-[15px] text-ink-2 ${r.logo ? "max-lg:pr-16" : ""}`}>
                {r.org}
                <span className="text-ink-3"> / {r.place}</span>
              </p>
              <ul className={`mt-3 max-w-[70ch] space-y-1.5 ${phoneLimit !== undefined && r.details?.length ? "max-md:hidden" : ""}`}>
                {r.points.map((p) => (
                  <li
                    key={p}
                    className="relative pl-4 text-[15px] leading-relaxed text-ink-2"
                  >
                    <span
                      aria-hidden
                      className="absolute left-0 top-[11px] h-px w-2 bg-ink-3"
                    />
                    {p}
                  </li>
                ))}
              </ul>
              {r.certificate && (
                <CertLink {...r.certificate} className="mt-3" />
              )}
              {r.countries && (
                <ul
                  aria-label="Program countries"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {r.countries.map((c) => {
                    const Flag = flags[c.code];
                    return (
                      <li
                        key={c.code}
                        className="glass flex h-9 items-center gap-2 rounded-ctl pl-2.5 pr-3.5 text-[13px] text-ink-2"
                      >
                        <Flag
                          aria-hidden
                          className="h-[14px] w-[21px] shrink-0 rounded-sm shadow-[0_0_0_1px_rgb(0_0_0/0.12)]"
                        />
                        {c.name}
                      </li>
                    );
                  })}
                </ul>
              )}
            </RoleDetails>
          </Reveal>
        ))}
      </ol>
      {phoneLimit !== undefined && (
        <Link
          href="/experience/"
          className="group mt-2 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-2 transition-colors hover:text-accent md:hidden"
        >
          Full work history ({experience.length})
          <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </section>
  );
}
