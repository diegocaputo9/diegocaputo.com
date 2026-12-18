import type { Metadata } from "next";
import { Bullets, CaseShell, Fig, Section, Steps } from "@/components/case/CaseLayout";
import { caseStudy as cs, flow, limits, loop, sections, terms } from "@/content/cases/aiAgent";
import { site } from "@/content/site";

const description =
  "How the assistant on diegocaputo.com works: retrieval-augmented generation with BM25, tool calling on an open Gemma model, streaming on Cloudflare Workers, and a feedback loop that fills its gaps.";

export const metadata: Metadata = {
  title: `AI Agent: RAG, Tool Calling and Serverless LLM, ${site.name}`,
  description,
  alternates: { canonical: "/ai/ai-agent/" },
  openGraph: {
    title: `AI Agent: RAG, Tool Calling and Serverless LLM, ${site.name}`,
    description,
    url: `${site.url}/ai/ai-agent/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function AiAgentProject() {
  return (
    <CaseShell cs={cs} sections={sections}>
      <Section id="problem" n={1} title="Problem">
        <p>
          A personal site is a lot to read. A recruiter wants one answer (has he led a team, what has he published, can
          he start in May) and a friend wants to know his favorite food. A generic chatbot would make things up about
          me. I wanted an assistant that only states facts I&apos;ve published, says when it&apos;s inferring, checks
          live sources when they matter, and tells me what it couldn&apos;t answer.
        </p>
      </Section>

      <Section id="how" n={2} title="How a question is answered">
        <Steps items={flow} />
        <Fig n={1} name="ask_about_diego.png" caption="A real question. Left: the agent decided to check the live ORCID record and shows that step. Right: the answer it wrote from what it found.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/assistant-agent.webp" width={2400} height={1600} loading="lazy" alt="The Ask about Diego chat checking the ORCID record, then answering with Diego's manuscripts and their venues" className="block h-auto w-full border border-line" />
        </Fig>
      </Section>

      <Section id="terms" n={3} title="The terms, in plain words">
        <p>The vocabulary of this build, and what each piece means here:</p>
        <dl className="divide-y divide-line border-y border-line">
          {terms.map(([t, d]) => (
            <div key={t} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
              <dt className="font-mono text-[12.5px] leading-[1.6] text-ink">{t}</dt>
              <dd className="text-[15px] leading-relaxed">{d}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="loop" n={4} title="How it gets better">
        <Bullets items={loop} />
      </Section>

      <Section id="next" n={5} title="Limits and next">
        <Bullets items={limits} tone="red" />
      </Section>
    </CaseShell>
  );
}
