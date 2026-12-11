import type { Metadata } from "next";
import { Suspense } from "react";
import BuildIntro from "@/components/site/BuildIntro";
import ClientProject from "./ClientProject";

export const metadata: Metadata = {
  title: "Construction progress",
  robots: { index: false, follow: false },
};

export default function ProjectPage() {
  return (
    <>
      <BuildIntro />
      <Suspense fallback={<Loading />}>
        <ClientProject />
      </Suspense>
    </>
  );
}

function Loading() {
  return (
    <div className="grid-paper flex min-h-svh items-center justify-center">
      <p className="font-mono text-sm text-muted">Loading project…</p>
    </div>
  );
}
