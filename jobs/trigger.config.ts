// Background jobs for diegocaputo.com on Trigger.dev (free plan: $5 of usage a
// month; these jobs use a few cents). Deploy: cd jobs && npm run deploy
import { readFileSync } from "node:fs";
import { defineConfig } from "@trigger.dev/sdk";
import { syncEnvVars } from "@trigger.dev/build/extensions/core";

// jobs/.env (git-ignored) holds REVIEW_KEY, the secret shared with the chat
// Worker. It is copied to Trigger.dev on every deploy, so it never has to be
// pasted anywhere by hand.
function localEnv(): Record<string, string> {
  try {
    const out: Record<string, string> = {};
    for (const line of readFileSync(new URL("./.env", import.meta.url), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2];
    }
    return out;
  } catch {
    return {};
  }
}

export default defineConfig({
  project: "proj_bzmwslqfsnzdawfxutxl",
  dirs: ["./src"],
  maxDuration: 300,
  retries: {
    enabledInDev: false,
    default: { maxAttempts: 3, minTimeoutInMs: 5_000, maxTimeoutInMs: 60_000, factor: 2 },
  },
  build: {
    extensions: [
      syncEnvVars(() => {
        const { REVIEW_KEY } = localEnv();
        return REVIEW_KEY ? { REVIEW_KEY } : undefined;
      }),
    ],
  },
});
