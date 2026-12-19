import { about, anchorId, education, honors, legoInspector, projects, site, tracks } from "@/content/site";
import { papers } from "@/content/research";

// /llms.txt: a plain summary of the site for AI assistants and agents
// (llmstxt.org convention). Built from the same content as the pages, so it
// never says anything the site doesn't. Public email only; no phone, no Gmail.
export const dynamic = "force-static";

const U = site.url;
const page = { ai: "/ai/", ops: "/operations/", teach: "/teaching/" } as const;

function build() {
  const L: string[] = [];
  L.push(`# ${site.name}`, "");
  L.push(`> ${site.name} is an industrial and systems engineer and a PhD student in Industrial & Systems Engineering at ${site.org} (${site.location}). He works where lean manufacturing, operations and AI meet: he teaches Lean on the shop floor, leads improvement projects in industry, and builds AI-assisted tools for industrial engineering.`, "");
  L.push(`${site.lookingFor}. Contact: ${site.links.email} or ${U}/contact/. Languages: ${about.languages}.`, "");

  L.push("## Areas of expertise", "");
  for (const f of [...site.focus, ...about.research]) L.push(`- ${f}`);
  L.push("");

  L.push("## Results in numbers", "");
  for (const t of Object.values(tracks))
    for (const n of t.numbers) L.push(`- ${n.value} ${n.unit}: ${n.label} (${t.label})`);
  L.push("");

  L.push("## Main pages", "");
  L.push(`- [Home](${U}/): overview, approach, selected work`);
  for (const t of Object.entries(tracks)) {
    const [key, v] = t;
    L.push(`- [${v.title}](${U}${page[key as keyof typeof page]}): ${v.intro}`);
  }
  L.push(`- [Research](${U}/research/): dissertation and papers on how lean manufacturing is taught and evaluated`);
  L.push(`- [Work history](${U}/experience/): roles in industry and at ${site.org}`);
  L.push(`- [Let's talk](${U}/contact/): the roles he is looking for and a contact form`);
  L.push("");

  L.push("## Projects", "");
  L.push(`- [${legoInspector.title}](${U}/ai/vision-aoi/): ${legoInspector.summary.split(". ")[0]}.`);
  for (const p of projects) {
    const href = p.caseStudy ?? `${page[p.track]}#${anchorId(p.title)}`;
    L.push(`- [${p.title}](${U}${href}): ${p.summary}`);
  }
  L.push(`- [Tiger Motors Lean Education Center](${U}/work/tiger-motors/): the online Lean course and learning lab he builds`);
  L.push("");

  L.push("## Research papers", "");
  for (const p of papers) L.push(`- [${p.title}](${U}${p.page}): ${p.venue}, ${p.status}. ${p.summary}`);
  L.push("");

  L.push("## Education", "");
  for (const e of education) L.push(`- ${e.degree}, ${e.school}, ${e.year}${e.honor ? ` (${e.honor})` : ""}`);
  L.push("");

  L.push("## Honors", "");
  for (const h of honors) L.push(`- ${h.title}`);
  L.push("");

  L.push("## Profiles", "");
  const prof: [string, string][] = [
    ["LinkedIn", site.links.linkedin],
    ["GitHub", site.links.github],
    ["ORCID", site.links.orcid],
    ["Web of Science", site.links.webofscience],
    ["Google Scholar", site.links.scholar],
    ["ResearchGate", site.links.researchgate],
  ];
  for (const [n, h] of prof) if (h) L.push(`- [${n}](${h})`);
  L.push("");

  L.push("## Optional", "");
  L.push(`- [Résumé (PDF)](${U}${site.links.resume})`);
  for (const r of site.resumes) L.push(`- [${r.id === "cv" ? r.label : `${r.label} résumé`} (PDF)](${U}${r.href})`);
  L.push(`- [Certificates](${U}/certificates/)`, `- [In the news](${U}/news/)`, `- [Outside the lab](${U}/outside/)`);
  L.push("");
  return L.join("\n");
}

export function GET() {
  return new Response(build(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
