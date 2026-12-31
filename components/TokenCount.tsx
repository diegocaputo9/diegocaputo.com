import { TerminalWindow } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import tokens from "@/content/tokens.json";

// Hero card line: every Claude Code and Codex token Diego has used, from
// content/tokens.json (npm run tokens counts the local logs and rewrites it).
const short = (n: number) =>
  n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n.toLocaleString("en-US");

export function TokenCount({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const when = new Date(`${tokens.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return (
    <p
      className={`flex items-start gap-1.5 text-sm text-ink-2 ${className}`}
      style={style}
      title={`${tokens.total.toLocaleString("en-US")} tokens as of ${when}`}
    >
      <TerminalWindow size={16} className="mt-[2px] shrink-0 text-ink-3" aria-hidden />
      <span className="leading-snug">
        <span className="font-semibold tabular-nums text-ink">~{short(tokens.total)}</span> tokens
        <span className="block text-[12px] text-ink-3">Claude Code and Codex</span>
      </span>
    </p>
  );
}
