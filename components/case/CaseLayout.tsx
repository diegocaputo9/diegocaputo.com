import type { ReactNode } from "react";
import { Backdrop } from "@/components/Backdrop";
import { BackButton, BackTo } from "@/components/BackTo";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { site } from "@/content/site";
import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { SectionIndex } from "./SectionIndex";

// Shared shell of the /ai project pages and /research paper pages: a pinned column (title, the result,
// facts, section list) beside a scrolling column of numbered sections. On computers the pinned column
// fits one screen (13-inch laptop included): the lede moves to the top of the reading column and the
// section list runs in two columns. Windows under 860 px tall drop the tags and shrink the
// title, under 720 px the result's note and under 700 px the section list too; if a window is shorter still, the column scrolls on its own.

export type CaseHeader = {
  path: string;
  title: string;
  subtitle: string;
  lede: string;
  headline: { value: string; label: string; sub: string };
  facts: [string, string][];
  tags: string[];
  pdf?: string; // research papers: the full PDF once accepted or published
};

export function CaseShell({
  cs,
  sections,
  children,
  back = { href: "/ai/", label: "AI" },
}: {
  cs: CaseHeader;
  sections: { id: string; label: string }[];
  children: ReactNode;
  back?: { href: string; label: string };
}) {
  // schema.org: tells search engines this page is a project write-up by Diego
  const url = `${site.url}${cs.path}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    name: cs.title,
    headline: cs.subtitle,
    description: cs.lede,
    url,
    inLanguage: "en",
    author: { "@type": "Person", name: site.name, url: `${site.url}/` },
    isPartOf: { "@id": `${site.url}/#website` },
  };
  return (
    <>
      <BreadcrumbLd items={[[back.label, back.href], [cs.title, `${cs.path}/`]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        {/* phones and tablets: the back link above the page */}
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8 lg:hidden">
          {/* back to the page the visitor came from; opened directly, the section page */}
          <BackTo fallback={back} />
        </div>

        {/* computers: the pinned column starts where it pins (top 96 px), so it never moves until the
            reading column ends; then it rides up into the footer with the rest of the page */}
        <div className="mx-auto max-w-page px-5 pb-10 pt-6 md:px-8 lg:grid lg:grid-cols-12 lg:gap-12 lg:pt-8">
          <aside className="lg:sticky lg:top-[96px] lg:col-span-5 lg:max-h-[calc(100dvh-112px)] lg:self-start lg:overflow-y-auto">
            <div className="mb-5 hidden lg:block">
              <BackTo fallback={back} />
            </div>
            <p className="font-mono text-[12px] text-ink-3">{cs.path}</p>
            <span aria-hidden className="mt-3 block h-1.5 w-20 bg-accent" />
            <h1 className="num mt-4 text-[56px] uppercase text-ink md:text-[72px] lg:text-[60px] lg:[@media(max-height:860px)]:text-[50px]">{cs.title}</h1>
            <p className="mt-3 text-[17px] font-medium leading-snug text-ink">{cs.subtitle}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2 lg:hidden">{cs.lede}</p>
            <span aria-hidden className="mt-6 block h-1 w-full bg-accent lg:mt-5" />
            <p className="mt-4 flex items-baseline gap-3 lg:mt-3">
              <span className="num text-[64px] text-ink lg:text-[56px]">{cs.headline.value}</span>
              <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{cs.headline.label}</span>
            </p>
            <p className="mt-3 font-mono text-[12px] text-ink-3 lg:mt-2 lg:[@media(max-height:720px)]:hidden">{cs.headline.sub}</p>
            <dl className="mt-5 lg:mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 lg:[@media(max-height:860px)]:gap-y-1 border-t border-line pt-4 font-mono text-[12px]">
              {cs.facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
            {cs.pdf && (
              <a href={cs.pdf} data-pdf-title={cs.subtitle} className="btn btn-sm btn-frame mt-5 inline-flex">
                Read the full paper (PDF)
              </a>
            )}
            <ul className="mt-4 flex flex-wrap gap-1.5 lg:[@media(max-height:860px)]:hidden">
              {cs.tags.map((t) => (
                <li key={t} className="border border-line px-2 py-0.5 font-mono text-[12px] text-ink-2">{t}</li>
              ))}
            </ul>
            <div className="mt-4 hidden border-t border-line pt-3 lg:block lg:[@media(max-height:700px)]:hidden">
              <SectionIndex sections={sections} />
            </div>
          </aside>

          <article className="mt-12 space-y-14 lg:col-span-7 lg:mt-0 lg:pt-10">
            {/* computers: the lede opens the reading column, so the pinned column fits one screen */}
            <p data-lede className="hidden text-[18px] leading-relaxed text-ink lg:block">{cs.lede}</p>
            {children}
          </article>
        </div>
        <BackButton fallback={back.href} />
      </main>
      <Footer />
    </>
  );
}

// One numbered section of the scrolling column.
export function Section({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t-2 border-ink pt-4">
      <h2 id={`${id}-h`} className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
        0{n} — {title}
      </h2>
      <div className="mt-4 space-y-5 text-[16px] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

export function Fig({ n, name, caption, children }: { n: number; name: string; caption: string; children: ReactNode }) {
  return (
    <figure className="!mt-8">
      {children}
      <figcaption className="mt-2.5">
        <span className="font-mono text-[12px] text-ink">fig_0{n} — {name}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{caption}</span>
      </figcaption>
    </figure>
  );
}

// A numbered list of steps: bold name, then what happens.
export function Steps({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {items.map(([t, d], i) => (
        <li key={t} className="grid grid-cols-[2rem_1fr] gap-2 py-2.5 text-[15px]">
          <span className="font-mono text-[12px] leading-[1.7] text-accent">{i + 1}</span>
          <span>
            <b className="font-semibold text-ink">{t}:</b> {d}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function Bullets({ items, tone = "accent" }: { items: string[]; tone?: "accent" | "red" }) {
  return (
    <ul className="space-y-2.5">
      {items.map((f) => (
        <li key={f} className="flex gap-3">
          <span aria-hidden className={`mt-[0.6em] h-1.5 w-1.5 shrink-0 ${tone === "red" ? "bg-[#e5484d]" : "bg-accent"}`} />
          {f}
        </li>
      ))}
    </ul>
  );
}

// Test / outcome / detail table.
export function ResultTable({ rows, head = ["Test", "Outcome", "Detail"] }: { rows: { test: string; outcome: string; detail: string }[]; head?: [string, string, string] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[28rem] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-ink font-mono text-[12px] uppercase tracking-[0.06em] text-ink-3">
            {head.map((h, i) => (
              <th key={h} className={`py-2 font-normal ${i < 2 ? "pr-3" : ""}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.test} className="border-b border-line align-top">
              <td className="py-2.5 pr-3 text-ink">{r.test}</td>
              <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-ink">{r.outcome}</td>
              <td className="py-2.5 text-ink-2">{r.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
