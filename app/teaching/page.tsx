import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { BackHome } from "@/components/BackHome";
import { Footer } from "@/components/Footer";
import { HomeLink } from "@/components/HomeLink";
import { Nav } from "@/components/Nav";
import { Featured } from "@/components/Featured";
import { Speaking } from "@/components/Speaking";
import { TrackHeader } from "@/components/Tracks";
import { Work } from "@/components/Work";
import { site } from "@/content/site";

const description =
  "Diego Caputo teaches Lean: hands-on labs for 60-80 engineers a semester, Green Belt programs in the USA, Germany and Spain, Honda training and senior design.";

export const metadata: Metadata = {
  title: `Teaching Lean & Six Sigma, ${site.name}`,
  description,
  alternates: { canonical: "/teaching/" },
  openGraph: {
    title: `Teaching Lean & Six Sigma, ${site.name}`,
    description,
    url: `${site.url}/teaching/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function TeachingPage() {
  return (
    <>
      <BreadcrumbLd items={[["Teaching", "/teaching/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <HomeLink fallback="/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            Home
          </HomeLink>
        </div>
        <TrackHeader track="teach" />
        <Speaking />
        <Featured title="Tiger Motors Lean Education Center" />
        <Work track="teach" />
        <BackHome fallback="/" />
      </main>
      <Footer />
    </>
  );
}
