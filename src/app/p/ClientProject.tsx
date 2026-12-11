"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Company, Project } from "@/content/types";
import { firebaseEnabled } from "@/lib/env";
import ProjectView from "@/components/project/ProjectView";

type State =
  | { kind: "loading" }
  | { kind: "pin"; error?: string }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; project: Project; company: Company };

const pinKey = (token: string) => `bt-pin:${token}`;

export default function ClientProject() {
  const params = useSearchParams();
  const token = params.get("id") ?? "";
  const needsPin = params.get("pin") === "1";
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(
    async (pin?: string) => {
      if (!token || !firebaseEnabled) return setState({ kind: "missing" });
      setState({ kind: "loading" });
      try {
        const { fetchCompany, fetchProject } = await import("@/lib/db");
        const [project, company] = await Promise.all([fetchProject(token, pin), fetchCompany()]);
        if (!project) {
          if (needsPin) {
            sessionStorage.removeItem(pinKey(token));
            return setState({ kind: "pin", error: pin ? "That PIN doesn't match. Check the message from your engineer." : undefined });
          }
          return setState({ kind: "missing" });
        }
        if (pin) sessionStorage.setItem(pinKey(token), pin);
        document.title = `${project.title} · progress`;
        setState({ kind: "ready", project, company });
      } catch (e) {
        setState({ kind: "error", message: (e as Error).message });
      }
    },
    [token, needsPin],
  );

  useEffect(() => {
    // Deferred a tick so the first render commits before loading starts.
    Promise.resolve().then(() => {
      if (!needsPin) return load();
      const saved = sessionStorage.getItem(pinKey(token));
      if (saved) load(saved);
      else setState({ kind: "pin" });
    });
  }, [token, needsPin, load]);

  if (state.kind === "ready") return <ProjectView project={state.project} company={state.company} />;
  if (state.kind === "pin") return <PinScreen error={state.error} onSubmit={load} />;

  return (
    <div className="grid-paper flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-8 text-center shadow-sm">
        {state.kind === "loading" && <p className="font-mono text-sm text-muted">Loading project…</p>}
        {state.kind === "missing" && (
          <>
            <p className="eyebrow">Link not found</p>
            <h1 className="mt-3 font-display text-2xl font-bold">This project link isn&apos;t active</h1>
            <p className="mt-3 text-sm text-ink-2">The link may be incomplete or may have been changed. Ask your engineer for the latest link.</p>
            <Link href="/demo/" className="mt-6 inline-block text-sm font-medium text-blueprint underline">
              See a sample project
            </Link>
          </>
        )}
        {state.kind === "error" && (
          <>
            <h1 className="font-display text-2xl font-bold">Couldn&apos;t load the project</h1>
            <p className="mt-3 text-sm text-ink-2">Check your connection and try again.</p>
            <button type="button" onClick={() => load(needsPin ? (sessionStorage.getItem(pinKey(token)) ?? undefined) : undefined)} className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm text-white">
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function PinScreen({ error, onSubmit }: { error?: string; onSubmit: (pin: string) => void }) {
  const [pin, setPin] = useState("");
  return (
    <div className="grid-paper flex min-h-svh items-center justify-center px-4">
      <form
        className="w-full max-w-sm rounded-2xl border border-line bg-card p-8 text-center shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (pin.trim()) onSubmit(pin.trim());
        }}
      >
        <p className="eyebrow">Private project</p>
        <h1 className="mt-3 font-display text-2xl font-bold">Enter your PIN</h1>
        <p className="mt-2 text-sm text-ink-2">Your engineer shared a 4–6 digit PIN with this link.</p>
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          aria-label="PIN"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="mt-6 w-full rounded-xl border border-line-2 bg-paper px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] focus:border-blueprint focus:outline-none"
        />
        {error && (
          <p role="alert" className="mt-3 text-sm text-late">
            {error}
          </p>
        )}
        <button type="submit" className="mt-5 w-full rounded-full bg-ink py-3 text-sm font-medium text-white hover:bg-ink-2">
          Open project
        </button>
      </form>
    </div>
  );
}
