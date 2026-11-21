"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger index for cascade delays (0-based). */
  index?: number;
  /** Hero stack: short mount stagger (MOTION 4). */
  variant?: "default" | "hero";
};

/** Quiet scroll-entry: opacity + rise. Respects prefers-reduced-motion via CSS. */
export function Reveal({
  children,
  className = "",
  index = 0,
  variant = "default",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.classList.add("hh-reveal-visible");
      return;
    }

    // Hero is above the fold — reveal on mount without waiting for scroll.
    if (variant === "hero") {
      const frame = requestAnimationFrame(() => {
        el.classList.add("hh-reveal-visible");
      });
      return () => cancelAnimationFrame(frame);
    }

    // Only hide blocks that start below the fold. Anything already on screen
    // stays put (no flash), and without JS nothing is ever hidden.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add("hh-reveal-visible");
      return;
    }
    el.classList.add("hh-reveal-pending");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.remove("hh-reveal-pending");
          el.classList.add("hh-reveal-visible");
          observer.disconnect();
        }
      },
      // Start once the block is ~10% into the viewport, so sections ease in
      // one after another instead of all at once.
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [variant]);

  const variantClass = variant === "hero" ? "hh-reveal-hero" : "";

  return (
    <div
      ref={ref}
      className={`hh-reveal ${variantClass} ${className}`.trim()}
      style={{ "--hh-reveal-i": index } as CSSProperties}
    >
      {children}
    </div>
  );
}
