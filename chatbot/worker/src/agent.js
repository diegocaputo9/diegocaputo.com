// POST /agent: the same assistant, working as an agent. Before answering it
// decides which tools it needs (search the site again with its own words, read
// Diego's live ORCID record, draft an email to Diego for the visitor), runs
// them, and then writes the answer from everything it found.
//
//   -> text/event-stream of
//        data: {"step":"Searching the site for “lean training”"}   what it is doing
//        data: {"card":{"kind":"email","subject":"…","body":"…"}}   a draft to send
//        data: {"t":"text piece"} … data: {"done":true}            the answer
//        data: {"error":"daily_limit" | "unavailable"}              when it has to stop
//
// Planning runs with thinking off and a small token cap (fast and cheap); only
// the answer itself thinks. At most 2 planning rounds and 3 tool calls each, so
// a question costs about the same as before plus one short call.
// The classic one-shot endpoint, /chat, is unchanged (site.chatMode switches).

import { MODEL, STYLES, SYSTEM, normalize, retrieve } from "./core.js";

const ORCID = "0009-0009-5492-0076";
const ROUNDS = 2;
const CALLS_PER_ROUND = 3;

const TOOLS = [
  {
    type: "function",
    function: {
      name: "search_site",
      description:
        "Search Diego's website, résumé and notes for a topic. Use it when the sections you already have don't cover the question, with your own short keywords (e.g. 'Claro data analyst', 'Lego lab teaching').",
      parameters: { type: "object", properties: { query: { type: "string", description: "A few keywords" } }, required: ["query"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_publications",
      description: "Read Diego's live ORCID record: his publications and their years and venues. Use for questions about papers, publications or citations.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "draft_email",
      description:
        "Prepare an email from the visitor to Diego, shown as a card with a Send button that opens the visitor's own email app. Use ONLY when the visitor asks to contact, meet, hire, interview or work with Diego, or to send him a message. Write it in the visitor's voice from what they said; never invent their name or details.",
      parameters: {
        type: "object",
        properties: {
          subject: { type: "string", description: "Short subject line" },
          message: { type: "string", description: "The email body, 2 to 5 sentences, in the visitor's voice" },
        },
        required: ["subject", "message"],
      },
    },
  },
];

const PLANNER = (have, found) => `You plan the next step for the assistant on Diego Caputo's website. Decide which tools, if any, are needed to answer the visitor's latest message well. The assistant already has Diego's overview and these matching sections: ${have.join("; ") || "none"}.
${found.length ? `Tool results so far:\n${found.join("\n\n").slice(0, 4000)}\n` : ""}
Call tools only when they add something the assistant doesn't have yet. For greetings, thanks, small talk or questions the sections already cover, call no tool and reply with just: ready.`;

const parseArgs = (a) => {
  if (a && typeof a === "object") return a;
  try {
    return JSON.parse(a || "{}");
  } catch {
    return {};
  }
};
const toolCalls = (res) =>
  (res?.tool_calls ?? res?.choices?.[0]?.message?.tool_calls ?? [])
    .map((c) => ({ name: c.name ?? c.function?.name, args: parseArgs(c.arguments ?? c.function?.arguments) }))
    .filter((c) => c.name);

let pubs = { at: 0, text: "" };
async function publications() {
  if (Date.now() - pubs.at < 3600_000 && pubs.text) return pubs.text;
  const res = await fetch(`https://pub.orcid.org/v3.0/${ORCID}/works`, { headers: { Accept: "application/json" }, cf: { cacheTtl: 3600 } });
  if (!res.ok) throw new Error(`orcid ${res.status}`);
  const j = await res.json();
  const lines = (j.group || []).map((g) => {
    const w = g["work-summary"]?.[0] || {};
    const doi = (w["external-ids"]?.["external-id"] || []).find((x) => x["external-id-type"] === "doi")?.["external-id-value"];
    const venue = w["journal-title"]?.value;
    return `- ${w.title?.title?.value} (${w["publication-date"]?.year?.value || "no date"}; ${String(w.type || "").replace(/-/g, " ")}${venue ? `; ${venue}` : ""})${doi ? ` https://doi.org/${doi}` : ""}`;
  });
  pubs = { at: Date.now(), text: lines.length ? lines.join("\n") : "(no works listed on ORCID)" };
  return pubs.text;
}

const NO_ANSWER = /don't have that information|hasn't told (you|me) that one/i;

export function runAgent({ env, ctx, messages, index, headers }) {
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter();
  const enc = new TextEncoder();
  const send = (o) => w.write(enc.encode(`data: ${JSON.stringify(o)}\n\n`));
  const model = env.MODEL || MODEL;
  const userTurns = messages.filter((m) => m.role === "user").map((m) => m.content);
  const question = userTurns[userTurns.length - 1];

  const work = async () => {
    const t0 = Date.now();
    const knowledge = index.knowledge;
    const sections = retrieve(index, userTurns.slice(-2).join(" "));
    const have = sections.map((s) => s.split("\n")[0].replace(/^### /, ""));
    const found = [];
    const seen = new Set();
    let card = null;

    // ---- plan and act ----
    for (let round = 0; round < ROUNDS; round++) {
      const res = await env.AI.run(model, {
        messages: [{ role: "system", content: PLANNER(have, found) }, ...messages],
        tools: TOOLS,
        max_tokens: 400,
        temperature: 0.2,
        chat_template_kwargs: { enable_thinking: false },
      });
      const calls = toolCalls(res).slice(0, CALLS_PER_ROUND);
      const fresh = calls.filter((c) => !seen.has(c.name + JSON.stringify(c.args)));
      if (!fresh.length) break;
      for (const c of fresh) {
        seen.add(c.name + JSON.stringify(c.args));
        if (c.name === "search_site" && c.args.query) {
          const q = String(c.args.query).slice(0, 80);
          await send({ step: `Searching the site for “${q}”` });
          const more = retrieve(index, q).filter((b) => !sections.includes(b)).slice(0, 3);
          found.push(more.length ? `Search “${q}”:\n${more.join("\n\n")}` : `Search “${q}”: nothing new found.`);
        } else if (c.name === "get_publications") {
          await send({ step: "Checking his ORCID record" });
          try {
            found.push(`Diego's ORCID record (live, https://orcid.org/${ORCID}):\n${await publications()}`);
          } catch {
            found.push("ORCID record: could not be reached right now; use the site's publication list.");
          }
        } else if (c.name === "draft_email" && !card) {
          await send({ step: "Drafting a message to Diego" });
          card = {
            kind: "email",
            subject: String(c.args.subject || "Hello Diego").slice(0, 120),
            body: String(c.args.message || "").slice(0, 1200),
          };
          await send({ card });
          found.push(`An email draft to Diego (subject “${card.subject}”) is now shown under your answer as a card with a Send button that opens the visitor's email app. Point to it in one short, natural sentence (for example "I've drafted a message you can send him below.") instead of asking them to email; don't repeat the draft.`);
        }
      }
    }
    console.log("agent_plan", JSON.stringify({ ms: Date.now() - t0, tools: [...seen].map((k) => k.split("{")[0]) }));

    // ---- answer ----
    const style = STYLES[Math.floor(Math.random() * STYLES.length)];
    const system = `${SYSTEM}\n\nStyle for this reply (follow it quietly, never mention it): ${style}\n\n<KNOWLEDGE>\n## Overview (complete lists)\n${knowledge.overview}\n\n## Matching sections\n${sections.join("\n\n") || "(none matched)"}${found.length ? `\n\n## What you looked up for this question\n${found.join("\n\n")}` : ""}\n</KNOWLEDGE>`;
    const stream = await env.AI.run(model, {
      messages: [{ role: "system", content: system }, ...messages],
      max_tokens: 3000,
      temperature: 0.75,
      top_p: 0.95,
      stream: true,
      // The planning step above already did the deciding, so the answer is
      // written straight away: the first words show in a second or two instead
      // of after 20-40 s of silent thinking. THINK=1 (wrangler var) turns it back on.
      chat_template_kwargs: { enable_thinking: env.THINK === "1" },
    });
    const reader = normalize(stream, (text) => {
      if (env.DB && NO_ANSWER.test(text))
        ctx.waitUntil(
          env.DB.prepare("INSERT INTO unanswered (at, question, answer) VALUES (?, ?, ?)")
            .bind(new Date().toISOString(), question.slice(0, 400), text.slice(0, 500))
            .run()
            .catch((e) => console.error("d1", String(e))),
        );
    }).getReader();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      await w.write(value);
    }
  };

  ctx.waitUntil(
    work()
      .catch(async (e) => {
        const msg = String(e?.message || e);
        console.error("agent_error", msg);
        await send({ error: /4006|daily free allocation|neurons/i.test(msg) ? "daily_limit" : "unavailable" }).catch(() => {});
      })
      .finally(() => w.close().catch(() => {})),
  );

  return new Response(readable, {
    headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" },
  });
}
