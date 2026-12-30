"use client";

import { useEffect, useState } from "react";

// The pinned column's section list; the section being read is marked.
export function SectionIndex({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = innerHeight * 0.35;
      let id = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) id = s.id;
      }
      setActive(id);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", on, { passive: true });
    return () => {
      removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [sections]);
  return (
    <nav aria-label="On this page">
      {/* two columns, read down: 01-04 left, 05-08 right */}
      <ol className="grid grid-flow-col grid-cols-2 gap-x-4 gap-y-1" style={{ gridTemplateRows: `repeat(${Math.ceil(sections.length / 2)}, auto)` }}>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className={`flex items-center gap-2 font-mono text-[12px] transition-colors ${active === s.id ? "text-ink" : "text-ink-3 hover:text-ink-2"}`}
            >
              <span aria-hidden className={`h-1.5 w-1.5 ${active === s.id ? "bg-accent" : "bg-transparent"}`} />
              0{i + 1} — {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
