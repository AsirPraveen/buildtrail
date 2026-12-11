"use client";

import type { PortfolioSettings, Project } from "@/content/types";
import { newPortfolioId } from "@/lib/portfolio";
import { Card, Text, Toggle } from "./ui";

type Props = { project: Project; onChange: (patch: Partial<Project>) => void };

/** Whether and how this project appears on the public portfolio page. */
export default function PortfolioPanel({ project: p, onChange }: Props) {
  const s: PortfolioSettings = p.portfolio ?? { show: false };
  const set = (patch: Partial<PortfolioSettings>) => onChange({ portfolio: { ...s, ...patch } });
  // Suggest just the area (the part before the last comma), not the client's full address.
  const suggestedPlace = p.location.split(",").slice(-2).join(",").trim();

  return (
    <Card title="On the website">
      <Toggle
        checked={s.show}
        onChange={(show) => set({ show, id: s.id ?? newPortfolioId(), place: s.place ?? suggestedPlace })}
        label="Show on the public portfolio"
        hint="Visitors see the project name, building type, area, progress and the lead photo or clip of each stage. Never the client's name, PIN or notes."
      />
      {s.show && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Text label="Place shown publicly" hint="Keep it general — the area, not the street." value={s.place ?? ""} onChange={(place) => set({ place })} placeholder="Saravanampatti, Coimbatore" />
            <Text label="One line about it (optional)" value={s.blurb ?? ""} onChange={(blurb) => set({ blurb })} placeholder="RCC framed G+1 home with a 3.05 m floor height" />
          </div>
          {p.pin ? (
            <p className="rounded-lg bg-paper px-3 py-2 text-xs text-muted">This project has a PIN, so the portfolio shows its highlights only, not the full record.</p>
          ) : (
            <Toggle
              checked={Boolean(s.openRecord)}
              onChange={(openRecord) => set({ openRecord })}
              label="Let visitors open the full stage-by-stage record"
              hint="Ask the client first: this makes their project page public."
            />
          )}
          <p className="text-xs text-muted">Changes go public when you press Save.</p>
        </>
      )}
    </Card>
  );
}
