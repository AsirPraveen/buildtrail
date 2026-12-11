import type { PortfolioEntry, Project } from "@/content/types";
import { progressOf } from "./format";

/** Random public ID for a portfolio entry (kept separate from the secret project ID). */
export function newPortfolioId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The public summary of a project. Built from an allow-list of fields: the client's name,
 * address, PIN and notes are never copied. The link is included only when the engineer allowed
 * it and the project has no PIN.
 */
export function toPortfolioEntry(p: Project, id: string): Omit<PortfolioEntry, "updatedAt"> {
  const done = p.stages.filter((s) => s.status === "done");
  const completed = p.stages.length > 0 && done.length === p.stages.length;
  // A photo (or else a clip) from each stage that has started, latest first: the best of the build.
  const highlights = p.stages
    .filter((s) => s.status !== "upcoming" && s.media.length)
    .map((s) => {
      const m = s.media.find((x) => x.type === "photo") ?? s.media[0];
      return { ...m, caption: m.caption || s.name };
    })
    .reverse()
    .slice(0, 8);
  const last = done.map((s) => s.actualEnd).filter(Boolean).sort().pop();

  return {
    id,
    title: p.title,
    place: p.portfolio?.place?.trim() || "",
    buildingType: p.buildingType,
    builtUpArea: p.builtUpArea || undefined,
    blurb: p.portfolio?.blurb?.trim() || undefined,
    cover: p.cover ?? highlights.find((m) => m.type === "photo") ?? null,
    highlights,
    stagesDone: done.length,
    stagesTotal: p.stages.length,
    progress: progressOf(p),
    completed,
    startDate: p.startDate || undefined,
    completedOn: completed ? last : undefined,
    link: p.portfolio?.openRecord && !p.pin ? p.linkToken : null,
  };
}
