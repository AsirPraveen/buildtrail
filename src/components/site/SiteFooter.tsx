"use client";

import Link from "next/link";
import { whatsappLink, fmtPhone } from "@/lib/format";
import { LogoMark, useCompany } from "./CompanyProvider";

export default function SiteFooter() {
  const c = useCompany();
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark name={c.name} className="h-10 w-10 bg-white/10 text-sm" />
            <div>
              <p className="font-display text-lg font-bold">{c.name}</p>
              <p className="text-sm text-white/60">{c.tagline}</p>
            </div>
          </div>
          {c.intro && <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{c.intro.split(". ")[0]}.</p>}
        </div>
        <div className="text-sm">
          <p className="eyebrow !text-white/40">Explore</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <Link href="/portfolio/" className="hover:text-white">
                Projects
              </Link>
            </li>
            <li>
              <Link href="/demo/" className="hover:text-white">
                Sample project record
              </Link>
            </li>
            <li>
              <Link href="/#process" className="hover:text-white">
                How we work
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow !text-white/40">Contact</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <a href={`tel:+${c.phone.replace(/\D/g, "")}`} className="hover:text-white">
                {fmtPhone(c.phone)}
              </a>
            </li>
            <li>
              <a href={whatsappLink(c.phone, "Hi, I'd like to talk about building a house.")} target="_blank" rel="noopener" className="hover:text-white">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${c.email}`} className="break-all hover:text-white">
                {c.email}
              </a>
            </li>
            <li className="text-white/60">{c.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-white/40">
          <p>
            © {new Date().getFullYear()} {c.name}
            {c.registration ? ` · ${c.registration}` : ""}
          </p>
          <p>
            Client records by BuildTrail ·{" "}
            <Link href="/admin/" className="hover:text-white">
              Staff sign-in
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
