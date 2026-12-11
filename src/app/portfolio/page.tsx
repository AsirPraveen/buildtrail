import type { Metadata } from "next";
import BuildIntro from "@/components/site/BuildIntro";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import PortfolioGrid from "./PortfolioGrid";

export const metadata: Metadata = {
  title: "Projects",
  description: "Homes we have built and are building — every stage on record, with measurements, photos and clips from site.",
};

export default function PortfolioPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <BuildIntro />
      <SiteHeader current="projects" />
      <section className="grid-paper border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
          <p className="eyebrow rise">Projects</p>
          <h1 className="rise [--rd:80ms] mt-3 max-w-3xl font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight md:text-6xl">Built in the open, stage by stage.</h1>
          <p className="rise [--rd:160ms] mt-4 max-w-xl text-lg text-ink-2">Finished homes and ones going up now. Open a project to see its record — measurements, photos and clips from the footing up.</p>
        </div>
      </section>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-16">
        <PortfolioGrid />
      </main>
      <SiteFooter />
    </div>
  );
}
