import Link from "next/link";
import SectionDrawing from "@/components/project/SectionDrawing";
import { demoCompany, demoProject } from "@/content/demo";
import { progressOf } from "@/lib/format";
import { photoUrl } from "@/lib/media";

const FEATURES = [
  { t: "Every stage, in order", d: "Site clearing to handover — each stage with planned and actual dates, so clients see exactly where the build is." },
  { t: "Measurements on record", d: "Footing depth, basement height, lintel level, slab and beam sizes. Written down when they're checked on site." },
  { t: "A drawing that follows along", d: "A live section of the building, drawn from the recorded measurements, lights up the part being read." },
  { t: "Short clips from site", d: "Two-to-three second clips of the pour, the rebar, the bricklaying — they loop silently as clients scroll." },
  { t: "One private link per client", d: "No app, no login. Add a PIN if the client wants it, print a QR code for the site board." },
  { t: "Update from the site", d: "Add photos, clips and readings from a phone in a minute. Clients see it the moment it's saved." },
];

const STEPS = [
  ["Create the project", "Pick the stages from a ready list — footing, basement, lintel, slab, the rest — and adjust to the job."],
  ["Record as you build", "At each stage, enter the readings and add a few photos or a short clip with a note."],
  ["Share the link", "Send it on WhatsApp or print the QR code. The client follows the build, stage by stage."],
];

export default function Home() {
  const pct = progressOf(demoProject);
  const shots = demoProject.stages.flatMap((s) => s.media.filter((m) => m.type === "photo").slice(0, 1)).slice(0, 4);

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
              <rect x="2" y="2" width="20" height="20" rx="5" fill="var(--ink)" />
              <path d="M6 17h12M7.5 17V11l4.5-3.5 4.5 3.5v6" stroke="var(--amber)" strokeWidth="2" fill="none" strokeLinejoin="round" />
            </svg>
            BuildTrail
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <a href="#how" className="hidden px-3 py-2 text-ink-2 hover:text-ink sm:inline">
              How it works
            </a>
            <Link href="/demo/" className="rounded-full bg-ink px-4 py-2 font-medium text-white hover:bg-ink-2">
              View demo
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="grid-paper border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="eyebrow">Construction progress, on record</p>
            <h1 className="mt-4 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight md:text-6xl xl:text-7xl">
              Show clients what goes <span className="relative isolate whitespace-nowrap">into the ground<span className="absolute inset-x-0 bottom-1 -z-10 h-3 bg-amber/60 md:h-4" /></span>.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
              The footing, the steel, the levels — the work that gets covered up. BuildTrail gives every client a private link to follow their build stage by stage, with the measurements, photos
              and short clips from site.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo/" className="rounded-full bg-ink px-6 py-3.5 font-medium text-white shadow-sm hover:bg-ink-2">
                Open the demo project →
              </Link>
              <a href="#how" className="rounded-full border border-line-2 bg-card px-6 py-3.5 font-medium hover:border-ink/40">
                How it works
              </a>
            </div>
            <p className="mt-5 text-sm text-muted">Works on any phone. No app for the client to install.</p>
          </div>

          <Link href="/demo/" className="group block rounded-2xl border border-line bg-card p-4 shadow-sm transition-shadow hover:shadow-md" aria-label="Open the demo project">
            <div className="flex items-start justify-between gap-3 px-1">
              <div>
                <p className="font-display font-bold">{demoProject.title}</p>
                <p className="text-xs text-muted">{demoProject.location}</p>
              </div>
              <span className="rounded-full bg-amber/20 px-2.5 py-1 font-mono text-xs font-semibold text-amber-ink">{pct}% built</span>
            </div>
            <div className="grid-paper mt-3 rounded-lg border border-line p-2">
              <SectionDrawing project={demoProject} activePart="footing" />
            </div>
            <p className="mt-3 px-1 text-xs text-muted">
              Footing depth, basement height and slab sizes above are drawn from the measurements recorded on site. <span className="text-blueprint group-hover:underline">Explore →</span>
            </p>
          </Link>
        </div>
      </section>

      {/* Photo strip */}
      <section className="border-b border-line bg-ink py-3">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 md:grid-cols-4">
          {shots.map((m) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={m.id} src={photoUrl(m, 600)} alt={m.caption ?? ""} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <p className="eyebrow">What clients get</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight md:text-5xl">Trust is built the same way as the house — one stage at a time.</h2>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.t} className="bg-card p-6">
              <p className="font-mono text-xs text-amber-ink">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 font-display text-lg font-bold">{f.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-5xl">Five minutes a stage.</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="relative border-t-2 border-ink pt-5">
                <span className="font-display text-5xl font-extrabold text-amber">{i + 1}</span>
                <h3 className="mt-2 font-display text-xl font-bold">{t}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid items-center gap-8 rounded-3xl bg-ink p-8 text-white md:grid-cols-[1.4fr_1fr] md:p-14">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">See it the way a client would.</h2>
            <p className="mt-3 max-w-lg text-white/75">Open the demo on your phone: a G+1 house, sixteen stages, from excavation to the first-floor walls going up now.</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href="/demo/" className="rounded-full bg-amber px-6 py-3.5 text-center font-semibold text-ink hover:brightness-105">
              Open the demo project
            </Link>
            <a href={`https://wa.me/${demoCompany.phone}`} className="text-center text-sm text-white/70 hover:text-white">
              or talk to {demoCompany.name}
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted">
          <p>
            <span className="font-semibold text-ink">BuildTrail</span> · {demoCompany.name}
          </p>
          <p>Demo photos and clips: Pexels</p>
          <Link href="/admin/" className="hover:text-ink">
            Engineer sign-in
          </Link>
        </div>
      </footer>
    </div>
  );
}
