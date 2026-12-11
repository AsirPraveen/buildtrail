"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PortfolioEntry } from "@/content/types";
import { demoProject } from "@/content/demo";
import { firebaseEnabled } from "@/lib/env";
import { fmtDate } from "@/lib/format";
import { toPortfolioEntry } from "@/lib/portfolio";
import { MediaBox, Photo } from "@/components/project/Media";
import Viewer from "@/components/project/Viewer";

type Entry = PortfolioEntry & { sample?: boolean };
type Filter = "all" | "completed" | "ongoing";

// Shown until the engineer publishes real projects (or if the database can't be reached).
const SAMPLE: Entry = { ...toPortfolioEntry(demoProject, "sample"), place: demoProject.location, sample: true };

export default function PortfolioGrid() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [viewer, setViewer] = useState<{ e: Entry; index: number } | null>(null);

  useEffect(() => {
    if (!firebaseEnabled) {
      Promise.resolve().then(() => setEntries([SAMPLE]));
      return;
    }
    import("@/lib/db")
      .then(({ listPortfolio }) => listPortfolio())
      .then((list) => setEntries(list.length ? list : [SAMPLE]))
      .catch(() => setEntries([SAMPLE]));
  }, []);

  const shown = (entries ?? []).filter((e) => filter === "all" || (filter === "completed" ? e.completed : !e.completed));
  const counts = { all: entries?.length ?? 0, completed: entries?.filter((e) => e.completed).length ?? 0, ongoing: entries?.filter((e) => !e.completed).length ?? 0 };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      {entries && entries.length > 1 && (
        <div className="mb-8 flex gap-1 rounded-full border border-line bg-card p-1 text-sm sm:inline-flex" role="tablist" aria-label="Filter projects">
          {(["all", "ongoing", "completed"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`flex-1 rounded-full px-4 py-1.5 capitalize transition ${filter === f ? "bg-ink text-white" : "text-ink-2 hover:bg-paper"}`}
            >
              {f} <span className="font-mono text-xs opacity-60">{counts[f]}</span>
            </button>
          ))}
        </div>
      )}

      {!entries && (
        <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-[420px] animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      )}

      <ul className="grid gap-6 md:grid-cols-2">
        {shown.map((e) => {
          const href = e.sample ? "/demo/" : e.link ? `/p/?id=${e.link}` : null;
          const cover = e.cover ?? e.highlights[0];
          return (
            <li key={e.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
              <button
                type="button"
                onClick={() => e.highlights.length && setViewer({ e, index: 0 })}
                className="relative block aspect-[16/10] overflow-hidden bg-paper-2 text-left"
                aria-label={`Photos from ${e.title}`}
              >
                {cover && <Photo m={cover} sizes="(min-width:768px) 560px, 100vw" className="transition-transform duration-700 hover:scale-[1.03]" />}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 font-mono text-xs font-semibold ${e.completed ? "bg-done text-white" : "bg-amber text-ink"}`}
                >
                  {e.completed ? "Completed" : `${e.progress}% built`}
                </span>
                {e.sample && <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs text-white">Sample project</span>}
              </button>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-2xl font-bold tracking-tight">{e.title}</h2>
                <p className="mt-1 text-sm text-muted">{[e.place, e.buildingType].filter(Boolean).join(" · ")}</p>
                {e.blurb && <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{e.blurb}</p>}

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper-2" aria-hidden>
                  <div className={`h-full rounded-full ${e.completed ? "bg-done" : "bg-amber"}`} style={{ width: `${e.progress}%` }} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-muted">Stages</dt>
                    <dd className="font-mono font-semibold">
                      {e.stagesDone}/{e.stagesTotal}
                    </dd>
                  </div>
                  {e.builtUpArea && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-muted">Built-up</dt>
                      <dd className="font-mono font-semibold">{e.builtUpArea}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-muted">{e.completedOn ? "Handed over" : "Started"}</dt>
                    <dd className="font-mono font-semibold">{fmtDate(e.completedOn ?? e.startDate) || "—"}</dd>
                  </div>
                </dl>

                {e.highlights.length > 1 && (
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {e.highlights.slice(0, 4).map((m, i) => (
                      <button
                        key={m.id + i}
                        type="button"
                        onClick={() => setViewer({ e, index: i })}
                        className="relative aspect-square overflow-hidden rounded-lg bg-paper-2"
                        aria-label={`Open: ${m.caption ?? "site photo"}`}
                      >
                        <MediaBox m={m} sizes="120px" small />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-5">
                  {href ? (
                    <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-2">
                      Open the build record →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewer({ e, index: 0 })}
                      disabled={!e.highlights.length}
                      className="rounded-full border border-line-2 px-5 py-2.5 text-sm font-medium hover:border-ink/40 disabled:opacity-40"
                    >
                      View photos from site
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {entries && shown.length === 0 && <p className="text-muted">No {filter} projects yet.</p>}

      {viewer && <Viewer items={viewer.e.highlights} index={viewer.index} title={viewer.e.title} onClose={() => setViewer(null)} onIndex={(index) => setViewer({ ...viewer, index })} />}
    </section>
  );
}
