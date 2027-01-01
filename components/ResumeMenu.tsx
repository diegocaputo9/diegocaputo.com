"use client";

import { CaretDown, FileText } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { site } from "@/content/site";

// The Résumé button: a small chooser of the three versions. Each link is a PDF,
// so the global PdfViewer opens it in the page (with its own Open PDF button).
// variant: "nav" the framed top bar button; "hero" the quiet underlined link beside
// the hero buttons; "card" the small link in the profile card on phones.
type Variant = "nav" | "hero" | "card";

export function ResumeMenu({ variant = "nav", className = "", style }: { variant?: Variant; className?: string; style?: CSSProperties }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const caret = <CaretDown size={11} aria-hidden className={`text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} />;
  const common = {
    ref: button,
    type: "button" as const,
    "aria-expanded": open,
    "aria-controls": id,
    "aria-haspopup": "true" as const,
    onClick: () => setOpen((o) => !o),
  };

  return (
    <div ref={box} className={`relative ${className}`} style={style}>
      {variant === "nav" && (
        <button {...common} className="flex items-center gap-1.5 border border-line px-3 py-[7px] text-[14px] text-ink transition-colors hover:border-ink-3">
          <FileText size={15} className="text-accent" aria-hidden />
          Résumé
          {caret}
        </button>
      )}
      {variant === "hero" && (
        <button {...common} className="group inline-flex h-12 items-center gap-1.5 px-2 text-[15px] font-medium text-ink-2 transition-colors hover:text-ink">
          <FileText size={17} aria-hidden className={`transition-colors group-hover:text-accent ${open ? "text-accent" : "text-ink-3"}`} />
          <span data-dot="underline" data-dot-gate="0.3" data-dot-dwell="1150" className="underline decoration-ink-3/40 decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-accent">
            Résumé
          </span>
          {caret}
        </button>
      )}
      {variant === "card" && (
        <button {...common} className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-ink">
          <FileText size={16} aria-hidden className="text-ink-3 transition-colors group-hover:text-accent" />
          <span className="underline decoration-ink-3/40 decoration-1 underline-offset-[5px]">Résumé</span>
          {caret}
        </button>
      )}
      {open && (
        <div
          id={id}
          /* in the hero the panel sits inside animated (filtered) blocks, where a
             backdrop blur can't see the page behind it, so it gets a solid fill */
          className={`${variant === "nav" ? "nav-bar" : "bg-bg"} absolute top-[calc(100%+8px)] z-50 w-[min(300px,calc(100vw-32px))] text-left ${variant === "hero" ? "left-0" : "right-0"} border border-line p-1.5 shadow-[0_12px_32px_-12px_rgba(24,24,27,0.25)]`}
        >
          <p className="px-2.5 pb-1.5 pt-1 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-3">Same facts, three emphases</p>
          <ul>
            {site.resumes.map((r) => (
              <li key={r.id}>
                <a
                  href={r.href}
                  data-pdf-title={`Diego Caputo, ${r.label}`}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline justify-between gap-3 px-2.5 py-2 transition-colors hover:bg-[var(--grid)]"
                >
                  <span className="whitespace-nowrap text-[14px] text-ink">{r.label}</span>
                  <span className="whitespace-nowrap font-mono text-[12px] text-ink-3">{r.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
