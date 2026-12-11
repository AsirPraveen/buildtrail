import Link from "next/link";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="grid-paper flex flex-1 items-center border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_auto] md:py-24">
          <div>
            <p className="eyebrow">Error 404 · not on the drawing</p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl font-extrabold leading-[1] tracking-tight md:text-7xl">This page hasn&apos;t been built.</h1>
            <p className="mt-5 max-w-lg text-lg text-ink-2">
              The link may be mistyped or out of date. If it was your project link, check the message we sent you, or paste the link into
              &ldquo;Track your build&rdquo; at the top.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="rounded-full bg-ink px-6 py-3.5 font-medium text-white transition hover:bg-ink-2">
                Back to the home page
              </Link>
              <Link href="/portfolio/" className="rounded-full border border-line-2 bg-card px-6 py-3.5 font-medium transition hover:border-ink/40">
                See our projects
              </Link>
            </div>
          </div>
          {/* A plot with only its setting-out pegs: nothing built here yet */}
          <svg viewBox="0 0 220 160" className="hidden w-72 md:block" aria-hidden>
            <path d="M10 120H210" stroke="var(--ink)" strokeWidth="1.4" />
            <rect x="10" y="120" width="200" height="30" fill="var(--earth)" opacity="0.25" />
            <path d="M50 30v90M170 30v90M50 30h120" stroke="var(--muted)" strokeDasharray="4 4" fill="none" />
            <path d="M44 110l6 10l6-10z M164 110l6 10l6-10z" fill="var(--amber)" stroke="var(--amber-ink)" strokeWidth="0.8" />
            <text x="110" y="80" textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="var(--muted)">
              404
            </text>
          </svg>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
