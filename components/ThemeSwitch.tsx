"use client";

import { useEffect, useState } from "react";
import { setTheme, type Theme } from "./theme";

// A quiet "Light / Dark" text switch: the current word is ink, the other is grey.
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const [theme, set] = useState<Theme | null>(null);
  useEffect(() => {
    const read = () => set(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  const item = (t: Theme, label: string) => (
    <button
      type="button"
      aria-pressed={theme === t}
      onClick={() => setTheme(t)}
      className={`transition-colors ${theme === t ? "text-ink" : "text-ink-3 hover:text-ink-2"}`}
    >
      {label}
    </button>
  );
  return (
    <span role="group" aria-label="Color theme" className={`font-mono text-[11px] uppercase tracking-[0.06em] ${className}`}>
      {item("light", "Light")}
      <span aria-hidden className="mx-1.5 text-ink-3">/</span>
      {item("dark", "Dark")}
    </span>
  );
}
