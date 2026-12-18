"use client";

import { CaretDown, FileText } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

// The Résumé button: a small chooser of the three versions. Each link is a PDF,
// so the global PdfViewer opens it in the page (with its own Open PDF button).
export function ResumeMenu() {
  const [open, setOpen] = useState(false);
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

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="resume-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 border border-line px-3 py-[7px] text-[14px] text-ink transition-colors hover:border-ink-3"
      >
        <FileText size={15} className="text-accent" aria-hidden />
        Résumé
        <CaretDown size={11} aria-hidden className={`text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id="resume-menu" className="nav-bar absolute right-0 top-[calc(100%+8px)] z-50 w-[260px] border border-line p-1.5 shadow-[0_12px_32px_-12px_rgba(24,24,27,0.25)]">
          <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">Same facts, three emphases</p>
          <ul>
            {site.resumes.map((r) => (
              <li key={r.id}>
                <a
                  href={r.href}
                  data-pdf-title={`Diego Caputo, ${r.label}`}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline justify-between gap-3 px-2.5 py-2 transition-colors hover:bg-[var(--grid)]"
                >
                  <span className="text-[14px] text-ink">{r.label}</span>
                  <span className="font-mono text-[10.5px] text-ink-3">{r.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
