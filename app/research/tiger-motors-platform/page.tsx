import type { Metadata } from "next";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { Bullets, CaseShell, Fig, ResultTable, Section, Steps } from "@/components/case/CaseLayout";
import { platform as p } from "@/content/papers";
import { papers } from "@/content/research";
import { site } from "@/content/site";

const description =
  "How the Tiger Motors Lean Education Center was designed with Lean: each training waste mapped to a platform feature, the learner flow, the 5S module and a reusable five-step framework.";

export const metadata: Metadata = {
  title: `Lean Training Platform: Designing Training with Lean, ${site.name}`,
  description,
  alternates: { canonical: "/research/tiger-motors-platform/" },
  openGraph: {
    title: "Designing Lean training with Lean: the Tiger Motors platform",
    description,
    url: `${site.url}/research/tiger-motors-platform/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function PlatformPaperPage() {
  return (
    <CaseShell cs={{ ...p.header, pdf: papers.find((x) => x.slug === "tiger-motors-platform")?.pdf }} sections={p.sections} back={{ href: "/research/", label: "Research" }}>
      <Section id="problem" n={1} title="Problem">
        <p>
          The companion review found that the formats with the most hands-on fidelity carry the most access waste, and
          that real-system learning with low access waste is almost absent from the literature. The question here is
          design: how can Lean principles open up access while keeping the context of a real factory?
        </p>
        <a href="https://tigermotorslean.com" target="_blank" rel="noreferrer" className="btn btn-sm btn-frame inline-flex">
          Visit tigermotorslean.com
          <ArrowUpRight size={14} />
        </a>
      </Section>

      <Section id="facility" n={2} title="The real factory behind it">
        <Bullets items={p.facility} />
      </Section>

      <Section id="waste" n={3} title="Waste to design">
        <ResultTable rows={p.wasteRows} head={["Waste", "Principle", "Before → on the platform"]} />
      </Section>

      <Section id="flow" n={4} title="How a learner moves through it">
        <Steps items={p.flow} />
        <p>{p.content}</p>
        <Fig n={1} name="lean_house.png" caption="The Lean House training: the five modules (left) and Module 1 open with its standard sequence (right).">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/research/platform-lean-house.webp" width={1600} height={1158} loading="lazy" alt="The Lean House on tigermotorslean.com with five modules, and the People module open showing lecture, podcast, lab activity, 360° video and a locked quiz" className="block h-auto w-full border border-line" />
        </Fig>
      </Section>

      <Section id="fives" n={5} title="Example: the 5S module">
        <p>{p.fiveS}</p>
        <Fig n={2} name="5s_activity.png" caption="A deviation found in the 360° lab, with a photo of the station and the question of which S was neglected first.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/research/platform-5s-activity.webp" width={1800} height={966} loading="lazy" alt="The 5S walkthrough inside a 360° view of the lab, asking which of the five S's was neglected first for a mop bucket left in the aisle" className="block h-auto w-full border border-line" />
        </Fig>
      </Section>

      <Section id="framework" n={6} title="A reusable framework">
        <p>Written so another plant or university can repeat it for a different training problem:</p>
        <Steps items={p.framework} />
      </Section>

      <Section id="results" n={7} title="Early classroom results">
        <Bullets items={p.results} />
      </Section>

      <Section id="next" n={8} title="Status and next">
        <Bullets items={p.next} />
      </Section>
    </CaseShell>
  );
}
