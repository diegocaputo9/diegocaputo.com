import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { HomeLink } from "./HomeLink";
import { Reveal } from "./Reveal";

// The top of every tab page, so they all open the same way: "Home" in the
// same spot, a big display word, then the page title at the same height.
// Same sizes and spacing as the AI / Operations / Teaching headers
// (TrackHeader in Tracks.tsx); long words shrink on phones so they fit.
export function PageHeader({
  word,
  title,
  intro,
  children,
}: {
  word: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  const long = word.length > 5;
  return (
    <>
      <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
        <HomeLink fallback="/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
          <ArrowLeft size={14} />
          Home
        </HomeLink>
      </div>
      <header className="mx-auto max-w-page px-5 pt-10 md:px-8 md:pt-14">
        <Reveal>
          {/* a long word shrinks inside a full-size line, so the title still lands at the same height */}
          <p
            aria-hidden
            className={`num text-ink ${long ? "text-[120px] md:text-[200px] xl:text-[240px] [&>span]:text-[min(1em,21vw)] md:[&>span]:text-[min(1em,22vw)]" : "text-[120px] md:text-[200px] xl:text-[240px]"}`}
          >
            {long ? <span>{word}</span> : word}
          </p>
          <h1 className="mt-4 max-w-[24ch] text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink md:text-[44px]">{title}</h1>
          {intro && <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">{intro}</p>}
        </Reveal>
        {children}
      </header>
    </>
  );
}
