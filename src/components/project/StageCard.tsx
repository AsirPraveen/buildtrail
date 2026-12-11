"use client";

import type { Stage } from "@/content/types";
import { fmtDate, scheduleNote } from "@/lib/format";
import { MediaBox } from "./Media";

const STATUS = {
  done: { label: "Completed", cls: "bg-done/10 text-done" },
  "in-progress": { label: "In progress", cls: "bg-amber/20 text-amber-ink" },
  upcoming: { label: "Upcoming", cls: "bg-ink/5 text-muted" },
} as const;

function range(a?: string, b?: string) {
  if (!a && !b) return "—";
  if (a && !b) return `from ${fmtDate(a, true)}`;
  return `${fmtDate(a, true)} – ${fmtDate(b, true)}`;
}

type Props = { stage: Stage; index: number; onOpenMedia: (i: number) => void };

export default function StageCard({ stage: s, index, onOpenMedia }: Props) {
  const st = STATUS[s.status];
  const sched = scheduleNote(s);
  const upcoming = s.status === "upcoming";
  const [lead, ...rest] = s.media;

  return (
    <article className="print-break min-w-0 flex-1">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-mono text-xs text-muted">Stage {String(index + 1).padStart(2, "0")}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${st.cls}`}>{st.label}</span>
        {sched && <span className={`text-xs font-medium ${sched.tone === "good" ? "text-done" : "text-late"}`}>· {sched.text}</span>}
      </header>
      <h2 className={`mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl ${upcoming ? "text-ink-2" : "text-ink"}`}>{s.name}</h2>

      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div>
          <dt className="inline text-muted">Planned </dt>
          <dd className="inline font-mono">{range(s.plannedStart, s.plannedEnd)}</dd>
        </div>
        {!upcoming && (
          <div>
            <dt className="inline text-muted">Actual </dt>
            <dd className="inline font-mono">{range(s.actualStart, s.actualEnd)}</dd>
          </div>
        )}
      </dl>

      {s.measurements.some((m) => m.value) && (
        <div className={`mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 ${upcoming ? "opacity-70" : ""}`}>
          {s.measurements
            .filter((m) => m.value)
            .map((m) => (
              <div key={m.label} className="bg-card p-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                  {m.label}
                  {m.key && (
                    <svg viewBox="0 0 16 16" className="ml-1 inline h-3 w-3 align-[-1px] text-blueprint" aria-label="shown in the section drawing">
                      <path d="M2 14L14 2M5 14l-1-1M8 14l-2-2M11 14l-3-3M14 14l-4-4" stroke="currentColor" strokeWidth="1.4" fill="none" />
                    </svg>
                  )}
                </p>
                <p className="mt-1 font-mono text-[17px] font-semibold leading-tight text-ink">
                  {m.value}
                  {m.unit && <span className="ml-1 text-xs font-normal text-muted">{m.unit}</span>}
                </p>
              </div>
            ))}
        </div>
      )}
      {upcoming && s.measurements.some((m) => m.value) && <p className="mt-2 text-xs text-muted">Planned values — confirmed on site when this stage is done.</p>}

      {lead && (
        <div className="mt-5 grid gap-2">
          <button
            type="button"
            onClick={() => onOpenMedia(0)}
            aria-label={`Open ${lead.type === "video" ? "clip" : "photo"}: ${lead.caption ?? s.name}`}
            className="group relative block overflow-hidden rounded-xl bg-paper-2 text-left"
            style={{ aspectRatio: lead.height > lead.width ? "4 / 5" : "16 / 9" }}
          >
            <MediaBox m={lead} sizes="(min-width:1024px) 640px, 100vw" />
            {lead.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 pt-8 text-sm text-white">{lead.caption}</span>
            )}
          </button>
          {rest.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {rest.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMedia(i + 1)}
                  aria-label={`Open ${m.type === "video" ? "clip" : "photo"}: ${m.caption ?? s.name}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-lg bg-paper-2"
                >
                  <MediaBox m={m} sizes="(min-width:1024px) 210px, 33vw" small />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {s.note && (
        <div className="mt-5 rounded-xl border-l-2 border-blueprint bg-card p-4 text-[15px] leading-relaxed text-ink-2">
          <p>{s.note}</p>
          {s.verifiedBy && !upcoming && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-done">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
              Recorded by {s.verifiedBy}
              {s.actualEnd ? ` · ${fmtDate(s.actualEnd)}` : ""}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
