import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, CaseShell, Section, Steps } from "@/components/case/CaseLayout";
import { review as r } from "@/content/papers";
import { papers } from "@/content/research";
import { site } from "@/content/site";

const description =
  "A PRISMA 2020 systematic review of 104 studies that treats Lean manufacturing training as a production process and maps the waste each delivery method carries.";

export const metadata: Metadata = {
  title: `Lean Training Review: A Waste-Based Look at How Lean Is Taught, ${site.name}`,
  description,
  alternates: { canonical: "/research/lean-training-review/" },
  openGraph: {
    title: "How Lean manufacturing is taught, through Lean's own lens",
    description,
    url: `${site.url}/research/lean-training-review/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function LeanTrainingReviewPage() {
  return (
    <CaseShell cs={{ ...r.header, pdf: papers.find((x) => x.slug === "lean-training-review")?.pdf }} sections={r.sections} back={{ href: "/research/", label: "Research" }}>
      <Section id="question" n={1} title="Question">
        <p>
          Lean is taught through classes, hands-on games, learning factories, simulations, virtual reality, online
          modules and company programs. Reviews of these formats ask whether people learned. None asks what each format
          costs the learner and the organization before any learning happens.
        </p>
        <p className="text-ink">
          How is Lean manufacturing training delivered in the published literature, and what Lean wastes does each
          delivery method carry when training is viewed as a production process?
        </p>
      </Section>

      <Section id="lens" n={2} title="Training as a production process">
        <p>
          The learner is the unit of flow. The value-adding step is the one where the learner gains the skill; travel,
          scheduling, waiting for equipment and set-up are candidates for waste, and learning that doesn&apos;t stick
          or transfer is a defect. Read that way, Ohno&apos;s seven wastes look like this:
        </p>
        <dl className="divide-y divide-line border-y border-line">
          {r.wastes.map(([t, d]) => (
            <div key={t} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="font-mono text-[12.5px] leading-[1.6] text-ink">{t}</dt>
              <dd className="text-[15px] leading-relaxed">{d}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="method" n={3} title="Method">
        <Steps items={r.method} />
      </Section>

      <Section id="findings" n={4} title="What the 104 studies show">
        <Bullets items={r.findings} />
      </Section>

      <Section id="matrix" n={5} title="Method-by-waste matrix">
        <p>Number of studies in which each waste is present / mitigated, by delivery family. The rest could not be determined from the paper.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-ink font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                {r.matrixHead.map((h) => (
                  <th key={h} className="py-2 pr-3 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.matrix.map((row) => (
                <tr key={row[0]} className={`border-b border-line ${row[0] === "All studies" ? "font-semibold text-ink" : ""}`}>
                  {row.map((c, i) => (
                    <td key={i} className={`py-2 pr-3 ${i === 0 ? "text-ink" : "font-mono tabular-nums"}`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[14px] text-ink-3">Motion (9 present) and overproduction (12 present) are left out here; most papers don&apos;t describe them well enough to judge.</p>
      </Section>

      <Section id="tradeoff" n={6} title="The trade-off">
        <Bullets items={r.tradeoff} />
        <p>
          <Link href="/research/tiger-motors-platform/" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent">
            The platform paper
          </Link>{" "}
          designs for that empty corner.
        </p>
      </Section>

      <Section id="limits" n={7} title="Limits and next">
        <Bullets items={r.limits} tone="red" />
      </Section>
    </CaseShell>
  );
}
