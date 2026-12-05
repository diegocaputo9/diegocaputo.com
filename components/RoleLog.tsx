"use client";

import { useRef } from "react";
import { X } from "@phosphor-icons/react";
import type { RoleLog as Log } from "@/content/site";
import { setDialogOrigin } from "./dialogOrigin";

// A quiet text link at the end of a role's details; opens the full running log in a pop-up.
export function RoleLog({ log }: { log: Log }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = (e: React.MouseEvent<HTMLElement>) => {
    setDialogOrigin(dialog.current, e.currentTarget);
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => dialog.current?.close();
  const count = log.terms.reduce((n, t) => n + t.items.length, 0);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="mt-1 text-[13px] text-ink-3 underline decoration-line decoration-1 underline-offset-4 transition-colors hover:text-ink-2 hover:decoration-ink-3"
      >
        {log.label}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="role-log-title"
        onClose={() => (document.documentElement.style.overflow = "")}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="press-dialog m-auto w-[min(640px,calc(calc(100*var(--vw))-24px))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="glass glass-strong max-h-[calc(calc(100*var(--dvh))-24px)] overflow-y-auto overscroll-contain rounded-card p-5 text-left text-ink sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="role-log-title" className="text-2xl font-semibold tracking-tight">
                {log.title}
              </h2>
              <p className="mt-1 max-w-[52ch] text-[14px] leading-relaxed text-ink-2">{log.intro}</p>
              <p className="mt-2 font-mono text-[12px] text-ink-3">
                {count} entries · {log.terms.length} terms
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              autoFocus
              className="grid h-9 w-9 shrink-0 place-items-center rounded-ctl text-ink-2 transition-[color,background-color,scale] hover:bg-ink/5 hover:text-ink active:scale-[0.97]"
            >
              <X size={18} />
            </button>
          </div>

          <ol className="mt-6">
            {log.terms.map((t) => (
              <li key={t.term} className="grid gap-2 border-t border-line py-4 sm:grid-cols-[112px_1fr] sm:gap-6">
                <h3 className="font-mono text-[12px] leading-6 text-ink-3">{t.term}</h3>
                <ul className="space-y-1.5">
                  {t.items.map((it) => (
                    <li key={it} className="relative pl-4 text-[14px] leading-relaxed text-ink-2">
                      <span aria-hidden className="absolute left-0 top-[10px] h-px w-2 bg-ink-3" />
                      {it}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
