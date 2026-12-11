"use client";

import { useEffect, useRef } from "react";
import type { MediaItem } from "@/content/types";
import { photoUrl } from "@/lib/media";
import { Clip } from "./Media";

type Props = { items: MediaItem[]; index: number; title: string; onClose: () => void; onIndex: (i: number) => void };

/** Full-screen viewer for a stage's photos and clips: swipe, arrow keys, Escape. */
export default function Viewer({ items, index, title, onClose, onIndex }: Props) {
  const m = items[index];
  const startX = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const go = (d: number) => onIndex((index + d + items.length) % items.length);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      prev?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: ${index + 1} of ${items.length}`}
      className="no-print fixed inset-0 z-[80] flex flex-col bg-ink/95 text-white backdrop-blur"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50 && items.length > 1) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="min-w-0 truncate text-sm">
          <span className="font-mono text-white/60">
            {index + 1}/{items.length}
          </span>{" "}
          {title}
        </p>
        <button ref={closeBtn} type="button" onClick={onClose} className="rounded-full border border-white/30 px-4 py-1.5 text-sm hover:bg-white/10">
          Close
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-16">
        {m.type === "video" ? (
          <div key={m.id} className="max-h-full w-full max-w-4xl" style={{ aspectRatio: `${m.width} / ${m.height}`, maxHeight: "100%" }}>
            <Clip m={m} controls />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={m.id} src={photoUrl(m, 1600)} alt={m.caption || "Site photo"} className="max-h-full max-w-full select-none object-contain" draggable={false} />
        )}
        {items.length > 1 && (
          <>
            <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20 md:flex">
              ←
            </button>
            <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20 md:flex">
              →
            </button>
          </>
        )}
      </div>
      {m.caption && <p className="px-4 py-4 text-center text-sm text-white/80">{m.caption}</p>}
    </div>
  );
}
