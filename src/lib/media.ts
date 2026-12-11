import type { MediaItem } from "@/content/types";

// Turns a MediaItem into URLs. Cloudinary public IDs get resized / trimmed on the fly;
// absolute URLs (demo media, pasted links) pass through.
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;

export const isUrl = (s: string) => /^(https?:|data:|\/)/.test(s);

export function photoUrl(m: Pick<MediaItem, "src">, width: number): string {
  if (isUrl(m.src)) {
    // Pexels serves any width via its own parameters; keep the demo light on phones.
    if (m.src.includes("images.pexels.com")) return m.src.replace(/w=\d+/, `w=${width}`);
    return m.src;
  }
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_${width}/${m.src}`;
}

export function photoSrcSet(m: Pick<MediaItem, "src">): string | undefined {
  if (isUrl(m.src) && !m.src.includes("images.pexels.com")) return undefined;
  return [480, 800, 1200, 1600].map((w) => `${photoUrl(m, w)} ${w}w`).join(", ");
}

/** Video URL. On Cloudinary, the clip range is trimmed server-side (so_/eo_), so phones download only those seconds. */
export function videoUrl(m: MediaItem, width = 960): string {
  if (isUrl(m.src)) return m.src;
  const trim = m.clip ? `so_${m.clip[0]},eo_${m.clip[1]},` : "";
  return `https://res.cloudinary.com/${CLOUD}/video/upload/${trim}f_auto,q_auto,c_limit,w_${width}/${m.src}`;
}

/** Still frame for a video: its poster, or Cloudinary's frame at the clip start. */
export function videoPoster(m: MediaItem, width = 960): string | undefined {
  if (m.poster) return isUrl(m.poster) ? m.poster : photoUrl({ src: m.poster }, width);
  if (isUrl(m.src)) return undefined;
  return `https://res.cloudinary.com/${CLOUD}/video/upload/so_${m.clip?.[0] ?? 0},f_jpg,q_auto,c_limit,w_${width}/${m.src}.jpg`;
}
