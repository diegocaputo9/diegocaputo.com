// Builds public/ask/knowledge.json: everything the "Ask about Diego" bot
// is allowed to know. Sources: the site's content files, the résumé,
// chatbot/facts.md (Diego's own notes) and his public ORCID and GitHub
// profiles (read through their public APIs). Nothing else reaches the model.
//
//   node chatbot/build-knowledge.mjs
//
// Run it after editing content; `npm run build` runs it too (see package.json).

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://diegocaputo.com";
const load = (p) => import(pathToFileURL(join(root, p)).href);

const site = await load("content/site.ts");
const research = await load("content/research.ts");
const { tigerMotors } = await load("content/tiger-motors.ts");
const { events } = await load("content/events.ts");

// ---- flatten an object into readable lines ---------------------------------

// Image files, layout settings and phone-only duplicates carry no facts.
const SKIP = new Set([
  "thumb", "thumbSet", "src", "srcSet", "imageSet", "mark", "logo", "position", "poster", "preview",
  "width", "height", "size", "visual", "level", "lang", "alt", "imageAlt", "credit", "short", "shortTitle",
  "bodyShort", "aiShort", "ledeShort", "cfAnalyticsToken", "inviteEndpoint", "portrait", "chatEndpoint",
  "photo", "image", "video", "photos", "collage", "photoMore", "badge", "cta", "kind_", "icon",
]);
const LINK_KEYS = new Set(["href", "url", "resume", "doi", "link", "pdf"]);

function value(key, v) {
  if (typeof v !== "string") return v;
  const s = v.trim();
  if (!s) return null;
  if (s.startsWith("/")) return LINK_KEYS.has(key) || /\.pdf$/.test(s) ? SITE + s : null;
  return s;
}

function flatten(obj, depth = 0, key = "") {
  const pad = "  ".repeat(depth);
  if (obj == null) return [];
  if (typeof obj === "string" || typeof obj === "number" || typeof obj === "boolean") {
    const v = value(key, obj);
    return v == null || v === "" ? [] : [`${pad}${v}`];
  }
  if (Array.isArray(obj)) {
    // tuples like ["Role", "Lead developer"] read best as "Role: ..."
    if (key === "facts" && obj.length === 2 && obj.every((x) => typeof x === "string")) return [`${pad}${obj[0]}: ${obj[1]}`];
    return obj.flatMap((x) => {
      const lines = flatten(x, depth + 1, Array.isArray(x) ? key : "");
      if (lines.length) lines[0] = `${pad}- ${lines[0].trimStart()}`;
      return lines;
    });
  }
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    if (SKIP.has(k)) continue;
    if (v == null || v === "") continue;
    if (typeof v === "object") {
      const inner = flatten(v, depth + 1, k);
      if (inner.length) out.push(`${pad}${k}:`, ...inner);
    } else {
      const val = value(k, v);
      if (val != null && val !== "") out.push(`${pad}${k}: ${val}`);
    }
  }
  return out;
}

const titleOf = (o) => o.title || o.role || o.degree || o.name || o.label || o.term || "";

// ---- chunks ----------------------------------------------------------------

const chunks = [];
const add = (section, url, title, body) => {
  // a list of plain lines is used as is; anything else (objects, lists of objects) is flattened
  const lines = Array.isArray(body) && body.every((x) => typeof x === "string") ? body : flatten(body);
  const text = lines.join("\n").trim();
  if (text) chunks.push({ id: chunks.length, section, title, url, text });
};
const each = (section, url, list) => list.forEach((item) => add(section, url, titleOf(item), item));

add("Profile", `${SITE}/`, "Profile and links", site.site);
add("About", `${SITE}/#about`, "About Diego", site.about);
add("Numbers", `${SITE}/`, "Key numbers", site.stats.map((s) => `${s.value} ${s.unit} ${s.label}`));
add("Teaching and speaking", `${SITE}/#speaking`, site.speaking.title, site.speaking);
add("Featured", `${SITE}/#work`, "Featured work", site.featured);
// a project with its own page links there; the rest go to the work grid
site.projects.forEach((p) => add("Projects", p.caseStudy ? `${SITE}${p.caseStudy}` : `${SITE}/#work`, titleOf(p), p));
each("Experience", `${SITE}/experience/`, site.experience);
each("Leadership", `${SITE}/#leadership`, site.leadership);
each("News coverage", `${SITE}/news/`, site.news);
add("Education", `${SITE}/#about`, "Education", site.education);
add("Honors", `${SITE}/#about`, "Honors and awards", site.honors);
add("Credentials", `${SITE}/certificates/`, "Main credentials", site.allCredentials);
add("Credentials", `${SITE}/certificates/#manufacturing-academy`, "Apple Manufacturing Academy courses", site.manufacturingAcademy);
add("Certificates", `${SITE}/certificates/`, "Other certificates and training", site.certificates);
for (const [k, v] of Object.entries(site.outside)) {
  if (typeof v === "object" && !SKIP.has(k) && k !== "brand") add("Outside the lab", `${SITE}/#outside`, v.title || k, v);
}
add("Outside the lab", `${SITE}/#outside`, "Outside the lab", {
  title: site.outside.title, lede: site.outside.lede, brand: site.outside.brand,
});
// places he has been (the globe on /outside/) and his AI coding token count (the hero
// card); the places line also goes in the overview, so the counts are always exact
const placesData = JSON.parse(readFileSync(join(root, "content/places.json"), "utf8"));
const tokens = JSON.parse(readFileSync(join(root, "content/tokens.json"), "utf8"));
const placesLine = (() => {
  const p = placesData;
  const states = p.states.list.filter((x) => x.fips !== "11").map((x) => x.name);
  const dc = p.states.list.some((x) => x.fips === "11");
  return `Places Diego has been (${p.countries.length} countries besides the United States, plus ${states.length} US states${dc ? " and Washington, D.C." : ""}): ${p.countries.map((c) => c.short).join(", ")}. US states: ${states.join(", ")}${dc ? "; also Washington, D.C. (not a state)" : ""}. Right now he is in ${p.now.city}, ${p.now.country}; he is based in Auburn, Alabama for his PhD. The Outside the lab page shows these on an interactive globe.`;
})();
add("Outside the lab", `${SITE}/outside/#places`, "Places I've been", { text: placesLine });
add("AI engineering", `${SITE}/`, "Claude Code and Codex tokens", {
  text: `Diego has used about ${(tokens.total / 1e9).toFixed(1)} billion tokens with AI coding agents (Claude Code and OpenAI Codex) as of ${tokens.date}, counted from his local session logs (input, output and cached tokens). Claude Code: about ${(tokens.claude / 1e9).toFixed(1)} billion. Codex: about ${(tokens.codex / 1e6).toFixed(1)} million. The count is shown on the home page.`,
});
add("Research", `${SITE}/research/`, "Research focus", research.researchIntro);
each("Publications", `${SITE}/research/`, research.papers);
add("Reports", `${SITE}/research/`, "Technical reports", research.reports);
each("Presentations", `${SITE}/research/`, research.presentations);
add("Research materials", `${SITE}/research/`, "Research materials", research.researchMaterials);
add("OpEx framework", `${SITE}/research/opex-framework/`, "Operational excellence framework", {
  framework: research.opexFramework,
  themes: Object.values(research.opexThemes).map((t) => `${t.name} (score ${t.score})`),
});
add("Tiger Motors case study", `${SITE}/work/tiger-motors/`, tigerMotors.title, tigerMotors);
each("Events", `${SITE}/`, events);

// Case pages (/ai, /research): their full text, one chunk per section, read from the built site in
// out/. `npm run build` runs this script again after next build (postbuild), so the copy served with
// the site always matches the pages. Only pages built on CaseShell (marked by data-lede) are read.
const BUILT = join(root, "out");
const decode = (t) =>
  t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&ndash;|&mdash;/g, "-").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));
const htmlText = (h) =>
  decode(
    h.replace(/<(span|p)[^>]*aria-hidden="true"[^>]*>[^<]*<\/\1>/gi, "").replace(/<\/span>\s*<span/gi, "</span> <span").replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<li[^>]*>/gi, "\n- ").replace(/<\/dt>/gi, ": ").replace(/<\/t[dh]>/gi, " | ")
      .replace(/<(br|\/p|\/div|\/h\d|\/dd|\/tr|\/ul|\/ol|\/figcaption|\/dl)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  ).replace(/[ \t]+/g, " ").replace(/ \|\s*\n/g, "\n").replace(/\n\s*\n+/g, "\n").trim();
let casePages = 0;
for (const dir of ["ai", "research"]) {
  if (!existsSync(join(BUILT, dir))) continue;
  for (const d of readdirSync(join(BUILT, dir), { withFileTypes: true })) {
    const file = join(BUILT, dir, d.name, "index.html");
    if (!d.isDirectory() || !existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    if (!html.includes("data-lede")) continue;
    const url = `${SITE}/${dir}/${d.name}/`;
    const title = htmlText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? d.name);
    const aside = html.match(/<aside[^>]*>([\s\S]*?)<\/aside>/i)?.[1] ?? "";
    add("Case page", url, `${title}: summary and facts`, htmlText(aside.replace(/<nav[\s\S]*?<\/nav>/i, "")).split("\n"));
    for (const [, id, body] of html.matchAll(/<section id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi)) {
      const lines = htmlText(body).split("\n");
      add("Case page", `${url}#${id}`, `${title}: ${lines[0].replace(/^0\d\s*[-—]\s*/, "")}`, lines);
    }
    casePages++;
  }
}

// Résumé: one chunk per heading
const resumeHtml = readFileSync(join(root, "resume/resume.html"), "utf8");
const body = resumeHtml.replace(/[\s\S]*?<body[^>]*>/i, "").replace(/<\/body>[\s\S]*/i, "");
for (const part of body.split(/<h2[^>]*>/i).slice(1)) {
  const [head, rest] = part.split(/<\/h2>/i);
  const text = rest
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<(br|\/p|\/div|\/h3|\/dd|\/ul)[^>]*>/gi, "\n")
    .replace(/<\/dt>/gi, ": ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&rsquo;/g, "'").replace(/&ndash;|&mdash;/g, "-")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  add("Résumé", `${SITE}/Diego-Caputo-Resume.pdf`, `Résumé: ${head.trim()}`, text.split("\n"));
}

// ---- public profiles: ORCID and GitHub, read through their free public APIs --
// Each build pulls them fresh. If an API is down, the copy from the last
// successful build (the knowledge.json already in public/ask) is kept.

const OUT = join(root, "public/ask/knowledge.json");
let previous = null;
try {
  previous = JSON.parse(readFileSync(OUT, "utf8"));
} catch {}

async function getJSON(url, headers = {}) {
  const res = await fetch(url, { headers: { "User-Agent": "diegocaputo.com-knowledge-build", ...headers }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}
const orcidId = s0(site.site.links.orcid).match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/)?.[0];
const ghUser = s0(site.site.links.github).match(/github\.com\/([^/?#]+)/)?.[1];
function s0(v) {
  return typeof v === "string" ? v : "";
}

async function orcidChunk() {
  const r = await getJSON(`https://pub.orcid.org/v3.0/${orcidId}/record`, { Accept: "application/json" });
  const a = r["activities-summary"] || {};
  const date = (d) => [d?.year?.value, d?.month?.value].filter(Boolean).join("-");
  const affil = (key) =>
    (a[key]?.["affiliation-group"] || []).flatMap((g) => g.summaries || []).map((x) => Object.values(x)[0]).map((s) =>
      `- ${[s["role-title"], s["department-name"], s.organization?.name].filter(Boolean).join(", ")}${date(s["start-date"]) ? ` (${date(s["start-date"])} to ${date(s["end-date"]) || "present"})` : ""}`,
    );
  const works = (a.works?.group || []).map((g) => g["work-summary"][0]).map((w) => {
    const doi = (w["external-ids"]?.["external-id"] || []).find((e) => e["external-id-type"] === "doi")?.["external-id-value"];
    return `- ${w.title?.title?.value} [${w.type}]${w["journal-title"]?.value ? `, ${w["journal-title"].value}` : ""}${w["publication-date"]?.year?.value ? ` (${w["publication-date"].year.value})` : ""}${doi ? `, https://doi.org/${doi}` : ""}`;
  });
  const funds = (a.fundings?.group || []).map((g) => g["funding-summary"][0]).map((f) => `- ${f.title?.title?.value}, ${f.organization?.name}`);
  const lines = [
    `ORCID record ${orcidId} (public, synced on each site build).`,
    ...(works.length ? [`Works on ORCID (${works.length}):`, ...works] : ["Works on ORCID: none listed yet."]),
    ...(affil("employments").length ? ["Employment on ORCID:", ...affil("employments")] : []),
    ...(affil("educations").length ? ["Education on ORCID:", ...affil("educations")] : []),
    ...(funds.length ? ["Funding on ORCID:", ...funds] : []),
  ];
  return { section: "ORCID", title: "ORCID record", url: `https://orcid.org/${orcidId}`, text: lines.join("\n") };
}

async function githubChunk() {
  const repos = (await getJSON(`https://api.github.com/users/${ghUser}/repos?per_page=100&sort=pushed`, { Accept: "application/vnd.github+json" }))
    .filter((r) => !r.fork && !r.private && r.name.toLowerCase() !== ghUser.toLowerCase());
  const lines = [
    `GitHub profile ${ghUser}: ${repos.length} public repositories (synced on each site build), most recently updated first.`,
    ...repos.map((r) =>
      `- ${r.name}: ${r.description || "no description"}${r.language ? ` [${r.language}]` : ""}${r.homepage ? `. Live: ${r.homepage}` : ""}. Code: ${r.html_url}. Last updated ${r.pushed_at.slice(0, 10)}.`,
    ),
  ];
  return { section: "GitHub", title: "GitHub repositories", url: `https://github.com/${ghUser}`, text: lines.join("\n") };
}

const profileChunks = [];
for (const [name, fn, ok] of [["ORCID", orcidChunk, orcidId], ["GitHub", githubChunk, ghUser]]) {
  if (!ok) continue;
  try {
    profileChunks.push(await fn());
  } catch (e) {
    const old = previous?.chunks?.find((c) => c.section === name);
    if (old) profileChunks.push({ section: old.section, title: old.title, url: old.url, text: old.text });
    console.warn(`${name} sync failed (${e.message}); ${old ? "kept the last copy" : "skipped"}`);
  }
}
for (const c of profileChunks) add(c.section, c.url, c.title, c.text.split("\n"));

// Diego's own notes (chatbot/facts.md): always sent with the overview
const facts = readFileSync(join(root, "chatbot/facts.md"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const notes = facts
  .split(/^## /m)
  .slice(1)
  .flatMap((part) => {
    const [head, ...rest] = part.split("\n");
    const lines = rest.filter((l) => l.trim());
    const items = lines.filter((l) => /^\s*[-*] /.test(l));
    let n = 0;
    // numbered, with the count in the heading, so the model never miscounts
    return [
      `${head.trim()}${items.length ? ` (${items.length} in total)` : ""}:`,
      ...lines.map((l) => (/^\s*[-*] /.test(l) ? `${++n}. ${l.replace(/^\s*[-*] /, "")}` : l)),
    ];
  });

// ---- overview: always sent, so counts and lists are always complete ---------

const s = site.site;
const overview = [
  `${s.name}: ${s.title}, ${s.org} (${s.location}). ${s.intro}`,
  `In his own words: ${site.about.body}`,
  `Background: ${site.about.bodyShort}`,
  `Languages: ${site.about.languages}.`,
  placesLine,
  `Public contact: ${s.links.email}. Résumé: ${SITE}${s.links.resume}.`,
  `Profiles: ${Object.entries(s.links).filter(([k, v]) => v && v.startsWith("http")).map(([k, v]) => `${k} ${v}`).join("; ")}.`,
  "",
  ...(notes.length ? ["", "Diego's own notes (authoritative):", ...notes] : []),
  "",
  `All projects shown on the site (${site.projects.length + 1}). The label after each is the project's category on the site, not a leadership title; for what Diego led, use the Leadership roles list above.`,
  `1. ${site.featured.title} (featured; Diego's role: ${site.featured.role})`,
  ...site.projects.map((p, i) => `${i + 2}. ${p.title} [category: ${p.kind}] (${p.year})`),
  "",
  `Jobs and positions (${site.experience.length}), with where and when:`,
  ...site.experience.map((r) => `- ${r.role}, ${r.org} (${r.place}), ${r.period}`),
  "",
  "Timeline, oldest first (places included, so where he lived and when he moved can be worked out):",
  ...[
    ...site.experience.map((r) => ({ y: parseInt(r.period.match(/\d{4}/)?.[0] ?? "9999"), t: `${r.period}: ${r.role}, ${r.org}, ${r.place}` })),
    ...site.education.map((e) => ({ y: parseInt(e.year.match(/\d{4}/)?.[0] ?? "9999") + 0.5, t: `${e.year}: ${e.degree} ${/expected/i.test(e.year) ? "(in progress)" : "completed"}, ${e.school}${/auburn/i.test(e.school) ? " (Auburn, Alabama, USA)" : ""}` })),
  ]
    .sort((a, b) => a.y - b.y)
    .map((x) => `- ${x.t}`),
  ...(() => {
    const start = (r) => parseInt(r.period.match(/\d{4}/)?.[0] ?? "0");
    const us = site.experience.filter((r) => /\b(AL|USA|Alabama)\b/.test(r.place)).map(start);
    const dr = site.experience.filter((r) => /Dominican/i.test(r.place)).map((r) => parseInt(r.period.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "0"));
    return us.length && dr.length
      ? [`Note: AL = Alabama, USA. His last role in the Dominican Republic ended in ${Math.max(...dr)}; his first role in the USA started in ${Math.min(...us)}.`]
      : [];
  })(),
  "",
  `Student leadership roles (${site.leadership.length}):`,
  ...site.leadership.map((l) => `- ${l.title} (${l.period})`),
  "",
  "Education:",
  ...site.education.map((e) => `- ${e.degree}, ${e.school}, ${e.year}${e.honor ? `, ${e.honor}` : ""}`),
  "",
  "Honors:",
  ...site.honors.map((h) => `- ${h.title} (${h.year})`),
  "",
  `Publications and manuscripts (${research.papers.length}):`,
  ...research.papers.map((p) => `- ${p.title}${p.status ? ` [${p.status}]` : ""}${p.venue ? `, ${p.venue}` : ""}${p.year ? ` (${p.year})` : ""}`),
  // first line of each synced profile, so the bot always knows they exist
  ...profileChunks.flatMap((c) => ["", c.text.split("\n")[0], ...(c.section === "GitHub" ? c.text.split("\n").slice(1).map((l) => l.replace(/\. Code: .*$/, "")) : [])]),
].join("\n");

// Served with the site; the Worker reads it from https://diegocaputo.com/ask/knowledge.json
const data = JSON.stringify({ built: new Date().toISOString(), overview, chunks });
// public/ask (copied into the next build), and out/ask when this runs after a build
for (const out of [OUT, ...(existsSync(BUILT) ? [join(BUILT, "ask/knowledge.json")] : [])]) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, data);
}
// bundled fallback copy for the Worker (chatbot/worker/src/knowledge.js)
writeFileSync(
  join(root, "chatbot/worker/src/knowledge.js"),
  `// Generated by chatbot/build-knowledge.mjs: edit the site content or chatbot/facts.md instead.\nexport default ${data};\n`,
);
const chars = overview.length + chunks.reduce((n, c) => n + c.text.length, 0);
console.log(`ask/knowledge.json: ${chunks.length} chunks (${casePages} case pages), overview ${overview.length} chars, total ~${Math.round(chars / 4)} tokens`);
