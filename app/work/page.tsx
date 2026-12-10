import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Featured } from "@/components/Featured";
import { BackHome } from "@/components/BackHome";
import { HomeLink } from "@/components/HomeLink";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Work } from "@/components/Work";
import { site } from "@/content/site";

const description =
  "Lean manufacturing, Six Sigma and AI engineering projects by Diego Caputo: the Tiger Motors Lean Education Center at Auburn, International Lean Six Sigma Green Belt programs, a lab partnership with THWS Germany, sawmill diagnostics, a digital Heijunka and Kanban system, capstone advising and ChapterCore.";

export const metadata: Metadata = {
  title: `Lean Manufacturing & AI Engineering Projects, ${site.name}`,
  description,
  alternates: { canonical: "/work/" },
  openGraph: {
    title: `Lean Manufacturing & AI Engineering Projects, ${site.name}`,
    description,
    url: `${site.url}/work/`,
    type: "website",
    images: [{ url: "/og-card.png", width: 1200, height: 630 }],
  },
};

// All projects. The home page shows only the first two on phones and links here.
export default function WorkPage() {
  return (
    <>
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-[1274px] px-5 pt-16 md:px-8">
          <HomeLink fallback="/#work" className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft size={14} />
            Home
          </HomeLink>
        </div>
        <Featured
          asH1
          title="Lean manufacturing and AI engineering projects"
          intro="Projects from my work at Auburn University: a lean learning lab for manufacturing training, Lean Six Sigma Green Belt programs in the United States, Germany and Spain, process diagnostics for rural manufacturers, and software I build with AI-assisted development, from a digital Heijunka and Kanban system to student organization tools."
        />
        <Work phoneOrder={["International Lean Six Sigma Green Belt programs", "ChapterCore"]} />
        <BackHome fallback="/#work" />
      </main>
      <Footer />
    </>
  );
}
