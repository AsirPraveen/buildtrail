"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { MediaItem, Project, Stage } from "@/content/types";
import { TEMPLATES } from "@/content/templates";
import { deleteProject, getProject, saveProject } from "@/lib/db";
import { progressOf } from "@/lib/format";
import { isValidPin, projectLink } from "@/lib/project-id";
import { photoUrl } from "@/lib/media";
import { Button, Card, Field, Text, useSaver } from "@/components/admin/ui";
import PortfolioPanel from "@/components/admin/PortfolioPanel";
import SharePanel from "@/components/admin/SharePanel";
import StageEditor from "@/components/admin/StageEditor";

type Tab = "stages" | "details" | "sharing" | "website";
const TABS: { key: Tab; label: string }[] = [
  { key: "stages", label: "Stages" },
  { key: "details", label: "Details" },
  { key: "sharing", label: "Client link" },
  { key: "website", label: "Website" },
];

const sid = () => Math.random().toString(36).slice(2, 9);

export default function ProjectEditorPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <Editor />
    </Suspense>
  );
}

function Editor() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { busy, run } = useSaver();
  const [p, setP] = useState<Project | null | undefined>(undefined);
  const [saved, setSaved] = useState<{ token: string; pin?: string; json: string }>({ token: "", json: "" });
  const [open, setOpen] = useState<string | null>(null);
  const [addFrom, setAddFrom] = useState("");
  const [tab, setTab] = useState<Tab>(() => {
    const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
    return (TABS.some((t) => t.key === h) ? h : "stages") as Tab;
  });

  useEffect(() => {
    getProject(id).then((proj) => {
      setP(proj);
      if (proj) {
        setSaved({ token: proj.linkToken, pin: proj.pin, json: JSON.stringify(proj) });
        setOpen(proj.stages.find((s) => s.status === "in-progress")?.id ?? null);
      }
    });
  }, [id]);

  const dirty = Boolean(p) && JSON.stringify(p) !== saved.json;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (p === undefined) return <p className="text-sm text-muted">Loading…</p>;
  if (p === null)
    return (
      <div className="rounded-2xl border border-line bg-card p-8">
        <p className="font-display text-xl font-bold">Project not found</p>
        <p className="mt-2 text-sm text-muted">It may have moved to a new link. Open it from the projects list.</p>
        <Link href="/admin/" className="mt-4 inline-block text-sm font-medium text-blueprint">
          ← All projects
        </Link>
      </div>
    );

  const set = (patch: Partial<Project>) => setP({ ...p, ...patch });
  const setStage = (i: number, s: Stage) => set({ stages: p.stages.map((x, k) => (k === i ? s : x)) });
  const moveStage = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= p.stages.length) return;
    const next = [...p.stages];
    [next[i], next[j]] = [next[j], next[i]];
    set({ stages: next });
  };
  const addStage = () => {
    const t = TEMPLATES.find((x) => x.name === addFrom);
    const s: Stage = { id: sid(), name: t?.name ?? "New stage", part: t?.part ?? "finishes", status: "upcoming", measurements: (t?.measurements ?? []).map((m) => ({ ...m })), media: [] };
    set({ stages: [...p.stages, s] });
    setOpen(s.id);
    setAddFrom("");
  };
  const setCover = (m: MediaItem) => set({ cover: { ...m } });

  const save = () => {
    if (p.pin && !isValidPin(p.pin)) return run(async () => Promise.reject(new Error("The PIN must be 4 to 6 digits")));
    return run(async () => {
      const next = await saveProject(p);
      const newId = next.id;
      setP(next);
      setSaved({ token: next.linkToken, pin: next.pin, json: JSON.stringify(next) });
      if (newId !== id) router.replace(`/admin/project/?id=${newId}`);
    }, "Saved — the client sees it now");
  };

  const folder = `buildtrail/${p.linkToken}`;
  const dates: [keyof Project, string][] = [
    ["startDate", "Start date"],
    ["targetDate", "Target handover"],
  ];
  const pct = progressOf(p);
  const doneCount = p.stages.filter((s) => s.status === "done").length;
  const clientHref = projectLink("", p.linkToken, Boolean(p.pin));
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="pb-28">
      <Link href="/admin/" className="text-sm text-muted hover:text-ink">
        ← All projects
      </Link>

      {/* Project header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-paper-2 md:h-20 md:w-20">
            {p.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl(p.cover, 240)} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center font-display text-2xl font-extrabold text-muted">{(p.title || "?")[0]}</span>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-extrabold tracking-tight md:text-3xl">{p.title || "Untitled project"}</h1>
            <p className="truncate text-sm text-muted">{[p.client, p.location].filter(Boolean).join(" · ") || "Add the client and location under Details"}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex w-40 gap-[2px]" aria-hidden>
                {p.stages.map((s) => (
                  <span key={s.id} className={`h-1.5 flex-1 rounded-full ${s.status === "done" ? "bg-ink" : s.status === "in-progress" ? "bg-amber" : "bg-paper-2"}`} />
                ))}
              </div>
              <span className="font-mono text-xs text-ink-2">
                {pct}% · {doneCount}/{p.stages.length}
              </span>
            </div>
          </div>
        </div>
        <a href={clientHref} target="_blank" rel="noopener" className="rounded-full border border-line-2 bg-card px-4 py-2 text-sm font-medium hover:border-ink/40">
          Client view ↗
        </a>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-30 -mx-4 mt-6 border-b border-line bg-paper/95 px-4 backdrop-blur">
        <nav className="no-scrollbar -mb-px flex gap-1 overflow-x-auto" role="tablist" aria-label="Project sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => go(t.key)}
              className={`shrink-0 border-b-2 px-3.5 py-3 text-sm font-medium transition-colors ${tab === t.key ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {t.label}
              {t.key === "stages" && <span className="ml-1.5 rounded-full bg-paper-2 px-1.5 py-0.5 font-mono text-[10px]">{p.stages.length}</span>}
              {t.key === "website" && p.portfolio?.show && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-done align-middle" />}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6 space-y-6">
        {tab === "stages" && (
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm text-muted">Open a stage to record readings, photos and clips. Marking it Done fills today&apos;s date.</p>
              <button type="button" className="shrink-0 text-sm text-blueprint" onClick={() => setOpen(null)}>
                Collapse all
              </button>
            </div>
            <ol className="space-y-3">
              {p.stages.map((s, i) => (
                <StageEditor
                  key={s.id}
                  stage={s}
                  index={i}
                  count={p.stages.length}
                  open={open === s.id}
                  folder={folder}
                  onToggle={() => setOpen(open === s.id ? null : s.id)}
                  onChange={(next) => setStage(i, next)}
                  onMove={(d) => moveStage(i, d)}
                  onRemove={() => set({ stages: p.stages.filter((x) => x.id !== s.id) })}
                  onCover={setCover}
                />
              ))}
            </ol>
            <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-dashed border-line-2 p-3 sm:flex-row">
              <select aria-label="Stage template" value={addFrom} onChange={(e) => setAddFrom(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-card px-3 py-2.5 text-sm">
                <option value="">Blank stage</option>
                {TEMPLATES.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
              <Button kind="ghost" onClick={addStage}>
                + Add stage
              </Button>
            </div>
          </section>
        )}

        {tab === "details" && (
          <>
            <Card title="Project details">
              <div className="grid gap-5 sm:grid-cols-2">
                <Text label="Project name" value={p.title} onChange={(title) => set({ title })} placeholder="G+1 Residence" />
                <Text label="Client" value={p.client} onChange={(client) => set({ client })} placeholder="Mr. & Mrs. Kumar" />
                <Text label="Location" value={p.location} onChange={(location) => set({ location })} placeholder="Area, City" />
                <Text label="Building type" value={p.buildingType} onChange={(buildingType) => set({ buildingType })} placeholder="Independent house · G+1 · RCC frame" />
                <Text label="Plot area" value={p.plotArea ?? ""} onChange={(plotArea) => set({ plotArea })} placeholder="30 × 40 ft (1,200 sq ft)" />
                <Text label="Built-up area" value={p.builtUpArea ?? ""} onChange={(builtUpArea) => set({ builtUpArea })} placeholder="2,150 sq ft" />
                <Text label="Engineer" value={p.engineer ?? ""} onChange={(engineer) => set({ engineer })} />
                <div className="grid grid-cols-2 gap-3">
                  {dates.map(([k, label]) => (
                    <Field key={k} label={label}>
                      <input
                        type="date"
                        value={(p[k] as string) ?? ""}
                        onChange={(e) => set({ [k]: e.target.value || undefined })}
                        className="w-full rounded-lg border border-line bg-card px-3 py-2.5 text-[15px] focus:border-blueprint focus:outline-none"
                      />
                    </Field>
                  ))}
                </div>
              </div>
              <Field group label="Cover photo" hint="Pick one with “Use as cover” on any stage photo.">
                {p.cover ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl(p.cover, 320)} alt="" className="h-20 w-32 rounded-lg object-cover" />
                    <Button kind="ghost" onClick={() => set({ cover: null })}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted">No cover yet.</p>
                )}
              </Field>
            </Card>

            <Card title="Delete project">
              <p className="text-sm text-muted">Removes the project, its client link and its website card for good. Photos on Cloudinary are kept.</p>
              <div>
                <Button
                  kind="danger"
                  onClick={() =>
                    window.prompt(`Type DELETE to remove "${p.title}"`) === "DELETE" &&
                    run(async () => {
                      await deleteProject(p);
                      router.replace("/admin/");
                    }, "Project deleted")
                  }
                >
                  Delete project
                </Button>
              </div>
            </Card>
          </>
        )}

        {tab === "sharing" && <SharePanel project={p} saved={saved} onChange={set} />}
        {tab === "website" && <PortfolioPanel project={p} onChange={set} />}
      </div>

      {/* Sticky save bar */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t transition-colors ${dirty ? "border-amber/50 bg-card" : "border-line bg-card/90"} backdrop-blur`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <p className={`flex items-center gap-2 text-sm ${dirty ? "font-medium text-amber-ink" : "text-muted"}`} role="status">
            <span className={`h-2 w-2 rounded-full ${dirty ? "animate-pulse bg-amber" : "bg-done"}`} />
            {dirty ? "Unsaved changes" : "All changes saved"}
          </p>
          <Button onClick={save} disabled={busy || !dirty} className="min-w-28">
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
