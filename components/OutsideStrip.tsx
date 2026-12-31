import { ArrowRight, Cube, Globe, Mountains, Thermometer } from "@phosphor-icons/react/dist/ssr";
import places from "@/content/places.json";
import { Reveal } from "./Reveal";

// A small door from the home page to /outside/, the hands-on pages (3D terrain,
// thermal slider, scanned room, globe) that visitors scrolling home would miss.
const items = [
  { Icon: Mountains, title: "Fly a 3D terrain", text: "Orbit and zoom a 3D terrain model", href: "/outside/" },
  { Icon: Thermometer, title: "Slide a thermal image", text: "Drag between a photo and its heat map", href: "/outside/" },
  { Icon: Cube, title: "Walk a scanned room", text: "A room rebuilt in 3D from 225 photos", href: "/outside/" },
  { Icon: Globe, title: "Spin the globe", text: `${places.countries.length} countries I've been to`, href: "/outside/#places" },
];

export function OutsideStrip() {
  return (
    <section aria-labelledby="outside-strip-title" className="mx-auto max-w-page px-5 pt-14 md:px-8 md:pt-16">
      <Reveal className="border-l border-t border-line">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-r border-line px-5 py-3.5 md:px-8">
          <h2 id="outside-strip-title" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
            Outside the lab · things to play with
          </h2>
          <a href="/outside/" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-ink">
            <span className="underline decoration-line underline-offset-4 transition-colors group-hover:decoration-accent">Explore the interactive stuff</span>
            <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <ul className="grid sm:grid-cols-2 xl:grid-cols-4">
          {items.map(({ Icon, title, text, href }) => (
            <li key={title} className="border-b border-r border-line">
              <a href={href} className="group flex h-full items-start gap-3 px-5 py-4 transition-colors hover:bg-ink/[0.03] md:px-8 md:py-5">
                <Icon size={26} weight="light" aria-hidden className="mt-0.5 shrink-0 text-accent" />
                <span>
                  <span className="block text-[17px] font-semibold tracking-tight text-ink">{title}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-ink-2">{text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
