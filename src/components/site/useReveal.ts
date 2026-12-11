"use client";

import { useEffect } from "react";

/**
 * Fades [data-reveal] elements up as they scroll into view (styles in globals.css). Runs after
 * every render so content that arrives later (projects from the database) is picked up too.
 * Without JavaScript nothing is hidden: the styles only apply under html[data-js].
 */
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

/** Inline style that delays an element's reveal: stagger(i) for the i-th item in a list. */
export const stagger = (i: number, step = 80) => ({ "--rd": `${i * step}ms` }) as React.CSSProperties;
