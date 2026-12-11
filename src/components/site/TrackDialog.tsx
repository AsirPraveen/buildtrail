"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Turns a pasted project link (or just its code) into the client page URL. The sample record's
 * link works too, and a #stage-… on the end is kept so it opens at that stage. */
export function parseProjectLink(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  if (/^\/?demo\/?$/i.test(text)) return "/demo/";
  try {
    const url = new URL(text.includes("://") ? text : `https://x/${text.startsWith("?") ? text : ""}`);
    const stage = /^#stage-[\w-]+$/.test(url.hash) ? url.hash : "";
    if (/^\/demo\/?$/.test(url.pathname)) return `/demo/${stage}`;
    const id = url.searchParams.get("id");
    if (id) return `/p/?id=${encodeURIComponent(id)}${url.searchParams.get("pin") === "1" ? "&pin=1" : ""}${stage}`;
  } catch {}
  return /^[a-z0-9-]{6,64}$/i.test(text) ? `/p/?id=${text}` : null;
}

/** "Track your build": clients who lost the message can paste their link here. */
export default function TrackDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="track-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const to = parseProjectLink(value);
          if (!to) return setError("That doesn't look like a project link. Paste the full link from our message.");
          onClose();
          router.push(to);
        }}
        className="w-full max-w-md rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-8"
      >
        <p className="eyebrow">For our clients</p>
        <h2 id="track-title" className="mt-2 font-display text-2xl font-bold">
          Track your build
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">Paste the project link we sent you on WhatsApp. Bookmark the page once it opens — it always shows the latest.</p>
        <input
          ref={input}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          placeholder="https://…/p/?id=…"
          aria-label="Project link"
          className="mt-5 w-full rounded-xl border border-line-2 bg-paper px-4 py-3 font-mono text-sm focus:border-blueprint focus:outline-none"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm text-late">
            {error}
          </p>
        )}
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line-2 py-3 text-sm font-medium">
            Cancel
          </button>
          <button type="submit" className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-white hover:bg-ink-2">
            Open my project
          </button>
        </div>
      </form>
    </div>
  );
}
