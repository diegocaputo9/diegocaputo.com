import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { site } from "@/content/site";

// Under the hero buttons: the roles Diego is looking for, as one framed line
// that opens the Let's talk page (/contact/). On the first visit it joins the
// hero's loading sequence right after the buttons (globals.css, .intro-looking).
// Under it, a quieter line for website work, opening the form with "Website project" chosen.
export function LookingFor({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <Link
        href="/contact/"
        className="intro-looking group flex max-w-[560px] items-start gap-3 border border-ink/70 px-4 py-3 font-mono text-[12.5px] leading-[1.6] text-ink transition-colors hover:border-accent hover:bg-accent/[0.05]"
      >
        <span aria-hidden className="intro-looking-dot mt-[0.45em] h-2 w-2 shrink-0 bg-accent" />
        <span>
          {site.lookingFor}
          <ArrowRight size={13} aria-hidden className="ml-1.5 inline-block align-[-2px] transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
      <Link
        href="/contact/?reason=website"
        className="intro-looking group mt-2.5 flex max-w-[560px] items-start gap-3 px-4 font-mono text-[12px] leading-[1.6] text-ink-2 transition-colors hover:text-ink"
      >
        <span aria-hidden className="mt-[0.5em] h-2 w-2 shrink-0 border border-ink-3 transition-colors group-hover:border-accent" />
        <span>
          {site.alsoOffer}
          <ArrowRight size={12} aria-hidden className="ml-1.5 inline-block align-[-2px] transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </div>
  );
}
