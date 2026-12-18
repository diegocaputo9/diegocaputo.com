import { PauseOffscreen } from "@/components/PauseOffscreen";
import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Geist, Geist_Mono } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";
import { RouteMemory } from "@/components/BackHome";
import { PdfViewer } from "@/components/PdfViewer";
import { AskDiego } from "@/components/AskDiego";
import { AskDiegoClassic } from "@/components/AskDiegoClassic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// display face for the name: tall, narrow, after Chicago's industrial signage
const display = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  verification: { other: { "msvalidate.01": "2C5178B852F65B8CDD26FEFAF6FAFA2F" } },
  title: `${site.name}, ${site.role} at Auburn University`,
  description: site.intro,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    site.name,
    "Industrial Engineer",
    "Industrial and Systems Engineering",
    "Lean",
    "Continuous Improvement",
    "Operational Excellence",
    "Auburn University",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: `${site.name}, ${site.role} at Auburn University`,
    description: site.intro,
    url: site.url,
    siteName: site.name,
    locale: "en_US",
    type: "profile",
    images: [{ url: "/og-card.png", width: 1200, height: 630, alt: `${site.name}, ${site.role}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}, ${site.role} at Auburn University`,
    description: site.intro,
    images: ["/og-card.png"],
  },
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

// GitHub Pages can't send custom response headers, so the CSP is set here.
// 'unsafe-inline' scripts are required by Next.js static export's inline bootstrap.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self' https://ask-diego.diegocaputo9.workers.dev",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

// Home intro (globals.css, "Home intro"): plays once per tab session on the home
// page, unless the visitor arrived at a section (#hash) or prefers less motion.
// The first tap, scroll or key press skips it. Runs before paint, so nothing flashes.
// html.intro-over marks the end (every one-off animation in the hero has finished);
// the resize event makes the guide dot re-measure.
// After a new deploy, GitHub Pages no longer has the previous build's CSS/JS
// files. A tab opened before the deploy can then ask for a file that is gone
// and paint the next page unstyled. If a site stylesheet or script fails to
// load, reload once so the page comes back with the current files.
const staleAssetScript = `(()=>{addEventListener("error",e=>{const t=e.target;const u=t&&(t.href||t.src)||"";if(!/\\/_next\\/static\\//.test(u))return;if((t.tagName!=="LINK"||t.rel!=="stylesheet")&&t.tagName!=="SCRIPT")return;try{const k="dc-asset-reload",n=Date.now(),l=+sessionStorage.getItem(k)||0;if(n-l<30000)return;sessionStorage.setItem(k,n)}catch(_){}location.reload()},true)})();`;

const introScript = `(function(){try{var r=document.documentElement;if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("intro:seen"))return;sessionStorage.setItem("intro:seen","1");r.classList.add("intro");var ev=["pointerdown","wheel","keydown","touchstart"];var off=function(){ev.forEach(function(e){removeEventListener(e,done,true)})};var over=function(){if(r.classList.contains("intro-over"))return;r.classList.add("intro-over");dispatchEvent(new Event("resize"))};var done=function(){r.classList.add("intro-done");off();setTimeout(over,60)};ev.forEach(function(e){addEventListener(e,done,{capture:true,passive:true})});addEventListener("load",function(){var t=document.getElementById("top");if(!t||!t.getAnimations){setTimeout(over,4000);return}var a=t.getAnimations({subtree:true}).filter(function(x){return x.effect&&x.effect.getTiming().iterations!==Infinity});Promise.all(a.map(function(x){return x.finished.catch(function(){})})).then(function(){off();over()});setTimeout(over,8000)});}catch(e){}})();`;

// Theme before paint: the saved choice, else the system setting (and follow the
// system while nothing is saved). No flash of the wrong theme.
const themeScript = `(function(){var r=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)");function a(){var t=null;try{t=localStorage.getItem("theme")}catch(e){}r.dataset.theme=t==="light"||t==="dark"?t:q.matches?"dark":"light"}a();q.addEventListener("change",a);})();`;

const unitZoomScript = `(function(){var r=document.documentElement;function m(){var z=parseFloat(getComputedStyle(r).zoom)||1;var d=document.createElement("div");d.style.cssText="position:absolute;top:0;left:0;width:100vw;height:0;visibility:hidden;pointer-events:none";r.appendChild(d);var w=d.offsetWidth;r.removeChild(d);var u=z>1&&w>0?w/(innerWidth/z):1;u=Math.abs(u-1)<0.02?1:u;r.style.setProperty("--uz",String(u));}m();addEventListener("resize",m);})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // the zoom script below sets --uz on <html> before React loads; that one
    // attribute is expected to differ from the server HTML
    <html lang="en" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} antialiased`} suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={csp} />}
        {/* large-monitor zoom: measure whether this browser scales vw by the page zoom (see globals.css) */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: unitZoomScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script dangerouslySetInnerHTML={{ __html: staleAssetScript }} />
      </head>
      <body className="min-h-[calc(100*var(--dvh))]">
        {children}
        <PdfViewer />
        <RouteMemory />
        <PauseOffscreen />
        {site.chatMode === "classic" ? <AskDiegoClassic /> : <AskDiego />}
        {/* No third-party analytics: Safari's Advanced Tracking and Fingerprinting
            Protection blocks Cloudflare's beacon and then shows visitors a
            "reduce advanced privacy protection" banner. */}
      </body>
    </html>
  );
}
