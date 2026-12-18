import type { Metadata } from "next";
import Link from "next/link";

// Old address of the Vision AOI page: send visitors and old links on.
export const metadata: Metadata = {
  title: "Vision AOI",
  alternates: { canonical: "/ai/vision-aoi/" },
  robots: { index: false },
};

export default function OldAoiAddress() {
  return (
    <main className="mx-auto max-w-page px-5 pt-40 md:px-8">
      <meta httpEquiv="refresh" content="0; url=/ai/vision-aoi/" />
      <p className="text-ink-2">
        This page moved to <Link href="/ai/vision-aoi/" className="text-ink underline">/ai/vision-aoi/</Link>.
      </p>
    </main>
  );
}
