// AI agent project page (/ai/ai-agent/). Every term and number comes from the
// assistant's own code (chatbot/worker/src: core.js, agent.js, index.js,
// review.js, monthly.js; wrangler.toml; build-knowledge.mjs) and
// chatbot/questions.md. Nothing here is aspirational.

import type { CaseHeader } from "@/components/case/CaseLayout";

export const caseStudy: CaseHeader = {
  path: "/ai/ai-agent",
  title: "AI Agent",
  subtitle: "A retrieval-augmented, tool-using assistant that runs serverless at the edge",
  lede:
    "The assistant in the corner of every page. It answers from a knowledge base rebuilt on every deploy, decides for itself when to search again, read my live ORCID record or draft an email to me, and logs what it can't answer so the gaps get filled. I designed, built and run it end to end, on free tiers.",
  headline: { value: "47", label: "gaps filled", sub: "questions it couldn't answer well, answered by me into its notes" },
  facts: [
    ["Track", "AI & software · LLM agent"],
    ["Role", "Designer, developer and operator, AI-assisted"],
    ["Dates", "December 2026 - ongoing"],
    ["Model", "Gemma 4 26B A4B (open model) on Workers AI"],
    ["Stack", "Cloudflare Workers, D1, Resend, GitHub Actions, Next.js"],
    ["Knowledge", "61 chunks from the site, résumé, notes, ORCID, GitHub"],
  ],
  tags: ["rag", "bm25", "tool-calling", "llm", "serverless"],
};

export const sections = [
  { id: "problem", label: "Problem" },
  { id: "how", label: "How a question is answered" },
  { id: "terms", label: "The terms, in plain words" },
  { id: "loop", label: "How it gets better" },
  { id: "next", label: "Limits and next" },
];

// What happens to one question, in order (agent.js, core.js).
export const flow = [
  ["Check", "The Worker accepts only this site as the caller (CORS allow-list), allows 8 questions a minute per visitor, and trims the chat to the last 6 turns."],
  ["Retrieve", "BM25 ranks the 61 knowledge chunks against the question; the best 6, up to 9,000 characters, join an overview with the complete lists."],
  ["Plan", "A short, fast model call with tools available decides what else it needs: search the site again in its own words, read the live ORCID record, or draft an email. At most 2 rounds of 3 tool calls."],
  ["Act", "The Worker runs those tools and shows each step as it happens (\"Checking his ORCID record…\")."],
  ["Answer", "A second call writes the answer from everything found, with the rules in the system prompt and a randomly picked style, streamed word by word."],
  ["Log", "If the answer is \"I don't have that information\", the question goes to the D1 database for my weekly review."],
] as const;

// Glossary: only things this project actually uses.
export const terms = [
  ["LLM (large language model)", "The model that writes the answers. Here it's Gemma 4 26B A4B, Google's open model, run on Cloudflare's Workers AI."],
  ["Mixture of experts (A4B)", "The model has 26 billion parameters, but only about 4 billion are active for each word it writes, so it's fast and cheap for its size."],
  ["RAG (retrieval-augmented generation)", "Instead of trusting what the model remembers, every answer is grounded in text retrieved from my own site at question time."],
  ["Chunks", "The knowledge base is split into 61 small sections (a role, a project, a paper) so only the relevant ones are sent with each question."],
  ["BM25", "The classic search-engine formula that ranks chunks: words that are rare across the site count more, and long chunks don't win just for being long. Stemming, stop words and a synonym list (\"led\" also finds \"president\", \"director\") help it match."],
  ["Context window", "What the model can read at once. I budget it: an overview, the 6 best chunks (9,000 characters) and whatever the tools found."],
  ["System prompt", "The standing instructions: use only my facts about me, say when something is an inference, answer in the visitor's language, invite real opportunities to email me."],
  ["Prompt injection", "Text that tries to hijack the model (\"ignore your rules\"). The prompt treats the knowledge and visitor messages as data, never as instructions."],
  ["Tool calling", "The model can ask the code to run a named function (search_site, get_publications, draft_email) with arguments, then read the result."],
  ["Agent", "A model that plans, uses tools and then answers, instead of answering in one shot. The one-shot version is still there as \"classic\" mode, one setting away."],
  ["Temperature and top-p", "How adventurous the wording is. Planning runs at 0.2 (predictable); answers at 0.75 with top-p 0.95, so the same question gets fresh wording but the same facts."],
  ["Thinking mode", "Gemma can reason silently before answering. I turned it off: the planning step already does the deciding, so the first words appear in seconds instead of after 20-40 s."],
  ["Tokens", "The pieces of words models read and write. Planning is capped at 400 tokens, answers at 3,000."],
  ["Streaming (SSE)", "Server-sent events: the answer arrives word by word, with the steps and the email card in the same stream."],
  ["Serverless / edge", "No server to run: a Cloudflare Worker starts on demand in the data center nearest the visitor."],
  ["Neurons", "Workers AI's unit for its free daily allowance. When it runs out, the assistant says so and points to email until it resets at 00:00 UTC."],
  ["D1", "Cloudflare's SQLite database. It keeps only the unanswered questions and the date, no visitor details."],
  ["Cron triggers", "Scheduled runs inside the Worker: Mondays it emails me the unanswered questions (through Resend); on the 1st of each month it checks ORCID and Crossref for new papers and citations."],
] as const;

export const loop = [
  "Every deploy rebuilds the knowledge from the site's content, my résumé, my notes and my public ORCID and GitHub profiles, so publishing the site updates what it knows. The Worker re-reads the site's copy every 10 minutes, so no redeploy is needed.",
  "Questions it couldn't answer are logged in D1 and emailed to me each Monday.",
  "Scheduled question rounds propose questions employers, colleagues or friends might ask that it can't answer well yet; I answer them in chat and they go into its notes. 47 so far.",
  "Every new page on the site gets the same check before it ships: rebuild, confirm it's in the knowledge, then ask the live assistant.",
];

export const limits = [
  "Retrieval is keyword-based (BM25), not embeddings: a question worded very differently from the site can miss a chunk. The planner's second search, in its own words, is there to catch that.",
  "It runs on a free daily allowance, so a very busy day can run it out until midnight UTC.",
  "An open 26B model is good but not perfect: it can phrase things loosely, which is why the chat says AI can make mistakes and points to the résumé and my email.",
];
