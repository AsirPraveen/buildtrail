import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import PortfolioGrid from "./PortfolioGrid";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Homes we have built and are building — every stage on record, with measurements, photos and clips from site.",
};

export default function PortfolioPage() {
  return (
    <div className="min-h-svh">
      <SiteHeader current="portfolio" />
      <section className="grid-paper border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <p className="eyebrow">Portfolio</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">Built in the open, stage by stage.</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-2">Finished homes and ones going up now — each with its record from the footing up.</p>
        </div>
      </section>
      <PortfolioGrid />
    </div>
  );
}
