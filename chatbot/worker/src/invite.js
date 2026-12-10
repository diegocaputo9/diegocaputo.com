// POST /invite: the site's "Invite me to speak" and "Send me a message" forms
// (components/InviteForm.tsx). Emails the entries to Diego through Resend
// (sendMail in review.js) with Reply-To set to the visitor, so replying in
// Gmail answers them. Same JSON the form used to send to FormSubmit; answers
// {"success": "true"} like FormSubmit did. Bots that fill the hidden _honey
// field get a quiet success and no email.
import { sendMail } from "./review.js";
import { json } from "./core.js";

const clean = (v, max) =>
  String(v ?? "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, " ");
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;

export async function invite(request, env, headers) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: "false", message: "bad_request" }, 400, headers);
  }
  if (!body || typeof body !== "object") return json({ success: "false", message: "bad_request" }, 400, headers);
  if (clean(body._honey, 200)) return json({ success: "true" }, 200, headers);

  const name = oneLine(body.Name, 120);
  const email = oneLine(body.Email, 200);
  const message = clean(body.Message, 4000);
  if (!name || !EMAIL.test(email) || !message) return json({ success: "false", message: "missing_fields" }, 400, headers);

  // every field the form sent, in its order, except the FormSubmit controls
  const lines = [];
  for (const [k, v] of Object.entries(body)) {
    if (k.startsWith("_") || typeof v !== "string") continue;
    const key = oneLine(k, 40);
    const val = k === "Message" ? message : oneLine(v, 400);
    if (key && val) lines.push(k === "Message" ? `\n${key}:\n${val}` : `${key}: ${val}`);
    if (lines.length > 12) break;
  }
  lines.push("", "Sent from the form on diegocaputo.com. Reply to this email to answer them.");
  const subject = oneLine(body._subject, 140) || `Website message from ${name}`;

  // the visitor is waiting: two quick tries instead of the scheduled jobs' three slow ones
  const res = await sendMail(env, subject, lines.join("\n"), { replyTo: `${name.replace(/[<>"]/g, "")} <${email}>`, tries: 2, waitMs: 1500 });
  console.log("invite", JSON.stringify({ sent: res.sent, via: res.via, error: res.error }));
  return res.sent ? json({ success: "true" }, 200, headers) : json({ success: "false", message: "send_failed" }, 502, headers);
}
