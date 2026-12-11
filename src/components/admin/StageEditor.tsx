"use client";

import type { BuildingPart, MediaItem, Measurement, Stage, StageStatus } from "@/content/types";
import { fmtDate, today } from "@/lib/format";
import MediaEditor from "./MediaEditor";
import { Area, Field, Text } from "./ui";

const PARTS: { v: BuildingPart; label: string }[] = [
  { v: "site", label: "Site & ground level" },
  { v: "excavation", label: "Excavation" },
  { v: "footing", label: "Footings" },
  { v: "plinth", label: "Plinth & basement" },
  { v: "columns", label: "Columns" },
  { v: "walls", label: "Ground floor walls" },
  { v: "lintel", label: "Lintel & sunshade" },
  { v: "slab", label: "Roof slab & beams" },
  { v: "upper", label: "First floor" },
  { v: "roof", label: "First floor roof & parapet" },
  { v: "finishes", label: "Finishes" },
];
const STATUSES: { v: StageStatus; label: string; cls: string }[] = [
  { v: "upcoming", label: "Upcoming", cls: "bg-ink text-white" },
  { v: "in-progress", label: "In progress", cls: "bg-amber text-ink" },
  { v: "done", label: "Done", cls: "bg-done text-white" },
];

const dateInput = "w-full rounded-lg border border-line bg-card px-3 py-2.5 text-[15px] focus:border-blueprint focus:outline-none";

type Props = {
  stage: Stage;
  index: number;
  count: number;
  open: boolean;
  folder: string;
  onToggle: () => void;
  onChange: (s: Stage) => void;
  onMove: (d: number) => void;
  onRemove: () => void;
  onCover: (m: MediaItem) => void;
};

export default function StageEditor({ stage: s, index, count, open, folder, onToggle, onChange, onMove, onRemove, onCover }: Props) {
  const set = (patch: Partial<Stage>) => onChange({ ...s, ...patch });
  const setM = (i: number, patch: Partial<Measurement>) => set({ measurements: s.measurements.map((m, k) => (k === i ? { ...m, ...patch } : m)) });
  const filled = s.measurements.filter((m) => m.value).length;

  // Marking a stage started/done fills today's date if it's empty — one tap on site.
  const setStatus = (status: StageStatus) => {
    const patch: Partial<Stage> = { status };
    if (status !== "upcoming" && !s.actualStart) patch.actualStart = today();
    if (status === "done" && !s.actualEnd) patch.actualEnd = today();
    set(patch);
  };

  const dot = s.status === "done" ? "bg-done" : s.status === "in-progress" ? "bg-amber" : "bg-line-2";

  return (
    <li className="overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
      <div className="flex items-center gap-3 p-3 pl-4">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
          <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{s.name || "Untitled stage"}</span>
            <span className="block truncate text-xs text-muted">
              {s.status === "done" && s.actualEnd ? `Done ${fmtDate(s.actualEnd, true)}` : s.status === "in-progress" ? "In progress" : "Upcoming"} · {filled} reading{filled === 1 ? "" : "s"} · {s.media.length} media
            </span>
          </span>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move stage up" className="rounded-md px-2 py-1 text-muted hover:bg-paper disabled:opacity-30">
            ↑
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Move stage down" className="rounded-md px-2 py-1 text-muted hover:bg-paper disabled:opacity-30">
            ↓
          </button>
          <span className={`ml-1 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>
            ▾
          </span>
        </div>
      </div>

      {open && (
        <div className="space-y-6 border-t border-line p-4 md:p-5">
          <div className="grid gap-5 sm:grid-cols-[1fr_220px]">
            <Text label="Stage name" value={s.name} onChange={(name) => set({ name })} />
            <Field label="Drawing part" hint="Lights up in the section view">
              <select value={s.part ?? "finishes"} onChange={(e) => set({ part: e.target.value as BuildingPart })} className={dateInput}>
                {PARTS.map((x) => (
                  <option key={x.v} value={x.v}>
                    {x.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field group label="Status">
            <div className="flex gap-1 rounded-xl border border-line bg-paper p-1" role="radiogroup">
              {STATUSES.map((x) => (
                <button
                  key={x.v}
                  type="button"
                  role="radio"
                  aria-checked={s.status === x.v}
                  onClick={() => setStatus(x.v)}
                  className={`flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition sm:px-3 sm:text-sm ${s.status === x.v ? x.cls : "text-ink-2 hover:bg-card"}`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {(
              [
                ["plannedStart", "Planned start"],
                ["plannedEnd", "Planned end"],
                ["actualStart", "Actual start"],
                ["actualEnd", "Actual end"],
              ] as const
            ).map(([k, label]) => (
              <Field key={k} label={label}>
                <input type="date" className={dateInput} value={s[k] ?? ""} onChange={(e) => set({ [k]: e.target.value || undefined })} />
              </Field>
            ))}
          </div>

          <Field group label="Measurements" hint="Leave a value empty to hide it. Readings marked ◆ also size the section drawing (use m or mm).">
            <div className="space-y-2">
              {s.measurements.map((m, i) => (
                <div key={i} className="grid grid-cols-[1fr_88px_auto] items-center gap-2 rounded-xl border border-line bg-paper p-2 sm:grid-cols-[1fr_140px_90px_auto] sm:border-0 sm:bg-transparent sm:p-0">
                  <input
                    aria-label="Measurement name"
                    value={m.label}
                    onChange={(e) => setM(i, { label: e.target.value })}
                    className={`${dateInput} col-span-3 sm:col-span-1 ${m.key ? "border-blueprint/40" : ""}`}
                  />
                  <input aria-label={`${m.label} value`} value={m.value} placeholder="—" onChange={(e) => setM(i, { value: e.target.value })} className={`${dateInput} font-mono`} />
                  <input aria-label={`${m.label} unit`} value={m.unit ?? ""} placeholder="unit" onChange={(e) => setM(i, { unit: e.target.value })} className={dateInput} />
                  <span className="flex items-center gap-1">
                    {m.key && (
                      <span title="Drives the section drawing" className="text-blueprint">
                        ◆
                      </span>
                    )}
                    <button type="button" aria-label={`Remove ${m.label}`} onClick={() => set({ measurements: s.measurements.filter((_, k) => k !== i) })} className="rounded-md px-2 py-1 text-muted hover:text-late">
                      ✕
                    </button>
                  </span>
                </div>
              ))}
              <button type="button" onClick={() => set({ measurements: [...s.measurements, { label: "", value: "", unit: "" }] })} className="text-sm font-medium text-blueprint">
                + Add measurement
              </button>
            </div>
          </Field>

          <Field group label="Photos & clips" hint="The first one is shown large. Clips loop silently for 2–3 seconds.">
            <MediaEditor value={s.media} onChange={(media) => set({ media })} folder={folder} onCover={onCover} />
          </Field>

          <Area label="Note for the client" rows={3} value={s.note ?? ""} onChange={(note) => set({ note })} placeholder="What was done, what was checked, anything they should know." />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Text className="min-w-[220px] flex-1" label="Recorded by" value={s.verifiedBy ?? ""} onChange={(verifiedBy) => set({ verifiedBy })} placeholder="Er. Name, Site Engineer" />
            <button
              type="button"
              onClick={() => window.confirm(`Delete the stage "${s.name}" and its photos?`) && onRemove()}
              className="rounded-lg border border-late/40 px-4 py-2.5 text-sm text-late hover:bg-late hover:text-white"
            >
              Delete stage
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
