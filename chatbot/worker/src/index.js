// Entry point; the assistant's knowledge, prompt and search live in core.js,
// the agent (/agent) in agent.js.
import { MODEL, SYSTEM, STYLES, retrieve, normalize, json, cors, cleanMessages, loadIndex, ORIGINS } from "./core.js";
import { runAgent } from "./agent.js";
import { privateEndpoint, review, weeklyReview } from "./review.js";
import { monthlyCheck, monthlyEndpoint } from "./monthly.js";
import { invite } from "./invite.js";

export default {
  // Cron Triggers (wrangler.toml): Mondays the unanswered-questions email,
  // the 1st of each month the publications check
  async scheduled(event, env, ctx) {
    ctx.waitUntil(event.cron === "0 13 1 * *" ? monthlyCheck(env) : weeklyReview(env));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    // private: needs the REVIEW_KEY secret (see review.js)
    if (url.pathname === "/review") return privateEndpoint(request, env, review);
    if (url.pathname === "/monthly") return privateEndpoint(request, env, monthlyEndpoint);
    if (request.method === "OPTIONS") return new Response(null, { status: ORIGINS.has(origin) ? 204 : 403, headers });
    if (url.pathname === "/health") {
      try {
        const { knowledge } = await loadIndex(env);
        return json({ ok: true, built: knowledge.built, chunks: knowledge.chunks.length }, 200, headers);
      } catch {
        return json({ ok: false, error: "no_knowledge" }, 503, headers);
      }
    }
    const agent = url.pathname === "/agent";
    const form = url.pathname === "/invite";
    if ((url.pathname !== "/chat" && !agent && !form) || request.method !== "POST") return json({ error: "not_found" }, 404, headers);
    if (!ORIGINS.has(origin)) return json({ error: "forbidden" }, 403, headers);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: form ? `form:${ip}` : ip });
      if (!success) return json({ error: "rate_limited" }, 429, headers);
    }
    // the site's Invite / Send me a message forms (invite.js)
    if (form) return invite(request, env, headers);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "bad_request" }, 400, headers);
    }
    const messages = cleanMessages(body?.messages);
    if (!messages) return json({ error: "bad_request" }, 400, headers);

    // search with the latest question plus the one before it (follow-ups like "which one?")
    const userTurns = messages.filter((m) => m.role === "user").map((m) => m.content);
    let index;
    try {
      index = await loadIndex(env);
    } catch {
      return json({ error: "unavailable" }, 503, headers);
    }
    if (agent) return runAgent({ env, ctx, messages, index, headers });

    const knowledge = index.knowledge;
    const sections = retrieve(index, userTurns.slice(-2).join(" "));
    const style = STYLES[Math.floor(Math.random() * STYLES.length)];
    const system = `${SYSTEM}\n\nStyle for this reply (follow it quietly, never mention it): ${style}\n\n<KNOWLEDGE>\n## Overview (complete lists)\n${knowledge.overview}\n\n## Matching sections\n${sections.join("\n\n") || "(none matched)"}\n</KNOWLEDGE>`;

    try {
      const stream = await env.AI.run(env.MODEL || MODEL, {
        messages: [{ role: "system", content: system }, ...messages],
        // room for the model's private reasoning plus a ~500-token answer
        max_tokens: 3000,
        // higher than a typical fact bot: the facts are pinned by the rules, the wording varies
        temperature: 0.75,
        top_p: 0.95,
        stream: true,
        // Gemma 4 reasons step by step before answering: slower (several seconds)
        // and more Neurons, but it connects facts much better. The reasoning
        // stays on the server; only the answer is streamed to the page.
        chat_template_kwargs: { enable_thinking: true },
      });
      return new Response(normalize(stream), {
        headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" },
      });
    } catch (e) {
      const msg = String(e?.message || e);
      // 4006: the account's free daily Neurons are used up (resets 00:00 UTC)
      if (/4006|daily free allocation|neurons/i.test(msg)) return json({ error: "daily_limit" }, 429, headers);
      console.error("ai_error", msg);
      return json({ error: "unavailable" }, 503, headers);
    }
  },
};
