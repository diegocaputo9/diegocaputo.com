import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { BackHome } from "@/components/BackHome";
import { Footer } from "@/components/Footer";
import { HomeLink } from "@/components/HomeLink";
import { Nav } from "@/components/Nav";
import { Approach } from "@/components/Approach";
import { TrackHeader } from "@/components/Tracks";
import { Work } from "@/components/Work";
import { site } from "@/content/site";

const description =
  "Diego Caputo's operations work: Lean Six Sigma programs in three countries, a +65% defect detection gain at BSH Bosch, sawmill diagnostics and Lean labs.";

export const metadata: Metadata = {
  title: `Operations, Lean & Six Sigma, ${site.name}`,
  description,
  alternates: { canonical: "/operations/" },
  openGraph: {
    title: `Operations, Lean & Six Sigma, ${site.name}`,
    description,
    url: `${site.url}/operations/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function OperationsPage() {
  return (
    <>
      <BreadcrumbLd items={[["Operations", "/operations/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <HomeLink fallback="/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            Home
          </HomeLink>
        </div>
        <TrackHeader track="ops" />
        <Approach withIndustries />
        <div className="mx-auto max-w-page px-5 md:px-8">
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
            <span className="text-accent">03</span> / Operations projects
          </p>
        </div>
        <Work track="ops" />
        <BackHome fallback="/" />
      </main>
      <Footer />
    </>
  );
}
