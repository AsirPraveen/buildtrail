"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { LogoMark } from "@/components/site/CompanyProvider";
import type { BuildingPart, Company, Project, Stage } from "@/content/types";
import { PART_LABEL, stageForPart } from "@/lib/drawing";
import { ago, currentStage, fmtDate, progressOf, whatsappLink, fmtPhone } from "@/lib/format";
import SectionDrawing from "./SectionDrawing";
import StageCard from "./StageCard";
import Viewer from "./Viewer";
import { Photo } from "./Media";

function Ring({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${pct}% complete`}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--amber)" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-extrabold leading-none">{pct}%</span>
        <span className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">complete</span>
      </span>
    </div>
  );
}

function Node({ s, active }: { s: Stage; active: boolean }) {
  const base = "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-transform";
  if (s.status === "done")
    return (
      <span className={`${base} border-done bg-done text-white ${active ? "scale-110" : ""}`}>
        <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
          <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      </span>
    );
  if (s.status === "in-progress") return <span className={`${base} pulse border-amber bg-amber text-ink ${active ? "scale-110" : ""}`}>●</span>;
  return <span className={`${base} border-line-2 bg-paper text-muted ${active ? "scale-110" : ""}`} />;
}

type Props = { project: Project; company: Company; demo?: boolean };

export default function ProjectView({ project: p, company, demo }: Props) {
  const pct = progressOf(p);
  const now = currentStage(p);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ stage: Stage; index: number } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState<BuildingPart | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  // While we scroll to a stage ourselves, the scroll-spy below must not move the highlight.
  const locked = useRef(false);
  const lock = (ms: number) => {
    locked.current = true;
    setTimeout(() => (locked.current = false), ms);
  };
  const active = useMemo(() => p.stages.find((s) => s.id === activeId) ?? null, [p.stages, activeId]);
  const doneCount = p.stages.filter((s) => s.status === "done").length;
  const next = p.stages.find((s, i) => s.status === "upcoming" && (!now || i > p.stages.indexOf(now)));

  // Which stage is in the middle of the screen → highlight it in the drawing and the strip.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (locked.current) return;
        for (const e of entries) if (e.isIntersecting) setActiveId(e.target.getAttribute("data-stage"));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    document.querySelectorAll("[data-stage]").forEach((el) => io.observe(el));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
    return () => {
      io.disconnect();
      reveal.disconnect();
    };
  }, [p.stages]);

  // Arriving at #stage-… (from the home page drawing or a shared link): land on it and flash it.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace(/^#stage-/, ""));
    const el = id && document.getElementById(`stage-${id}`);
    if (!el) return;
    lock(1200);
    el.classList.add("is-in", "flash");
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: "start" });
      setActiveId(id);
    });
  }, []);

  // Keep the active chip visible in the strip.
  useEffect(() => {
    if (!activeId) return;
    const chip = stripRef.current?.querySelector<HTMLElement>(`[data-chip="${activeId}"]`);
    chip?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeId]);

  // Tapping a part of the drawing scrolls to its stage and flashes it.
  const jumpTo = (stage: Stage) => {
    const el = document.getElementById(`stage-${stage.id}`);
    if (!el) return;
    lock(1400);
    setActiveId(stage.id);
    setSheet(false);
    setHover(null);
    el.classList.add("is-in");
    el.classList.remove("flash");
    void el.offsetWidth; // restart the flash if the same stage is picked again
    el.classList.add("flash");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }));
    history.replaceState(null, "", `#stage-${stage.id}`);
  };
  const pickPart = (part: BuildingPart) => {
    const stage = stageForPart(p, part, activeId);
    if (stage) jumpTo(stage);
  };
  const hoverInfo = hover ? { part: hover, stages: p.stages.filter((s) => s.part === hover) } : null;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${p.title} — progress`, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  const askText = `Hi, I'm looking at the progress record for ${p.title}${active ? ` — I have a question about the "${active.name}" stage.` : "."}`;
  const updated = p.updatedAt ? `Updated ${ago(p.updatedAt)}` : demo ? "Demo project" : "";

  return (
    <div className="min-h-svh">
      {/* Top bar */}
      <header className="no-print sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <LogoMark name={company.name} className="h-8 w-8 text-xs" />
            <span className="min-w-0">
              <span className="block truncate font-display text-[15px] font-bold leading-tight">{company.name}</span>
              <span className="block truncate text-xs text-muted">{company.tagline}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={share} className="rounded-full border border-line-2 px-3.5 py-1.5 text-sm hover:bg-card">
              {copied ? "Link copied" : "Share"}
            </button>
            <button type="button" onClick={() => window.print()} className="hidden rounded-full border border-line-2 px-3.5 py-1.5 text-sm hover:bg-card sm:inline-block">
              Save PDF
            </button>
          </div>
        </div>
        {/* Stage strip */}
        <div ref={stripRef} className="no-scrollbar mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-2.5" aria-label="Stages">
          {p.stages.map((s, i) => (
            <a
              key={s.id}
              href={`#stage-${s.id}`}
              data-chip={s.id}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                s.id === activeId ? "border-ink bg-ink text-white" : "border-line bg-card text-ink-2 hover:border-line-2"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${s.status === "done" ? "bg-done" : s.status === "in-progress" ? "bg-amber" : "bg-line-2"}`} />
              <span className="font-mono text-[10px] text-current/70">{String(i + 1).padStart(2, "0")}</span>
              {s.name}
            </a>
          ))}
        </div>
      </header>

      {/* Project header */}
      <section className="grid-paper border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:py-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="eyebrow">Construction progress record{demo ? " · demo" : ""}</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-tight md:text-6xl">{p.title}</h1>
            <p className="mt-3 text-lg text-ink-2">{p.location}</p>
            <p className="mt-1 text-sm text-muted">{p.buildingType}</p>

            <div className="mt-7 flex items-center gap-5">
              <Ring pct={pct} />
              <div className="min-w-0">
                <p className="text-sm text-muted">
                  Stage {now ? p.stages.indexOf(now) + 1 : 0} of {p.stages.length} · {doneCount} completed
                </p>
                <p className="mt-0.5 font-display text-xl font-bold">
                  {now?.name}
                  <span className={`ml-2 inline-block align-middle text-xs font-medium whitespace-nowrap ${now?.status === "in-progress" ? "text-amber-ink" : "text-done"}`}>
                    {now?.status === "in-progress" ? "● in progress" : "✓ done"}
                  </span>
                </p>
                {updated && <p className="mt-1 text-xs text-muted">{updated}</p>}
              </div>
            </div>

            <div className="no-print mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {now && (
                <a
                  href={`#stage-${now.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(now);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-ink-2"
                >
                  {now.status === "in-progress" ? "See what's happening now" : "See the latest stage"}
                  <span aria-hidden>↓</span>
                </a>
              )}
              {next && (
                <p className="text-sm text-ink-2">
                  <span className="text-muted">Next up:</span> <span className="font-medium text-ink">{next.name}</span>
                  {next.plannedStart && <span className="text-muted"> · from {fmtDate(next.plannedStart, true)}</span>}
                </p>
              )}
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-sm sm:grid-cols-4">
              {[
                ["Client", p.client],
                ["Plot", p.plotArea],
                ["Built-up", p.builtUpArea],
                ["Started", fmtDate(p.startDate)],
                ["Target", fmtDate(p.targetDate)],
                ["Engineer", p.engineer],
              ]
                .filter(([, v]) => v)
                .slice(0, 4)
                .map(([k, v]) => (
                  <div key={k} className="bg-card p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-muted">{k}</dt>
                    <dd className="mt-0.5 font-medium">{v}</dd>
                  </div>
                ))}
            </dl>
          </div>
          {p.cover && (
            <figure className="self-start overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
              <div className="aspect-[16/10] bg-paper-2 lg:aspect-[4/3]">
                <Photo m={p.cover} sizes="(min-width:1024px) 45vw, 100vw" eager />
              </div>
              {p.cover.caption && <figcaption className="px-4 py-2.5 text-xs text-muted">{p.cover.caption}</figcaption>}
            </figure>
          )}
        </div>
      </section>

      {/* Timeline + section drawing */}
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ol className="relative">
          <span className="absolute bottom-6 left-[15px] top-4 w-0.5 bg-line" aria-hidden />
          {p.stages.map((s, i) => (
            <li key={s.id} id={`stage-${s.id}`} data-stage={s.id} className="reveal relative flex scroll-mt-32 gap-4 pb-14 md:gap-6">
              <Node s={s} active={s.id === activeId} />
              <StageCard stage={s} index={i} onOpenMedia={(index) => setViewer({ stage: s, index })} />
            </li>
          ))}
        </ol>

        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-line bg-card p-4 shadow-sm">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-sm font-bold">Section view</p>
              <p className="text-[11px] text-muted">drawn from recorded measurements</p>
            </div>
            <div className="grid-paper mt-3 rounded-lg border border-line p-2">
              <SectionDrawing project={p} activePart={hover ?? active?.part} onPick={pickPart} onHover={setHover} />
            </div>
            <Legend active={active} hover={hoverInfo} />
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer className="border-t border-line bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <p className="font-display text-2xl font-bold">Questions about a stage?</p>
            <p className="mt-2 max-w-md text-ink-2">Message the site team directly. Every measurement here is recorded on site by the engineer.</p>
            <a
              href={whatsappLink(company.phone, askText)}
              target="_blank"
              rel="noopener"
              className="no-print mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white hover:bg-ink-2"
            >
              Ask on WhatsApp
            </a>
          </div>
          <div className="text-sm text-ink-2 md:text-right">
            <p className="font-display text-lg font-bold text-ink">{company.name}</p>
            <p>{company.address}</p>
            <p>
              <a href={`tel:+${company.phone.replace(/\D/g, "")}`} className="hover:underline">
                {fmtPhone(company.phone)}
              </a>{" "}
              ·{" "}
              <a href={`mailto:${company.email}`} className="hover:underline">
                {company.email}
              </a>
            </p>
            {company.registration && <p className="mt-1 text-xs text-muted">{company.registration}</p>}
            <p className="mt-6 text-xs text-muted">
              Progress record powered by <span className="font-semibold text-ink">BuildTrail</span>
              {demo ? " · demo photos and clips from Pexels" : ""}
            </p>
          </div>
        </div>
      </footer>

      {/* Phones: section drawing in a bottom sheet */}
      <button
        type="button"
        onClick={() => setSheet(true)}
        className="no-print fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg lg:hidden"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
          <path d="M3 17V7l7-4 7 4v10M3 11h14M7 17v-6M13 17v-6" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
        Section view
      </button>
      {sheet && (
        <div className="no-print fixed inset-0 z-[70] flex items-end bg-ink/40 lg:hidden" onClick={() => setSheet(false)}>
          <div role="dialog" aria-label="Section view" className="max-h-[88svh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-2" />
            <div className="flex items-center justify-between">
              <p className="font-display font-bold">Section view</p>
              <button type="button" onClick={() => setSheet(false)} className="rounded-full border border-line-2 px-3 py-1 text-sm">
                Close
              </button>
            </div>
            <div className="grid-paper mt-3 rounded-lg border border-line p-2">
              <SectionDrawing project={p} activePart={hover ?? active?.part} onPick={pickPart} onHover={setHover} />
            </div>
            <Legend active={active} hover={hoverInfo} />
          </div>
        </div>
      )}

      {viewer && (
        <Viewer items={viewer.stage.media} index={viewer.index} title={viewer.stage.name} onClose={() => setViewer(null)} onIndex={(index) => setViewer({ ...viewer, index })} />
      )}
    </div>
  );
}

function Legend({ active, hover }: { active: Stage | null; hover: { part: BuildingPart; stages: Stage[] } | null }) {
  return (
    <>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-ink bg-[var(--concrete)]" /> Built
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-amber-ink bg-amber/40" /> In progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-muted" /> Planned
        </span>
      </div>
      <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-xs text-ink-2">
        {hover ? (
          <>
            <span className="font-semibold text-ink">{PART_LABEL[hover.part]}</span> — {hover.stages.map((s) => s.name).join(", ")}. Tap to open.
          </>
        ) : active ? (
          <>
            Showing <span className="font-semibold text-ink">{active.name}</span>. Tap any part of the building to jump to its stage.
          </>
        ) : (
          "Tap any part of the building to jump to its stage, or scroll and watch each part light up."
        )}
      </p>
    </>
  );
}
