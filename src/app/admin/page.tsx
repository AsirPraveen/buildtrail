"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Project, Stage } from "@/content/types";
import { demoProject } from "@/content/demo";
import { TEMPLATES } from "@/content/templates";
import { listProjects, saveProject } from "@/lib/db";
import { ago, currentStage, progressOf } from "@/lib/format";
import { newToken } from "@/lib/project-id";
import { Button, PageHeader, useSaver } from "@/components/admin/ui";

const sid = () => Math.random().toString(36).slice(2, 9);

function blankProject(): Project {
  const stages: Stage[] = TEMPLATES.map((t) => ({ id: sid(), name: t.name, part: t.part, status: "upcoming", measurements: t.measurements.map((m) => ({ ...m })), media: [] }));
  return { id: "", linkToken: newToken(), title: "New project", client: "", location: "", buildingType: "", stages };
}

export default function Dashboard() {
  const router = useRouter();
  const { busy, run } = useSaver();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");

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

  return (
    <>
      <PageHeader
        title="Projects"
        sub="Each project has its own private link for the client."
        actions={
          <>
            <Button kind="ghost" disabled={busy} onClick={() => create({ ...structuredClone(demoProject), id: "", linkToken: newToken(), title: "Demo — G+1 Residence" }, "Demo project added")}>
              Add a demo copy
            </Button>
            <Button disabled={busy} onClick={() => create(blankProject(), "Project created")}>
              + New project
            </Button>
          </>
        }
      />

      {error && <p className="rounded-lg border border-late/40 bg-late/5 p-4 text-sm text-late">Couldn&apos;t load projects: {error}</p>}
      {!projects && !error && <p className="text-sm text-muted">Loading…</p>}
      {projects?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line-2 bg-card p-10 text-center">
          <p className="font-display text-xl font-bold">No projects yet</p>
          <p className="mt-2 text-sm text-muted">Start one from the standard stage list, or add a copy of the demo to see how it looks with real content.</p>
        </div>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {projects?.map((p) => {
          const pct = progressOf(p);
          const now = currentStage(p);
          return (
            <li key={p.id}>
              <Link href={`/admin/project/?id=${p.id}`} className="block rounded-2xl border border-line bg-card p-5 shadow-sm transition hover:border-ink/30 hover:shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold">{p.title}</p>
                    <p className="truncate text-sm text-muted">{[p.client, p.location].filter(Boolean).join(" · ") || "No client details yet"}</p>
                  </div>
                  <span className="flex shrink-0 gap-1">
                    {p.portfolio?.show && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-xs text-amber-ink">Portfolio</span>}
                    {p.pin && <span className="rounded-full bg-blueprint/10 px-2 py-0.5 text-xs text-blueprint">PIN</span>}
                  </span>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper-2">
                  <div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex justify-between gap-3 text-xs text-muted">
                  <span className="truncate">
                    {pct}% · {now?.name}
                  </span>
                  <span className="shrink-0">{p.updatedAt ? `updated ${ago(p.updatedAt)}` : ""}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
