"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoMark, useCompany } from "./CompanyProvider";
import TrackDialog from "./TrackDialog";
import { fmtPhone } from "@/lib/format";

const NAV = [
  { href: "/portfolio/", label: "Projects", key: "projects" },
  { href: "/#record", label: "How we report", key: "record" },
  { href: "/#process", label: "Process", key: "process" },
  { href: "/#contact", label: "Contact", key: "contact" },
] as const;

export default function SiteHeader({ current, overlay }: { current?: "projects"; overlay?: boolean }) {
  const c = useCompany();
  const [menu, setMenu] = useState(false);
  const [track, setTrack] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    const id = requestAnimationFrame(on);
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", on);
    };
  }, []);

  // On the home page, light up the nav item for the section being read.
  useEffect(() => {
    const ids = ["projects", "record", "process", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const solid = scrolled || menu || !overlay;
  const isOn = (key: string) => current === key || (scrolled && section === key);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-colors duration-300 ${solid ? "border-b border-line bg-paper/90 backdrop-blur-md" : "border-b border-transparent"}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-[72px]">
          <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setMenu(false)}>
            <LogoMark name={c.name} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[17px] font-extrabold tracking-tight">{c.name}</span>
              <span className="hidden truncate text-xs text-muted sm:block">{c.tagline}</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 text-sm lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={current === n.key ? "page" : isOn(n.key) ? "location" : undefined}
                className={`rounded-full px-3.5 py-2 transition-colors hover:bg-ink/5 ${isOn(n.key) ? "bg-ink/[0.06] font-semibold text-ink" : "text-ink-2"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setTrack(true)} className="hidden rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ink-2 sm:inline-flex">
              Track your build
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-2 lg:hidden"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              onClick={() => setMenu((m) => !m)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                {menu ? <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-paper px-4 pb-8 pt-4 lg:hidden">
          <nav aria-label="Main" className="flex flex-col">
            {NAV.map((n, i) => (
              <Link
                key={n.key}
                href={n.href}
                onClick={() => setMenu(false)}
                className="flex items-center justify-between border-b border-line py-4 font-display text-2xl font-bold"
                style={{ animation: `menu-in 0.4s ${i * 0.04}s both var(--ease)` }}
              >
                {n.label}
                <span className="text-muted">→</span>
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              setTrack(true);
            }}
            className="mt-8 rounded-full bg-ink py-4 font-medium text-white"
          >
            Track your build
          </button>
          <a href={`tel:+${c.phone.replace(/\D/g, "")}`} className="mt-3 rounded-full border border-line-2 py-4 text-center font-medium">
            Call {fmtPhone(c.phone)}
          </a>
        </div>
      )}

      <TrackDialog open={track} onClose={() => setTrack(false)} />
    </>
  );
}
