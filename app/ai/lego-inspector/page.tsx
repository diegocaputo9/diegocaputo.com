import type { Metadata } from "next";
import { Bullets, CaseShell, Fig, ResultTable, Section, Steps } from "@/components/case/CaseLayout";
import { CasePicker } from "@/components/case/CasePicker";
import { TerminalReplay } from "@/components/case/TerminalReplay";
import { caseStudy as cs, cases, failures, limits, next, pipeline, replay, results, sections } from "@/content/cases/legoInspector";
import { site } from "@/content/site";

const description =
  "Vision AOI: open-source automated optical inspection for manual assembly with an iPhone and OpenCV. 29 of 29 defects caught in the detection-limits test, 18 of 18 step checks correct.";

export const metadata: Metadata = {
  title: `Vision AOI: Automated Optical Inspection for Manual Assembly, ${site.name}`,
  description,
  alternates: { canonical: "/ai/lego-inspector/" },
  openGraph: {
    title: `Vision AOI: Automated Optical Inspection for Manual Assembly, ${site.name}`,
    description,
    url: `${site.url}/ai/lego-inspector/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

const img = "/work/lego-inspector";

// Case study: a pinned column (title, the result, facts, section list) beside a
// scrolling column of numbered sections and figures.
export default function VisionAoiCase() {
  return (
    <CaseShell cs={cs} sections={sections}>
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
              <Steps items={pipeline} />
              <Fig n={1} name="teach_step.png" caption="The app's step editor: the start photo beside the golden photo with four wheel holders and two wedge tiles added.">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${img}/teach-step.webp`} width={2880} height={1400} loading="lazy" alt="Vision AOI step editor with the start and golden photos of a Lego chassis" className="block h-auto w-full border border-line" />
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
              <ResultTable rows={results} />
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
              <Bullets items={failures} tone="red" />
            </Section>

            <Section id="next" n={5} title="What I'd do next">
              <Bullets items={next} />
            </Section>
    </CaseShell>
  );
}
