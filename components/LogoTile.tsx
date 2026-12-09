import type { Logo } from "@/content/site";

// Every logo gets the same visual weight: sized by area (wide marks get shorter,
// square marks taller), then capped to the box. `max` is [width, height] in px.
export function logoSize(ar: number, max: [number, number], area: number) {
  const h = Math.sqrt(area / ar);
  const w = h * ar;
  const k = Math.min(1, max[0] / w, max[1] / h);
  return { width: Math.round(w * k), height: Math.round(h * k) };
}

// White tile so every mark reads the same in light and dark mode.
export function LogoTile({
  logo,
  className = "",
  max,
  area,
}: {
  logo: Logo;
  className?: string;
  max: [number, number];
  area: number;
}) {
  const { width, height } = logoSize(logo.ar, max, area);
  return (
    <span
      className={`grid place-items-center rounded-ctl bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.06)] ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
      <img src={logo.src} alt={logo.name} title={logo.name} width={width} height={height} loading="lazy" decoding="async" style={{ width, height: "auto", maxWidth: "86%" }} className="object-contain" />
    </span>
  );
}
