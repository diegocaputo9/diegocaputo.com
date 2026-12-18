"use client";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

// End of every page: the three résumé versions side by side, the one that fits
// the page you're on marked. Each opens in the in-page PDF viewer.
const fits: [RegExp, string][] = [
  [/^\/ai/, "ai"],
  [/^\/(operations|experience|work)/, "ops"],
  [/^\/(research|teaching|certificates|news)/, "cv"],
];

export function ResumeBand() {
  const path = usePathname() || "/";
  const pick = fits.find(([re]) => re.test(path))?.[1];
  // the Let's talk page already lists the résumés and contacts
  if (path.startsWith("/contact")) return null;
  const contacts = [
    { href: `mailto:${site.links.email}`, label: site.links.email },
    { href: site.links.linkedin, label: "linkedin.com/in/diegorcaputo" },
    { href: site.links.github, label: "github.com/diegocaputo9" },
    { href: "/contact/", label: "/contact" },
  ];
  return (
    <section aria-labelledby="resume-band-h" className="mb-4 bg-ink px-5 pb-6 pt-8 text-bg md:px-8 md:pt-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <h2 id="resume-band-h" className="num text-[48px] uppercase leading-[0.88] sm:text-[64px] md:text-[84px]">
            Want the
            <br />
            short version?
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {site.resumes.map((r) => (
              <li key={r.id}>
                <a
                  href={r.href}
                  data-pdf-title={`Diego Caputo, ${r.label}`}
                  className={`group inline-flex items-center gap-2 border px-3.5 py-2.5 font-mono text-[12px] uppercase tracking-[0.06em] transition-colors ${
                    r.id === pick ? "border-accent bg-accent text-bg" : "border-bg/40 hover:border-bg"
                  }`}
                >
                  <ArrowDown size={13} aria-hidden className="transition-transform group-hover:translate-y-0.5" />
                  {r.label}
                  {r.id === "cv" ? "" : " résumé"}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ul className="flex flex-col gap-1.5 font-mono text-[12.5px] lg:items-end lg:pt-3">
          {contacts.map((c) => (
            <li key={c.href}>
              <a href={c.href} className="inline-flex items-center gap-1 underline underline-offset-4 opacity-85 transition-opacity hover:opacity-100">
                {c.label}
                {c.href.startsWith("http") && <ArrowUpRight size={11} aria-hidden />}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-8 border-t border-bg/20 pt-3 font-mono text-[11px] opacity-60">
        Same facts in all three, ordered for the role. Résumés updated {site.resumesUpdated}.
      </p>
    </section>
  );
}
