"use client";

// Scroll reveal: mount once per page. Elements marked `data-reveal` rise in
// the first time they scroll into view (styles in globals.css, "Motion").
// Nothing is hidden unless script is running and motion is allowed.

import { useEffect } from "react";

export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.reveal = "shown";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    for (const el of els) {
      // Only hide what is still below the fold; what is on screen stays put.
      if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
        el.dataset.reveal = "waiting";
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, []);
  return null;
}
