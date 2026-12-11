"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { BuildingPart } from "@/content/types";
import { PART_LABEL, stageForPart } from "@/lib/drawing";
import { demoProject } from "@/content/demo";
import { photoUrl } from "@/lib/media";
import { whatsappLink, fmtPhone } from "@/lib/format";
import PortfolioGrid from "@/app/portfolio/PortfolioGrid";
import SectionDrawing from "@/components/project/SectionDrawing";
import { useCompany } from "./CompanyProvider";
import BuildIntro from "./BuildIntro";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { usePortfolio } from "./usePortfolio";
import { stagger, useReveal } from "./useReveal";

const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const RECORD = [
  { t: "Stage by stage", d: "From setting out to handover — planned and actual dates for every stage, so you always know where the build is." },
  { t: "Measured on site", d: "Footing depth, basement height, lintel level, slab and beam sizes — written down when they're checked, not after." },
  { t: "Photos and short clips", d: "The steel before it's covered, the pour, the walls going up. Two-second clips loop silently as you scroll." },
  { t: "Private to you", d: "One link for your family — no app, no login. Add a PIN if you like, and save it as a PDF any time." },
];

const PROCESS = [
  { t: "Site visit", d: "We walk the plot with you, check the soil and the approvals you'll need, and talk budget honestly." },
  { t: "Design & approvals", d: "Plan, elevation and structural drawings, a clear estimate and the stage schedule — before any digging." },
  { t: "Build, on record", d: "You get your private link on day one. Every stage is recorded with its measurements, photos and clips." },
  { t: "Handover", d: "Keys, drawings and the complete record of how your home was built — useful for years to come." },
];

const ICONS = [
  <path key="a" d="M4 20V10l8-6 8 6v10M9 20v-6h6v6" />,
  <path key="b" d="M4 20h16M6 20V4h8l4 4v12M14 4v4h4M9 12h6M9 16h6" />,
  <path key="c" d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h3M15 3v3h3" />,
  <path key="d" d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z" />,
];

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function HomeView() {
  const c = useCompany();
  const entries = usePortfolio();
  const real = entries?.filter((e) => !e.sample) ?? [];
  const years = c.since && /^\d{4}$/.test(c.since) ? new Date().getFullYear() - Number(c.since) : null;
  const wa = (text: string) => whatsappLink(c.phone, text);
  const router = useRouter();
  useReveal();
  const [hover, setHover] = useState<BuildingPart | null>(null);
  const openPart = (part: BuildingPart) => {
    const s = stageForPart(demoProject, part);
    if (s) router.push(`/demo/#stage-${s.id}`);
  };

  const stats = [
    years && years > 0 ? { n: `${years}+`, l: "years building" } : null,
    real.length ? { n: String(real.filter((e) => e.completed).length || real.length), l: real.some((e) => e.completed) ? "homes handed over" : "projects on record" } : null,
    { n: "100%", l: "of stages recorded" },
  ].filter(Boolean) as { n: string; l: string }[];

  return (
    <div className="min-h-svh">
      <BuildIntro />
      <SiteHeader overlay />

      {/* Hero */}
      <section className="grid-paper -mt-16 overflow-hidden border-b border-line pt-16 md:-mt-[72px] md:pt-[72px]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="eyebrow rise">{[c.tagline, c.areas].filter(Boolean).join(" · ")}</p>
            <h1 style={stagger(1)} className="rise mt-5 font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-tight sm:text-6xl xl:text-[5.2rem]">
              Homes built right.{" "}
              <span className="relative isolate inline-block">
                Every stage
                <span className="absolute inset-x-0 bottom-[0.08em] -z-10 h-[0.28em] bg-amber/70" />
              </span>{" "}
              on record.
            </h1>
            <p style={stagger(2)} className="rise mt-6 max-w-xl text-lg leading-relaxed text-ink-2">{c.intro}</p>
            <div style={stagger(3)} className="rise mt-8 flex gap-3">
              <Link href="/portfolio/" className="flex-1 rounded-full bg-ink px-5 py-3.5 text-center sm:flex-none sm:px-6 font-medium text-white shadow-sm transition hover:bg-ink-2">
                See our projects
              </Link>
              <a href={wa("Hi, I'd like to talk about building a house.")} target="_blank" rel="noopener" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line-2 bg-card px-5 py-3.5 font-medium transition hover:border-ink/40 sm:flex-none sm:px-6">
                <span className="h-2 w-2 rounded-full bg-done" />
                WhatsApp us
              </a>
            </div>
            {stats.length > 0 && (
              <dl style={stagger(4)} className="rise mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-6">
                {stats.map((s) => (
                  <div key={s.l}>
                    <dt className="sr-only">{s.l}</dt>
                    <dd className="font-display text-3xl font-extrabold">{s.n}</dd>
                    <dd className="text-sm text-muted">{s.l}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Photo collage with a "stage record" card */}
          <div style={stagger(2)} className="rise-in relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] shadow-2xl shadow-ink/20 sm:aspect-[5/5] lg:aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={px(37733178, 1200)}
                srcSet={`${px(37733178, 640)} 640w, ${px(37733178, 1000)} 1000w, ${px(37733178, 1400)} 1400w`}
                sizes="(min-width:1024px) 540px, 100vw"
                alt="Footing reinforcement mesh being checked on site"
                className="h-full w-full object-cover"
                fetchPriority="high"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
            </div>

            <div className="absolute -right-2 -top-5 hidden w-40 overflow-hidden rounded-2xl border-4 border-paper shadow-xl sm:block lg:-right-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={px(30379883, 400)} alt="Setting out the column grid with a theodolite" className="aspect-square w-full object-cover" loading="lazy" />
            </div>

            <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-line bg-card/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:-left-6 sm:bottom-8 sm:w-[300px]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-muted">STAGE 04 · FOOTING</span>
                <span className="flex items-center gap-1 rounded-full bg-done/10 px-2 py-0.5 text-[11px] font-medium text-done">
                  <Check /> Completed
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
                {[
                  ["Depth", "1.50", "m"],
                  ["Thick", "450", "mm"],
                  ["Grade", "M20", ""],
                ].map(([l, v, u]) => (
                  <div key={l} className="bg-card px-2.5 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted">{l}</p>
                    <p className="font-mono text-sm font-semibold">
                      {v}
                      {u && <span className="ml-0.5 text-[10px] font-normal text-muted">{u}</span>}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-ink-2">Mesh checked before the pour — 12 mm bars at 150 mm, cover blocks in place.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div data-reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Our work</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Recent projects</h2>
              <p className="mt-3 max-w-lg text-ink-2">Homes we&apos;ve handed over and ones going up now — each with its record from the footing up.</p>
            </div>
            <Link href="/portfolio/" className="rounded-full border border-line-2 bg-card px-5 py-2.5 text-sm font-medium transition hover:border-ink/40">
              All projects →
            </Link>
          </div>
          <PortfolioGrid limit={3} />
        </div>
      </section>

      {/* The record */}
      <section id="record" className="scroll-mt-20 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <div data-reveal>
            <p className="eyebrow !text-amber">How we keep you informed</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">See what goes into the ground.</h2>
            <p className="mt-4 max-w-lg text-lg text-white/70">
              The footing, the steel, the levels — the work that gets covered up. You get a private page that follows your build stage by stage, updated from site.
            </p>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {RECORD.map((r, i) => (
                <li key={r.t} data-reveal style={stagger(i + 1)} className="border-t border-white/15 pt-4">
                  <p className="flex items-center gap-2 font-display font-bold">
                    <span className="text-amber">
                      <Check />
                    </span>
                    {r.t}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/60">{r.d}</p>
                </li>
              ))}
            </ul>
            <Link href="/demo/" className="mt-9 inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3.5 font-semibold text-ink transition hover:brightness-105">
              Open a sample record →
            </Link>
          </div>
          <div data-reveal style={stagger(1)} className="rounded-3xl bg-card p-4 text-ink shadow-2xl sm:p-5">
            <div className="flex items-start justify-between gap-3 px-1">
              <div>
                <p className="font-display font-bold">Section view</p>
                <p className="text-xs text-muted">Drawn from the measurements recorded on site</p>
              </div>
              <span className="rounded-full bg-amber/20 px-2.5 py-1 font-mono text-xs font-semibold text-amber-ink">Live</span>
            </div>
            <div className="grid-paper mt-4 rounded-xl border border-line p-2">
              <SectionDrawing project={demoProject} activePart={hover ?? "upper"} onPick={openPart} onHover={setHover} />
            </div>
            <p className="mt-3 min-h-[2.5em] px-1 text-xs text-muted">
              {hover ? (
                <>
                  <span className="font-semibold text-ink">{PART_LABEL[hover]}</span> — tap to open that stage in the sample record.
                </>
              ) : (
                <>
                  Tap any part of the building to see how it was built. Or{" "}
                  <Link href="/demo/" className="text-blueprint hover:underline">
                    open the full record →
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Services */}
      {c.services && c.services.length > 0 && (
        <section className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <p data-reveal className="eyebrow">What we do</p>
            <h2 data-reveal className="mt-3 max-w-xl font-display text-4xl font-extrabold tracking-tight md:text-5xl">One team, from drawings to keys.</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {c.services.map((s, i) => (
                <li key={s} data-reveal style={stagger(i)} className="rounded-2xl border border-line bg-card p-6 transition-shadow hover:shadow-md">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-paper text-ink">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
                      {ICONS[i % ICONS.length]}
                    </svg>
                  </span>
                  <p className="mt-5 font-display text-lg font-bold leading-snug">{s}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Process */}
      <section id="process" className="scroll-mt-20 bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p data-reveal className="eyebrow">How we work</p>
          <h2 data-reveal className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Four steps. No surprises.</h2>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
            <span className="absolute left-[19px] top-2 h-[calc(100%-16px)] w-px bg-line-2 md:left-0 md:right-0 md:top-[19px] md:h-px md:w-full" aria-hidden />
            {PROCESS.map((p, i) => (
              <li key={p.t} data-reveal style={stagger(i, 110)} className="relative flex gap-5 md:block">
                <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display font-extrabold ${i === 2 ? "bg-amber text-ink" : "bg-ink text-white"}`}>{i + 1}</span>
                <div className="md:mt-5">
                  <h3 className="font-display text-xl font-bold">{p.t}</h3>
                  <p className="mt-2 leading-relaxed text-ink-2">{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div data-reveal className="grid overflow-hidden rounded-[28px] border border-line bg-card shadow-sm lg:grid-cols-[1.2fr_1fr]">
            <div className="p-7 md:p-12">
              <p className="eyebrow">Contact</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Planning to build?</h2>
              <p className="mt-4 max-w-md text-lg text-ink-2">Tell us about your plot and what you have in mind. We&apos;ll visit, look at the soil and the approvals, and give you an honest estimate.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={wa("Hi, I'm planning to build a house and would like to talk.")} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full bg-done px-6 py-3.5 font-medium text-white transition hover:brightness-110">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.2.1.7-.1 1.2z" />
                  </svg>
                  WhatsApp
                </a>
                <a href={`tel:+${c.phone.replace(/\D/g, "")}`} className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-3.5 font-medium text-white transition hover:bg-ink-2">
                  Call {fmtPhone(c.phone)}
                </a>
                <a href={`mailto:${c.email}`} className="inline-flex items-center justify-center rounded-full border border-line-2 px-6 py-3.5 font-medium transition hover:border-ink/40">
                  Email us
                </a>
              </div>
            </div>
            <div className="relative min-h-[260px] bg-ink text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl({ src: px(11429199, 1000) }, 1000)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" loading="lazy" />
              <div className="relative flex h-full flex-col justify-end p-7 md:p-10">
                <p className="eyebrow !text-white/60">Office</p>
                <p className="mt-2 font-display text-2xl font-bold">{c.address}</p>
                {c.areas && <p className="mt-1 text-white/70">Building across {c.areas}</p>}
                {c.mapsUrl && (
                  <a href={c.mapsUrl} target="_blank" rel="noopener" className="mt-5 inline-flex w-fit rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink">
                    Open in Maps ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
