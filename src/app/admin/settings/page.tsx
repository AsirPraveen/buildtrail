"use client";

import { useEffect, useState } from "react";
import type { Company } from "@/content/types";
import { getCompany, saveCompany } from "@/lib/db";
import { LogoMark } from "@/components/site/CompanyProvider";
import { Area, Button, Card, StringList, Text, useSaver } from "@/components/admin/ui";

export default function SettingsPage() {
  const [c, setC] = useState<Company | null>(null);
  const [saved, setSaved] = useState("");
  const { busy, run } = useSaver();

  useEffect(() => {
    getCompany().then((x) => {
      setC(x);
      setSaved(JSON.stringify(x));
    });
  }, []);

  if (!c)
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl border border-line bg-card" />
        ))}
      </div>
    );
  const set = (k: keyof Company) => (v: string) => setC({ ...c, [k]: v });
  const dirty = JSON.stringify(c) !== saved;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await saveCompany(c);
          setSaved(JSON.stringify(c));
        }, "Saved — the website shows it now");
      }}
      className="pb-24"
    >
      <div className="mb-8 flex items-center gap-4">
        <LogoMark name={c.name || "?"} className="h-14 w-14 text-lg" />
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Company</h1>
          <p className="mt-1 text-sm text-muted">Shown on the website and on every client&apos;s project page.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Basics">
          <Text label="Company name" value={c.name} onChange={set("name")} />
          <Text label="Tagline" value={c.tagline} onChange={set("tagline")} placeholder="Civil engineers & builders" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Text label="Building since (year)" value={c.since ?? ""} onChange={(v) => setC({ ...c, since: v.replace(/\D/g, "").slice(0, 4) })} placeholder="2014" />
            <Text label="Areas you build in" value={c.areas ?? ""} onChange={set("areas")} placeholder="Coimbatore & nearby" />
          </div>
          <Text label="Registration / licence (optional)" value={c.registration ?? ""} onChange={set("registration")} />
        </Card>

        <Card title="Contact">
          <Text label="WhatsApp / phone" hint="With country code, digits only — e.g. 919876543210" value={c.phone} onChange={(v) => setC({ ...c, phone: v.replace(/\D/g, "") })} type="tel" />
          <Text label="Email" value={c.email} onChange={set("email")} type="email" />
          <Text label="Office address" value={c.address} onChange={set("address")} />
          <Text label="Google Maps link (optional)" value={c.mapsUrl ?? ""} onChange={set("mapsUrl")} placeholder="https://maps.app.goo.gl/…" />
        </Card>

        <Card title="Home page">
          <Area label="About the firm" hint="Two or three sentences at the top of the home page." rows={5} value={c.intro ?? ""} onChange={set("intro")} />
        </Card>

        <Card title="Services">
          <StringList label="What you offer" hint="One per line, shown as cards on the home page." value={c.services ?? []} onChange={(services) => setC({ ...c, services })} addLabel="Add service" />
        </Card>
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur ${dirty ? "border-amber/50 bg-card" : "border-line bg-card/90"}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <p className={`flex items-center gap-2 text-sm ${dirty ? "font-medium text-amber-ink" : "text-muted"}`} role="status">
            <span className={`h-2 w-2 rounded-full ${dirty ? "animate-pulse bg-amber" : "bg-done"}`} />
            {dirty ? "Unsaved changes" : "All changes saved"}
          </p>
          <Button type="submit" disabled={busy || !dirty} className="min-w-28">
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </form>
  );
}
