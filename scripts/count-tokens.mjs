// Counts every Claude Code and Codex token on this Mac and writes content/tokens.json,
// which the hero shows (components/TokenCount.tsx). Run it here, not in CI: the logs
// only exist on this machine (~/.claude/projects, ~/.codex/sessions).
//   npm run tokens
//
// Claude Code: each assistant message's usage (input + output + cache writes + cache
// reads), counted once per message id. Codex: each session's last cumulative
// total_token_usage. Claude Code deletes transcripts older than its cleanup period,
// so the total never drops: it keeps the highest count seen (content/tokens.json).
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const home = homedir();
const files = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p, { throwIfNoEntry: false });
    if (!s) continue;
    if (s.isDirectory()) files(p, out);
    else if (name.endsWith(".jsonl")) out.push(p);
  }
  return out;
};
const lines = async function* (file) {
  yield* createInterface({ input: createReadStream(file), crlfDelay: Infinity });
};

let claude = 0;
const seen = new Set();
for (const f of [...files(join(home, ".claude/projects")), ...files(join(home, ".config/claude/projects"))]) {
  for await (const line of lines(f)) {
    if (!line.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(line); } catch { continue; }
    const m = d.message;
    const u = m && typeof m === "object" ? m.usage : null;
    if (!u) continue;
    const key = `${m.id}|${d.requestId}`;
    if (m.id && seen.has(key)) continue;
    seen.add(key);
    claude += (u.input_tokens ?? 0) + (u.output_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
  }
}

let codex = 0;
for (const f of [...files(join(home, ".codex/sessions")), ...files(join(home, ".codex/archived_sessions"))]) {
  let last = 0;
  for await (const line of lines(f)) {
    if (!line.includes("total_token_usage")) continue;
    try { last = JSON.parse(line).payload?.info?.total_token_usage?.total_tokens ?? last; } catch { /* partial line */ }
  }
  codex += last;
}

const path = new URL("../content/tokens.json", import.meta.url);
const prev = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const next = {
  claude: Math.max(claude, prev.claude ?? 0),
  codex: Math.max(codex, prev.codex ?? 0),
};
next.total = next.claude + next.codex;
next.date = new Date().toLocaleDateString("en-CA");
writeFileSync(path, JSON.stringify(next, null, 2) + "\n");
console.log(`tokens: ${(next.total / 1e9).toFixed(2)}B (Claude Code ${(next.claude / 1e9).toFixed(2)}B, Codex ${(next.codex / 1e6).toFixed(1)}M), ${next.date}`);
