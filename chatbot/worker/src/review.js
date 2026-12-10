// POST /review: the questions the assistant couldn't answer in the last N days,
// grouped by topic with a suggested question to ask Diego. Called once a week
// by the Trigger.dev job in jobs/ (Authorization: Bearer REVIEW_KEY, a Worker
// secret). Never reachable from a browser: no CORS headers, key required.
import { MODEL } from "./core.js";

const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// compare without leaking where the strings differ
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function review(request, env) {
  if (request.method !== "POST") return reply({ error: "not_found" }, 404);
  const key = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.REVIEW_KEY || !same(key, env.REVIEW_KEY)) return reply({ error: "forbidden" }, 403);
  if (!env.DB) return reply({ error: "no_db" }, 503);

  let days = 7;
  try {
    days = Math.min(90, Math.max(1, Number((await request.json())?.days) || 7));
  } catch {}
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const { results = [] } = await env.DB.prepare("SELECT at, question FROM unanswered WHERE at >= ? ORDER BY at ASC LIMIT 200")
    .bind(since)
    .all();
  const questions = results.map((r) => ({ at: r.at, question: String(r.question || "").trim() })).filter((r) => r.question);
  if (!questions.length) return reply({ days, since, count: 0, questions: [], groups: [] });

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
  return reply({ days, since, count: questions.length, questions, groups });
}
