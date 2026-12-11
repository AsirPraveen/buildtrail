import type { Metadata } from "next";
import ProjectView from "@/components/project/ProjectView";
import { demoProject } from "@/content/demo";
import { companyAtBuild } from "@/lib/company-build";

export const metadata: Metadata = {
  title: "Sample project record",
  description: "A sample construction record: every stage from site clearing to finishes, with measurements, photos and clips.",
};

export default async function DemoPage() {
  return <ProjectView project={demoProject} company={await companyAtBuild()} demo />;
}
