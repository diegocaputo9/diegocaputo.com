import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Featured } from "@/components/Featured";
import { BackButton, BackTo } from "@/components/BackTo";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { WorkList } from "@/components/WorkList";
import { site } from "@/content/site";

const description =
  "Lean, Six Sigma and AI projects by Diego Caputo: the Tiger Motors Lean Education Center, Green Belt programs abroad, sawmill diagnostics and a digital kanban.";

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

// All selected work: the Tiger Motors card, then every project as a wide card
// that opens its own page. Linked quietly under the card on the home page.
export default function WorkPage() {
  return (
    <>
      <BreadcrumbLd items={[["Selected work", "/work/"]]} />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative isolate pt-12 outline-none md:pt-16">
        <div className="mx-auto max-w-page px-5 pt-16 md:px-8">
          <BackTo fallback={{ href: "/#work", label: "Home" }} />
        </div>
        <Featured
          asH1
          title="Selected work"
          intro="Everything in one place: a lean learning lab for manufacturing training, Lean Six Sigma Green Belt programs in the United States, Germany and Spain, process diagnostics for rural manufacturers, and software I build with AI-assisted development, from a digital Heijunka and Kanban system to a clinic website and computer vision inspection. Open any card for the full project."
        />
        <WorkList />
        <BackButton fallback="/#work" />
      </main>
      <Footer />
    </>
  );
}
