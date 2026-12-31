import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { ContactEmail } from "@/components/ContactEmail";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { academicProfiles } from "@/components/profiles";
import { site } from "@/content/site";

const description = `${site.lookingFor}. Email, résumés and a message form for ${site.name}.`;

export const metadata: Metadata = {
  title: `Let's Talk: Contact ${site.name}`,
  description,
  alternates: { canonical: "/contact/" },
  openGraph: {
    title: `Let's talk, ${site.name}`,
    description,
    url: `${site.url}/contact/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function ContactPage() {
  const links = [
    { href: site.links.linkedin, label: "linkedin.com/in/diegorcaputo" },
    { href: site.links.github, label: "github.com/diegocaputo9" },
    ...academicProfiles.map((p) => ({ href: p.href, label: p.label })),
  ];
  return (
    <>
      <BreadcrumbLd items={[["Let's talk", "/contact/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pb-16 pt-16 md:px-8">
          <p className="font-mono text-[12px] text-ink-3">/contact</p>
          <h1 className="num mt-3 text-[clamp(76px,17vw,240px)] uppercase text-ink">Let&apos;s talk</h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-snug text-ink md:text-xl">{site.lookingFor}.</p>

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div>
              <ContactEmail email={site.links.email} />
              <ul className="mt-6 space-y-2.5 font-mono text-[13px]">
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ink underline underline-offset-4 hover:text-accent">
                      {l.label}
                      <ArrowUpRight size={12} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="mt-8 flex flex-col items-start gap-2.5">
                {site.resumes.map((r) => (
                  <li key={r.id}>
                    <a
                      href={r.href}
                      data-pdf-title={`${site.name}, ${r.label}`}
                      className="group inline-flex items-center gap-2 border border-accent px-3.5 py-2.5 font-mono text-[12px] uppercase tracking-[0.06em] text-ink transition-colors hover:bg-accent hover:text-bg"
                    >
                      <ArrowDown size={13} aria-hidden className="transition-transform group-hover:translate-y-0.5" />
                      {r.label}
                      {r.id === "cv" ? "" : " résumé"}
                      <span className="text-ink-3 group-hover:text-bg">(PDF)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
