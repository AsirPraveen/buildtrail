import type { Project, Stage } from "@/content/types";

const DAY = 864e5;

/** Today as yyyy-mm-dd in local time. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "16 Jun 2026" (or "16 Jun" when short). */
export function fmtDate(iso?: string, short = false): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00`);
  return d.toLocaleDateString("en-IN", short ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
}

export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00`) - Date.parse(`${a}T00:00`)) / DAY);
}

/** Overall progress: done stages count fully, the stage in progress counts half. */
export function progressOf(p: Project): number {
  if (!p.stages.length) return 0;
  const score = p.stages.reduce((t, s) => t + (s.status === "done" ? 1 : s.status === "in-progress" ? 0.5 : 0), 0);
  return Math.round((score / p.stages.length) * 100);
}

export function currentStage(p: Project): Stage | undefined {
  return p.stages.find((s) => s.status === "in-progress") ?? [...p.stages].reverse().find((s) => s.status === "done") ?? p.stages[0];
}

/** Schedule note for a finished stage: "On schedule", "2 days early", "5 days behind plan". */
export function scheduleNote(s: Stage): { text: string; tone: "good" | "late" } | null {
  if (s.status !== "done" || !s.actualEnd || !s.plannedEnd) return null;
  const late = daysBetween(s.plannedEnd, s.actualEnd);
  if (late === 0) return { text: "On schedule", tone: "good" };
  if (late < 0) return { text: `${-late} day${late === -1 ? "" : "s"} early`, tone: "good" };
  return { text: `${late} day${late === 1 ? "" : "s"} behind plan`, tone: "late" };
}

/** "2 hours ago" for a Firestore timestamp. */
export function ago(ts?: { seconds: number } | null): string {
  if (!ts?.seconds) return "";
  const s = Math.max(0, Date.now() / 1000 - ts.seconds);
  if (s < 90) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} minutes ago`;
  if (s < 86400) {
    const h = Math.round(s / 3600);
    return `${h} hour${h === 1 ? "" : "s"} ago`;
  }
  const d = Math.round(s / 86400);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** "919876543210" → "+91 98765 43210"; other countries get the code split off and the rest as is. */
export function fmtPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  if (d.length === 10) return `${d.slice(0, 5)} ${d.slice(5)}`;
  return d ? `+${d}` : "";
}
