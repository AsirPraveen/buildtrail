"use client";

import { useRef, useState } from "react";
import type { MediaItem } from "@/content/types";
import { isDrive, photoUrl, videoPoster } from "@/lib/media";
import { mediaFromUrl, photoUploadsEnabled, uploadClip, uploadPhoto, videoUploadsEnabled } from "@/lib/upload";
import { Button, useToast } from "./ui";

type Props = { value: MediaItem[]; onChange: (v: MediaItem[]) => void; folder: string; onCover?: (m: MediaItem) => void };

/** Photos and short clips for one stage: upload, paste a link, caption, set clip range, reorder. */
export default function MediaEditor({ value, onChange, folder, onCover }: Props) {
  const toast = useToast();
  const photoInput = useRef<HTMLInputElement>(null);
  const clipInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const update = (id: string, patch: Partial<MediaItem>) => onChange(value.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const add = async (work: () => Promise<MediaItem | MediaItem[]>, label: string) => {
    setBusy(label);
    try {
      const out = await work();
      onChange([...value, ...(Array.isArray(out) ? out : [out])]);
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(null);
    }
  };

  // Several links can be pasted at once (one per line, or separated by spaces).
  const addLinks = (kind: "photo" | "video") => {
    const text = window.prompt(
      kind === "photo"
        ? "Paste photo links — Google Drive links (shared as “Anyone with the link”) or direct image links. Several at once is fine."
        : "Paste video links — Google Drive links (shared as “Anyone with the link”) or direct .mp4 links. Several at once is fine.",
    );
    const urls = (text ?? "").split(/[\s,]+/).filter(Boolean);
    if (urls.length) add(() => Promise.all(urls.map((u) => mediaFromUrl(u, kind))), "url");
  };

  return (
    <div>
      {value.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {value.map((m, i) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-line bg-paper">
              <div className="relative aspect-video bg-paper-2">
                {m.type === "video" && !videoPoster(m, 480) ? (
                  <video src={`${m.src}#t=${m.clip?.[0] ?? 0}`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.type === "video" ? videoPoster(m, 480) : photoUrl(m, 480)} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute left-2 top-2 rounded-full bg-ink/75 px-2 py-0.5 font-mono text-[10px] uppercase text-white">{m.type === "video" ? (isDrive(m) ? "video" : "clip") : "photo"}</span>
                {i === 0 && <span className="absolute right-2 top-2 rounded-full bg-amber px-2 py-0.5 text-[10px] font-semibold text-ink">Lead</span>}
              </div>
              <div className="space-y-2 p-3">
                <input
                  aria-label="Caption"
                  placeholder="Caption — what does this show?"
                  value={m.caption ?? ""}
                  onChange={(e) => update(m.id, { caption: e.target.value })}
                  className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm focus:border-blueprint focus:outline-none"
                />
                {m.type === "video" && isDrive(m) && <p className="text-xs text-muted">Google Drive video — plays in Drive&apos;s player when opened.</p>}
                {m.type === "video" && !isDrive(m) && (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span>Loop from</span>
                    <input
                      aria-label="Clip start (seconds)"
                      type="number"
                      min={0}
                      step={0.5}
                      value={m.clip?.[0] ?? 0}
                      onChange={(e) => update(m.id, { clip: [Number(e.target.value), Math.max(Number(e.target.value) + 1, m.clip?.[1] ?? 3)] })}
                      className="w-16 rounded-md border border-line bg-card px-2 py-1 font-mono"
                    />
                    <span>to</span>
                    <input
                      aria-label="Clip end (seconds)"
                      type="number"
                      min={1}
                      step={0.5}
                      value={m.clip?.[1] ?? 3}
                      onChange={(e) => update(m.id, { clip: [m.clip?.[0] ?? 0, Number(e.target.value)] })}
                      className="w-16 rounded-md border border-line bg-card px-2 py-1 font-mono"
                    />
                    <span>s</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-md border border-line px-2 py-1 disabled:opacity-40" aria-label="Move earlier">
                    ←
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="rounded-md border border-line px-2 py-1 disabled:opacity-40" aria-label="Move later">
                    →
                  </button>
                  {onCover && m.type === "photo" && (
                    <button type="button" onClick={() => onCover(m)} className="rounded-md border border-line px-2 py-1">
                      Use as cover
                    </button>
                  )}
                  <button type="button" onClick={() => onChange(value.filter((x) => x.id !== m.id))} className="ml-auto rounded-md border border-late/40 px-2 py-1 text-late">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          ref={photoInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) add(() => Promise.all(files.map((f) => uploadPhoto(f, folder))), "photo");
          }}
        />
        <input
          ref={clipInput}
          type="file"
          accept="video/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) add(() => uploadClip(f, folder, (pct) => setBusy(`clip ${pct}%`)), "clip");
          }}
        />
        {photoUploadsEnabled && (
          <Button kind="ghost" disabled={!!busy} onClick={() => photoInput.current?.click()}>
            {busy === "photo" ? "Uploading…" : "+ Upload photos"}
          </Button>
        )}
        {videoUploadsEnabled && (
          <Button kind="ghost" disabled={!!busy} onClick={() => clipInput.current?.click()}>
            {busy?.startsWith("clip") ? `Uploading ${busy.slice(5)}` : "+ Upload clip"}
          </Button>
        )}
        <Button kind="ghost" disabled={!!busy} onClick={() => addLinks("photo")}>
          {busy === "url" ? "Checking…" : "+ Photo link"}
        </Button>
        <Button kind="ghost" disabled={!!busy} onClick={() => addLinks("video")}>
          + Video link
        </Button>
      </div>
      {!videoUploadsEnabled && (
        <p className="mt-2 text-xs text-muted">
          Upload to Google Drive, set Share → General access to <span className="font-medium text-ink-2">Anyone with the link</span>, then copy the link and paste it here.
        </p>
      )}
    </div>
  );
}
