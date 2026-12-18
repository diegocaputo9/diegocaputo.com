"use client";

import { useState } from "react";

type Case = { img: string; group: string; label: string; verdict: string; ms: number; note: string };

// Pick a test case, see the picture the inspector produced for it and its verdict.
export function CasePicker({ cases, base }: { cases: Case[]; base: string }) {
  const [i, setI] = useState(4);
  const c = cases[i];
  const groups = [...new Set(cases.map((x) => x.group))];
  return (
    <div className="grid border border-line md:grid-cols-[minmax(0,15rem)_1fr]">
      <div className="border-b border-line p-3 md:border-b-0 md:border-r">
        {groups.map((g) => (
          <div key={g} className="mb-3 last:mb-0">
            <p className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">{g}</p>
            <div role="radiogroup" aria-label={g} className="flex flex-wrap gap-1 md:flex-col md:gap-0">
              {cases.map((x, k) =>
                x.group !== g ? null : (
                  <button
                    key={x.img}
                    role="radio"
                    aria-checked={k === i}
                    onClick={() => setI(k)}
                    className={`flex items-center gap-2 px-2 py-1.5 text-left text-[13px] leading-snug transition-colors ${
                      k === i ? "bg-ink text-bg" : "text-ink-2 hover:bg-[var(--grid)] hover:text-ink"
                    }`}
                  >
                    <span aria-hidden className={`h-1.5 w-1.5 shrink-0 ${x.verdict === "PASS" ? "bg-[#30a46c]" : "bg-[#e5484d]"}`} />
                    {x.label}
                  </button>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={c.img}
          src={`${base}/${c.img}.webp`}
          width={726}
          height={606}
          alt={`Inspector output for "${c.label}": ${c.verdict}. ${c.note}`}
          className="block h-auto w-full bg-white"
        />
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line px-4 py-3">
          <span className={`px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white ${c.verdict === "PASS" ? "bg-[#30a46c]" : "bg-[#e5484d]"}`}>{c.verdict}</span>
          <span className="font-mono text-[11px] text-ink-3">{c.ms} ms</span>
          <p className="w-full text-[14px] leading-snug text-ink-2">{c.note}</p>
        </div>
      </div>
    </div>
  );
}
