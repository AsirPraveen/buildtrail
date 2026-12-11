"use client";

import { useEffect, useState } from "react";
import type { Company } from "@/content/types";
import { getCompany, saveCompany } from "@/lib/db";
import { Button, Card, PageHeader, Text, useSaver } from "@/components/admin/ui";

export default function SettingsPage() {
  const [c, setC] = useState<Company | null>(null);
  const { busy, run } = useSaver();

  useEffect(() => {
    getCompany().then(setC);
  }, []);

  if (!c) return <p className="text-sm text-muted">Loading…</p>;
  const set = (k: keyof Company) => (v: string) => setC({ ...c, [k]: v });

  return (
    <>
      <PageHeader title="Company details" sub="Shown at the top and bottom of every client's project page." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCompany(c));
        }}
        className="max-w-2xl space-y-6"
      >
        <Card>
          <Text label="Company name" value={c.name} onChange={set("name")} />
          <Text label="Tagline" value={c.tagline} onChange={set("tagline")} placeholder="Civil engineers & builders" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Text label="WhatsApp number" hint="With country code, e.g. 919876543210" value={c.phone} onChange={(v) => setC({ ...c, phone: v.replace(/[^\d]/g, "") })} type="tel" />
            <Text label="Email" value={c.email} onChange={set("email")} type="email" />
          </div>
          <Text label="Office address" value={c.address} onChange={set("address")} />
          <Text label="Registration / licence (optional)" value={c.registration ?? ""} onChange={set("registration")} />
        </Card>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </form>
    </>
  );
}
