"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { site } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "error";

export const REASONS = [
  "AI engineering role",
  "Research or collaboration",
  "AI product role",
  "Consulting or Lean project",
  "Speaking or teaching",
  "Website project",
  "Something else",
];

const field =
  "w-full border border-ink/70 bg-transparent px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_14%,transparent)]";
const label = "mb-2 block font-mono text-[12px] uppercase tracking-[0.08em] text-ink-2";

// The message form on /contact/: same endpoint as the dialog forms
// (chat Worker /invite, which emails Diego through Resend, Reply-To the visitor).
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  // /contact/?reason=website (the hero's website line) opens with "Website project" chosen
  const reasonRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("reason") === "website" && reasonRef.current) reasonRef.current.value = "Website project";
  }, []);
  const [sentTo, setSentTo] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch(site.inviteEndpoint, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          Name: d.name,
          Email: d.email,
          "Role or reason": d.reason || "-",
          Message: d.message,
          _replyto: d.email,
          _subject: `Let's talk: ${d.reason || "message"} from ${d.name}`.slice(0, 140),
          _honey: d.website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: string | boolean };
      if (!res.ok || String(json.success) !== "true") throw new Error(String(res.status));
      setSentTo(d.email);
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent")
    return (
      <div role="status" className="border-t-2 border-ink pt-6">
        <p className="flex items-center gap-2 text-lg font-medium text-ink">
          <CheckCircle size={22} weight="fill" className="text-accent" />
          Message sent. Thank you!
        </p>
        <p className="mt-2 text-[15px] text-ink-2">Diego will reply to {sentTo}.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-5 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-2 underline underline-offset-4 hover:text-ink">
          Send another
        </button>
      </div>
    );

  return (
    <form onSubmit={submit} className="border-t-2 border-ink pt-6">
      <p className="mb-6 font-mono text-[12px] uppercase tracking-[0.08em] text-ink">Or send a message</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-name" className={label}>Name</label>
          <input id="ct-name" name="name" required autoComplete="name" maxLength={120} className={`${field} h-12`} />
        </div>
        <div>
          <label htmlFor="ct-email" className={label}>Email</label>
          <input id="ct-email" name="email" type="email" required autoComplete="email" maxLength={200} className={`${field} h-12`} />
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="ct-reason" className={label}>Role or reason</label>
        <select ref={reasonRef} id="ct-reason" name="reason" required defaultValue="" className={`${field} h-12`}>
          <option value="" disabled>Choose one</option>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <div className="mt-5">
        <label htmlFor="ct-message" className={label}>Message</label>
        <textarea id="ct-message" name="message" required rows={6} maxLength={4000} className={`${field} resize-y py-3`} />
      </div>
      {/* bots fill this; people never see it */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex h-12 items-center gap-2 bg-ink px-6 font-mono text-[13px] uppercase tracking-[0.08em] text-bg transition-[background-color,scale] hover:bg-accent active:scale-[0.98] disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message"}
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </button>
        {status === "error" && (
          <p role="alert" className="text-[14px] text-[#e5484d]">
            That didn&apos;t go through. Try again, or email {site.links.email}.
          </p>
        )}
      </div>
    </form>
  );
}
