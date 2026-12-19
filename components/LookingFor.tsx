import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { site } from "@/content/site";

// Under the hero buttons: the roles Diego is looking for, as one framed line
// that opens the Let's talk page (/contact/). On the first visit it joins the
// hero's loading sequence right after the buttons (globals.css, .intro-looking).
export function LookingFor({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/contact/"
      className={`intro-looking group flex max-w-[560px] items-start gap-3 border border-ink/70 px-4 py-3 font-mono text-[12.5px] leading-[1.6] text-ink transition-colors hover:border-accent hover:bg-accent/[0.05] ${className}`}
    >
      <span aria-hidden className="intro-looking-dot mt-[0.45em] h-2 w-2 shrink-0 bg-accent" />
      <span>
        {site.lookingFor}
        <ArrowRight size={13} aria-hidden className="ml-1.5 inline-block align-[-2px] transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
