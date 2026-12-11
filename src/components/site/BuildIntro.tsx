"use client";

import { useLayoutEffect } from "react";
import { initials, useCompany } from "./CompanyProvider";

// Opening animation: on a blueprint sheet the building draws itself stage by stage (ground line,
// footings, columns, slab, first floor, roof), a tape measure runs out under the firm's name, then
// the sheet opens like a pair of site gates. Pure CSS (.bi* in globals.css): it starts with the
// first paint, never waits for JavaScript, and ignores the pointer. Plays once per browser
// session: introScript (lib/intro.ts) in the root layout's <head> hides it on repeat visits.

/** A stroke that draws itself, starting `d` seconds in. */
const draw = (d: number) => ({ pathLength: 1, className: "bi-draw", style: { "--d": `${d}s` } as React.CSSProperties });
const fade = (d: number) => ({ className: "bi-fade-in", style: { "--d": `${d}s` } as React.CSSProperties });

let firstShown = 0;

export default function BuildIntro() {
  const c = useCompany();
  // Inline scripts don't run on in-app navigation, so a later page of the same visit hides it
  // itself. (A remount within half a second is React's development double-mount, not a new page.)
  useLayoutEffect(() => {
    const now = Date.now();
    if (!firstShown) firstShown = now;
    else if (now - firstShown > 500) document.documentElement.dataset.intro = "seen";
  }, []);
  const line = { fill: "none", stroke: "rgba(255,255,255,0.88)", strokeWidth: 0.85 };
  const ticks = Array.from({ length: 25 }, (_, i) => i);

  return (
    <>
      <div className="bi" aria-hidden>
        <div className="bi-gate bi-gate-l" />
        <div className="bi-gate bi-gate-r" />

        <div className="bi-stage">
          <svg viewBox="0 0 240 170" className="w-[min(78vw,380px)]">
            {/* Ground and setting-out pegs */}
            <path d="M14 128H226" {...line} stroke="var(--amber)" strokeWidth={1.1} {...draw(0.05)} />
            <path d="M44 120l4 8l4-8z M188 120l4 8l4-8z" fill="var(--amber)" {...fade(0.3)} />
            {/* Footings below ground */}
            <rect x="60" y="146" width="40" height="9" fill="rgba(240,165,0,0.22)" {...fade(0.55)} />
            <rect x="140" y="146" width="40" height="9" fill="rgba(240,165,0,0.22)" {...fade(0.55)} />
            <path d="M60 146h40v9H60z M140 146h40v9h-40z" {...line} {...draw(0.35)} />
            {/* Ground-floor columns and plinth */}
            <path d="M76 146V72 M84 146V72 M156 146V72 M164 146V72" {...line} {...draw(0.6)} />
            <path d="M70 120H170" {...line} {...draw(0.75)} />
            {/* First slab */}
            <rect x="62" y="66" width="116" height="6" fill="rgba(199,204,212,0.35)" {...fade(1.05)} />
            <path d="M62 66h116v6H62z" {...line} {...draw(0.9)} />
            {/* Ground-floor window */}
            <path d="M106 112V88h28v24z M120 88v24" {...line} strokeWidth={0.65} {...draw(1.0)} />
            {/* First floor */}
            <path d="M76 66V22 M84 66V22 M156 66V22 M164 66V22" {...line} {...draw(1.1)} />
            <path d="M106 58V36h28v22z M120 36v22" {...line} strokeWidth={0.65} {...draw(1.25)} />
            {/* Roof slab and parapet */}
            <rect x="62" y="16" width="116" height="6" fill="rgba(199,204,212,0.35)" {...fade(1.45)} />
            <path d="M62 16h116v6H62z M62 16V6h4v10 M178 16V6h-4v10" {...line} {...draw(1.3)} />
            {/* Dimension line with its reading */}
            <path d="M200 128V72 M196 132l8-8 M196 76l8-8" {...line} stroke="rgba(255,255,255,0.55)" strokeWidth={0.65} {...draw(1.0)} />
            <text x="206" y="103" fill="rgba(255,255,255,0.75)" fontSize="8" fontFamily="var(--font-mono)" {...fade(1.25)}>
              3.05 m
            </text>
          </svg>

          <div className="bi-label mt-7 flex flex-col items-center">
            <div className="flex items-center gap-3">
              <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white font-display text-xs font-extrabold text-ink">
                {initials(c.name)}
                <span className="absolute inset-x-0 bottom-0 h-1 bg-amber" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">{c.name}</span>
            </div>
            {/* Tape measure */}
            <div className="relative mt-5 h-4 w-56">
              <div className="absolute inset-x-0 top-0 h-px bg-white/20" />
              <div className="bi-tape absolute inset-x-0 top-0 h-px bg-amber" />
              <div className="absolute inset-x-0 top-0 flex justify-between">
                {ticks.map((i) => (
                  <span key={i} className={`w-px bg-white/30 ${i % 5 === 0 ? "h-2.5" : "h-1.5"}`} />
                ))}
              </div>
            </div>
            <p className="eyebrow mt-1 !text-white/50">Every stage on record</p>
          </div>
        </div>
      </div>
    </>
  );
}
