"use client";

import type { MediaItem } from "@/content/types";
import { driveId, driveImage, driveLink } from "@/lib/media";

// Photo and clip uploads straight from the browser to Cloudinary (unsigned preset, no backend).
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

export const photoUploadsEnabled = Boolean((CLOUD && PRESET) || EMULATORS);
export const videoUploadsEnabled = Boolean(CLOUD && PRESET);

const uid = () => Math.random().toString(36).slice(2, 10);

/** Downscale in the browser so uploads from a phone camera stay small. */
async function resize(file: File, maxEdge: number, quality: number): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new Error("This browser can't read that photo (HEIC needs Safari) — export it as JPG and try again");
  });
  const scale = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, width, height);
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", quality));
  return { blob, width, height };
}

const toDataUrl = (b: Blob) =>
  new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(b);
  });

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

export async function uploadPhoto(file: File, folder: string): Promise<MediaItem> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error("Only JPG, PNG, WebP or HEIC photos can be uploaded");
  if (file.size > 40 * 1024 * 1024) throw new Error("Photos must be under 40 MB");
  const caption = "";

  if (CLOUD && PRESET) {
    const { blob, width, height } = await resize(file, 2400, 0.88);
    const fd = new FormData();
    fd.append("file", blob, file.name);
    fd.append("upload_preset", PRESET);
    fd.append("folder", folder);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const data = (await res.json()) as { public_id: string; width?: number; height?: number };
    return { id: uid(), type: "photo", src: data.public_id, width: data.width ?? width, height: data.height ?? height, caption };
  }

  if (EMULATORS) {
    // Local testing only: a small inline image instead of a real upload.
    const { blob, width, height } = await resize(file, 640, 0.7);
    return { id: uid(), type: "photo", src: await toDataUrl(blob), width, height, caption };
  }

  throw new Error("Photo uploads need Cloudinary set up — add the photo by URL meanwhile.");
}

/** Upload a short clip. It loops its first 3 seconds by default; the engineer can change the range. */
export async function uploadClip(file: File, folder: string, onProgress?: (pct: number) => void): Promise<MediaItem> {
  if (!videoUploadsEnabled) throw new Error("Clip uploads need Cloudinary set up — add the clip by URL meanwhile.");
  if (!VIDEO_TYPES.includes(file.type)) throw new Error("Use an MP4, MOV or WebM video");
  if (file.size > 100 * 1024 * 1024) throw new Error("Clips must be under 100 MB");
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", PRESET!);
  fd.append("folder", folder);
  // XHR so a phone upload can show progress.
  const data = await new Promise<{ public_id: string; width: number; height: number; duration?: number }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed — check the connection"));
    xhr.send(fd);
  });
  const end = Math.min(3, Math.max(1, Math.floor(data.duration ?? 3)));
  return { id: uid(), type: "video", src: data.public_id, width: data.width, height: data.height, caption: "", clip: [0, end] };
}

/**
 * Add a photo or video by link; reads its real size. Google Drive share links work when the file
 * is shared as "Anyone with the link" (see lib/media.ts); a Drive link doesn't say whether it's a
 * photo or a video, so the caller says which.
 */
export async function mediaFromUrl(url: string, kind: "photo" | "video" = "photo"): Promise<MediaItem> {
  const loadImage = async (src: string, fail: string) => {
    const im = new Image();
    im.src = src;
    await im.decode().catch(() => {
      throw new Error(fail);
    });
    return { width: im.naturalWidth, height: im.naturalHeight };
  };

  const drive = driveId(url);
  if (drive) {
    // Google's image server answers for both photos and videos (a thumbnail), and only if shared.
    const size = await loadImage(
      driveImage(drive, 1600),
      "Couldn't open that Drive file. In Drive, set Share → General access to \"Anyone with the link\" and try again.",
    );
    return { id: uid(), type: kind, src: driveLink(drive), ...size, caption: "" };
  }

  if (!/^https?:\/\//.test(url)) throw new Error("That doesn't look like a link — it should start with https://");
  if (kind === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(url)) {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.src = url;
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res();
      v.onerror = () => rej(new Error("Couldn't play that video link. Use a Google Drive link or a direct .mp4 link."));
    });
    const end = Math.min(3, Math.max(1, Math.floor(v.duration || 3)));
    return { id: uid(), type: "video", src: url, width: v.videoWidth, height: v.videoHeight, caption: "", clip: [0, end] };
  }
  const size = await loadImage(url, "Couldn't load that image link. Use a Google Drive link or a direct link to the image.");
  return { id: uid(), type: "photo", src: url, ...size, caption: "" };
}
