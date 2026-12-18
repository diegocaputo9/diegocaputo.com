import type { Metadata } from "next";
import { Bullets, CaseShell, Fig, ResultTable, Section, Steps } from "@/components/case/CaseLayout";
import { caseStudy as cs, layers, limits, method, sections, targets } from "@/content/cases/chapterCore";
import { site } from "@/content/site";

const description =
  "ChapterCore: a systems-engineered operations platform for student organizations, from stakeholder analysis and an OV-1 to a working prototype and a V-model validation plan. First place, INCOSE Systems Showdown 2026.";

export const metadata: Metadata = {
  title: `ChapterCore: Systems Engineering Case Study, ${site.name}`,
  description,
  alternates: { canonical: "/ai/chaptercore/" },
  openGraph: {
    title: `ChapterCore: Systems Engineering Case Study, ${site.name}`,
    description,
    url: `${site.url}/ai/chaptercore/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function ChapterCoreCase() {
  return (
    <CaseShell cs={cs} sections={sections}>
      <Section id="problem" n={1} title="Problem">
        <p>
          Auburn has more than 550 student organizations, and every one turns its leadership over every year. Running a
          chapter means budgets, deadlines, national filings, room bookings and industry contacts, but none of it lives in
          one place. When officers graduate, the documents on their laptops and the procedures in their heads go with
          them, and the new board spends weeks rediscovering what should already exist. Members, meanwhile, have no
          visible reason to keep showing up.
        </p>
      </Section>

      <Section id="approach" n={2} title="Approach">
        <p>I treated it as a systems engineering problem, following the INCOSE handbook:</p>
        <Steps items={method} />
        <Fig n={1} name="system_decomposition" caption="The to-be system: two layers, eight modules, and one measurable outcome for each.">
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            {layers.map((l) => (
              <div key={l.name} className="border border-line">
                <p className="flex items-baseline justify-between gap-2 border-b border-line px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em]">
                  <span className="text-ink">{l.name}</span>
                  <span className="text-ink-3">{l.who}</span>
                </p>
                <ul className={`grid ${l.modules.length > 2 ? "sm:grid-cols-2" : ""}`}>
                  {l.modules.map(([m, o]) => (
                    <li key={m} className="border-b border-line px-3 py-2.5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                      <p className="text-[14px] font-semibold text-ink">{m}</p>
                      <p className="font-mono text-[11.5px] text-accent">→ {o}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-3 border border-dashed border-line px-3 py-2 text-center font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
            Shared data layer: role-based access · audit trail · real-time sync · Auburn SSO
          </p>
        </Fig>
        <p>
          Members earn points for taking part: 5 for presenting, 3 for volunteering, 1 for attending and 2 more for a
          competition win, across four tiers (Member, Bronze, Silver, Gold), each with a real reward.
        </p>
      </Section>

      <Section id="prototype" n={3} title="Prototype">
        <p>
          The pitch ended with a QR code, so the room could open a working prototype on their own phones, as a member or
          as an officer: check in to an event, watch the leaderboard move, then switch to the officer dashboard with
          compliance, documents, funding and room bookings.
        </p>
        <Fig n={2} name="prototype.png" caption="Member home, check-in (+1 point), live leaderboard, officer dashboard and the document library kept across years. Sample data.">
          <div className="overflow-x-auto border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/work/chaptercore/prototype.webp" width={2006} height={844} loading="lazy" alt="Five ChapterCore phone screens: member home, check-in confirmation, leaderboard, officer dashboard with 72% compliance, and the document library" className="block h-auto w-full min-w-[40rem]" />
          </div>
        </Fig>
        <Fig n={3} name="showdown.jpg" caption="Presenting ChapterCore to the judges, INCOSE Systems Showdown, 23 March 2026.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/chaptercore-showdown-wide-1600.webp" width={1600} height={1067} loading="lazy" alt="Diego Caputo presenting ChapterCore to the judges and audience at the INCOSE Systems Showdown" className="block h-auto w-full border border-line" />
        </Fig>
      </Section>

      <Section id="validation" n={4} title="Validation plan">
        <p>
          Following the V-model, every requirement has a test on the way back up. The pilot plan is one semester with
          2-3 chapters: measure a baseline first, track usage and deadlines weekly, then compare. ChapterCore works if
          four numbers move:
        </p>
        <ResultTable rows={targets} head={["Measure", "Target", "How"]} />
      </Section>

      <Section id="next" n={5} title="Limits and next">
        <Bullets items={limits} />
      </Section>
    </CaseShell>
  );
}
