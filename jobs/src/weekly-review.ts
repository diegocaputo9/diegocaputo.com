// Every Monday at 9:00 (Santo Domingo time): collect the questions the site's
// assistant couldn't answer during the week, grouped by topic with one
// question for Diego per group, and email them to hello@diegocaputo.com.
// The chat Worker does the database read and the grouping (free Workers AI);
// the email goes through FormSubmit, the same service as the site's
// "Invite me to speak" form, so there are no email keys to manage.
import { logger, schedules } from "@trigger.dev/sdk";

const WORKER = "https://ask-diego.diegocaputo9.workers.dev/review";
const MAILER = "https://formsubmit.co/ajax/hello@diegocaputo.com";

type Review = {
  days: number;
  count: number;
  questions: { at: string; question: string }[];
  groups: { topic: string; ask: string; questions: string[] }[];
};

export function formatReview(r: Review): string {
  const lines: string[] = [];
  lines.push(
    `This week visitors asked the assistant on diegocaputo.com ${r.count} question${r.count === 1 ? "" : "s"} it couldn't answer.`,
    "Answer the questions below (reply to Claude, or in a question round) and they'll be added to what the assistant knows.",
    "",
  );
  const grouped = new Set<string>();
  r.groups.forEach((g, i) => {
    lines.push(`${i + 1}. ${g.ask}`);
    lines.push(`   Topic: ${g.topic}`);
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
  lines.push("Sent automatically by the weekly review job on Trigger.dev.");
  return lines.join("\n");
}

export const weeklyReview = schedules.task({
  id: "weekly-unanswered-review",
  cron: { pattern: "0 9 * * 1", timezone: "America/Santo_Domingo" },
  run: async (payload) => {
    const key = process.env.REVIEW_KEY;
    if (!key) throw new Error("REVIEW_KEY is not set (it syncs from jobs/.env on deploy)");

    // a week since the last run (or 7 days on the first one)
    const days = payload.lastTimestamp
      ? Math.max(1, Math.ceil((payload.timestamp.getTime() - payload.lastTimestamp.getTime()) / 864e5))
      : 7;

    const res = await fetch(WORKER, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ days }),
    });
    if (!res.ok) throw new Error(`review endpoint ${res.status}`);
    const review = (await res.json()) as Review;
    logger.info("review", { count: review.count, groups: review.groups.length, days });

    if (!review.count) return { sent: false, count: 0 };

    const mail = await fetch(MAILER, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // FormSubmit ties the activated address to the site that uses it
        Origin: "https://diegocaputo.com",
        Referer: "https://diegocaputo.com/",
      },
      body: JSON.stringify({
        _subject: `Ask about Diego: ${review.count} unanswered question${review.count === 1 ? "" : "s"} this week`,
        _template: "box",
        _captcha: "false",
        message: formatReview(review),
      }),
    });
    const result = (await mail.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    logger.info("formsubmit", { status: mail.status, result });
    if (!mail.ok || String(result.success) !== "true") throw new Error(`email not sent: ${result.message || mail.status}`);
    return { sent: true, count: review.count, groups: review.groups.length };
  },
});
