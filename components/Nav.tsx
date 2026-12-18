"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { site } from "@/content/site";
import { FileText } from "@phosphor-icons/react";
import { markHomeReturn } from "./homeReturn";
import { ResumeMenu } from "./ResumeMenu";
import { ThemeSwitch } from "./ThemeSwitch";
import { zoomScale } from "./zoomScale";

// Tabs are pages; Contact is a framed button that goes to the contact block on
// the home page.
const links = [
  { id: "ai", href: "/ai/", label: "AI" },
  { id: "operations", href: "/operations/", label: "Operations" },
  { id: "teaching", href: "/teaching/", label: "Teaching" },
  { id: "research", href: "/research/", label: "Research" },
  { id: "experience", href: "/experience/", label: "Experience" },
  { id: "outside", href: "/outside/", label: "Outside the lab" },
];

const glide = { type: "spring", stiffness: 420, damping: 34, mass: 0.7 } as const;
const lock = { type: "spring", stiffness: 520, damping: 22, mass: 0.6 } as const;

// One corner of the selection frame (a drafting bracket).
const corner = "absolute h-[7px] w-[7px] border-current";

// Top bar: the name on the left, plain text tabs on the right. The current
// place is framed by four corner brackets: around the name while you are at
// the top of the home page (above Work), then around each tab as its section
// comes up. The frame glides between them and "locks on" when it changes. A
// hairline along the bottom edge fills with the accent color as the page
// scrolls (a gauge for how far down you are).
export function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [scrollActive, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // "home" = the name in the top bar; on a page, its tab
  const page = links.find((l) => pathname.startsWith(l.href.slice(0, -1)))?.id ?? null;
  const active = onHome ? (scrollActive ?? "home") : page;
  const [hovered, setHovered] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });

  // After a tab click the page scrolls past other sections; ignore the
  // scroll-spy until it settles so the frame goes straight to the clicked tab.
  const lockUntil = useRef(0);

  // Scroll-spy on the home page: the name ("home") until the contact block
  // passes 45% of the screen (or the page bottom), then Contact.
  useEffect(() => {
    if (!onHome) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      if (Date.now() < lockUntil.current) return;
      const line = window.innerHeight * 0.45;
      let id = "home";
      const el = document.getElementById("contact");
      if (el && el.getBoundingClientRect().top <= line) id = "contact";
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) id = "contact";
      setActive(id);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [onHome]);

  // The frame previews the hovered tab, otherwise it sits on the current one.
  const lit = hovered ?? active;
  const bar = useRef<HTMLDivElement>(null);
  // when nothing is lit the frame keeps its last position and fades out in place
  const [box, setBox] = useState({ x: 0, w: 0, h: 30, show: false });
  useLayoutEffect(() => {
    const measure = () => {
      const host = bar.current;
      const el = lit ? host?.querySelector<HTMLElement>(`[data-tab="${lit}"]`) : null;
      // a tab folded into the phone menu has no box: hide the frame
      if (!host || !el || el.getBoundingClientRect().width === 0) return setBox((b) => ({ ...b, show: false }));
      const z = zoomScale(host);
      const r = el.getBoundingClientRect();
      const x = (r.left - host.getBoundingClientRect().left) / z;
      const w = r.width / z;
      // the name gets a little air around it; tabs are framed as laid out
      setBox(lit === "home" ? { x: x - 7, w: w + 14, h: 40, show: true } : { x, w, h: 30, show: true });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [lit]);

  return (
    <header className="nav-bar fixed inset-x-0 top-0 z-40">
      <a
        href="#main"
        className="fixed left-4 top-3 z-50 -translate-y-24 whitespace-nowrap rounded-ctl bg-ink px-5 py-3 text-[14px] font-medium text-bg focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <div ref={bar} className="relative mx-auto flex h-[60px] max-w-page items-center justify-between gap-3 px-5 md:px-8">
        {/* selection frame: one element that slides and resizes, so the corners never stretch */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ x: box.x, width: box.w, height: box.h, y: -box.h / 2, opacity: box.show ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { ...glide, opacity: { duration: 0.2 } }}
          className={`pointer-events-none absolute left-0 top-1/2 transition-colors duration-300 ${
            lit === active ? "text-accent" : "text-ink-3"
          }`}
        >
          {/* remounts when the current place changes: corners start wide and snap in */}
          <motion.span
            key={active ?? "none"}
            initial={reduce ? false : { scale: 1.22, opacity: 0.3 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={lock}
            className="absolute inset-0 block"
          >
            <span className={`${corner} left-0 top-0 border-l-[1.5px] border-t-[1.5px]`} />
            <span className={`${corner} right-0 top-0 border-r-[1.5px] border-t-[1.5px]`} />
            <span className={`${corner} bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]`} />
            <span className={`${corner} bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]`} />
          </motion.span>
        </motion.span>

        <a
          data-tab="home"
          href={onHome ? "#top" : "/"}
          onMouseEnter={() => setHovered("home")}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered("home")}
          onBlur={() => setHovered(null)}
          onClick={(e) => {
            // from a sub-page: back to where the visitor was on the home page
            if (!onHome && !e.metaKey && !e.ctrlKey && markHomeReturn()) {
              e.preventDefault();
              router.push("/", { scroll: false });
              return;
            }
            lockUntil.current = Date.now() + 900;
            setActive("home");
          }}
          aria-current={active === "home" ? "true" : undefined}
          className="group relative flex h-10 items-center gap-2.5 text-[15px] font-semibold tracking-tight text-ink"
        >
          <span className="grid h-7 w-7 place-items-center rounded-ctl bg-ink text-[12px] font-semibold text-bg transition-colors duration-300 group-hover:bg-accent group-hover:text-white">
            DC
          </span>
          <span className="hidden sm:inline">{site.name}</span>
        </a>

        <nav aria-label="Primary" onMouseLeave={() => setHovered(null)}>
          <ul className="-mr-2.5 flex items-center sm:-mr-1">
            {links.map((l) => (
              <li key={l.id} className="max-xl:hidden">
                <a
                  data-tab={l.id}
                  href={l.href}
                  onMouseEnter={() => setHovered(l.id)}
                  onFocus={() => setHovered(l.id)}
                  onBlur={() => setHovered(null)}
                  aria-current={active === l.id ? "page" : undefined}
                  className={`relative block px-3.5 py-2.5 text-[14px] transition-colors duration-300 ${
                    active === l.id || lit === l.id ? "text-ink" : "text-ink-3 hover:text-ink"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="ml-4 mr-3 max-sm:hidden">
              <ThemeSwitch />
            </li>
            <li className="ml-1.5 max-sm:hidden">
              {/* a chooser of the three versions; each opens in the in-page PDF viewer */}
              <ResumeMenu />
            </li>
            <li className="ml-1.5">
              <a
                data-tab="contact"
                href={onHome ? "#contact" : "/#contact"}
                onMouseEnter={() => setHovered("contact")}
                onFocus={() => setHovered("contact")}
                onBlur={() => setHovered(null)}
                onClick={() => {
                  lockUntil.current = Date.now() + 900;
                  setActive("contact");
                  setMenuOpen(false);
                }}
                className="relative block border border-line px-3.5 py-[7px] text-[14px] text-ink transition-colors hover:border-ink-3"
              >
                Contact
              </a>
            </li>
            {/* phones and tablets: the tabs fold into a menu */}
            <li className="ml-2 xl:hidden">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="nav-menu"
                onClick={() => setMenuOpen((o) => !o)}
                className="block border border-line px-3 py-[7px] font-mono text-[12px] uppercase tracking-[0.06em] text-ink-2"
              >
                {menuOpen ? "Close" : "Menu"}
              </button>
            </li>
          </ul>
        </nav>
      </div>
      {menuOpen && (
        <div id="nav-menu" className="nav-bar border-t border-line xl:hidden">
          <ul className="mx-auto max-w-page px-5 py-2 md:px-8">
            {links.map((l, i) => (
              <li key={l.id} className="border-b border-line last:border-b-0">
                <a
                  href={l.href}
                  aria-current={active === l.id ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-baseline gap-3 py-3.5 text-[17px] ${active === l.id ? "text-ink" : "text-ink-2"}`}
                >
                  <span className="font-mono text-[11px] text-accent">0{i + 1}</span>
                  {l.label}
                </a>
              </li>
            ))}
            <li className="border-b border-line py-3 sm:hidden">
              <p className="flex items-center gap-2 pb-1 text-[17px] text-ink-2">
                <FileText size={16} className="text-accent" aria-hidden />
                Résumé
              </p>
              <ul>
                {site.resumes.map((r) => (
                  <li key={r.id}>
                    <a
                      href={r.href}
                      data-pdf-title={`Diego Caputo, ${r.label}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline justify-between gap-3 py-2 pl-6 text-[15px] text-ink-2"
                    >
                      {r.label}
                      <span className="font-mono text-[10.5px] text-ink-3">{r.note}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>
            <li className="py-4 sm:hidden">
              <ThemeSwitch className="text-[13px]" />
            </li>
          </ul>
        </div>
      )}
      {/* scroll gauge */}
      <motion.span
        aria-hidden
        style={{ scaleX: reduce ? scrollYProgress : progress }}
        className="absolute inset-x-0 bottom-[-1px] block h-px origin-left bg-accent"
      />
    </header>
  );
}
