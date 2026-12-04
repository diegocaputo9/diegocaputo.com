"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkle } from "@phosphor-icons/react";

// AI sparkle: grey until the guide dot melts into it and turns it accent; still until it scrolls into view, then every 4.8 s it does one
// full springy turn (ending exactly where it started, so the loop is seamless)
// while two tiny stars pop out and fade. See .ai-spark-* in globals.css.
export function AiSparkle() {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    // the guide dot leaving (or poking it while it plays) sets off a fresh turn
    const kick = () => {
      el.classList.remove("ai-spark-on");
      void el.offsetWidth;
      el.classList.add("ai-spark-on");
    };
    el.addEventListener("guide-lit", kick);
    el.addEventListener("guide-leave", kick);
    el.addEventListener("guide-poke", kick);
    return () => {
      io.disconnect();
      el.removeEventListener("guide-lit", kick);
      el.removeEventListener("guide-leave", kick);
      el.removeEventListener("guide-poke", kick);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      data-dot="tint"
      data-dot-enter="0.56"
      data-dot-gate="0.24"
      data-dot-dwell="1000"
      className={`ai-spark guide-tint relative inline-grid h-[18px] w-[18px] place-items-center text-ink-3 ${on ? "ai-spark-on" : ""}`}
    >
      <Sparkle size={18} weight="fill" className="ai-spark-main" />
      <Sparkle size={7} weight="fill" className="ai-spark-pop ai-spark-pop-1 absolute" />
      <Sparkle size={6} weight="fill" className="ai-spark-pop ai-spark-pop-2 absolute" />
    </span>
  );
}
