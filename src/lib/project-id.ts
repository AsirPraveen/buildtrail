// Project links without a backend. A project's Firestore document ID is its secret link token,
// or — when the engineer sets a PIN — a hash of token + PIN. The rules only allow fetching a
// project by its exact ID, so a link alone can't open a PIN-protected project.

async function sha256Hex(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function projectDocId(token: string, pin?: string): Promise<string> {
  const p = (pin ?? "").trim();
  return p ? (await sha256Hex(`${token}:${p}`)).slice(0, 32) : token;
}

export const isValidPin = (pin: string) => /^\d{4,6}$/.test(pin.trim());

export function projectLink(origin: string, token: string, hasPin: boolean): string {
  return `${origin}/p/?id=${token}${hasPin ? "&pin=1" : ""}`;
}

/** Long unguessable token for a new project link. */
export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 24);
}
