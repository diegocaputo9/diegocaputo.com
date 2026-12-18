"use client";

import { ArrowCounterClockwise, Pause, Play } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { Line } from "@/content/cases/legoInspector";

type Chapter = { title: string; tag: string; lines: Line[] };

// A terminal that types out recorded commands and prints their recorded output,
// chapter by chapter. It starts when it scrolls into view; reduced motion shows
// every chapter finished. Not a screen recording: the text is the real output.
export function TerminalReplay({ chapters, note }: { chapters: Chapter[]; note: string }) {
  const [ch, setCh] = useState(0);
  const [line, setLine] = useState(0); // lines fully shown in this chapter
  const [chars, setChars] = useState(0); // characters typed of the current command
  const [playing, setPlaying] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  // start once in view (or show everything when motion is reduced)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => {
        setCh(chapters.length - 1);
        setLine(chapters[chapters.length - 1].lines.length);
      }, 0);
      return () => clearTimeout(t);
    }
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        setPlaying(true);
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [chapters]);

  // the typing clock
  useEffect(() => {
    if (!playing) return;
    const lines = chapters[ch].lines;
    let t: number;
    if (line < lines.length) {
      const cur = lines[line];
      if (cur.kind === "cmd" && chars < cur.text.length) {
        t = window.setTimeout(() => setChars((c) => c + 1), 14 + Math.random() * 22);
      } else {
        t = window.setTimeout(() => {
          setLine((l) => l + 1);
          setChars(0);
        }, cur.kind === "cmd" ? 380 : 260);
      }
    } else if (ch < chapters.length - 1) {
      t = window.setTimeout(() => {
        setCh((c) => c + 1);
        setLine(0);
        setChars(0);
      }, 1800);
    } else {
      t = window.setTimeout(() => setPlaying(false), 0);
    }
    return () => clearTimeout(t);
  }, [playing, ch, line, chars, chapters]);

  const go = (i: number) => {
    setCh(i);
    setLine(0);
    setChars(0);
    setPlaying(true);
  };
  const done = ch === chapters.length - 1 && line >= chapters[ch].lines.length;
  const lines = chapters[ch].lines;

  return (
    <div ref={host} className="overflow-hidden border border-line bg-[var(--bg-2)]">
      {/* chapter bar */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2">
        <div role="tablist" aria-label="Replay chapters" className="flex flex-wrap gap-1">
          {chapters.map((c, i) => (
            <button
              key={c.title}
              role="tab"
              aria-selected={i === ch}
              onClick={() => go(i)}
              className={`px-2 py-1 font-mono text-[11px] transition-colors ${i === ch ? "bg-ink text-bg" : "text-ink-3 hover:text-ink"}`}
            >
              {i + 1} · {c.title}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="hidden font-mono text-[11px] text-ink-3 sm:inline">{chapters[ch].tag}</span>
          <button
            type="button"
            aria-label={done ? "Replay" : playing ? "Pause" : "Play"}
            onClick={() => (done ? go(0) : setPlaying((p) => !p))}
            className="grid h-7 w-7 place-items-center text-ink-2 transition-colors hover:text-accent"
          >
            {done ? <ArrowCounterClockwise size={15} /> : playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
        </div>
      </div>
      {/* screen */}
      <pre aria-live="off" className="h-[300px] overflow-hidden whitespace-pre-wrap break-words p-4 font-mono text-[12px] leading-[1.65] text-ink-2 sm:h-[280px] md:text-[12.5px]">
        {lines.slice(0, line + 1).map((l, i) => {
          const shown = i < line ? l.text : l.kind === "cmd" ? l.text.slice(0, chars) : null;
          if (shown === null) return null;
          const typing = i === line && l.kind === "cmd";
          return (
            <div key={i} className={l.kind === "fail" ? "text-[#e5484d]" : l.kind === "ok" ? "text-[#30a46c]" : l.kind === "note" ? "text-ink-3" : l.kind === "cmd" ? "text-ink" : ""}>
              {l.kind === "cmd" && <span className="select-none text-accent">$ </span>}
              {shown}
              {typing && <span aria-hidden className="ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-pulse bg-ink" />}
            </div>
          );
        })}
      </pre>
      {/* full text for screen readers */}
      <div className="sr-only">
        {chapters.map((c) => (
          <div key={c.title}>
            <p>{c.title}</p>
            {c.lines.map((l, i) => <p key={i}>{l.kind === "cmd" ? `$ ${l.text}` : l.text}</p>)}
          </div>
        ))}
      </div>
      <p className="border-t border-line px-3 py-2 font-mono text-[10.5px] text-ink-3">{note}</p>
    </div>
  );
}
