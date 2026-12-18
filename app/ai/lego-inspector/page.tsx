import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Backdrop } from "@/components/Backdrop";
import { BackHome } from "@/components/BackHome";
import { CasePicker } from "@/components/case/CasePicker";
import { SectionIndex } from "@/components/case/SectionIndex";
import { TerminalReplay } from "@/components/case/TerminalReplay";
import { Footer } from "@/components/Footer";
import { HomeLink } from "@/components/HomeLink";
import { Nav } from "@/components/Nav";
import { caseStudy as cs, cases, failures, limits, next, pipeline, replay, results, sections } from "@/content/cases/legoInspector";
import { site } from "@/content/site";

const description =
  "Lego Inspector: open-source automated optical inspection for manual assembly with an iPhone and OpenCV. 29 of 29 defects caught in the detection-limits test, 18 of 18 step checks correct.";

export const metadata: Metadata = {
  title: `Lego Inspector: Vision Inspection for Assembly, ${site.name}`,
  description,
  alternates: { canonical: "/ai/lego-inspector/" },
  openGraph: {
    title: `Lego Inspector: Vision Inspection for Assembly, ${site.name}`,
    description,
    url: `${site.url}/ai/lego-inspector/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

const img = "/work/lego-inspector";

// One numbered section of the scrolling column.
function Section({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t-2 border-ink pt-4">
      <h2 id={`${id}-h`} className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
        0{n} — {title}
      </h2>
      <div className="mt-4 space-y-5 text-[16px] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

function Fig({ n, name, caption, children }: { n: number; name: string; caption: string; children: ReactNode }) {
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

// Case study: a pinned column (title, the result, facts, section list) beside a
// scrolling column of numbered sections and figures.
export default function LegoInspectorCase() {
  return (
    <>
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <HomeLink fallback="/ai/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            AI
          </HomeLink>
        </div>

        <div className="mx-auto max-w-page px-5 pb-10 pt-6 md:px-8 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* pinned column */}
          <aside className="lg:sticky lg:top-[84px] lg:col-span-5 lg:max-h-[calc(100dvh-100px)] lg:self-start lg:overflow-y-auto">
            <p className="font-mono text-[12px] text-ink-3">{cs.path}</p>
            <span aria-hidden className="mt-3 block h-1.5 w-20 bg-accent" />
            <h1 className="num mt-4 text-[56px] uppercase text-ink md:text-[72px]">{cs.title}</h1>
            <p className="mt-3 text-[17px] font-medium leading-snug text-ink">{cs.subtitle}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{cs.lede}</p>
            <span aria-hidden className="mt-6 block h-1 w-full bg-accent" />
            <p className="mt-4 flex items-baseline gap-3">
              <span className="num text-[64px] text-ink">{cs.headline.value}</span>
              <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{cs.headline.label}</span>
            </p>
            <p className="font-mono text-[12px] text-ink-3">{cs.headline.sub}</p>
            <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 border-t border-line pt-4 font-mono text-[12px]">
              {cs.facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {cs.tags.map((t) => (
                <li key={t} className="border border-line px-2 py-0.5 font-mono text-[11px] text-ink-2">{t}</li>
              ))}
            </ul>
            <div className="mt-5 hidden border-t border-line pt-4 lg:block">
              <SectionIndex sections={sections} />
            </div>
          </aside>

          {/* scrolling column */}
          <article className="mt-12 space-y-14 lg:col-span-7 lg:mt-0">
            <Section id="problem" n={1} title="Problem">
              <p>
                In manual assembly, a missed, shifted or wrong-color part is often found steps later, when it is costly to
                undo. Commercial optical inspection is built for fixed, high-volume lines; a teaching lab or a small cell
                needs something a person can set up with a phone. I wanted an inspector anyone can teach in minutes, that
                says exactly which part is wrong and why, so the person building learns from the mistake.
              </p>
            </Section>

            <Section id="approach" n={2} title="Approach">
              <p>
                Every build step has two reference photos: the <b className="text-ink">start</b> (the build before this
                step) and the <b className="text-ink">golden</b> (the step done right). Their difference shows where the new
                pieces are, so the app proposes each piece with its box and Lego color. Checking a photo then runs six steps:
              </p>
              <ol className="divide-y divide-line border-y border-line">
                {pipeline.map(([t, d], i) => (
                  <li key={t} className="grid grid-cols-[2rem_1fr] gap-2 py-2.5 text-[15px]">
                    <span className="font-mono text-[12px] leading-[1.7] text-accent">{i + 1}</span>
                    <span>
                      <b className="font-semibold text-ink">{t}:</b> {d}
                    </span>
                  </li>
                ))}
              </ol>
              <Fig n={1} name="teach_step.png" caption="The app's step editor: the start photo beside the golden photo with four wheel holders and two wedge tiles added.">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${img}/teach-step.webp`} width={2880} height={1400} loading="lazy" alt="Lego Inspector step editor with the start and golden photos of a Lego chassis" className="block h-auto w-full border border-line" />
              </Fig>
              <Fig
                n={2}
                name="usage.replay"
                caption="How it's used: set up, teach a step, inspect. Chapters 2 and 3 are the recorded output of the test suite; chapter 1 shows the setup commands."
              >
                <TerminalReplay chapters={replay} note="Replayed from the recorded output of lego.py test (Dec 18, 2026), not a screen recording." />
              </Fig>
            </Section>

            <Section id="result" n={3} title="Result">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[28rem] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-ink font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                      <th className="py-2 pr-3 font-normal">Test</th>
                      <th className="py-2 pr-3 font-normal">Outcome</th>
                      <th className="py-2 font-normal">Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.test} className="border-b border-line align-top">
                        <td className="py-2.5 pr-3 text-ink">{r.test}</td>
                        <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-ink">{r.outcome}</td>
                        <td className="py-2.5 text-ink-2">{r.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Fig n={3} name="inspections (interactive)" caption="Pick a case to see the picture the inspector produced and the reason it gave. Simulated photos from the test suite.">
                <CasePicker cases={cases} base={`${img}/tests`} />
              </Fig>
              <Fig n={4} name="detection_limits" caption="8 parts on a half-built car, each planted wrong five ways. Red-on-red and black-on-black are the hard cases. Square parts look the same turned, so they aren't tested for it.">
                <div className="overflow-x-auto border border-line">
                  <table className="w-full min-w-[34rem] border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-line font-mono text-[10.5px] uppercase tracking-[0.05em] text-ink-3">
                        <th className="px-3 py-2 text-left font-normal">Part</th>
                        {limits.columns.map((c) => (
                          <th key={c} className="px-2 py-2 text-center font-normal">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {limits.rows.map(([part, ...cells]) => (
                        <tr key={part} className="border-b border-line last:border-b-0">
                          <td className="px-3 py-1.5 text-ink-2">{part}</td>
                          {cells.map((c, i) => (
                            <td key={i} className="px-2 py-1.5 text-center font-mono text-[11px]">
                              {c === "y" ? (
                                <span className="text-[#30a46c]">caught</span>
                              ) : c === "n" ? (
                                <span className="text-[#e5484d]">missed</span>
                              ) : (
                                <span className="text-ink-3">square</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr className="border-t-2 border-ink font-mono text-[12px]">
                        <td className="px-3 py-2 text-ink">Caught</td>
                        {limits.totals.map((t, i) => (
                          <td key={i} className="px-2 py-2 text-center font-semibold text-ink">{t}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Fig>
              <Fig n={5} name="real_result.png" caption="A real inspection of kit 30709 on the iPhone: 4 of 6 pieces OK, and why the two black tiles failed.">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${img}/result-fail.webp`} width={726} height={672} loading="lazy" alt="Real FAIL result: four gray parts boxed green, two black tiles boxed red with the reason" className="block h-auto w-full max-w-[540px] border border-line" />
              </Fig>
            </Section>

            <Section id="failed" n={4} title="Where it fails">
              <ul className="space-y-2.5">
                {failures.map((f) => (
                  <li key={f} className="flex gap-3"><span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 bg-[#e5484d]" />{f}</li>
                ))}
              </ul>
            </Section>

            <Section id="next" n={5} title="What I'd do next">
              <ul className="space-y-2.5">
                {next.map((f) => (
                  <li key={f} className="flex gap-3"><span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 bg-accent" />{f}</li>
                ))}
              </ul>
            </Section>
          </article>
        </div>
        <BackHome fallback="/ai/" />
      </main>
      <Footer />
    </>
  );
}
