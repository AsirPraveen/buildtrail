import Link from "next/link";

/** Header for the public marketing pages (landing, portfolio). */
export default function SiteHeader({ current }: { current?: "portfolio" }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
            <rect x="2" y="2" width="20" height="20" rx="5" fill="var(--ink)" />
            <path d="M6 17h12M7.5 17V11l4.5-3.5 4.5 3.5v6" stroke="var(--amber)" strokeWidth="2" fill="none" strokeLinejoin="round" />
          </svg>
          BuildTrail
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link href="/portfolio/" aria-current={current === "portfolio" ? "page" : undefined} className={`px-3 py-2 hover:text-ink ${current === "portfolio" ? "font-semibold text-ink" : "text-ink-2"}`}>
            Portfolio
          </Link>
          <Link href="/#how" className="hidden px-3 py-2 text-ink-2 hover:text-ink sm:inline">
            How it works
          </Link>
          <Link href="/demo/" className="rounded-full bg-ink px-4 py-2 font-medium text-white hover:bg-ink-2">
            View demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
