"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Company } from "@/content/types";
import { firebaseEnabled } from "@/lib/env";

// The company profile, as baked into the page at build time and then refreshed from Firestore,
// so the engineer's edits show without a redeploy.
const Ctx = createContext<Company | null>(null);

export function CompanyProvider({ initial, children }: { initial: Company; children: React.ReactNode }) {
  const [company, setCompany] = useState(initial);
  useEffect(() => {
    if (!firebaseEnabled) return;
    let alive = true;
    import("@/lib/db")
      .then(({ fetchCompany }) => fetchCompany())
      .then((c) => alive && setCompany(c))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return <Ctx.Provider value={company}>{children}</Ctx.Provider>;
}

export function useCompany(): Company {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCompany needs a CompanyProvider");
  return c;
}

/** "Demo Constructions" → "DC" for the logo mark. */
export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter((w) => /^[A-Za-z]/.test(w))
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "B"
  );
}

export function LogoMark({ name, className = "h-9 w-9 text-sm" }: { name: string; className?: string }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink font-display font-extrabold tracking-tight text-white ${className}`} aria-hidden>
      {initials(name)}
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-amber" />
    </span>
  );
}
