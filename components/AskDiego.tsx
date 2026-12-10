"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowClockwise,
  ArrowDown,
  ArrowUp,
  CalendarBlank,
  Check,
  Copy,
  EnvelopeSimple,
  NotePencil,
  Sparkle,
  Stop,
  X,
} from "@phosphor-icons/react";
import { site } from "@/content/site";

// "Ask about Diego", agent version: a floating launcher that morphs into a chat
// window that works like ChatGPT or Gemini. Answers stream from the Worker's
// /agent endpoint (chatbot/worker/src/agent.js), which first decides what it
// needs (search the site again, read his ORCID record, draft an email to him)
// and reports each step, then writes the answer. The earlier one-shot chat is
// AskDiegoClassic.tsx; site.chatMode picks one.

type Card = { kind: "email"; subject: string; body: string };
type Msg = {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
  steps?: string[];
  card?: Card;
  done?: boolean;
  secs?: number;
  restored?: boolean; // loaded from this tab's history: shown at once, not typed out
};

const SUGGESTIONS = [
  "What is his research about?",
  "Which projects has Diego led?",
  "What has he published?",
  "I'd like to set up a call with him",
];
const MAX_QUESTION = 400;
const STORE = "ask-diego-chat";
const MEET = `mailto:${site.links.email}?subject=${encodeURIComponent("Call or meeting with Diego")}`;

const ERRORS: Record<string, string> = {
  daily_limit:
    "I've used up today's free allowance and will be back at midnight UTC. Meanwhile, the [résumé](/Diego-Caputo-Resume.pdf) has the highlights, or email Diego at hello@diegocaputo.com.",
  rate_limited: "That's a lot of questions in a minute. Give me a few seconds and ask again.",
  unavailable: "I can't be reached right now. Try again in a moment, or email Diego at hello@diegocaputo.com.",
  bad_request: "That message couldn't be sent. Try a shorter one.",
};

// ---- small, safe markdown: **bold**, *italic*, [text](link), lists, paragraphs ----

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
      <ul key={`ul-${k}`} className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--ink-3)]">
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
      if (line.trim()) blocks.push(<p key={k} className="my-2 first:mt-0 last:mb-0">{inline(line, `p-${k}`)}</p>);
    }
  });
  flush(-1);
  return <>{blocks}</>;
}

// ---- streaming text that reveals at a steady pace ------------------------------
// The network delivers text in uneven bursts; showing it as it arrives looks
// jumpy. This catches up smoothly: a few characters per frame, more when far behind.

function useSmooth(target: string, animate: boolean, live: boolean) {
  const [n, setN] = useState(0);
  const latest = useRef({ target, live });
  useEffect(() => {
    latest.current = { target, live };
  }, [target, live]);
  useEffect(() => {
    if (!animate) return;
    let raf = 0;
    let c = 0;
    const tick = () => {
      const { target: t, live: l } = latest.current;
      if (c < t.length) {
        c = Math.min(t.length, c + Math.max(2, Math.ceil((t.length - c) / 14)));
        setN(c);
      }
      // keep going while the answer streams in or the text is still catching up
      if (l || c < t.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate]);
  return animate ? target.slice(0, n) : target;
}

function AssistantText({ msg, live, reduce }: { msg: Msg; live: boolean; reduce: boolean | null }) {
  const shown = useSmooth(msg.content, !msg.restored && !reduce && !msg.error, live);
  return <Markdown text={shown} />;
}

// ---- pieces of an answer ----------------------------------------------------------

function Steps({ msg, working }: { msg: Msg; working: boolean }) {
  const steps = msg.steps ?? [];
  if (working && !msg.content) {
    return (
      <p className="ask-shimmer flex items-center gap-2 text-[13px]" role="status">
        {steps.length ? steps[steps.length - 1] : "Thinking"}…
      </p>
    );
  }
  if (!steps.length) return null;
  return (
    <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">
      {steps.map((s) => s.replace(/^Searching the site for (.*)$/, "Searched the site for $1").replace(/^Checking/, "Checked").replace(/^Drafting/, "Drafted")).join(" · ")}
      {msg.secs ? ` · ${msg.secs}s` : ""}
    </p>
  );
}

function EmailCard({ card }: { card: Card }) {
  const [copied, setCopied] = useState(false);
  const href = `mailto:${site.links.email}?subject=${encodeURIComponent(card.subject)}&body=${encodeURIComponent(card.body)}`;
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--glass-fill-2)]">
      <div className="flex items-center gap-2 border-b border-[var(--line)] px-3.5 py-2 text-[12px] text-[var(--ink-3)]">
        <EnvelopeSimple size={14} weight="bold" className="text-[var(--accent)]" />
        Draft to {site.links.email}
      </div>
      <div className="px-3.5 py-2.5 text-[13px] leading-relaxed">
        <p className="font-medium text-[var(--ink)]">{card.subject}</p>
        <p className="mt-1 whitespace-pre-line text-[var(--ink-2)]">{card.body}</p>
      </div>
      <div className="flex gap-2 px-3 pb-3">
        <a
          href={href}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-[13px] font-medium text-white transition-transform active:scale-[0.97]"
        >
          Send from my email
        </a>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(`${card.subject}\n\n${card.body}`).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
        >
          {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function Actions({ text, onRetry }: { text: string; onRetry?: () => void }) {
  const [copied, setCopied] = useState(false);
  const btn =
    "grid size-7 place-items-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]";
  return (
    <div className="mt-1 -ml-1.5 flex gap-0.5">
      <button
        type="button"
        className={btn}
        aria-label={copied ? "Copied" : "Copy answer"}
        title="Copy"
        onClick={() =>
          navigator.clipboard?.writeText(text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          })
        }
      >
        {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
      </button>
      {onRetry && (
        <button type="button" className={btn} aria-label="Answer again" title="Answer again" onClick={onRetry}>
          <ArrowClockwise size={14} />
        </button>
      )}
    </div>
  );
}

// ---- the widget --------------------------------------------------------------

function endpoint() {
  const base =
    typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
      ? process.env.NEXT_PUBLIC_ASK_ENDPOINT || site.chatEndpoint
      : site.chatEndpoint;
  return base.replace(/\/chat$/, "/agent");
}

export function AskDiego() {
  const [open, setOpen] = useState(false);
  // the conversation survives page changes and reloads within this tab (the
  // panel starts closed, so this never changes the server-rendered markup)
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "[]");
      return Array.isArray(saved) ? saved.map((m: Msg) => ({ ...m, done: true, restored: true })) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const returnFocus = useRef(false);
  const firstShow = useRef(true);
  const stick = useRef(true);

  useEffect(() => {
    if (busy) return;
    try {
      if (msgs.length) sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-20)));
      else sessionStorage.removeItem(STORE);
    } catch {}
  }, [msgs, busy]);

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

  // follow the answer as it grows, unless the reader has scrolled up to read
  const toBottom = useCallback((smooth = false) => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? "smooth" : "auto" });
  }, [reduce]);
  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;
    let raf = 0;
    const follow = () => {
      if (stick.current) el.scrollTop = el.scrollHeight;
      raf = requestAnimationFrame(follow);
    };
    if (busy) raf = requestAnimationFrame(follow);
    else if (stick.current) el.scrollTop = el.scrollHeight;
    return () => cancelAnimationFrame(raf);
  }, [busy, open, msgs.length]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!site.chatEndpoint) return null;

  async function run(history: Msg[]) {
    setMsgs([...history, { role: "assistant", content: "", steps: [] }]);
    setInput("");
    setBusy(true);
    stick.current = true;
    setAtBottom(true);
    const t0 = performance.now();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const setLast = (fn: (m: Msg) => Msg) => setMsgs((all) => all.map((m, i) => (i === all.length - 1 ? fn(m) : m)));
    let got = false;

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
            } else if (j.step) setLast((m) => ({ ...m, steps: [...(m.steps ?? []), j.step] }));
            else if (j.card) setLast((m) => ({ ...m, card: j.card }));
            else if (j.error) {
              got = true;
              setLast((m) => ({ ...m, content: ERRORS[j.error] || ERRORS.unavailable, error: true }));
            }
          } catch {}
        }
      }
      if (!got) setLast(() => ({ role: "assistant", content: ERRORS.unavailable, error: true }));
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        setLast((m) => (m.content ? m : { ...m, content: "_Stopped._", error: true }));
      } else setLast(() => ({ role: "assistant", content: ERRORS.unavailable, error: true }));
    } finally {
      const secs = Math.round((performance.now() - t0) / 1000);
      setLast((m) => ({ ...m, done: true, secs: m.steps?.length ? secs : undefined }));
      setBusy(false);
      abortRef.current = null;
    }
  }

  function ask(question: string) {
    const q = question.trim().slice(0, MAX_QUESTION);
    if (!q || busy) return;
    run([...msgs.filter((m) => !m.error), { role: "user", content: q }]);
  }

  function retry() {
    if (busy) return;
    const lastUser = msgs.map((m) => m.role).lastIndexOf("user");
    if (lastUser >= 0) run(msgs.slice(0, lastUser + 1).filter((m) => !m.error || m.role === "user"));
  }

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
  const lastIdx = msgs.length - 1;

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
            className="ask-panel fixed inset-x-2 bottom-2 z-[60] flex h-[min(680px,calc(100*var(--dvh)-1rem))] flex-col overflow-hidden md:inset-x-auto md:right-6 md:bottom-6 md:w-[420px]"
          >
            <motion.div variants={content} initial="hidden" animate="shown" exit="hidden" className="flex min-h-0 flex-1 flex-col">
              <header className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                  <Sparkle size={16} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">Ask about Diego</h2>
                  <p className="text-xs text-[var(--ink-3)]">AI assistant · knows his site, résumé and papers</p>
                </div>
                {msgs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      abortRef.current?.abort();
                      setMsgs([]);
                      inputRef.current?.focus({ preventScroll: true });
                    }}
                    className="grid size-8 place-items-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]"
                    aria-label="New chat"
                    title="New chat"
                  >
                    <NotePencil size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={close}
                  className="-mr-1 grid size-8 place-items-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </header>

              <div className="relative min-h-0 flex-1">
                <div
                  ref={listRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
                    stick.current = near;
                    if (near !== atBottom) setAtBottom(near);
                  }}
                  className="h-full overflow-y-auto overscroll-contain px-4 py-4"
                  aria-live="polite"
                >
                  {msgs.length === 0 ? (
                    <div className="flex min-h-full flex-col justify-end">
                      <p className="text-[22px] font-semibold leading-tight tracking-tight text-[var(--ink)]">Hi! What would you like to know about Diego?</p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
                        Ask about his projects, research, teaching or experience. I can also look up his latest papers or help you get in touch.
                      </p>
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        {SUGGESTIONS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => ask(s)}
                            className="rounded-2xl border border-[var(--line)] bg-[var(--glass-fill-2)] px-3 py-2.5 text-left text-[13px] leading-snug text-[var(--ink-2)] transition-[color,border-color,transform] hover:border-[var(--accent)]/40 hover:text-[var(--ink)] active:scale-[0.98]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <a
                        href={MEET}
                        className="mt-3 flex items-center gap-2.5 rounded-2xl px-1 py-1.5 text-[12px] text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
                      >
                        <CalendarBlank size={14} weight="bold" className="text-[var(--accent)]" />
                        Rather talk to Diego? He&apos;s happy to meet on a call or in person.
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {msgs.map((m, i) => (
                        <Fragment key={i}>
                          {m.role === "user" ? (
                            <motion.div
                              initial={reduce ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-[20px] rounded-br-md bg-[var(--ink)]/[0.07] px-3.5 py-2 text-[14.5px] leading-relaxed text-[var(--ink)]"
                            >
                              {m.content}
                            </motion.div>
                          ) : (
                            <div className="flex gap-3">
                              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                                <Sparkle size={12} weight="fill" />
                              </span>
                              <div className={`min-w-0 flex-1 text-[14.5px] leading-relaxed ${m.error ? "text-[var(--ink-3)]" : "text-[var(--ink-2)]"}`}>
                                <Steps msg={m} working={busy && i === lastIdx} />
                                {m.content && <AssistantText msg={m} live={busy && i === lastIdx} reduce={reduce} />}
                                {m.card && <EmailCard card={m.card} />}
                                {m.done && !m.error && m.content && (
                                  <Actions text={m.content} onRetry={i === lastIdx ? retry : undefined} />
                                )}
                              </div>
                            </div>
                          )}
                        </Fragment>
                      ))}
                    </div>
                  )}
                </div>
                <AnimatePresence>
                  {!atBottom && msgs.length > 0 && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      onClick={() => {
                        stick.current = true;
                        setAtBottom(true);
                        toBottom(true);
                      }}
                      className="absolute bottom-3 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg-2)] text-[var(--ink-2)] shadow-sm"
                      aria-label="Scroll to latest"
                    >
                      <ArrowDown size={14} weight="bold" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (busy) abortRef.current?.abort();
                  else ask(input);
                }}
                className="px-3 pt-1 pb-2.5"
              >
                <div className="flex items-end gap-2 rounded-[22px] border border-[var(--line)] bg-[var(--glass-fill)] py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-[var(--accent)]/45">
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
                    placeholder="Message the assistant…"
                    aria-label="Your message"
                    className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-base text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)] md:text-sm [field-sizing:content]"
                  />
                  <button
                    type="submit"
                    disabled={!busy && !input.trim()}
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[var(--bg)] transition-[opacity,transform] active:scale-[0.94] disabled:opacity-25"
                    aria-label={busy ? "Stop" : "Send"}
                  >
                    {busy ? <Stop size={14} weight="fill" /> : <ArrowUp size={16} weight="bold" />}
                  </button>
                </div>
                <p className="mt-1.5 text-center text-[11px] leading-snug text-[var(--ink-3)]">
                  AI can make mistakes. Check the résumé, or email {site.links.email}.
                </p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
