"use client";

import Link from "next/link";
import { fmtDate } from "@/lib/format";
import { MediaBox, Photo } from "@/components/project/Media";
import { entryHref, type Entry } from "./usePortfolio";

type Props = { e: Entry; feature?: boolean; onOpen: (index: number) => void };

/** A portfolio project. `feature` is the wide, side-by-side version for a lone or lead project. */
export default function ProjectCard({ e, feature, onOpen }: Props) {
  const href = entryHref(e);
  const cover = e.cover ?? e.highlights[0];
  const status = e.completed ? "Completed" : `${e.progress}% built`;

  return (
    <article className={`group flex overflow-hidden rounded-3xl border border-line bg-card shadow-sm transition-shadow hover:shadow-lg ${feature ? "flex-col md:grid md:grid-cols-[1.25fr_1fr]" : "flex-col"}`}>
      <button
        type="button"
        onClick={() => e.highlights.length && onOpen(0)}
        className={`relative block overflow-hidden bg-paper-2 text-left ${feature ? "aspect-[4/3] md:aspect-auto md:min-h-[440px]" : "aspect-[4/3]"}`}
        aria-label={`Photos from ${e.title}`}
      >
        {cover && <Photo m={cover} sizes={feature ? "(min-width:768px) 640px, 100vw" : "(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw"} className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 font-mono text-xs font-semibold shadow-sm ${e.completed ? "bg-done text-white" : "bg-amber text-ink"}`}>{status}</span>
        {e.sample && <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink">Sample project</span>}
        {e.highlights.length > 0 && (
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-white backdrop-blur">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden>
              <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <circle cx="10" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
            {e.highlights.length} from site
          </span>
        )}
      </button>

      <div className={`flex flex-1 flex-col ${feature ? "p-6 md:p-9" : "p-5 md:p-6"}`}>
        <p className="eyebrow">{e.place || "Project"}</p>
        <h3 className={`mt-2 font-display font-extrabold tracking-tight ${feature ? "text-3xl md:text-4xl" : "text-2xl"}`}>{e.title}</h3>
        <p className="mt-1 text-sm text-muted">{e.buildingType}</p>
        {e.blurb && <p className={`mt-4 leading-relaxed text-ink-2 ${feature ? "text-base" : "line-clamp-2 text-[15px]"}`}>{e.blurb}</p>}

        <div className="mt-5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-muted">
              Stage {e.stagesDone} of {e.stagesTotal} complete
            </span>
            <span className={`font-mono font-semibold ${e.completed ? "text-done" : "text-amber-ink"}`}>{e.progress}%</span>
          </div>
          <div className="mt-1.5 flex gap-[3px]" aria-hidden>
            {Array.from({ length: e.stagesTotal }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < e.stagesDone ? (e.completed ? "bg-done" : "bg-ink") : i === e.stagesDone && !e.completed ? "bg-amber" : "bg-paper-2"}`} />
            ))}
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
          {e.builtUpArea && (
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted">Built-up area</dt>
              <dd className="mt-0.5 font-medium">{e.builtUpArea}</dd>
            </div>
          )}
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-muted">{e.completedOn ? "Handed over" : "Started"}</dt>
            <dd className="mt-0.5 font-medium">{fmtDate(e.completedOn ?? e.startDate) || "—"}</dd>
          </div>
        </dl>

        {feature && e.highlights.length > 1 && (
          <div className="mt-5 grid grid-cols-4 gap-2">
            {e.highlights.slice(0, 4).map((m, i) => (
              <button key={m.id + i} type="button" onClick={() => onOpen(i)} className="relative aspect-square overflow-hidden rounded-xl bg-paper-2" aria-label={`Open: ${m.caption ?? "site photo"}`}>
                <MediaBox m={m} sizes="140px" small />
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          {href ? (
            <Link href={href} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-ink-2">
              Open the build record
              <span aria-hidden>→</span>
            </Link>
          ) : (
            <button type="button" onClick={() => onOpen(0)} disabled={!e.highlights.length} className="rounded-full border border-line-2 px-5 py-3 text-sm font-medium transition hover:border-ink/40 disabled:opacity-40">
              View photos from site
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
