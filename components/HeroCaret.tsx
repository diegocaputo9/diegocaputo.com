"use client";

import { useEffect, useRef } from "react";

// One typing caret for the hero statement (HeroTitle). It follows the letter
// whose CSS entrance has started most recently, so it stays in step with the
// typing however late this script loads. Only runs while html.intro is set.
export function HeroCaret() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const caret = ref.current;
    const root = document.documentElement;
    const h1 = caret?.parentElement;
    if (!caret || !h1 || !root.classList.contains("intro")) return;
    const letters = Array.from(h1.querySelectorAll<HTMLElement>(".tc"));
    const anims = letters.map((el) => el.getAnimations()[0]);
    let raf = 0;
    let last = -2;

    const place = (el: HTMLElement) => {
      const box = h1.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      caret.style.transform = `translate3d(${r.right - box.left}px, ${r.top - box.top}px, 0)`;
      caret.style.height = `${r.height}px`;
    };

    const tick = () => {
      if (root.classList.contains("intro-done")) {
        caret.dataset.state = "off";
        return;
      }
      // the newest letter that has started to land
      let i = -1;
      for (let k = 0; k < anims.length; k++) {
        const a = anims[k];
        if (!a) continue;
        const delay = Number(a.effect?.getTiming().delay ?? 0);
        if (Number(a.currentTime ?? 0) >= delay) i = k;
        else break;
      }
      if (i !== last && i >= 0) {
        place(letters[i]);
        caret.dataset.state = "on";
        last = i;
      }
      if (i === letters.length - 1) {
        caret.dataset.state = "end"; // blink twice (globals.css), then it is removed
        window.setTimeout(() => (caret.dataset.state = "gone"), 760);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <span ref={ref} aria-hidden className="t-caret" data-state="off" />;
}
