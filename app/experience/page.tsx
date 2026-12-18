import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Experience } from "@/components/Experience";
import { BackHome } from "@/components/BackHome";
import { IndustriesGrid } from "@/components/Approach";
import { Footer } from "@/components/Footer";
import { Leadership } from "@/components/Leadership";
import { Nav } from "@/components/Nav";
import { site } from "@/content/site";

const description =
  "Diego Caputo's full work history: Auburn research, teaching and Lean Six Sigma programs, plus earlier roles in data, process engineering and production.";

export const metadata: Metadata = {
  title: `Industrial Engineering Experience, ${site.name}`,
  description,
  alternates: { canonical: "/experience/" },
  openGraph: {
    title: `Industrial Engineering Experience, ${site.name}`,
    description,
    url: `${site.url}/experience/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

// Full history. The home page shows the first three roles on phones and links here.
export default function ExperiencePage() {
  return (
    <>
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            Home
          </Link>
        </div>
        <Experience asH1 title="Work history" intro={<IndustriesGrid className="mt-10 md:mt-12" />} />
        <Leadership />
        <BackHome fallback="/" />
      </main>
      <Footer />
    </>
  );
}
