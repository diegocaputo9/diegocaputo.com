// Weekly review of the questions the assistant couldn't answer.
// A Cloudflare Cron Trigger (wrangler.toml, Mondays 13:00 UTC = 9:00 in Santo
// Domingo) calls weeklyReview(): it reads the week's questions from D1, groups
// them by topic with one question per group for Diego (free Workers AI), and
// emails them to Diego through Resend (see sendMail below).
//
// POST /review (Authorization: Bearer REVIEW_KEY, a Worker secret) returns the
// same data for any number of days; add {"send": true} to email it right now.
// Never reachable from a browser: no CORS headers, key required.
import { MODEL } from "./core.js";

const MAILER = "https://formsubmit.co/ajax/hello@diegocaputo.com";

const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// compare without leaking where the strings differ
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function collect(env, days) {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const { results = [] } = await env.DB.prepare("SELECT at, question FROM unanswered WHERE at >= ? ORDER BY at ASC LIMIT 200")
    .bind(since)
    .all();
  const questions = results.map((r) => ({ at: r.at, question: String(r.question || "").trim() })).filter((r) => r.question);
  if (!questions.length) return { days, since, count: 0, questions: [], groups: [] };

  // Group them and turn each group into one question Diego can answer, so a
  // single reply fills the gap for every visitor who asked something similar.
  let groups = [];
  try {
    const list = questions.map((q, i) => `${i + 1}. ${q.question.slice(0, 300)}`).join("\n");
    const out = await env.AI.run(env.MODEL || MODEL, {
      messages: [
        {
          role: "system",
          content:
            'Visitors asked an assistant on Diego Caputo\'s personal website these questions, and it had no answer. Group questions about the same missing fact together. For each group write "topic" (2-5 words) and "ask": one short, friendly question addressed to Diego ("you") that, once he answers it, would let the assistant answer every question in the group. Skip spam, insults and questions not about Diego (put them in no group). Reply with JSON only: {"groups":[{"topic":"...","ask":"...","items":[1,2]}]}',
        },
        { role: "user", content: list },
      ],
      max_tokens: 1200,
      temperature: 0.2,
      chat_template_kwargs: { enable_thinking: false },
    });
    const raw = out?.response ?? out?.choices?.[0]?.message?.content ?? "";
    const text = typeof raw === "string" ? raw : JSON.stringify(raw);
    const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    groups = (parsed.groups || [])
      .map((g) => ({
        topic: String(g.topic || "").slice(0, 80),
        ask: String(g.ask || "").slice(0, 300),
        questions: [...new Set((g.items || []).map(Number))].filter((n) => n >= 1 && n <= questions.length).map((n) => questions[n - 1].question),
      }))
      .filter((g) => g.ask && g.questions.length);
  } catch (e) {
    console.error("review_group", String(e?.message || e));
  }
  return { days, since, count: questions.length, questions, groups };
}

export function formatReview(r) {
  const n = r.count;
  const lines = [
    `This week visitors asked the assistant on diegocaputo.com ${n} question${n === 1 ? "" : "s"} it couldn't answer.`,
    "Answer the questions below (reply to Claude, or in a question round) and they'll be added to what the assistant knows.",
    "",
  ];
  const grouped = new Set();
  r.groups.forEach((g, i) => {
    lines.push(`${i + 1}. ${g.ask}`, `   Topic: ${g.topic}`);
    for (const q of g.questions) {
      grouped.add(q);
      lines.push(`   - "${q}"`);
    }
    lines.push("");
  });
  const rest = r.questions.map((q) => q.question).filter((q) => !grouped.has(q));
  if (rest.length) {
    lines.push(r.groups.length ? "Other questions (likely off-topic or spam):" : "Questions:");
    for (const q of rest) lines.push(`- "${q}"`);
    lines.push("");
  }
  lines.push("Sent automatically every Monday by the chat Worker on Cloudflare.");
  return lines.join("\n");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Email to Diego. Resend (free plan) when the RESEND_API_KEY secret is set:
// from Resend's shared test sender, which needs no DNS records but can only
// write to the address the Resend account belongs to (MAIL_TO overrides the
// recipient, MAIL_FROM the sender). Without the key it falls back to FormSubmit,
// which often refuses Cloudflare's servers (429). Three tries, a minute apart.
async function sendOnce(env, subject, message, replyTo) {
  if (env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.MAIL_FROM || "diegocaputo.com <onboarding@resend.dev>",
        to: [env.MAIL_TO || "hello@diegocaputo.com"],
        subject,
        text: message,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.id) return { ok: true, via: "resend" };
    // 4xx other than rate limits won't get better by retrying
    return { ok: false, final: res.status >= 400 && res.status < 500 && res.status !== 429, error: `resend ${res.status} ${out.message || ""}`.trim() };
  }
  const res = await fetch(MAILER, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      // FormSubmit ties the activated address to the site that uses it
      Origin: "https://diegocaputo.com",
      Referer: "https://diegocaputo.com/",
    },
    body: JSON.stringify({ _subject: subject, _template: "box", _captcha: "false", message, ...(replyTo ? { _replyto: replyTo } : {}) }),
  });
  const out = await res.json().catch(() => ({}));
  if (res.ok && String(out.success) === "true") return { ok: true, via: "formsubmit" };
  return { ok: false, error: `formsubmit ${res.status} ${out.message || ""}`.trim() };
}

export async function sendMail(env, subject, message, { replyTo, tries = 3, waitMs = 60_000 } = {}) {
  let last = "";
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const r = await sendOnce(env, subject, message, replyTo);
      if (r.ok) return { sent: true, via: r.via, attempt };
      last = r.error;
      if (r.final) break;
    } catch (e) {
      last = String(e?.message || e);
    }
    console.error("mail", attempt, last);
    if (attempt < tries) await sleep(waitMs);
  }
  return { sent: false, error: last };
}

const sendReview = (env, r) => sendMail(env, `Ask about Diego: ${r.count} unanswered question${r.count === 1 ? "" : "s"} this week`, formatReview(r));

// cron entry point
export async function weeklyReview(env) {
  if (!env.DB) return;
  const r = await collect(env, 7);
  console.log("review", JSON.stringify({ count: r.count, groups: r.groups.length }));
  if (!r.count) return;
  const res = await sendReview(env, r);
  console.log("review_sent", JSON.stringify(res));
  if (!res.sent) throw new Error(`weekly review email not sent: ${res.error}`);
}

// private POST endpoints (/review, /monthly): key required, JSON body optional
export async function privateEndpoint(request, env, handler) {
  if (request.method !== "POST") return reply({ error: "not_found" }, 404);
  const key = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.REVIEW_KEY || !same(key, env.REVIEW_KEY)) return reply({ error: "forbidden" }, 403);
  if (!env.DB) return reply({ error: "no_db" }, 503);
  let body = {};
  try {
    body = (await request.json()) || {};
  } catch {}
  return reply(await handler(body, env));
}

export async function review(body, env) {
  const days = Math.min(90, Math.max(1, Number(body.days) || 7));
  const r = await collect(env, days);
  const mail = body.send && r.count ? await sendReview(env, r) : undefined;
  return { ...r, mail };
}
