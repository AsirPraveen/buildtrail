"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signInWithPopup, signInWithRedirect, signOut, type User } from "firebase/auth";
import { ADMIN_EMAILS, firebaseEnabled } from "@/lib/env";
import { getAuthClient } from "@/lib/firebase-auth";
import { LogoMark, useCompany } from "@/components/site/CompanyProvider";
import { Button, ToastProvider, useToast } from "./ui";

const EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

const NAV = [
  { href: "/admin/", label: "Projects" },
  { href: "/admin/settings/", label: "Company" },
];

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid-paper flex min-h-svh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-card p-8 text-center shadow-xl shadow-ink/5">{children}</div>
      <Link href="/" className="mt-6 text-sm text-muted hover:text-ink">
        ← Back to the website
      </Link>
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.4-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  );
}

function Brand() {
  const c = useCompany();
  return (
    <>
      <LogoMark name={c.name} className="mx-auto h-14 w-14 text-lg" />
      <p className="mt-4 font-display text-xl font-extrabold">{c.name}</p>
    </>
  );
}

function Frame({ user, children }: { user: User; children: React.ReactNode }) {
  const path = usePathname();
  const company = useCompany();
  const [menu, setMenu] = useState(false);
  const active = (href: string) => (href === "/admin/" ? path === "/admin" || path === "/admin/" || path.startsWith("/admin/project") : path.startsWith(href.slice(0, -1)));
  const letter = (user.displayName || user.email || "?")[0].toUpperCase();

  return (
    <div className="min-h-svh bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/admin/" className="flex min-w-0 items-center gap-2.5">
              <LogoMark name={company.name} className="h-8 w-8 text-xs" />
              <span className="hidden min-w-0 leading-tight sm:block">
                <span className="block truncate font-display text-[15px] font-extrabold">{company.name}</span>
                <span className="block text-[11px] text-muted">Admin</span>
              </span>
            </Link>
            <nav aria-label="Admin" className="flex gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active(n.href) ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active(n.href) ? "bg-ink text-white" : "text-ink-2 hover:bg-paper"}`}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="relative flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className="hidden rounded-full border border-line-2 px-3.5 py-2 text-sm hover:border-ink/40 md:inline-block">
              View website ↗
            </a>
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-label="Account"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-amber font-display text-sm font-bold text-ink"
            >
              {letter}
            </button>
            {menu && (
              <>
                <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setMenu(false)} />
                <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-line bg-card p-2 shadow-xl">
                  <p className="truncate px-3 py-2 text-xs text-muted">{user.email}</p>
                  <a href="/" target="_blank" rel="noopener" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-paper">
                    View website ↗
                  </a>
                  <a href="/demo/" target="_blank" rel="noopener" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-paper">
                    Sample client page ↗
                  </a>
                  <button type="button" className="block w-full rounded-xl px-3 py-2.5 text-left text-sm text-late hover:bg-paper" onClick={() => signOut(getAuthClient())}>
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">{children}</main>
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const toast = useToast();

  useEffect(() => onAuthStateChanged(getAuthClient(), setUser), []);

  if (user === undefined)
    return (
      <Centered>
        <Brand />
        <p className="mt-4 text-sm text-muted">Loading…</p>
      </Centered>
    );

  if (!user)
    return (
      <Centered>
        <Brand />
        <h1 className="mt-1 text-sm font-medium uppercase tracking-wider text-muted">Staff sign-in</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-2">Update projects, stages, photos and your company details.</p>
        <Button
          kind="ghost"
          className="mt-7 w-full !py-3"
          onClick={async () => {
            const provider = new GoogleAuthProvider();
            try {
              await signInWithPopup(getAuthClient(), provider);
            } catch (e) {
              const code = (e as { code?: string }).code ?? "";
              // Phones and in-app browsers often block popups: fall back to a full-page redirect.
              if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
                await signInWithRedirect(getAuthClient(), provider);
              } else if (code !== "auth/popup-closed-by-user") {
                toast((e as Error).message, "error");
              }
            }
          }}
        >
          <GoogleG />
          Continue with Google
        </Button>
        {EMULATORS && (
          <Button
            kind="ghost"
            className="mt-3 w-full"
            onClick={() =>
              signInWithCredential(
                getAuthClient(),
                GoogleAuthProvider.credential(JSON.stringify({ sub: "test-admin", email: ADMIN_EMAILS[0] ?? "owner@example.com", email_verified: true, name: "Test Admin" })),
              )
            }
          >
            Emulator: sign in as test admin
          </Button>
        )}
      </Centered>
    );

  const email = (user.email ?? "").toLowerCase();
  if (ADMIN_EMAILS.length && !ADMIN_EMAILS.includes(email))
    return (
      <Centered>
        <Brand />
        <h1 className="mt-4 font-display text-lg font-bold">This account isn&apos;t an admin</h1>
        <p className="mt-3 text-sm text-muted">Signed in as {user.email}. Use the account the site was set up with.</p>
        <Button kind="ghost" className="mt-6" onClick={() => signOut(getAuthClient())}>
          Use another account
        </Button>
      </Centered>
    );

  return <Frame user={user}>{children}</Frame>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  if (!firebaseEnabled)
    return (
      <Centered>
        <h1 className="font-display text-2xl">Admin isn&apos;t connected yet</h1>
        <p className="mt-3 text-left text-sm leading-relaxed text-muted">
          Add the Firebase settings to <code className="text-ink">.env.local</code> (see <code className="text-ink">.env.example</code> and{" "}
          <code className="text-ink">SETUP.md</code>), then restart the site.
        </p>
      </Centered>
    );
  return (
    <ToastProvider>
      <Gate>{children}</Gate>
    </ToastProvider>
  );
}
