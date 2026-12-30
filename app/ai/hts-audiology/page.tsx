import type { Metadata } from "next";
import { Bullets, CaseShell, Fig, ResultTable, Section, Steps } from "@/components/case/CaseLayout";
import {
  caseStudy as cs,
  control,
  ctqs,
  improvements,
  next,
  pokaYoke,
  sections,
  sipoc,
  siteUrl,
  stream,
} from "@/content/cases/htsAudiology";
import { site } from "@/content/site";

const description =
  "A hearing clinic's path to care, run as a DMAIC project: value stream mapped from a Google search to a booked visit, rebuilt as a fast, accessible, bilingual website that stores no patient data, with a control plan for after launch.";

export const metadata: Metadata = {
  title: `Clinic Value Stream: DMAIC Website Rebuild, ${site.name}`,
  description,
  alternates: { canonical: "/ai/hts-audiology/" },
  openGraph: {
    title: `Clinic Value Stream: DMAIC Website Rebuild, ${site.name}`,
    description,
    url: `${site.url}/ai/hts-audiology/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function HtsAudiologyCase() {
  return (
    <CaseShell cs={cs} sections={sections}>
      <Section id="define" n={1} title="Define">
        <p>
          A patient who notices hearing loss or ringing in the ears usually starts on Google. From there the clinic&apos;s
          website has one job: get that person, often an older adult on a phone, from a question to a phone call or an
          appointment request with as little friction as possible. Dr. Melton&apos;s brief asked for exactly that: a cleaner
          site without graphics that only take up space, a page for each kind of care, the people behind the clinic, a
          tinnitus questionnaire and clear privacy language.
        </p>
        <p>I scoped it as a process, not a set of pages:</p>
        <div className="overflow-x-auto">
          <dl className="grid min-w-[28rem] grid-cols-[7rem_1fr] border-t border-ink text-[14px]">
            {sipoc.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="border-b border-line py-2.5 pr-3 font-mono text-[12px] uppercase tracking-[0.06em] text-accent">{k}</dt>
                <dd className="border-b border-line py-2.5 text-ink-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p>Then turned the voice of the customer into requirements the build had to meet:</p>
        <ResultTable rows={ctqs} head={["Patient need", "CTQ", "Requirement"]} />
        <p>
          The site:{" "}
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-accent underline-offset-4 hover:decoration-2">
            htsaudiology.com
          </a>
        </p>
      </Section>

      <Section id="measure" n={2} title="Measure">
        <p>
          Before anything replaced the old site, I recorded a baseline on 29 December 2026, while it was still live, so the
          change can be judged against it rather than remembered:
        </p>
        <Bullets
          items={[
            "Google Lighthouse on phones for the home, services, our people and contact pages: speed, accessibility, best practices and search readiness.",
            "The clinic's Google Business Profile for the six months before launch: calls, direction requests and website clicks.",
            "Unique visitors per month from the host's server logs, the same report that keeps counting after launch.",
            "Google Search Console, set up before launch so search clicks and position have a starting point.",
          ]}
        />
        <p>
          First comparison, before launch: Google Lighthouse on a phone scores the old home page 86 for accessibility
          and the rebuilt one 100. The rest of the figures go here with the results, once the new site has been live long
          enough to compare.
        </p>
      </Section>

      <Section id="analyze" n={3} title="Analyze">
        <p>
          I mapped a new patient&apos;s path as a value stream and asked, at every step, what makes them wait, search, scroll
          or give up. Phone measurements showed the old pages were slow to load and had accessibility gaps; the brief
          and the clinic&apos;s own records showed space-filling graphics and contact details that disagreed.
        </p>
        <Fig n={1} name="patient_value_stream" caption="A new patient's path to care: the waste to design out at each step (red) and the countermeasure built for it (blue).">
          <ol className="grid border-l border-t border-line sm:grid-cols-5">
            {stream.map((s, i) => (
              <li key={s.step} className="flex flex-col border-b border-r border-line">
                <p className="flex items-baseline justify-between gap-2 border-b border-line bg-ink px-3 py-2 font-mono text-[12px] uppercase tracking-[0.06em] text-bg">
                  <span>{s.step}</span>
                  <span aria-hidden className="opacity-60">{i < stream.length - 1 ? "→" : "■"}</span>
                </p>
                <p className="flex gap-2 px-3 pt-2.5 text-[13px] leading-snug text-ink-2">
                  <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 bg-[#e5484d]" />
                  <span><span className="sr-only">Waste at {s.step}: </span>{s.waste}</span>
                </p>
                <p className="mt-auto flex gap-2 px-3 pb-3 pt-2.5 text-[13px] leading-snug text-ink">
                  <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 bg-accent" />
                  <span><span className="sr-only">Countermeasure at {s.step}: </span>{s.fix}</span>
                </p>
              </li>
            ))}
          </ol>
        </Fig>
      </Section>

      <Section id="improve" n={4} title="Improve">
        <p>Each countermeasure answers a step of the value stream:</p>
        <Steps items={improvements} />
        <Fig n={2} name="booking_and_phone" caption="Computer: the booking page puts both visit prices beside the clinic's request calendar. Phone: the opening screen, before the Call and Book bar takes over.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/hts/hts-book-1200.webp"
            srcSet="/work/hts/hts-book-1200.webp 1200w, /work/hts/hts-book-2400.webp 2400w"
            sizes="(min-width: 1024px) 680px, 100vw"
            width={2400}
            height={1350}
            loading="lazy"
            alt="The Hearing & Tinnitus Solutions booking page on a computer, with a $160 hearing evaluation and a $250 hearing and tinnitus evaluation beside the appointment request calendar, and the home page on a phone"
            className="block h-auto w-full border border-line"
          />
        </Fig>
        <p>The fixes are error-proofed, so they stay fixed:</p>
        <Bullets items={pokaYoke} />
      </Section>

      <Section id="control" n={5} title="Control">
        <p>
          The clinic gets a control plan, not just a website: the same measures as the baseline, checked 30 and 90 days
          after launch.
        </p>
        <ResultTable rows={control} head={["Measure", "Source", "Check"]} />
        <Bullets items={next} />
      </Section>
    </CaseShell>
  );
}
