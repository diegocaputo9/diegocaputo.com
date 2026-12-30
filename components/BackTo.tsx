"use client";

import { ArrowLeft, ArrowUpLeft } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { cameFrom } from "./routeStack";

// Back links on detail pages (a project, a paper, a work page). If the
// visitor came here from another page of the site, the link names that page
// ("Teaching", "Research", "Home") and goes back in history, so they land
// where they were reading. Opened directly (a shared link, a search result),
// it falls back to the page's usual parent.

// Names of the pages a visitor can come back to.
const NAMES: Record<string, string> = {
  "/": "Home",
  "/ai/": "AI",
  "/operations/": "Operations",
  "/teaching/": "Teaching",
  "/research/": "Research",
  "/experience/": "Experience",
  "/outside/": "Outside the lab",
  "/contact/": "Let's talk",
  "/work/": "Selected work",
  "/news/": "News",
  "/certificates/": "Certificates",
  "/work/tiger-motors/": "Tiger Motors",
  "/ai/vision-aoi/": "Vision AOI",
  "/ai/digital-kanban/": "Digital Kanban",
  "/ai/chaptercore/": "ChapterCore",
  "/ai/ai-agent/": "AI agent",
  "/ai/hts-audiology/": "Clinic value stream",
  "/research/opex-framework/": "OpEx framework",
  "/research/lean-training-review/": "Lean training review",
  "/research/tiger-motors-platform/": "Platform paper",
};

type Target = { href: string; label: string; back: boolean };

function useBackTarget(fallback: { href: string; label: string }): Target {
  const [t, setT] = useState<Target>({ ...fallback, back: false });
  useEffect(() => {
    const prev = cameFrom();
    // read after mount: the server render cannot know where the visitor came from
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (prev && NAMES[prev]) setT({ href: prev, label: NAMES[prev], back: true });
  }, []);
  return t;
}

function useGo(t: Target) {
  const router = useRouter();
  return (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!t.back || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.back();
  };
}

// The small "← Teaching" link at the top of a detail page.
export function BackTo({ fallback, className }: { fallback: { href: string; label: string }; className?: string }) {
  const t = useBackTarget(fallback);
  const go = useGo(t);
  return (
    <Link
      href={t.href}
      onClick={go}
      className={className ?? "inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink"}
    >
      <ArrowLeft size={14} />
      {t.label}
    </Link>
  );
}

// The framed button at the end of a detail page: the page the visitor came
// from, or the site name (home) when opened directly.
export function BackButton({ fallback = "/" }: { fallback?: string }) {
  const t = useBackTarget({ href: fallback, label: site.name });
  const go = useGo(t);
  return (
    <div className="mx-auto flex max-w-page justify-center px-5 pb-6 pt-16 md:px-8 md:pt-20">
      <Link
        href={t.href}
        onClick={go}
        style={{ "--nudge": "-2px -2px" } as React.CSSProperties}
        className="btn btn-frame font-semibold tracking-tight"
      >
        <ArrowUpLeft size={15} className="text-ink-3" />
        {t.back ? `Back to ${t.label}` : site.name}
        {!t.back && <span className="sr-only">Back to the home page</span>}
      </Link>
    </div>
  );
}
