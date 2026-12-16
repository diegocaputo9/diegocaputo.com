import type { CSSProperties } from "react";
import { HeroCaret } from "./HeroCaret";

// The hero statement, typed out on the first visit (see the "Home intro" block
// in globals.css). Every character is its own span with its own delay, worked
// out here at build time, so the typing runs on CSS alone and starts before any
// JavaScript loads. The rhythm is uneven on purpose, like a person typing: a
// small fixed jitter per letter, a breath after the comma. A caret rides on the
// letter being typed (HeroCaret), blinks at the end and becomes the closing quote mark; a
// hand-drawn line then underlines "AI".
//
// The heading's aria-label gives screen readers the sentence in one piece, so it
// isn't read out letter by letter; search engines read the letters as one line.

const START = 440; // ms of blank page before the first letter
const BASE = 22; // ms per letter
const JITTER = 20; // up to this much extra per letter
const COMMA = 210; // pause after a comma

// fixed pseudo-random 0..1, so every visit types with the same rhythm
const rand = (i: number) => ((Math.sin(i * 12.9898 + 4.1414) * 43758.5453) % 1 + 1) % 1;

export function typingTimes(text: string) {
  const at: number[] = [];
  let t = START;
  for (let i = 0; i < text.length; i++) {
    at.push(Math.round(t));
    t += BASE + rand(i) * JITTER;
    if (text[i] === ",") t += COMMA;
    if (text[i] === " ") t += 8;
  }
  return { at, end: Math.round(t) };
}

const v = (o: Record<string, string | number>) => o as CSSProperties;

export function HeroTitle({ text, className = "" }: { text: string; className?: string }) {
  const { at, end } = typingTimes(text);
  // the word that gets the hand-drawn underline
  const mark = text.lastIndexOf("AI");

  const chars = (from: number, to: number) =>
    Array.from(text.slice(from, to), (c, k) => {
      const i = from + k;
      const next = i + 1 < text.length ? at[i + 1] : end;
      const last = i === text.length - 1;
      return (
        <span
          key={i}
          className={last ? "tc tc-last" : "tc"}
          style={v({ "--td": `${at[i]}ms`, "--tw": `${next - at[i]}ms` })}
        >
          {c}
        </span>
      );
    });

  return (
    <h1 aria-label={text} className={`hero-quote relative ${className}`} style={v({ "--t-end": `${end}ms` })}>
      <span>
        <span aria-hidden className="tq tq-open text-ink-3/60" style={v({ "--tw": `${at[0] - START + 260}ms` })}>
          “
        </span>
        {mark >= 0 ? (
          <>
            {chars(0, mark)}
            <span className="tq-mark relative whitespace-nowrap">
              {chars(mark, mark + 2)}
              <svg
                aria-hidden
                viewBox="0 0 100 12"
                preserveAspectRatio="none"
                className="tq-squiggle pointer-events-none absolute -bottom-[0.12em] -left-[6%] h-[0.22em] w-[112%] overflow-visible text-accent"
              >
                <path
                  d="M2 8.5 C 16 4, 30 10.5, 46 6.5 S 78 3.5, 98 6"
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </span>
            {chars(mark + 2, text.length)}
          </>
        ) : (
          chars(0, text.length)
        )}
        <span aria-hidden className="tq tq-close text-ink-3/60">”</span>
      </span>
      <HeroCaret />
    </h1>
  );
}
