import type { Metadata } from "next";
import { Bullets, CaseShell, Fig, ResultTable, Section, Steps } from "@/components/case/CaseLayout";
import { caseStudy as cs, chain, disruptions, limits, ocap, results, sections } from "@/content/cases/digitalKanban";
import { site } from "@/content/site";

const description =
  "Digital Heijunka and Kanban for a mixed-model learning factory: leveled releases, pull signals between stations, live OEE and a paper-kanban OCAP for when the system goes down. 47 of 47 demand mixes verified.";

export const metadata: Metadata = {
  title: `Digital Kanban: Heijunka, Pull and Live OEE, ${site.name}`,
  description,
  alternates: { canonical: "/ai/digital-kanban/" },
  openGraph: {
    title: `Digital Kanban: Heijunka, Pull and Live OEE, ${site.name}`,
    description,
    url: `${site.url}/ai/digital-kanban/`,
    type: "article",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

const img = "/work/kanban";

export default function DigitalKanbanCase() {
  return (
    <CaseShell cs={cs} sections={sections}>
      <Section id="problem" n={1} title="Problem">
        <p>
          The Tiger Motors learning factory teaches Toyota- and Honda-style production: a leveled schedule, pull between
          cells and supermarkets. Run on paper alone, the signals are hard to see while they happen, and the numbers that
          show whether the line is healthy (how far behind takt, how much downtime, how many defects) only appear after
          the run, if someone tallies them. I wanted every operator to see their next job against takt, and the
          instructor to see OEE build up live, without giving up the paper system the line falls back on.
        </p>
      </Section>

      <Section id="approach" n={2} title="Approach">
        <p>
          One shared production state lives in the database, and every screen is a view of it. The database, not the
          tablets, enforces the pull chain, so a station can only build what downstream has asked for:
        </p>
        <Steps items={chain} />
        <Fig n={1} name="run.mp4" caption="A recorded run: the instructor starts it, the heijunka releases a packet, station screens show which model to build against takt, and the Live OEE board fills in.">
          <video
            src={`${img}/heijunka-kanban-loop.mp4`}
            poster={`${img}/heijunka-kanban-poster.webp`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Screen recording of a Digital Heijunka and Kanban run"
            className="block h-auto w-full border border-line"
          />
        </Fig>
        <div className="!mt-8 grid gap-4 sm:grid-cols-2">
          <Fig n={2} name="station_11.png" caption="Station 11, the pacemaker: the model to build, the time left against takt and the queue.">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${img}/station11.webp`} width={1280} height={800} loading="lazy" alt="Station 11 screen: Model T, 13 completed, 0:12 allowance left, Complete / Next button" className="block h-auto w-full border border-line" />
          </Fig>
          <Fig n={3} name="live_oee.png" caption="Live OEE: availability, performance and quality, production against target and the Station 15 quality log.">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${img}/live-oee.webp`} width={1280} height={800} loading="lazy" alt="Live OEE tab: OEE 79%, availability 95%, performance 90%, quality 92%, production against target chart" className="block h-auto w-full border border-line" />
          </Fig>
        </div>
        <p>
          The instructor can also plan a run from takt: takt time = cycle time ÷ OEE, and the number of orders is the
          run time ÷ takt, rounded down so the line is never scheduled to overproduce.
        </p>
      </Section>

      <Section id="result" n={3} title="Verification">
        <ResultTable rows={results} />
        <Fig n={4} name="heijunka.png" caption="The heijunka view: 30 cars in packets of six, each card marked released or completed at Station 11.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${img}/heijunka.webp`} width={1280} height={800} loading="lazy" alt="Heijunka schedule: batches of Model A and Model T cards with released and completed marks" className="block h-auto w-full border border-line" />
        </Fig>
      </Section>

      <Section id="disruption" n={4} title="When it goes down">
        <p>
          A real plant can&apos;t stop because a screen did. The instructor can trigger three disruptions, and each one is
          measured, not just shown:
        </p>
        <Bullets items={disruptions} />
        <Fig n={5} name="ransomware_drill.png" caption="Before and during the ransomware drill on Station 6. It is a training simulation: no files are touched.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${img}/drill.webp`} width={1600} height={555} loading="lazy" alt="Station 6 screen during normal production beside the same screen locked by the simulated ransomware drill" className="block h-auto w-full border border-line" />
        </Fig>
        <p>
          I wrote the procedure for that moment: an SOP and a three-sheet OCAP (out-of-control action plan) that move the
          line to paper kanban with the same demand, mix and deadline:
        </p>
        <Steps items={ocap} />
      </Section>

      <Section id="next" n={5} title="Limits and next">
        <Bullets items={limits} />
      </Section>
    </CaseShell>
  );
}
