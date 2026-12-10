// Monthly publications check (Cron Trigger, 1st of the month 13:00 UTC = 9:00
// in Santo Domingo). The site itself never goes stale (the chat reloads
// knowledge.json from the site and reads ORCID live), but new papers and
// citations only reach the site when Diego adds them. This looks for works
// under his ORCID (ORCID record and Crossref; OpenAlex blocks Cloudflare's
// servers), remembers what it has reported in D1 (tables seen_works and kv),
// and emails Diego (sendMail in review.js) only when something is new: a paper not
// seen before (saying whether the site mentions it) or a change in the
// citations Crossref counts for his papers.
//
// POST /monthly (Authorization: Bearer REVIEW_KEY) runs the check and returns
// what it found without emailing or remembering; {"send": true} does both.
import { sendMail } from "./review.js";

const ORCID = "0009-0009-5492-0076";
const SITE_KNOWLEDGE = "https://diegocaputo.com/ask/knowledge.json";
const UA = { "User-Agent": "diegocaputo.com monthly check (mailto:hello@diegocaputo.com)", Accept: "application/json" };

const norm = (s) => String(s || "").toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const doiOf = (d) => String(d || "").toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "").trim();

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res.json();
}

async function sources() {
  const works = [];
  const errors = [];
  const add = (title, year, doi, source, sure) => {
    if (!title) return;
    works.push({ title: String(title).replace(/<[^>]+>/g, "").trim().slice(0, 300), year: year ? Number(year) : null, doi: doiOf(doi), source, sure });
  };
  let crossrefCites = 0;
  let crossrefOk = false;
  const jobs = [
    getJson(`https://pub.orcid.org/v3.0/${ORCID}/works`).then((d) => {
      for (const g of d.group || []) {
        const s = g["work-summary"]?.[0];
        const doi = (s?.["external-ids"]?.["external-id"] || []).find((e) => e["external-id-type"] === "doi")?.["external-id-value"];
        add(s?.title?.title?.value, s?.["publication-date"]?.year?.value, doi, "ORCID", true);
      }
    }),
    getJson(`https://api.crossref.org/works?filter=orcid:${ORCID}&rows=100`).then((d) => {
      for (const w of d.message?.items || []) {
        add(w.title?.[0], w.issued?.["date-parts"]?.[0]?.[0], w.DOI, "Crossref", true);
        crossrefCites += Number(w["is-referenced-by-count"]) || 0;
        crossrefOk = true;
      }
    }),
  ];
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") errors.push(String(r.reason?.message || r.reason));

  // one entry per paper: by DOI, else by title; a sure source wins
  const byKey = new Map();
  for (const w of works) {
    const key = w.doi ? `doi:${w.doi}` : `title:${norm(w.title).slice(0, 120)}`;
    const prev = byKey.get(key);
    if (!prev) byKey.set(key, { key, ...w, sources: [w.source] });
    else {
      if (!prev.sources.includes(w.source)) prev.sources.push(w.source);
      prev.sure ||= w.sure;
    }
  }
  return { works: [...byKey.values()], citations: crossrefOk ? crossrefCites : null, errors };
}

export async function checkPublications(env, { remember = false } = {}) {
  const found = await sources();
  let site = "";
  try {
    site = norm(JSON.stringify(await getJson(SITE_KNOWLEDGE)));
  } catch (e) {
    found.errors.push(`site ${String(e?.message || e)}`);
  }
  const seenRows = (await env.DB.prepare("SELECT key FROM seen_works").all()).results || [];
  const seen = new Set(seenRows.map((r) => r.key));
  const fresh = found.works
    .filter((w) => !seen.has(w.key))
    .map((w) => ({ ...w, onSite: Boolean(site && ((w.doi && site.includes(norm(w.doi))) || site.includes(norm(w.title).slice(0, 60)))) }));

  const prev = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'crossref_citations'").first())?.v;
  const before = prev == null ? null : Number(prev);
  const citationChange = found.citations != null && before != null && found.citations !== before ? { before, now: found.citations } : null;

  if (remember) {
    const now = new Date().toISOString();
    const stmts = fresh.map((w) => env.DB.prepare("INSERT OR IGNORE INTO seen_works (key, title, first_seen) VALUES (?, ?, ?)").bind(w.key, w.title, now));
    if (found.citations != null)
      stmts.push(env.DB.prepare("INSERT INTO kv (k, v) VALUES ('crossref_citations', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(found.citations)));
    if (stmts.length) await env.DB.batch(stmts);
  }
  return { fresh, citations: found.citations, citationChange, total: found.works.length, errors: found.errors };
}

export function formatPublications(r) {
  const lines = [];
  const sure = r.fresh.filter((w) => w.sure);
  const line = (w) => {
    lines.push(`- ${w.title}${w.year ? ` (${w.year})` : ""}`);
    lines.push(`  ${w.doi ? `https://doi.org/${w.doi} · ` : ""}found in ${w.sources.join(", ")} · ${w.onSite ? "already on your site" : "NOT on your site yet"}`);
  };
  if (sure.length) {
    lines.push("New papers under your ORCID:");
    sure.forEach(line);
    lines.push("");
  }
  if (r.citationChange) lines.push(`Citations of your papers (Crossref): ${r.citationChange.before} → ${r.citationChange.now}`, "");
  if (r.fresh.some((w) => !w.onSite)) lines.push("Ask Claude to add the new ones to your site and the assistant.", "");
  if (r.errors.length) lines.push(`(Some sources didn't answer this time: ${r.errors.join("; ")})`, "");
  lines.push("Sent automatically on the 1st of each month by the chat Worker on Cloudflare.");
  return lines.join("\n");
}

const subject = (r) => {
  const n = r.fresh.length;
  if (n) return `diegocaputo.com: ${n} new paper${n === 1 ? "" : "s"} found this month`;
  return "diegocaputo.com: your citations changed this month";
};

// cron entry point
export async function monthlyCheck(env) {
  if (!env.DB) return;
  const r = await checkPublications(env);
  console.log("monthly", JSON.stringify({ fresh: r.fresh.length, citations: r.citations, errors: r.errors }));
  if (!r.fresh.length && !r.citationChange) {
    await checkPublications(env, { remember: true }); // keeps the citation baseline current
    return;
  }
  const res = await sendMail(env, subject(r), formatPublications(r));
  console.log("monthly_sent", JSON.stringify(res));
  if (!res.sent) throw new Error(`monthly email not sent: ${res.error}`);
  await checkPublications(env, { remember: true }); // only after the email went out
}

export async function monthlyEndpoint(body, env) {
  const send = Boolean(body.send);
  const r = await checkPublications(env);
  let mail;
  if (send && (r.fresh.length || r.citationChange)) {
    mail = await sendMail(env, subject(r), formatPublications(r));
    if (mail.sent) await checkPublications(env, { remember: true });
  } else if (body.remember) {
    await checkPublications(env, { remember: true });
  }
  return { ...r, mail, preview: formatPublications(r) };
}
