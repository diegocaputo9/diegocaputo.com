import { speaking } from "@/content/site";
import { Pareto } from "./Blueprint";
import { InviteForm } from "./InviteForm";
import { LessonBanner } from "./LessonBanner";
import { PhoneText } from "./PhoneText";
import { Reveal } from "./Reveal";
import { SpeakingPhotos } from "./SpeakingPhotos";

// Two photos, wide + tall-cropped, so the band reads as one composition.
export function Speaking() {
  return (
    <section id="speaking" className="mx-auto max-w-[1274px] px-5 pb-4 pt-14 md:px-8 md:pb-8 md:pt-16">
      {/* drafting rule: draws across as the section scrolls in */}
      <div aria-hidden className="sheet-rule mb-8 md:mb-10" />
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <Reveal>
          <h2 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">{speaking.title}</h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-2"><PhoneText short={speaking.ledeShort}>{speaking.lede}</PhoneText></p>
        </Reveal>
        <div className="relative max-md:hidden">
          <Pareto className="pointer-events-none absolute bottom-[calc(100%+52px)] left-1/2 -z-10 hidden w-[150px] -translate-x-[70%] md:block" />
          <Reveal delay={0.06}>
            <InviteForm label={speaking.cta.label} />
          </Reveal>
        </div>
      </div>

      <SpeakingPhotos
        overlay={
          <InviteForm label={speaking.cta.label} look="photo" />
        }
      />

      {/* a lesson visitors can run themselves, folded into a banner */}
      {/* the banner and the lesson it opens run as wide as the Get in touch card */}
      <Reveal delay={0.1} className="min-[1360px]:-mx-[43px]">
        <LessonBanner />
      </Reveal>
    </section>
  );
}
