"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, CalendarBlank, Sparkle, X } from "@phosphor-icons/react";
import { site } from "@/content/site";

// CLASSIC "Ask about Diego" (one-shot answers from /chat), kept as it was before
// the agent. Switch with site.chatMode in content/site.ts.
// "Ask about Diego": a floating launcher and chat panel. Answers stream from the
// Cloudflare Worker in chatbot/worker, which only knows public/ask/knowledge.json
// (this site's content, the résumé and chatbot/facts.md).

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

const SUGGESTIONS = [
  "Which projects has Diego led?",
  "What is his research about?",
  "What does he teach?",
  "What has he published?",
];
const MAX_QUESTION = 400;
const MEET = `mailto:${site.links.email}?subject=${encodeURIComponent("Call or meeting with Diego")}`;

const ERRORS: Record<string, string> = {
  daily_limit:
    "The assistant has used up today's free allowance and will be back at midnight UTC. Meanwhile, the [résumé](/Diego-Caputo-Resume.pdf) has the highlights, or email Diego at hello@diegocaputo.com.",
  rate_limited: "That's a lot of questions in a minute. Give it a few seconds and ask again.",
  unavailable: "The assistant isn't reachable right now. Try again in a moment, or email Diego at hello@diegocaputo.com.",
  bad_request: "That question couldn't be sent. Try a shorter one.",
};

// ---- tiny, safe markdown: **bold**, [text](link), "- " lists, paragraphs ----

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s)]+)|\*([^*\s][^*]*)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}-${i++}`} className="font-semibold text-[var(--ink)]">{m[1]}</strong>);
    else if (m[5]) out.push(<em key={`${key}-${i++}`}>{m[5]}</em>);
    else {
      const href = (m[3] || m[4]).replace(/[.,;]+$/, "");
      const label = m[2] || href.replace(/^https?:\/\/(www\.)?/, "");
      const safe = /^https?:\/\//.test(href) || href.startsWith("/");
      out.push(
        safe ? (
          <a
            key={`${key}-${i++}`}
            href={href}
            target={href.startsWith("/") || href.includes("diegocaputo.com") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/30 underline-offset-2 hover:decoration-[var(--accent)]"
          >
            {label}
          </a>
        ) : (
          label
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul-${k}`} className="my-1.5 list-disc space-y-1 pl-5 marker:text-[var(--ink-3)]">
        {list.map((li, j) => (
          <li key={j}>{inline(li, `li-${k}-${j}`)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  text.split("\n").forEach((line, k) => {
    const item = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);
    if (item) list.push(item[1]);
    else {
      flush(k);
      if (line.trim()) blocks.push(<p key={k} className="my-1.5 first:mt-0 last:mb-0">{inline(line, `p-${k}`)}</p>);
    }
  });
  flush(-1);
  return <>{blocks}</>;
}

// ---- the widget --------------------------------------------------------------

function endpoint() {
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) {
    return process.env.NEXT_PUBLIC_ASK_ENDPOINT || site.chatEndpoint;
  }
  return site.chatEndpoint;
}

export function AskDiegoClassic() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const returnFocus = useRef(false);
  const firstShow = useRef(true);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      returnFocus.current = true;
      setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!site.chatEndpoint) return null;

  async function ask(question: string) {
    const q = question.trim().slice(0, MAX_QUESTION);
    if (!q || busy) return;
    const history = [...msgs.filter((m) => !m.error), { role: "user" as const, content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const setLast = (fn: (m: Msg) => Msg) =>
      setMsgs((all) => all.map((m, i) => (i === all.length - 1 ? fn(m) : m)));

    try {
      const res = await fetch(endpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-6).map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "unavailable" }));
        setLast(() => ({ role: "assistant", content: ERRORS[err.error] || ERRORS.unavailable, error: true }));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let got = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf("\n\n")) >= 0) {
          const line = buf.slice(0, i).trim();
          buf = buf.slice(i + 2);
          if (!line.startsWith("data:")) continue;
          try {
            const j = JSON.parse(line.slice(5));
            if (j.t) {
              got = true;
              setLast((m) => ({ ...m, content: m.content + j.t }));
            }
          } catch {}
        }
      }
      if (!got) setLast(() => ({ role: "assistant", content: ERRORS.unavailable, error: true }));
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setLast(() => ({ role: "assistant", content: ERRORS.unavailable, error: true }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  // The launcher and the panel are one glass surface (shared layoutId): it
  // morphs from the pill into the panel and back. Content fades out fast and in
  // late, so it never shows stretched while the shape changes.
  const morph = reduce ? undefined : "ask-surface";
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.9 };
  const content = {
    hidden: { opacity: 0, transition: reduce ? { duration: 0 } : { duration: 0.09, ease: "easeOut" as const } },
    shown: { opacity: 1, transition: reduce ? { duration: 0 } : { duration: 0.22, delay: 0.14, ease: [0.22, 1, 0.36, 1] as const } },
  };
  const close = () => {
    returnFocus.current = true;
    setOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launch"
            ref={(el) => {
              if (el && returnFocus.current) {
                returnFocus.current = false;
                el.focus({ preventScroll: true });
              }
            }}
            layoutId={morph}
            type="button"
            onClick={() => {
              firstShow.current = false;
              setOpen(true);
            }}
            // only the very first appearance slides in; afterwards it morphs back from the panel
            initial={reduce || !firstShow.current ? "hidden" : { opacity: 0, y: 12 }}
            animate="shown"
            exit="hidden"
            variants={{ hidden: {}, shown: { opacity: 1, y: 0 } }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={spring}
            style={{ borderRadius: 24 }}
            className="ask-launch fixed right-4 bottom-4 z-[60] overflow-hidden whitespace-nowrap py-2.5 pr-4 pl-3.5 text-sm font-medium text-[var(--ink)] md:right-6 md:bottom-6"
            aria-haspopup="dialog"
          >
            <motion.span variants={content} initial="hidden" animate="shown" exit="hidden" className="flex items-center gap-2">
              <Sparkle size={16} weight="fill" className="text-[var(--accent)]" />
              Ask about Diego
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            layoutId={morph}
            role="dialog"
            aria-label="Ask about Diego"
            initial="hidden"
            animate="shown"
            exit="hidden"
            variants={{ hidden: {}, shown: {} }}
            transition={spring}
            style={{ borderRadius: 24 }}
            className="ask-panel fixed inset-x-2 bottom-2 z-[60] flex max-h-[min(640px,calc(100*var(--dvh)-1rem))] flex-col overflow-hidden md:inset-x-auto md:right-6 md:bottom-6 md:w-[400px]"
          >
            <motion.div variants={content} initial="hidden" animate="shown" exit="hidden" className="flex min-h-0 flex-1 flex-col">
              <header className="flex items-start gap-3 border-b border-[var(--line)] px-5 pt-4 pb-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                  <Sparkle size={16} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">Ask about Diego</h2>
                  <p className="text-xs text-[var(--ink-3)]">AI answers drawn only from this site and his résumé</p>
                </div>
                <button
                  type="button"
                    onClick={close}
                  className="-mr-1.5 grid size-8 place-items-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </header>

              <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4" aria-live="polite">
                {msgs.length === 0 ? (
                  <div>
                    <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                      Hi! Ask me about Diego&apos;s projects, research, teaching or experience. I only answer from what&apos;s on
                      this site.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => ask(s)}
                          className="rounded-full border border-[var(--line)] bg-[var(--glass-fill-2)] px-3 py-1.5 text-left text-xs text-[var(--ink-2)] transition-colors hover:border-[var(--accent)]/40 hover:text-[var(--ink)] active:scale-[0.98]"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <a
                      href={MEET}
                      className="mt-5 flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--glass-fill-2)] px-3.5 py-3 transition-colors hover:border-[var(--accent)]/40"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                        <CalendarBlank size={16} weight="bold" />
                      </span>
                      <span className="min-w-0 text-xs leading-snug text-[var(--ink-2)]">
                        <span className="block text-[13px] font-medium text-[var(--ink)]">Rather talk to Diego?</span>
                        He&apos;s happy to meet on a call or in person. Email him to set it up.
                      </span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {msgs.map((m, i) => (
                      <Fragment key={i}>
                        {m.role === "user" ? (
                          <div className="ml-10 w-fit max-w-full self-end rounded-2xl rounded-br-md bg-[var(--accent)] px-3.5 py-2 text-sm leading-relaxed text-white [margin-left:auto]">
                            {m.content}
                          </div>
                        ) : (
                          <div
                            className={`mr-6 text-sm leading-relaxed ${m.error ? "text-[var(--ink-3)]" : "text-[var(--ink-2)]"}`}
                          >
                            {m.content ? (
                              <Markdown text={m.content} />
                            ) : (
                              <span className="inline-flex items-center gap-2 py-1 text-xs text-[var(--ink-3)]" role="status">
                                <span className="ask-typing inline-flex gap-1" aria-hidden="true">
                                  <i />
                                  <i />
                                  <i />
                                </span>
                                Thinking…
                              </span>
                            )}
                          </div>
                        )}
                      </Fragment>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(input);
                }}
                className="border-t border-[var(--line)] px-3 pt-3 pb-2.5"
              >
                <div className="flex items-end gap-2 rounded-2xl border border-[var(--line)] bg-[var(--glass-fill)] py-1.5 pr-1.5 pl-3.5 focus-within:border-[var(--accent)]/45">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, MAX_QUESTION))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        ask(input);
                      }
                    }}
                    rows={1}
                    placeholder="Ask a question…"
                    aria-label="Your question"
                    className="max-h-28 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-base text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)] md:text-sm [field-sizing:content]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-white transition-[opacity,transform] active:scale-[0.94] disabled:opacity-35"
                    aria-label="Send"
                  >
                    <ArrowUp size={16} weight="bold" />
                  </button>
                </div>
                <p className="mt-2 px-1 text-[11px] leading-snug text-[var(--ink-3)]">
                  AI can make mistakes.{" "}
                  <a href={MEET} className="underline underline-offset-2">
                    Set up a call or in-person meeting
                  </a>{" "}
                  with Diego at {site.links.email}.
                </p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
