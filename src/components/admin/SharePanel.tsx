"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { Project } from "@/content/types";
import { whatsappLink } from "@/lib/format";
import { isValidPin, newToken, projectLink } from "@/lib/project-id";
import { Button, Card, useToast } from "./ui";

type Props = { project: Project; saved: { token: string; pin?: string }; onChange: (patch: Partial<Project>) => void };

/** The client's link, PIN and a QR code for the site board. */
export default function SharePanel({ project: p, saved, onChange }: Props) {
  const toast = useToast();
  // Admin pages only render in the browser (after sign-in), so window is available here.
  const [origin] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const [qr, setQr] = useState("");
  const link = origin ? projectLink(origin, p.linkToken, Boolean(p.pin)) : "";
  const pinBad = Boolean(p.pin) && !isValidPin(p.pin ?? "");

  useEffect(() => {
    if (link) QRCode.toDataURL(link, { margin: 1, width: 512, color: { dark: "#142235", light: "#ffffff" } }).then(setQr);
  }, [link]);

  // A new token or PIN moves the project to a new ID on save, so the old link stops working.
  const pending = saved.token !== p.linkToken || (saved.pin ?? "") !== (p.pin ?? "");

  const message = `Hi${p.client ? ` ${p.client.split(/[ &]/)[0]}` : ""}, here is the progress record for your house — every stage with measurements, photos and site clips:\n${link}${p.pin ? `\nPIN: ${p.pin}` : ""}`;

  return (
    <Card title="Client link">
      <div className="grid gap-6 md:grid-cols-[1fr_180px]">
        <div className="min-w-0 space-y-4">
          <div className="flex gap-2">
            <input readOnly value={link} aria-label="Client link" className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2.5 font-mono text-xs" onFocus={(e) => e.target.select()} />
            <Button
              kind="ghost"
              onClick={async () => {
                await navigator.clipboard.writeText(p.pin ? `${link}\nPIN: ${p.pin}` : link);
                toast("Link copied");
              }}
            >
              Copy
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={whatsappLink("", message)} target="_blank" rel="noopener" className="rounded-lg bg-done px-4 py-2.5 text-sm font-medium text-white">
              Send on WhatsApp
            </a>
            <a href={link} target="_blank" rel="noopener" className="rounded-lg border border-line-2 bg-card px-4 py-2.5 text-sm font-medium">
              Open as client ↗
            </a>
          </div>

          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">PIN (optional)</span>
              <input
                inputMode="numeric"
                maxLength={6}
                value={p.pin ?? ""}
                placeholder="No PIN"
                onChange={(e) => onChange({ pin: e.target.value.replace(/\D/g, "") || undefined })}
                className={`w-full rounded-lg border bg-card px-3 py-2.5 font-mono tracking-widest focus:outline-none ${pinBad ? "border-late" : "border-line focus:border-blueprint"}`}
              />
              <span className={`mt-1 block text-xs ${pinBad ? "text-late" : "text-muted"}`}>{pinBad ? "Use 4 to 6 digits" : "Asked for when the link is opened."}</span>
            </label>
            <div>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">Link</span>
              <Button
                kind="ghost"
                className="w-full"
                onClick={() => window.confirm("Make a new link? The old link will stop working after you save.") && onChange({ linkToken: newToken() })}
              >
                Make a new link
              </Button>
              <span className="mt-1 block text-xs text-muted">If the old link was shared with the wrong person.</span>
            </div>
          </div>
          {pending && <p className="rounded-lg bg-amber/15 px-3 py-2 text-xs text-amber-ink">Not saved yet — after you save, the previous link (or PIN) stops working. Send the client the new one.</p>}
        </div>

        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr && <img src={qr} alt="QR code for the client link" className="mx-auto w-40 rounded-lg border border-line bg-white p-2" />}
          {qr && (
            <a href={qr} download={`${p.title.replace(/\W+/g, "-").toLowerCase()}-qr.png`} className="mt-2 inline-block text-xs font-medium text-blueprint">
              Download QR for the site board
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
