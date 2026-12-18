import Link from "next/link";
import { site } from "@/content/site";
import { ResumeBand } from "./ResumeBand";

// Plain links to every inner page: helps visitors past the home page and lets
// search engines discover each page from anywhere on the site.
const explore = [
  { href: "/research/", label: "Lean training research" },
  { href: "/work/", label: "All projects" },
  { href: "/work/tiger-motors/", label: "Tiger Motors lean lab case study" },
  { href: "/experience/", label: "Work history" },
  { href: "/certificates/", label: "Certificates" },
  { href: "/news/", label: "In the news" },
];

// Footer laid out like the title block of an engineering drawing.
export function Footer() {
  const cells = [
    ["Name", site.name],
    ["Discipline", site.role],
    ["Location", site.location],
    ["Sheet", `© ${new Date().getFullYear()}`],
  ];
  return (
    <footer className="mx-auto max-w-page px-5 pb-12 pt-4 md:px-8">
      <ResumeBand />
      <nav aria-label="Explore the site" className="mb-4 border border-line px-4 py-3">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">Explore</p>
        <ul className="mt-1 flex flex-wrap gap-x-5">
          {explore.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center text-[14px] text-ink-2 underline-offset-4 transition-colors hover:text-accent hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <dl className="grid grid-cols-2 border border-line md:grid-cols-4">
        {cells.map(([k, v], i) => (
          <div
            key={k}
            className={`px-4 py-3 ${i % 2 === 1 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}
          >
            <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-3">{k}</dt>
            <dd className="mt-1 text-[14px] text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
    </footer>
  );
}
