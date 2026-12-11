"use client";

import { useState } from "react";
import Viewer from "@/components/project/Viewer";
import ProjectCard from "@/components/site/ProjectCard";
import { usePortfolio, type Entry } from "@/components/site/usePortfolio";
import { stagger, useReveal } from "@/components/site/useReveal";

type Filter = "all" | "ongoing" | "completed";

/** Project cards with filters. `limit` shows only the newest few (home page). */
export default function PortfolioGrid({ limit }: { limit?: number }) {
  const entries = usePortfolio();
  const [filter, setFilter] = useState<Filter>("all");
  useReveal();
  const [viewer, setViewer] = useState<{ e: Entry; index: number } | null>(null);

  const matches = (e: Entry) => filter === "all" || (filter === "completed" ? e.completed : !e.completed);
  const shown = (entries ?? []).filter(matches).slice(0, limit);
  const counts: Record<Filter, number> = {
    all: entries?.length ?? 0,
    ongoing: entries?.filter((e) => !e.completed).length ?? 0,
    completed: entries?.filter((e) => e.completed).length ?? 0,
  };
  const open = (e: Entry) => (index: number) => setViewer({ e, index });

  if (!entries)
    return (
      <div className="grid gap-6 md:grid-cols-2" aria-busy="true" aria-label="Loading projects">
        {[0, 1].map((i) => (
          <div key={i} className="h-[460px] animate-pulse rounded-3xl border border-line bg-card" />
        ))}
      </div>
    );

  return (
    <>
      {!limit && entries.length > 1 && (
        <div className="mb-8 inline-flex gap-1 rounded-full border border-line bg-card p-1 text-sm" role="tablist" aria-label="Filter projects">
          {(["all", "ongoing", "completed"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 capitalize transition ${filter === f ? "bg-ink text-white" : "text-ink-2 hover:bg-paper"}`}
            >
              {f} <span className="ml-0.5 font-mono text-xs opacity-60">{counts[f]}</span>
            </button>
          ))}
        </div>
      )}

      {shown.length === 1 ? (
        <div data-reveal>
          <ProjectCard e={shown[0]} feature onOpen={open(shown[0])} />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e, i) => (
            <div key={e.id} data-reveal style={stagger(i % 3)} className={i === 0 && !limit && filter === "all" ? "sm:col-span-2 lg:col-span-3" : ""}>
              <ProjectCard e={e} feature={i === 0 && !limit && filter === "all"} onOpen={open(e)} />
            </div>
          ))}
        </div>
      )}

      {shown.length === 0 && <p className="py-10 text-center text-muted">No {filter} projects yet.</p>}

      {viewer && <Viewer items={viewer.e.highlights} index={viewer.index} title={viewer.e.title} onClose={() => setViewer(null)} onIndex={(index) => setViewer({ ...viewer, index })} />}
    </>
  );
}
