import type { BuildingPart, DrawingKey, Project, StageStatus } from "@/content/types";

// Data for the section drawing: building levels from the measurements the engineer typed
// (fields with a `key`), and each building part's status from its stages.

export type Levels = Record<DrawingKey, number>;
export type Recorded = Partial<Record<DrawingKey, boolean>>;

/** Typical values used to draw anything not recorded yet (drawn as "planned"). */
const DEFAULTS: Levels = {
  footingDepth: 1.5,
  footingThickness: 0.45,
  plinthHeight: 0.6,
  lintelLevel: 2.1,
  floorHeight: 3.0,
  slabThickness: 0.125,
  beamDepth: 0.45,
  parapetHeight: 0.9,
};

/** "450" with unit mm → 0.45; "1.50" m → 1.5. Returns undefined for blanks and non-numbers. */
export function toMetres(value: string, unit?: string): number | undefined {
  const n = parseFloat(String(value).replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  if ((unit ?? "").trim().toLowerCase().startsWith("mm")) return n / 1000;
  if ((unit ?? "").trim().toLowerCase().startsWith("cm")) return n / 100;
  return n;
}

export function levelsOf(p: Project): { levels: Levels; recorded: Recorded } {
  const levels = { ...DEFAULTS };
  const recorded: Recorded = {};
  for (const s of p.stages) {
    for (const m of s.measurements) {
      if (!m.key) continue;
      const v = toMetres(m.value, m.unit);
      if (v === undefined) continue;
      levels[m.key] = v;
      // Upcoming stages may hold planned values: draw them, but don't call them recorded.
      if (s.status !== "upcoming") recorded[m.key] = true;
    }
  }
  return { levels, recorded };
}

/** A part is done when all its stages are, in progress when any has started, upcoming otherwise. */
export function partStatus(p: Project): Partial<Record<BuildingPart, StageStatus>> {
  const out: Partial<Record<BuildingPart, StageStatus>> = {};
  const byPart = new Map<BuildingPart, StageStatus[]>();
  for (const s of p.stages) if (s.part) byPart.set(s.part, [...(byPart.get(s.part) ?? []), s.status]);
  for (const [part, list] of byPart) {
    out[part] = list.every((x) => x === "done") ? "done" : list.some((x) => x !== "upcoming") ? "in-progress" : "upcoming";
  }
  return out;
}
