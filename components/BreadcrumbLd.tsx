import { site } from "@/content/site";

// schema.org BreadcrumbList: lets search engines show "diegocaputo.com › AI › Vision AOI"
// under a result instead of the bare address. Home is added first automatically.
export function BreadcrumbLd({ items }: { items: [name: string, path: string][] }) {
  const trail: [string, string][] = [["Home", "/"], ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${site.url}${path}`,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />;
}
