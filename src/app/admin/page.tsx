"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Project, Stage } from "@/content/types";
import { demoProject } from "@/content/demo";
import { TEMPLATES } from "@/content/templates";
import { listProjects, saveProject } from "@/lib/db";
import { ago, currentStage, progressOf } from "@/lib/format";
import { photoUrl } from "@/lib/media";
import { newToken, projectLink } from "@/lib/project-id";
import { Button, useSaver, useToast } from "@/components/admin/ui";

const sid = () => Math.random().toString(36).slice(2, 9);

function blankProject(): Project {
  const stages: Stage[] = TEMPLATES.map((t) => ({ id: sid(), name: t.name, part: t.part, status: "upcoming", measurements: t.measurements.map((m) => ({ ...m })), media: [] }));
  return { id: "", linkToken: newToken(), title: "New project", client: "", location: "", buildingType: "", stages };
}

const isDone = (p: Project) => p.stages.length > 0 && p.stages.every((s) => s.status === "done");
type Filter = "all" | "ongoing" | "completed";

export default function Dashboard() {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useSaver();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    listProjects()
      .then(setProjects)
      .catch((e) => setError((e as Error).message));
  }, []);

  const create = (p: Project, msg: string) =>
    run(async () => {
      const { id } = await saveProject(p);
      router.push(`/admin/project/?id=${id}`);
    }, msg);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (projects ?? []).filter(
      (p) => (filter === "all" || (filter === "completed" ? isDone(p) : !isDone(p))) && (!needle || [p.title, p.client, p.location].join(" ").toLowerCase().includes(needle)),
    );
  }, [projects, q, filter]);

  const stats = projects && [
    { n: projects.filter((p) => !isDone(p)).length, l: "Ongoing" },
    { n: projects.filter(isDone).length, l: "Completed" },
    { n: projects.filter((p) => p.portfolio?.show).length, l: "On the website" },
    { n: projects.reduce((t, p) => t + p.stages.reduce((u, s) => u + s.media.length, 0), 0), l: "Photos & clips" },
  ];

  const copyLink = async (p: Project) => {
    const link = projectLink(window.location.origin, p.linkToken, Boolean(p.pin));
    await navigator.clipboard.writeText(p.pin ? `${link}\nPIN: ${p.pin}` : link);
    toast("Client link copied");
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Projects</h1>
          <p className="mt-1.5 text-sm text-muted">Update a stage from site and the client sees it straight away.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button kind="ghost" disabled={busy} onClick={() => create({ ...structuredClone(demoProject), id: "", linkToken: newToken(), title: "Demo — G+1 Residence" }, "Demo project added")}>
            Add a demo copy
          </Button>
          <Button disabled={busy} onClick={() => create(blankProject(), "Project created")}>
            + New project
          </Button>
        </div>
      </div>

      {stats && projects.length > 0 && (
        <dl className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="rounded-2xl border border-line bg-card p-4 md:p-5">
              <dt className="text-xs text-muted">{s.l}</dt>
              <dd className="mt-1 font-display text-3xl font-extrabold">{s.n}</dd>
            </div>
          ))}
        </dl>
      )}

      {projects && projects.length > 0 && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by project, client or place"
            aria-label="Search projects"
            className="w-full rounded-full border border-line-2 bg-card px-4 py-2.5 text-sm focus:border-blueprint focus:outline-none sm:max-w-xs"
          />
          <div className="flex gap-1 rounded-full border border-line bg-card p-1 text-sm" role="tablist" aria-label="Filter">
            {(["all", "ongoing", "completed"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`flex-1 rounded-full px-4 py-1.5 capitalize transition sm:flex-none ${filter === f ? "bg-ink text-white" : "text-ink-2 hover:bg-paper"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The website's sample project lives in the code, not in the database, so it isn't in the
          list. Explain it while it's still the one showing on the website. */}
      {projects && !projects.some((p) => p.portfolio?.show) && (
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber/40 bg-amber/[0.07] p-4 sm:flex-row sm:items-center">
          {demoProject.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl(demoProject.cover, 240)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-ink">Your website is showing the built-in sample project</p>
            <p className="mt-0.5 text-ink-2">
              It&apos;s part of the website, not one of your projects, so it isn&apos;t listed here. It disappears as soon as you put one of your own
              projects on the website: open the project → <span className="font-medium">Website</span> tab → <span className="font-medium">Show on the public portfolio</span>.
            </p>
          </div>
          <Link href="/demo/" target="_blank" className="shrink-0 self-start rounded-full border border-line-2 bg-card px-4 py-2 text-sm font-medium hover:border-ink/40 sm:self-center">
            View sample ↗
          </Link>
        </div>
      )}

      {error && <p className="rounded-2xl border border-late/40 bg-late/5 p-4 text-sm text-late">Couldn&apos;t load projects: {error}</p>}
      {!projects && !error && (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      )}
      {projects?.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line-2 bg-card px-6 py-14 text-center">
          <p className="font-display text-2xl font-bold">Your first project</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">Start from the standard list of stages — footing to handover — or add a copy of the demo to see how a finished record looks.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button kind="ghost" disabled={busy} onClick={() => create({ ...structuredClone(demoProject), id: "", linkToken: newToken(), title: "Demo — G+1 Residence" }, "Demo project added")}>
              Add a demo copy
            </Button>
            <Button disabled={busy} onClick={() => create(blankProject(), "Project created")}>
              + New project
            </Button>
          </div>
        </div>
      )}
      {projects && projects.length > 0 && shown.length === 0 && <p className="py-10 text-center text-sm text-muted">No projects match.</p>}

      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map((p) => {
          const pct = progressOf(p);
          const now = currentStage(p);
          const done = isDone(p);
          const thumb = p.cover ?? p.stages.flatMap((s) => s.media).find((m) => m.type === "photo");
          return (
            <li key={p.id} className="group relative flex min-w-0 gap-3 rounded-2xl sm:gap-4 border border-line bg-card p-4 shadow-sm transition hover:border-ink/25 hover:shadow-md">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-paper-2 sm:h-28 sm:w-28">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl(thumb, 300)} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="flex h-full items-center justify-center font-display text-2xl font-extrabold text-muted">{p.title[0]}</span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/admin/project/?id=${p.id}`} className="min-w-0 font-display text-lg font-bold leading-snug after:absolute after:inset-0 after:rounded-2xl">
                    <span className="line-clamp-1">{p.title}</span>
                  </Link>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${done ? "bg-done/10 text-done" : "bg-amber/20 text-amber-ink"}`}>{done ? "Done" : `${pct}%`}</span>
                </div>
                <p className="truncate text-sm text-muted">{[p.client, p.location].filter(Boolean).join(" · ") || "Add client details"}</p>
                <div className="mt-2.5 flex gap-[2px]" aria-hidden>
                  {p.stages.map((s) => (
                    <span key={s.id} className={`h-1.5 flex-1 rounded-full ${s.status === "done" ? "bg-ink" : s.status === "in-progress" ? "bg-amber" : "bg-paper-2"}`} />
                  ))}
                </div>
                <p className="mt-1.5 truncate text-xs text-ink-2">
                  {done ? "All stages complete" : now?.status === "in-progress" ? `Now: ${now.name}` : `Next: ${p.stages.find((s) => s.status === "upcoming")?.name ?? "—"}`}
                </p>
                <div className="relative z-10 mt-auto flex flex-wrap items-center gap-1.5 pt-2.5">
                  {p.portfolio?.show && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[11px] text-amber-ink">Website</span>}
                  {p.pin && <span className="rounded-full bg-blueprint/10 px-2 py-0.5 text-[11px] text-blueprint">PIN</span>}
                  <span className="mr-auto text-[11px] text-muted">{p.updatedAt ? ago(p.updatedAt) : ""}</span>
                  <button type="button" onClick={() => copyLink(p)} className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-ink/40">
                    Copy link
                  </button>
                  <a href={projectLink("", p.linkToken, Boolean(p.pin))} target="_blank" rel="noopener" className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-ink/40">
                    View ↗
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
