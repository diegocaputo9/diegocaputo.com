import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { BackHome } from "@/components/BackHome";
import { Footer } from "@/components/Footer";
import { HomeLink } from "@/components/HomeLink";
import { Nav } from "@/components/Nav";
import { Outside } from "@/components/Outside";
import { site } from "@/content/site";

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
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <HomeLink fallback="/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            Home
          </HomeLink>
        </div>
        <h1 className="sr-only">Outside the lab: drones, thermal imaging, 3D printing and cycling</h1>
        <Outside />
        <BackHome fallback="/" />
      </main>
      <Footer />
    </>
  );
}
