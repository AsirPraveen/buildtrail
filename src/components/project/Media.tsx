"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/content/types";
import { driveId, drivePlayer, isUrl, photoSrcSet, photoUrl, videoPoster, videoUrl } from "@/lib/media";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** A photo that fills its box; lazy, responsive. */
export function Photo({ m, sizes = "100vw", className = "", eager }: { m: MediaItem; sizes?: string; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl(m, 1200)}
      srcSet={photoSrcSet(m)}
      sizes={sizes}
      alt={m.caption || "Site photo"}
      width={m.width}
      height={m.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
      draggable={false}
    />
  );
}

/**
 * A Google Drive video. Drive only plays its videos in its own player, so in a stage this is the
 * video's thumbnail with a play button (tapping opens the viewer), and in the viewer (controls)
 * it's Drive's player.
 */
function DriveVideo({ m, id, controls, small }: { m: MediaItem; id: string; controls: boolean; small: boolean }) {
  if (controls)
    return (
      <iframe
        src={drivePlayer(id)}
        title={m.caption || "Site video"}
        allow="autoplay; fullscreen"
        allowFullScreen
        className="h-full w-full rounded-lg border-0 bg-black"
      />
    );
  return (
    <div className="relative h-full w-full">
      <Photo m={m} sizes={small ? "210px" : "(min-width:1024px) 640px, 100vw"} />
      <span className="pointer-events-none absolute inset-0 bg-ink/10" />
      <span
        className={`pointer-events-none absolute inset-0 m-auto flex items-center justify-center rounded-full bg-white/90 text-ink shadow-lg ${small ? "h-8 w-8" : "h-14 w-14"}`}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className={`ml-0.5 fill-current ${small ? "h-3.5 w-3.5" : "h-6 w-6"}`}>
          <path d="M7 4.5v15l13-7.5z" />
        </svg>
      </span>
      {!small && (
        <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-ink/70 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-white">Video</span>
      )}
    </div>
  );
}

/**
 * A short silent clip that loops while it is on screen. It doesn't load until it's near the
 * viewport, so a phone only downloads the clips the visitor actually scrolls to.
 * URL clips loop their `clip` range in the browser; Cloudinary clips arrive already trimmed.
 */
export function Clip(props: { m: MediaItem; className?: string; controls?: boolean; small?: boolean }) {
  const drive = driveId(props.m.src);
  if (drive) return <DriveVideo m={props.m} id={drive} controls={!!props.controls} small={!!props.small} />;
  return <LoopingClip {...props} />;
}

function LoopingClip({ m, className = "", controls = false, small = false }: { m: MediaItem; className?: string; controls?: boolean; small?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [src, setSrc] = useState<string | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const visible = useRef(false);
  const range = isUrl(m.src) ? m.clip : undefined; // server-trimmed clips start at 0

  // Load when near the screen; play only while mostly visible.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setSrc(range ? `${videoUrl(m)}#t=${range[0]}` : videoUrl(m)), { rootMargin: "400px 0px" });
    const seen = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        // Before the source is attached play() does nothing; onCanPlay below starts it instead.
        if (e.isIntersecting && !reduced) {
          if (v.currentSrc) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.5 },
    );
    near.observe(v);
    seen.observe(v);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, [m, reduced, range]);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={videoPoster(m)}
        muted
        playsInline
        loop={!range}
        preload={src ? "metadata" : "none"}
        controls={controls}
        aria-label={m.caption || "Site clip"}
        className="h-full w-full bg-ink object-cover"
        onLoadedMetadata={(e) => {
          if (range) e.currentTarget.currentTime = range[0];
        }}
        onCanPlay={(e) => {
          if (visible.current && !reduced && e.currentTarget.paused && !controls) e.currentTarget.play().catch(() => {});
        }}
        onTimeUpdate={(e) => {
          if (range && e.currentTarget.currentTime >= range[1]) e.currentTarget.currentTime = range[0];
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {small && (
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink/70 text-white" aria-hidden>
          <svg viewBox="0 0 24 24" className="ml-0.5 h-2.5 w-2.5 fill-current">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
        </span>
      )}
      {!controls && !small && (
        <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-ink/70 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-white">
          <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-amber" : "bg-white/60"}`} />
          {range ? `${Math.round(range[1] - range[0])} s clip` : "Clip"}
        </span>
      )}
      {reduced && !playing && !controls && !small && (
        <button
          type="button"
          aria-label="Play clip"
          onClick={() => {
            setSrc(videoUrl(m));
            requestAnimationFrame(() => ref.current?.play().catch(() => {}));
          }}
          className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-ink shadow"
        >
          <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-current" aria-hidden>
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** Either kind, filling its box. */
export function MediaBox({ m, sizes, eager, small }: { m: MediaItem; sizes?: string; eager?: boolean; small?: boolean }) {
  return m.type === "video" ? <Clip m={m} small={small} /> : <Photo m={m} sizes={sizes} eager={eager} />;
}
