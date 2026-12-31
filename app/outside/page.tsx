import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { BackHome } from "@/components/BackHome";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PageHeader } from "@/components/PageHeader";
import { Outside } from "@/components/Outside";
import { outside, site } from "@/content/site";

const description =
  "Outside the lab: Diego Caputo's drone photogrammetry, thermal inspection, Gaussian splat 3D capture, 3D printing and cycling with the Auburn Flyers.";

export const metadata: Metadata = {
  title: `Outside the Lab, ${site.name}`,
  description,
  alternates: { canonical: "/outside/" },
  openGraph: {
    title: `Outside the Lab, ${site.name}`,
    description,
    url: `${site.url}/outside/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

export default function OutsidePage() {
  return (
    <>
      <BreadcrumbLd items={[["Outside the lab", "/outside/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <PageHeader word="OUTSIDE" title="Outside the lab" intro={outside.lede} />
        <Outside bare />
        <BackHome fallback="/" />
      </main>
      <Footer />
    </>
  );
}
