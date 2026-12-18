// Light / dark: the theme lives in <html data-theme>, set before paint by the
// script in layout.tsx (the visitor's saved choice, else the system setting).
// darkQuery() mirrors the MediaQueryList API so canvas and 3D scenes can
// follow the switch the same way they followed the system setting.
export type Theme = "light" | "dark";

export const isDark = () => document.documentElement.dataset.theme === "dark";

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
}

export function darkQuery() {
  const fns = new Set<() => void>();
  let mo: MutationObserver | null = null;
  return {
    get matches() {
      return isDark();
    },
    addEventListener(_: "change", fn: () => void) {
      fns.add(fn);
      if (!mo) {
        mo = new MutationObserver(() => fns.forEach((f) => f()));
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      }
    },
    removeEventListener(_: "change", fn: () => void) {
      fns.delete(fn);
      if (!fns.size) {
        mo?.disconnect();
        mo = null;
      }
    },
  };
}
